"""Final mix: the one Aoede voice throughout (intro/outro re-timed onto the presenter's lips by align_vo.py),
effects ducked under the voice, -14 LUFS, muxed onto the silent render -> out/autoship-ugc.mp4"""
import subprocess, re
DUR = 32.5
# (file, film start s, trim start s): the intro voice track starts at clip 0, film 0 = clip 0.55
PLACE = [('vo/aligned-1.wav', 0.0, 0.55), ('vo/line-2.wav', 7.0, 0), ('vo/line-3.wav', 10.5, 0), ('vo/line-4.wav', 15.7, 0),
         ('vo/line-5.wav', 17.9, 0), ('vo/aligned-6.wav', 24.2, 0)]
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
