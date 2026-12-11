"""Final mix: the whole voice-over is the presenter's own voice from two 15 s Omni takes (shot 21: lines 1-3, shot 22:
lines 4-6), cut at the pauses and placed on the film clock (film.html RETIME / CAPS); line 1 and line 6 stay frame-locked
to her lips. Effects ducked under the voice, -14 LUFS, muxed onto the silent render -> out/autoship-ugc.mp4"""
import subprocess, re, os
DUR = 28.09
def lufs(f):
    m = subprocess.run(['ffmpeg', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
os.makedirs('out/vo', exist_ok=True)
TAKES = {21: 'shots/shot-21-C3.mp4', 22: 'shots/shot-22-C3-cut.mp4'}   # look C3, 1080p; 22 has a repeated word cut out
for n in TAKES:   # room hum is all below 110 Hz; light denoise + gate the gaps; one gain per take
    f = f'out/vo/take-{n}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', TAKES[n], '-vn', '-ac', '1', '-ar', '48000',
                    '-af', 'highpass=f=120,afftdn=nr=10:nf=-50,agate=threshold=0.01:ratio=3:attack=5:release=150', f], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'volume={-20 - lufs(f):.2f}dB', f'out/vo/lv-{n}.wav'], check=True)
# (take, clip from s, clip to s, film start s)
SEGS = [(21, 0.09, 4.85, 0.0), (21, 4.9, 13.3, 5.04), (22, 1.0, 7.8, 13.47), (22, 7.8, 13.0, 21.3)]
PLACE = []
for k, (n, a, b, t0) in enumerate(SEGS):
    f = f'out/vo/seg-{k}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-to', str(b), '-i', f'out/vo/lv-{n}.wav',
                    '-af', f'afade=t=in:d=0.05,afade=t=out:st={b - a - 0.1:.2f}:d=0.1', f], check=True)
    PLACE.append((f, t0, 0))
inp, chains = ['-i', 'out/sfx.wav'], []
for k, (f, t0, tr) in enumerate(PLACE, 1):
    inp += ['-i', f]
    chains.append(f'[{k}:a]atrim=start={tr},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,'
                  f'adelay={int(t0 * 1000)}|{int(t0 * 1000)},apad=whole_dur={DUR}[v{k}]')
n = len(PLACE)
fc = ';'.join(chains) + ';' + ''.join(f'[v{k}]' for k in range(1, n + 1)) + f'amix=inputs={n}:normalize=0,' \
     'highpass=f=70,acompressor=threshold=0.2:ratio=2.5:attack=8:release=120,asplit=2[vo][key];' \
     '[0:a]volume=-4dB[fx];[fx][key]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=250[duck];' \
     f'[duck][vo]amix=inputs=2:normalize=0:weights=1 1.7,atrim=0:{DUR}[m]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-map', '[m]', '-ar', '48000', 'out/mix-raw.wav'], check=True)
m = subprocess.run(['ffmpeg', '-i', 'out/mix-raw.wav', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'out/mix-raw.wav', '-af', f'volume={-14 - I:.2f}dB,alimiter=limit=0.79:level=false', 'out/mix.wav'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'out/film-silent.mp4', '-i', 'out/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'out/autoship-ugc.mp4'], check=True)
print('raw', I, 'LUFS -> out/autoship-ugc.mp4')
