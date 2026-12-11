"""Middle voice-over from the presenter's own Omni voice takes (shots 12-15): cut each line out of its clip, denoise,
then warp it onto the original line timing (vo/ref-line-N.wav) with align_vo.py -> vo/v3-line-N.wav"""
import subprocess
CUT = {2: (12, 1.0, 4.8), 3: (13, 0.65, 5.2), 4: (14, 0.55, 2.4), 5: (15, 0.55, 5.45)}   # line: (shot, from s, to s)
for n, (shot, a, b) in CUT.items():
    raw = f'vo/omni-line-{n}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-to', str(b), '-i', f'shots/shot-{shot}-C.mp4', '-vn', '-ac', '1', '-ar', '24000',
                    '-af', f'afftdn=nr=14:nf=-42,afade=t=in:d=0.04,afade=t=out:st={b - a - 0.08:.2f}:d=0.08', raw], check=True)
    if n == 2:   # its natural pause would need a 25% squeeze: kept as spoken, placed earlier (mix.py) and captions follow
        subprocess.run(['cp', raw, 'vo/v3-line-2.wav'], check=True)
    else:
        subprocess.run(['python3', 'align_vo.py', f'vo/ref-line-{n}.wav', raw, f'vo/v3-line-{n}.wav'], check=True)
