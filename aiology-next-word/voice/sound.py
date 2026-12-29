"""Voice and sound effects on a finished film: every effect is played where the drawing asked for it.

    node scripts/cues.mjs voice              the film's own list: which sound, on which frame, how strong, which side
    python voice/sound.py voice --sfx DIR    out/voice.mp4 + out/voice/voice/voice.wav -> out/voice-final.mp4
    python voice/sound.py xray --sfx DIR --film out/xray-voice.mp4 --voice out/xray-voice.mp4    a film whose cues are written by hand in voice/xray.json

DIR holds recordings from Mixkit (free to use in a video, not to be passed on as files, so never committed) named <id>.wav; ids are in POOL.
A clip is placed by its measured attack or peak, not by where the file starts. The effects step back while the voice speaks:
a little everywhere, more where consonants live. Master -14 LUFS, -1.5 dB peak.
"""
import argparse, json, re, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.ndimage import gaussian_filter1d, maximum_filter1d, minimum_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfiltfilt

ROOT, RATE, FPS = Path(__file__).resolve().parent.parent, 48000, 30

# role -> variants, played in turn. A variant is a stack of layers:
# (id, dB, options)  dB = loudness of its loudest 0.2 s; at = 'on' attack or 'pk' peak or seconds into the file; put = frames after the cue; len = seconds kept; rate = speed and pitch; hp / lp = filter
L = lambda i, db, at="on", put=0, len=0.6, rate=1.0, hp=0, lp=0, pre=0.35, out=0.12, sweep=0: dict(i=i, db=db, at=at, put=put, len=len, rate=rate, hp=hp, lp=lp, pre=pre, out=out, sweep=sweep)
WH = dict(at="pk", len=0.32, pre=0.3)
POOL = {
    # a sheet of paper as tall as the screen flies in: air, fastest on the cut, then the paper itself
    "turn-l": [[L(1490, -25, sweep=-1, **WH), L(2380, -31, "pk", 3)], [L(168, -26, sweep=-1, **WH), L(386, -30, "on", 4)], [L(1489, -26, sweep=-1, rate=1.15, **WH), L(1530, -30, "pk", 3)]],
    "turn-r": [[L(166, -26, sweep=1, **WH), L(1530, -30, "pk", 3)], [L(1490, -25, sweep=1, rate=0.92, **WH), L(386, -30, "on", 4)], [L(168, -26, sweep=1, rate=1.1, **WH), L(2380, -31, "pk", 3)]],
    "turn-u": [[L(1489, -25, rate=0.95, **WH), L(386, -29, "on", 4)], [L(1484, -26, rate=1.1, **WH), L(2380, -31, "pk", 3)]],
    "turn-d": [[L(168, -25, rate=0.9, **WH), L(2380, -30, "pk", 3)], [L(1490, -25, rate=1.08, **WH), L(1530, -30, "pk", 3)]],
    "turn-drop": [[L(1484, -26, **WH), L(2182, -22, put=4, rate=0.85), L(2299, -22, put=4, len=0.35), L(386, -28, put=4)]],
    "turn-cut": [[L(1487, -26, "pk", -1), L(2384, -26, "pk", 0), L(1530, -31, "pk", 3)], [L(1487, -27, "pk", -1, rate=0.85), L(2378, -27, 2.0, -2, len=0.4)]],
    "turn-page": [[L(1105, -23, "pk", 1, len=0.55), L(1464, -30, "pk", 0)], [L(1101, -23, "pk", 1, len=0.55), L(1464, -30, "pk", 0)]],
    "turn-none": [[L(2384, -30, "pk", 0)]],
    # the big word lands: wood and paper on top, a short low hit under it
    "slam": [[L(2182, -22), L(2299, -26, len=0.3)], [L(2150, -23), L(2299, -26, len=0.3, rate=1.06)], [L(2182, -22, rate=0.88), L(2161, -26), L(2299, -26, len=0.3, rate=0.94)], [L(2655, -23, len=0.4), L(2299, -27, len=0.28)]],
    "boom": [[L(2655, -20, len=0.7), L(2299, -20, len=0.6), L(2303, -25, len=0.9)]],
    "thump": [[L(2182, -22, rate=0.8), L(2995, -26), L(2299, -27, len=0.28)]],
    "punch": [[L(2047, -20, "pk", 1), L(2055, -23, "pk", 1), L(2299, -21, len=0.45)]],
    # labels, stickers, cards
    "strip": [[L(2384, -27, "pk", 3), L(2161, -29, "on", 4)], [L(386, -27, "on", 4), L(3115, -32, "pk", 1)], [L(1530, -27, "pk", 4), L(2161, -30, "on", 4, rate=1.15)], [L(2380, -27, "pk", 4), L(386, -31, "on", 5, rate=1.2)]],
    "stamp": [[L(2364, -26), L(2182, -28, rate=1.3)], [L(2857, -25, len=0.25), L(2161, -29)], [L(2364, -26, rate=0.88), L(2150, -29, rate=1.2)]],
    "card": [[L(1530, -26, "pk", 3)], [L(2384, -26, "pk", 2)], [L(386, -26, "on", 3, rate=1.15)], [L(2380, -26, "pk", 3, rate=1.1)]],
    "paper": [[L(2380, -26, "pk", 3)], [L(2996, -27, "pk", 3, len=0.45)], [L(1105, -26, "pk", 3, len=0.45)]],
    "move": [[L(1464, -29, "pk", 1)], [L(3115, -29, "pk", 1)], [L(1461, -29, "pk", 1)]],
    "away": [[L(168, -30, "pk", 5, rate=1.15)], [L(3115, -30, "pk", 5, rate=0.85)]],
    "tick": [[L(1117, -30)], [L(2579, -30)], [L(1120, -30)]],
    "count": [[L(1120, -26)]], "check": [[L(2568, -27, len=0.1), L(1117, -29)]],
    "bubble": [[L(2357, -26)], [L(2358, -26)], [L(2356, -27)]], "pop": [[L(2358, -25)], [L(2357, -25, rate=1.12)], [L(2358, -25, rate=1.2)]],
    # pens
    "pen": [[L(2369, -26, len=0.42)], [L(3194, -28, 0.55, len=0.4, rate=1.05)], [L(2369, -26, len=0.4, rate=1.12)]], "marker": [[L(2369, -27, len=0.35, rate=0.9)]], "write": [[L(3194, -29, len=1.2)]],
    # things that make their own sound
    "ring": [[L(1357, -23, len=1.2, out=0.3)]], "tape": [[L(3096, -25, "pk", 4, len=0.4), L(2858, -28)]], "cash": [[L(2841, -29, len=0.25, lp=4500), L(1939, -25, put=4, len=0.6)]],
    "hang": [[L(2858, -23), L(2182, -23, rate=0.9), L(593, -32, put=2, len=0.5)]], "alarm": [[L(1356, -30, len=0.5, rate=1.12, out=0.2, lp=6000)]], "dial": [[L(1064, -27, "on", 4, len=1.1)]], "lock": [[L(2858, -23), L(2857, -25, put=3)]],
    "shutter": [[L(1430, -25, "pk", 0)], [L(1438, -24, "pk", 0)], [L(1133, -26, "pk", 0)]], "glitch": [[L(1031, -26, len=0.45), L(2951, -29, len=0.4)]], "zap": [[L(2595, -27, len=0.5)]],
    "inflate": [[L(790, -28, 0.02, 0, len=2.45, out=0.02)]], "burst": [[L(2167, -20), L(2150, -21), L(2299, -21, len=0.4), L(2388, -31, 1.6, 6, len=1.0, out=0.5)]],
    "off": [[L(2579, -22), L(711, -30, 5.2, 1, len=0.9, out=0.4)]], "wrong": [[L(946, -25, len=0.75, out=0.3)]], "ding": [[L(933, -26, len=1.2, out=0.6)]], "tone-up": [[L(951, -27, len=1.0, out=0.5)]], "tone-down": [[L(1110, -25, len=0.4), L(711, -30, 5.2, 0, len=0.8, out=0.4)]],
    "scatter": [[L(2388, -26, 1.75, -1, len=1.3, out=0.6), L(1105, -27, "pk", 2)]], "fall": [[L(2388, -26, 1.75, 4, len=1.3, out=0.6), L(386, -25, put=10)]], "focus": [[L(1437, -27, len=0.5)]], "sweep": [[L(2389, -28, "on", 2, len=0.5), L(1530, -28, "pk", 14)]],
    "grab": [[L(2161, -24), L(2857, -26, put=2)]], "tictac": [[L(1059, -29, len=1.5, out=0.4)]], "spin": [[L(1484, -26, "pk", 5, len=0.6), L(1064, -31, len=0.6)]], "tape-rip": [[L(3102, -25, "pk", 4, len=0.4, pre=0.25)]], "pages": [[L(1103, -26, "pk", 8, len=0.6)]], "flip": [[L(1105, -26, "pk", 3)]],
    "heart": [[L(490, -23, len=0.4)]], "beeps": [[L(988, -31, len=0.32), L(1827, -34, 2.0, 0, len=2.6, out=0.8)]], "snip": [[L(2378, -24, 1.95, -2, len=0.35)]], "crowd": [[L(502, -29, 6.0, 0, len=2.2, pre=0.1, out=1.0)]],
    # the mark is the same in every film of the channel
    "logo": [[L(2903, -25, "pk", 0, len=1.3, pre=0.5, out=0.8, hp=110), L(2182, -23, rate=0.88), L(386, -25, put=1), L(2299, -26, len=0.3)]], "sign": [[L(871, -29, "pk", 3, len=0.7, out=0.4)]],
    # films without paper: things fly past, a machine looks at them
    "fly": [[L(168, -25, "pk", 1, len=0.4)], [L(1490, -25, "pk", 1, len=0.35)], [L(166, -26, "pk", 1, len=0.35)], [L(1489, -25, "pk", 1, len=0.45)]], "scan": [[L(3114, -28, "pk", 0, len=0.5), L(2669, -30, "pk", 0, len=1.0, out=0.5)]], "belt": [[L(3117, -31, len=1.5, out=0.6)]],
    "denied": [[L(1110, -25, len=0.4), L(2182, -25), L(2299, -27, len=0.28)]], "alert": [[L(2521, -29, len=0.5)]], "switch": [[L(2857, -23), L(2579, -24, put=1)]], "riser": [[L(772, -27, "pk", 0, len=0.4, pre=0.45)]],
    "dart": [[L(1487, -28, "pk", -4), L(2182, -20, rate=1.15), L(2299, -26, len=0.25)]], "eject": [[L(1437, -28, len=0.5), L(2380, -28, "pk", 6)]],
    # runs of small sounds, filled in below
    "likes": [], "typing": [],
}
TYPE = {"xray": 1393, "job": 1372, "snap": 1372, "terms": 1372, "study": 1386}
NEAR = {"slam": 5, "boom": 6, "punch": 6, "thump": 4, "logo": 9, "burst": 6, "turn-drop": 5}

