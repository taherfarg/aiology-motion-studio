"""Final mix: the presenter's own (Omni) voice for the intro/outro, natively in sync with her lips; the middle lines in
Egyptian-accent Gemini TTS (Callirrhoe, warped onto the original line timings by align_vo.py). Every voice part is
levelled to the same loudness; effects ducked under the voice, -14 LUFS, muxed onto the silent render -> out/autoship-ugc.mp4"""
import subprocess, re, os
DUR = 32.5
def lufs(f):
    m = subprocess.run(['ffmpeg', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
os.makedirs('out/vo', exist_ok=True)
for n in (1, 5):   # the presenter's voice from her clips: light denoise + gate the breaths/room between phrases
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'shots/shot-{n}-C.mp4', '-vn', '-ac', '1', '-ar', '48000',
                    '-af', 'afftdn=nr=10:nf=-50,agate=threshold=0.01:ratio=3:attack=5:release=120', f'out/vo/omni-{n}.wav'], check=True)
SRC = {'i': 'out/vo/omni-1.wav', 2: 'vo/v2-line-2.wav', 3: 'vo/v2-line-3.wav', 4: 'vo/v2-line-4.wav', 5: 'vo/v2-line-5.wav', 'o': 'out/vo/omni-5.wav'}
for k, f in SRC.items():   # same loudness for every voice part
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'volume={-20 - lufs(f):.2f}dB', '-ar', '48000', f'out/vo/lv-{k}.wav'], check=True)
# (file, film start s, trim start s): the intro voice track starts at clip 0, film 0 = clip 0.55
PLACE = [('out/vo/lv-i.wav', 0.0, 0.55), ('out/vo/lv-2.wav', 7.0, 0), ('out/vo/lv-3.wav', 10.5, 0), ('out/vo/lv-4.wav', 15.7, 0),
         ('out/vo/lv-5.wav', 17.9, 0), ('out/vo/lv-o.wav', 24.2, 0)]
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
