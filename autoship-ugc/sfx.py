"""Sound design for the Autoship UGC film: Mixkit effects (downloaded, never synthesized; files shared with
autoship-launch/sfx), each placed so its measured peak (or onset) lands on its event. -> out/sfx.wav at -14 LUFS."""
import subprocess, numpy as np
SR = 48000; DUR = 28.65
RETIME = [[0, 0], [0.49, 0.48], [3.53, 2.48], [4.25, 2.84], [5.57, 3.86], [7.0, 5.1], [7.98, 5.81], [8.13, 6.55], [9.79, 7.8], [10.5, 8.52], [11.55, 9.17], [11.76, 9.27], [12.9, 10.46], [13.18, 10.77], [15.05, 12.22], [15.7, 12.87], [17.1, 14.1], [17.9, 15.21], [20.32, 17.21], [20.72, 17.82], [21.48, 18.37], [21.75, 18.72], [23.04, 19.61], [25.58, 22.03], [26.45, 22.77], [26.95, 23.05], [28.95, 25.1], [32.5, 28.65]]
def M(t):   # same retime as film.html: old beat times -> the shots 21/22 voice-over clock
    import numpy as np
    a, b = zip(*RETIME); return float(np.interp(t, a, b))
# (time, mixkit id, gain dB, align, max length s) -- times = film.html TL
EV = [
    (5.10, 2364, -12, 'peak', 0.4), (5.25, 2364, -14, 'peak', 0.4), (5.40, 2364, -15, 'peak', 0.4),   # ? bubbles
    (6.30, 1469, -9, 'peak', 1.2),          # frame shrinks into the phone
    (6.80, 1489, -11, 'peak', 1.2),         # blue wipe
    (7.42, 2364, -5, 'peak', 0.4), (7.45, 2867, -9, 'onset', 1.3),   # logo
    (8.45, 175, -9, 'peak', 0.6),           # splash slides up
    (9.97, 2577, -6, 'peak', 0.4),          # tap order
    (10.55, 1461, -11, 'peak', 1.0),        # page push
    (11.22, 2577, -7, 'peak', 0.4), (11.3, 1465, -13, 'peak', 1.0),  # chip select
    (12.0, 175, -12, 'peak', 0.6), (12.35, 1465, -8, 'peak', 1.0),   # service control / slide
    *[(12.75 + k * 0.12, 1109, -15, 'peak', 0.3) for k in range(2)],
    (13.02, 2577, -6, 'peak', 0.4),         # ask for quote
    (13.35, 2354, -6, 'peak', 1.0),         # quote notification
    (14.58, 2867, -6, 'onset', 1.3),        # ready
    (15.95, 1469, -9, 'peak', 1.2),         # docs fly in
    (16.55, 2358, -6, 'peak', 0.5),         # drop
    *[(c + 0.05, 1109, -12, 'peak', 0.3) for c in (16.6, 16.85, 17.1)],
    (17.4, 1654, -13, 'onset', 1.4),        # phone leaves, tracking rises
    *[(c + 0.05, 2356, -9, 'peak', 0.35) for c in (18.3, 18.9, 19.5, 20.1)],
    (20.6, 3120, -12, 'peak', 1.2),         # map dots wave
    (20.76, 2364, -7, 'peak', 0.4),         # Dubai pin
    (20.85, 1474, -15, 'onset', 1.4),       # route drawing
    (22.3, 2356, -6, 'peak', 0.35),         # Algiers pin
    (22.85, 1490, -7, 'peak', 1.5),         # delivered grows
    (23.15, 2867, -7, 'onset', 1.3),        # delivered check
    (24.2, 1469, -10, 'peak', 1.2),         # photo -> card
    (24.5, 1489, -11, 'peak', 1.2),         # presenter wipes in
    (25.8, 175, -10, 'peak', 0.6),          # app pill
    (30.0, 1490, -9, 'peak', 1.5),          # frame -> icon
    (30.35, 2364, -5, 'peak', 0.4),         # boat pops
    (30.85, 175, -9, 'peak', 0.6),          # wordmark
    (31.05, 2573, -11, 'peak', 0.6),        # url
]
def load(i):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'sfx/{i}.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
cache = {}
mix = np.zeros((int(SR * (DUR + 1)), 2), np.float32)
report = []
for t, i, db, align, maxlen in EV:
    t = M(t)
    if i not in cache: cache[i] = load(i)
    x = cache[i][:int(maxlen * SR)].copy()
    n = len(x); fade = min(int(0.08 * SR), n // 3)
    if fade: x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    env = np.convolve(np.abs(x).max(1), np.ones(240) / 240, 'same')
    pk = int(np.argmax(env)) if align == 'peak' else 0
    start = int(round(t * SR)) - pk
    a, b = max(0, start), min(len(mix), start + n)
    if b > a: mix[a:b] += x[a - start:b - start] * 10 ** (db / 20)
    report.append(f'{t:6.2f}s  {i:5d}  peak@{pk / SR:.3f}s  {db:+d} dB')
mix = mix[:int(SR * DUR)]
mix.astype(np.float32).tofile('out/sfx-raw.f32')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'out/sfx-raw.f32',
                '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), 'out/sfx-pass1.wav'], check=True)
# sparse effects make one-pass loudnorm undershoot: measure and trim the gain linearly
import re
m = subprocess.run(['ffmpeg', '-i', 'out/sfx-pass1.wav', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'out/sfx-pass1.wav', '-af', f'volume={-14 - I:.2f}dB,alimiter=limit=0.84:level=false', 'out/sfx.wav'], check=True)
print('\n'.join(report[:5]), f'... {len(report)} events')