db = lambda x: 10 ** (x / 20)
class Clips:
    def __init__(self, d): self.d, self.c = Path(d), {}
    def get(self, i):
        if i not in self.c:
            w, sr = sf.read(self.d / f"{i}.wav", dtype="float32", always_2d=True); w = resample_poly(w, RATE, sr) if sr != RATE else w
            if w.shape[1] == 1: w = np.repeat(w, 2, 1)
            w = w[:, :2]; n = RATE // 200; e = np.sqrt((w[: len(w) // n * n].reshape(-1, n, 2) ** 2).mean((1, 2))); on = np.flatnonzero(e > e.max() * 0.12)[0] * 0.005
            self.c[i] = (w, on, float(e.argmax()) * 0.005)
        return self.c[i]

def loud(w):
    """level of the loudest 0.2 s, the low end counted less, close to how loud the ear finds it"""
    m = sosfiltfilt(butter(2, 90, "hp", fs=RATE, output="sos"), w, axis=0) if len(w) > 200 else w; n = RATE // 100; k = max(1, len(m) // n)
    e = (m[: k * n].reshape(k, -1, 2) ** 2).mean((1, 2)) if len(m) >= n else np.array([(m ** 2).mean()]); r = np.convolve(e, np.ones(min(20, len(e))) / 20, "valid").max(); return 10 * np.log10(r + 1e-12)

