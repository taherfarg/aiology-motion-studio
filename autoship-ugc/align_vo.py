"""Warp a clean TTS line onto the speech timing of a generated talking-head clip, so the clean voice
matches the lips. Phrases (split at pauses) are pinned to the clip's phrase on/offsets; inside each
phrase a DTW on MFCCs gives the anchors; rubberband --timemap does the warp.
usage: python3 align_vo.py <clip.mp4> <tts.wav> <out.wav> [lead_ms]"""
import sys, subprocess, numpy as np, librosa, tempfile, os
clip, tts, out = sys.argv[1:4]; LEAD = float(sys.argv[4]) / 1000 if len(sys.argv) > 4 else 0.0
SR, HOP = 16000, 160
tmp = tempfile.mkdtemp(); ref_wav = os.path.join(tmp, 'ref.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', clip, '-vn', '-ac', '1', '-ar', str(SR), ref_wav], check=True)
ref, _ = librosa.load(ref_wav, sr=SR); x, _ = librosa.load(tts, sr=SR)
def band_db(y):
    S = np.abs(librosa.stft(y, n_fft=512, hop_length=HOP)); f = librosa.fft_frequencies(sr=SR, n_fft=512)
    return librosa.amplitude_to_db(S[(f > 300) & (f < 3400)].sum(0) + 1e-9)
def phrases(y, drop, min_gap=0.22, min_len=0.25):
    e = band_db(y); e = np.convolve(e, np.ones(5) / 5, 'same'); floor = np.percentile(e, 10); top = np.percentile(e, 97)
    on = e > floor + (top - floor) * drop
    segs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            segs.append([i, j]); i = j
        else: i += 1
    merged = []
    for s in segs:
        if merged and s[0] - merged[-1][1] < min_gap * SR / HOP: merged[-1][1] = s[1]
        else: merged.append(s)
    return [s for s in merged if (s[1] - s[0]) * HOP / SR >= min_len]
def feat(y):
    m = librosa.feature.mfcc(y=y, sr=SR, n_mfcc=20, hop_length=HOP, n_fft=512)[1:]
    return (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-6)
PR, PX = phrases(ref, 0.18), phrases(x, 0.18)
print('clip phrases', [(round(a * HOP / SR, 2), round(b * HOP / SR, 2)) for a, b in PR])
print('tts  phrases', [(round(a * HOP / SR, 2), round(b * HOP / SR, 2)) for a, b in PX])
if len(PR) != len(PX):
    # fall back to one phrase spanning everything
    PR, PX = [[PR[0][0], PR[-1][1]]], [[PX[0][0], PX[-1][1]]]; print('phrase count differs -> single span')
FX, FR = feat(x), feat(ref)
anchors = []   # (tts_frame, clip_frame)
for (xa, xb), (ra, rb) in zip(PX, PR):
    _, wp = librosa.sequence.dtw(X=FX[:, xa:xb], Y=FR[:, ra:rb], metric='cosine',
                                 step_sizes_sigma=np.array([[1, 1], [1, 2], [2, 1]]), weights_mul=np.array([1, 1, 1]))
    wp = wp[::-1]; anchors.append((xa, ra))
    for a in range(10, xb - xa - 5, 10):
        m = wp[(wp[:, 0] >= a - 5) & (wp[:, 0] < a + 5)]
        if len(m): anchors.append((xa + a, ra + np.median(m[:, 1])))
    anchors.append((xb, rb))
A = np.array(anchors, float)
for i in range(1, len(A)):   # monotonic, local stretch 0.55x..1.8x
    dx = A[i, 0] - A[i - 1, 0]
    A[i, 1] = np.clip(A[i, 1], A[i - 1, 1] + 0.55 * dx, A[i - 1, 1] + 1.8 * dx)
# tts head (before first phrase) maps right before the clip start; tail likewise
A = np.vstack([[0, A[0, 1] - A[0, 0]], A, [len(x) * 1.0 / HOP, A[-1, 1] + (len(x) / HOP - A[-1, 0])]])
start = A[0, 1] * HOP / SR - LEAD; A[:, 1] -= A[0, 1]
tm = os.path.join(tmp, 'map.txt'); x24 = os.path.join(tmp, 'x24.wav'); w = os.path.join(tmp, 'w.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tts, '-ar', '24000', '-ac', '1', x24], check=True)
n24 = int(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', x24], capture_output=True, text=True).stdout) * 24000)
with open(tm, 'w') as fh:
    last = -1
    for a, b in A[1:-1]:
        sa = int(a * HOP * 24000 / SR)
        if 0 < sa < n24 and sa > last: fh.write('%d %d\n' % (sa, int(b * HOP * 24000 / SR))); last = sa
dur = A[-1, 1] * HOP / SR
subprocess.run(['rubberband', '-q', '-c', '5', '-D', '%.4f' % dur, '-M', tm, x24, w], check=True, capture_output=True)
cl = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', clip], capture_output=True, text=True).stdout)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-af', 'adelay=%d,apad,atrim=0:%.3f' % (max(start, 0) * 1000, cl), '-ar', '48000', out], check=True)
print('tts %.2fs -> %.2fs, placed at %.2fs' % (len(x) / SR, dur, start))
