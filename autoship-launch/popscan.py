"""Scan a render for single-frame pops: a frame-difference spike over 3x both neighbours."""
import subprocess, sys, numpy as np
src = sys.argv[1]; w, h = 270, 480
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))           # d[i] = change from frame i to i+1
hits = []
for i in range(1, len(d) - 1):
    nb = max(d[i - 1], d[i + 1])
    if d[i] > 3 * nb and d[i] > 1.5: hits.append((i + 1, d[i], d[i - 1], d[i + 1]))
print(f'{len(f)} frames, mean diff {d.mean():.2f}, max {d.max():.2f} at frame {int(d.argmax()) + 1}')
for fr, a, b, c in hits: print(f'POP frame {fr} (t={fr / 60:.3f}s, beat {int(fr / 30) + 1}): {a:.2f} vs neighbours {b:.2f}/{c:.2f}')
print('pops:', len(hits))