def layer(clips, o, gain, pan, rng):
    w, on, pk = clips.get(o["i"]); at = on if o["at"] == "on" else pk if o["at"] == "pk" else float(o["at"]); rate = o["rate"] * rng.uniform(0.97, 1.03)
    pre = min(at, (0.012 if o["at"] == "on" else 0.0 if o["at"] != "pk" else o["pre"]) * rate); s = w[int((at - pre) * RATE): int((at + o["len"] * rate) * RATE)].copy()
    if abs(rate - 1) > 0.004: x = np.arange(0, len(s) - 1, rate); s = np.stack([np.interp(x, np.arange(len(s)), s[:, c]) for c in (0, 1)], 1).astype(np.float32); pre /= rate
    for f, kind in ((o["hp"], "hp"), (o["lp"], "lp")):
        if f: s = sosfiltfilt(butter(2, f, kind, fs=RATE, output="sos"), s, axis=0).astype(np.float32)
    lv = loud(s); s *= min(db(min(o["db"] - lv, 30)), db(o["db"] + 14) / (np.abs(s).max() + 1e-9)) * gain * db(rng.uniform(-1, 1)); a, b = min(len(s) // 4, int(RATE * (0.004 if o["at"] == "on" else 0.05))), min(len(s) // 2, int(RATE * o["out"])); s[:a] *= np.linspace(0, 1, a)[:, None]; s[-b:] *= (np.linspace(1, 0, b) ** 1.6)[:, None]
    p = np.linspace(0.55 * o["sweep"], 0, len(s)) if o["sweep"] else np.full(len(s), pan * 0.6); m = s.mean(1, keepdims=True); s = 0.45 * s + 0.55 * m; ang = (p + 1) * np.pi / 4; s[:, 0] *= np.cos(ang) * 1.414; s[:, 1] *= np.sin(ang) * 1.414
    return s, int(pre * RATE)

def effects(name, job, clips):
    end = job["end"]; bus = np.zeros((int(end / FPS * RATE) + RATE, 2), np.float32); rng = np.random.default_rng(sum(map(ord, name))); turn = {}; log = []
    big = [(c["f"], NEAR[c["role"]]) for c in job["cues"] if c["role"] in NEAR]
    def put(s, pre, f):
        a = int(f / FPS * RATE) - pre; s = s[max(0, -a):]; a = max(0, a); s = s[: len(bus) - a]; bus[a: a + len(s)] += s
    last = {}
    for c in job["cues"]:
        r, f, g = c["role"], c["f"], c["gain"]
        if r in ("tick", "move", "away", "strip", "paper", "card") and any(abs(f - b) <= 2 for b, _ in big): g *= 0.5  # the landing has the moment
        if r in ("stamp", "slam") and f - last.get(r, -99) < 4: g *= 0.7
        last[r] = f
        if r == "likes":  # hearts tick faster and faster
            t = 0.0
            for i in range(40):
                t = c["len"] * (1 - (1 - i / 40) ** 1.7); s, p = layer(clips, L(2357 if i % 3 else 2358, -31 + i * 0.13, rate=0.9 + i * 0.018, len=0.14, out=0.05), g, rng.uniform(-0.5, 0.5), rng); put(s, p, f + t)
            continue
        if r == "typing": o = L(TYPE.get(name, 1386), -27, 0.3 if name == "xray" else float(rng.uniform(6.5, 8.5)), len=(c.get("len") or 26) / FPS, out=0.08); s, p = layer(clips, o, g, c["pan"], rng); put(s, p, f); continue
        if r == "count": o = dict(POOL[r][0][0]); o["rate"] = 1 + 0.07 * turn.get("count", 0); turn["count"] = turn.get("count", 0) + 1; s, p = layer(clips, o, g, c["pan"], rng); put(s, p, f); continue
        v = POOL[r]; k = turn.get(r, sum(map(ord, name)) % len(v)); turn[r] = k + 1
        for o in v[k % len(v)]: s, p = layer(clips, o, g, c["pan"], rng); put(s, p, f + o["put"])
        log.append((f, r))
    # one small room for all of it
    n = int(0.42 * RATE); t = np.arange(n) / RATE; ir = rng.standard_normal((n, 2)) * np.exp(-t / 0.075)[:, None]; ir[: int(0.006 * RATE)] = 0; ir = sosfiltfilt(butter(2, [350, 5200], "bp", fs=RATE, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); bus += (db(-17) * np.stack([fftconvolve(bus[:, c], ir[:, c])[: len(bus)] for c in (0, 1)], 1)).astype(np.float32)
    air = sosfiltfilt(butter(1, 7500, "hp", fs=RATE, output="sos"), bus, axis=0).astype(np.float32); return bus - air * (1 - db(-3))  # paper is sharp: a little less of its edge

def listed(p):
    """cues written by hand in voice/<name>.json, as role@frame, with *gain and xlength where wanted"""
    j = json.loads(p.read_text("utf-8")); out = []
    for q in j["cues"].split(): m = re.fullmatch(r"([a-z-]+)@([\d.]+)(?:\*([\d.]+))?(?:x(\d+))?", q); out.append(dict(role=m[1], f=float(m[2]), gain=float(m[3] or 1), pan=0.0, len=int(m[4]) if m[4] else None))
    return {"end": round(j["end"] * FPS), "cues": out}

def follow(v, up, down):
    """how much the voice is speaking, 0..1"""
    n = RATE // 200; e = np.sqrt((v[: len(v) // n * n].reshape(-1, n) ** 2).mean(1)); e = np.clip((20 * np.log10(e + 1e-6) + 42) / 16, 0, 1); o = np.zeros_like(e); x = 0.0; a, b = 1 - np.exp(-0.005 / up), 1 - np.exp(-0.005 / down)
    for i, q in enumerate(e): x += (q - x) * (a if q > x else b); o[i] = x
    return np.interp(np.arange(len(v)), np.arange(len(o)) * n + n / 2, o).astype(np.float32)

def lufs(p, af="anull"):
    t = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(p), "-af", f"{af},ebur128=peak=true", "-f", "null", "-"], stderr=subprocess.PIPE, check=True).stderr.decode("utf8", "ignore"); return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", t)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", t)[-1])

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("name"); p.add_argument("--sfx", required=True); p.add_argument("--film"); p.add_argument("--out"); p.add_argument("--voice", help="a voice track that is already evened out, or a video that has it"); p.add_argument("--fx", type=float, default=2.5, help="effects up or down, dB"); p.add_argument("--audio", action="store_true", help="only the sound track"); a = p.parse_args()
    D = ROOT / "out" / "voice" / a.name; hand = ROOT / "voice" / f"{a.name}.json"; job = listed(hand) if hand.exists() else json.loads((D / "cues.json").read_text()); end = job["end"] / FPS; bus = effects(a.name, job, Clips(a.sfx)) * db(a.fx)
    src = Path(a.voice) if a.voice else D / "voice.wav"; chain = "anull" if a.voice else "highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120"; tmp = D / "v.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", f"aresample={RATE},{chain}", "-vn", "-ac", "1", "-c:a", "pcm_f32le", str(tmp)], check=True)
    v, _ = sf.read(tmp, dtype="float32"); st = np.zeros((len(bus), 2), np.float32); m = min(len(v), len(bus)); st[:m] = v[:m, None]; sf.write(tmp, st, RATE, subtype="FLOAT"); st *= db(-15.0 - lufs(tmp)[0]); d = follow(st[:, 0], 0.02, 0.16)[:, None]
    # where a word and an effect meet, the effect gives way in the band of the consonants until the word is clear of it
    band = lambda x: sosfiltfilt(butter(2, [1000, 6000], "bp", fs=RATE, output="sos"), x, axis=0).astype(np.float32); mid, say = band(bus), band(st[:, 0]); k = RATE // 100; q = len(bus) // k * k; env = lambda x: np.sqrt((x[:q].reshape(-1, k) ** 2).mean(1)) + 1e-6
    word = maximum_filter1d(env(say), 7); hit = env(mid.mean(1)); room = np.clip(word * db(-7) / hit, db(-14), 1); talk = np.clip((20 * np.log10(word) + 52) / 10, 0, 1); room = 1 - (1 - room) * talk; room = gaussian_filter1d(minimum_filter1d(room, 3), 1.0); room = np.interp(np.arange(len(bus)), np.arange(len(room)) * k + k / 2, room).astype(np.float32)[:, None]
    fx = ((bus - mid) + mid * room) * db(-2 * d)
    mix = st + fx; n = int(end * RATE); mix, fx = mix[:n], fx[:n]; f = int(0.25 * RATE); mix[-f:] *= np.linspace(1, 0, f)[:, None]; fx[-f:] *= np.linspace(1, 0, f)[:, None]
    sf.write(D / "fx.wav", fx, RATE); sf.write(D / "vo.wav", st[:n], RATE); sf.write(tmp, mix, RATE, subtype="FLOAT"); lim = "alimiter=limit=0.8:level=0:attack=2:release=50"; af = f"volume={-14 - lufs(tmp)[0]:.2f}dB,{lim}"; af += f",volume={np.clip(-14 - lufs(tmp, af)[0], 0, 3):.2f}dB,{lim}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", af, "-ar", str(RATE), str(D / "mix.wav")], check=True); tmp.unlink(); print(a.name, "mix", lufs(D / "mix.wav"), "effects alone", lufs(D / "fx.wav"))
    if a.audio: return
    film = Path(a.film) if a.film else ROOT / "out" / f"{a.name}.mp4"; out = Path(a.out) if a.out else ROOT / "out" / f"{a.name}-final.mp4"
    rate = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=bit_rate", "-of", "csv=p=0", str(film)], stdout=subprocess.PIPE, check=True).stdout)
    # a master straight from the renderer is some 100 Mbit/s: made ready to upload; anything already compressed is copied as it is
    picture = ["-c:v", "copy"] if rate < 2e7 else ["-c:v", "libx264", "-preset", "medium", "-crf", "17", "-maxrate", "12M", "-bufsize", "20M", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(film), "-i", str(D / "mix.wav"), "-map", "0:v", "-map", "1:a", *picture, "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(out)], check=True); print(out)

if __name__ == "__main__": main()
