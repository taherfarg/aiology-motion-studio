"""Sound design for the Autoship launch film: one Mixkit effect per event, never synthesized.
Each effect is placed so its measured peak lands on the event time (align='peak'),
or so it starts there (align='onset'). Output: out/sfx.wav, loudness-normalized to -14 LUFS."""
import subprocess, numpy as np, sys
SR = 48000; DUR = 27.0
B = lambda b: (b - 1) * 0.5
# (time, mixkit id, gain dB, align, max length s)
EV = [
    (B(1) + 0.05, 2573, -8, 'peak', 0.6),
    (B(2) + 0.35, 166, -3, 'peak', 0.8),
    (B(3) + 0.04, 2364, -2, 'peak', 0.5),
    (B(4) + 0.12, 175, -6, 'peak', 0.6),
    (B(5), 2577, -3, 'peak', 0.4), (B(5) + 0.3, 1433, -5, 'peak', 0.8),
    (B(6) + 0.04, 1133, -3, 'peak', 0.4),
    (B(7) + 0.06, 2356, -5, 'peak', 0.4),
    (B(8) + 0.1, 1530, -4, 'peak', 0.9), (B(9) + 0.1, 2380, -4, 'peak', 0.9),
    (B(10) + 0.1, 3120, -7, 'peak', 1.2),
    (B(11), 2573, -10, 'peak', 0.5),
    (B(12), 2577, -2, 'peak', 0.4), (B(13) - 0.02, 1492, -4, 'peak', 1.4),
    (B(13), 2900, -1, 'peak', 3.0),
    (B(14) + 0.1, 3000, -4, 'peak', 0.9),
    *[(B(15) + 0.15 + k * 0.06, 2357, -9, 'peak', 0.4) for k in range(5)],
    (B(16), 2577, -3, 'peak', 0.4), (B(17), 2577, -3, 'peak', 0.4), (B(17) + 0.08, 1465, -10, 'peak', 1.0),
    (B(18) + 0.05, 3000, -7, 'peak', 0.9), *[(B(18) + 0.17 + k * 0.07, 2356, -13, 'peak', 0.35) for k in range(4)],
    (B(19), 1474, -12, 'onset', 1.0), (B(20), 2936, -9, 'peak', 1.0),
    (B(21) + 0.04, 2356, -4, 'peak', 0.4),
    (B(22) + 0.1, 1489, -5, 'peak', 1.2),
    (B(23) + 0.05, 2867, -4, 'onset', 1.3),
    (B(25) - 0.05, 1490, -4, 'peak', 1.5),
    (B(25) + 0.1, 1465, -8, 'peak', 1.2),
    (B(26) + 0.1, 2354, -3, 'peak', 1.0),
    (B(27), 2577, -3, 'peak', 0.4), (B(27) + 0.15, 1461, -9, 'peak', 1.0),
    (B(28) + 0.1, 3000, -5, 'peak', 0.9),
    (B(29) + 0.15, 1469, -6, 'peak', 1.2),
    (B(30) + 0.15, 2380, -5, 'peak', 0.9),
    (B(31), 1113, -6, 'peak', 0.4),
    (B(32) + 0.2, 1461, -9, 'peak', 1.0),
    (B(33), 2358, -3, 'peak', 0.5), *[(B(33) + 0.08 + i * 0.08, 1109, -13, 'peak', 0.3) for i in range(3)],
    *[(B(34) + 0.3 + i * 0.07, 2364, -11, 'peak', 0.3) for i in range(3)],
    (B(35) + 0.1, 1461, -7, 'peak', 1.0), (B(35) + 0.35, 1469, -9, 'peak', 1.0),
    (B(36) + 0.1, 166, -6, 'peak', 0.8), (17.9, 2577, -1, 'peak', 0.4), (17.9, 2364, -7, 'peak', 0.4),
    (B(37) + 0.12, 2867, -3, 'onset', 1.3),
    (B(38) + 0.12, 175, -6, 'peak', 0.6), *[(B(39) + i * 0.11, 1109, -13, 'peak', 0.3) for i in range(5)],
    (B(40) + 0.1, 175, -6, 'peak', 0.6),
    (B(41) + 0.05, 1654, -10, 'onset', 1.4),
    *[(B(42) + i * 0.12, 2356, -8, 'peak', 0.35) for i in range(3)],
    (B(43) + 0.1, 951, -4, 'onset', 1.6),
    (B(44) + 0.02, 2182, -7, 'peak', 0.4),
    (B(45) + 0.28, 1486, -3, 'peak', 0.9),
    (B(47) + 0.1, 1474, -7, 'peak', 1.2),
    (B(48), 1433, -4, 'peak', 0.8), (B(49) + 0.3, 1133, -4, 'peak', 0.4),
    (B(50) + 0.26, 1486, -6, 'peak', 0.8),
    (B(51) + 0.1, 175, -6, 'peak', 0.6),
    (B(52) + 0.08, 2356, -6, 'peak', 0.4),
    (B(53) + 0.08, 3005, -2, 'peak', 0.3),
    (B(54) + 0.05, 2573, -9, 'peak', 0.6),
]
def load(i):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'sfx/{i}.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
cache = {}
mix = np.zeros((int(SR * (DUR + 1)), 2), np.float32)
report = []
for t, i, db, align, maxlen in EV:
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
