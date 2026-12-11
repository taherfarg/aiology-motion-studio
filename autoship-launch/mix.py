"""Final mix: Gemini voice-over lines placed on their scenes, Mixkit effects ducked under the voice,
-14 LUFS, muxed onto the silent render -> out/autoship-launch-vo.mp4"""
import subprocess, re
# (line, start s, tempo)
PLACE = [(1, 0.35, 1.0), (2, 6.15, 1.0), (3, 12.2, 1.0), (4, 18.15, 1.0), (5, 22.25, 1.0), (6, 23.95, 1.12)]
inp, chains = ['-i', 'out/sfx.wav'], []
for k, (n, t0, tempo) in enumerate(PLACE, 1):
    inp += ['-i', f'vo/line-{n}.wav']
    tp = f',atempo={tempo}' if tempo != 1 else ''
    chains.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo{tp},adelay={int(t0 * 1000)}|{int(t0 * 1000)},apad=whole_dur=27[v{k}]')
n = len(PLACE)
fc = ';'.join(chains) + ';' + ''.join(f'[v{k}]' for k in range(1, n + 1)) + f'amix=inputs={n}:normalize=0,volume=1.0,asplit=2[vo][key];' \
     '[0:a]volume=-2dB[fx];[fx][key]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=250[duck];' \
     '[duck][vo]amix=inputs=2:normalize=0:weights=1 1.6,atrim=0:27[m]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-map', '[m]', '-ar', '48000', 'out/mix-raw.wav'], check=True)
m = subprocess.run(['ffmpeg', '-i', 'out/mix-raw.wav', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'out/mix-raw.wav', '-af', f'volume={-14 - I:.2f}dB,alimiter=limit=0.79:level=false', 'out/mix.wav'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'out/autoship-launch-silent.mp4', '-i', 'out/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'out/autoship-launch-vo.mp4'], check=True)
print('raw', I, 'LUFS -> out/autoship-launch-vo.mp4')
