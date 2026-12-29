"""Find every word of a script in a take, and lay the take out for a film.

    python voice/align.py <name> take.wav      writes out/voice/<name>/voice.wav (the lines, with even pauses)
                                               and src/films/series/timing/<name>.json (when each word is said, in seconds)

The picture of a series film is timed by that file, so a new take moves the picture with it.
Needs torch, torchaudio and transformers; the Arabic model (1.2 GB) comes from Hugging Face once, or give a folder in ALIGN_MODEL.
"""
import json, os, re, sys
from pathlib import Path
import numpy as np, soundfile as sf, torch, torchaudio
from transformers import Wav2Vec2FeatureExtractor, Wav2Vec2ForCTC

ROOT = Path(__file__).resolve().parent.parent
MODEL = os.environ.get("ALIGN_MODEL", "jonatasgrosman/wav2vec2-large-xlsr-53-arabic")
SPOKEN = {"AI": "ايه اي", "الـ": "ال"}  # how the Latin letters sound
LEAD, GAP, TAIL = 0.30, (0.16, 0.34), 1.35  # before the first word, between lines, after the last word

def sounds(word, vocab):
    w = SPOKEN.get(re.sub(r"[^\w]", "", word), word); w = re.sub(r"[\u064b-\u0652\u0640]", "", w)
    return [vocab[c] for c in w if c in vocab and re.match(r"\w", c)]

class Aligner:
    def __init__(self):
        src = MODEL if not Path(MODEL).exists() else str(Path(MODEL)); self.vocab = json.loads((Path(src) / "vocab.json").read_text("utf-8")) if Path(src).exists() else None
        if self.vocab is None:
            from huggingface_hub import hf_hub_download
            self.vocab = json.loads(Path(hf_hub_download(src, "vocab.json")).read_text("utf-8"))
        self.fx = Wav2Vec2FeatureExtractor.from_pretrained(src); self.net = Wav2Vec2ForCTC.from_pretrained(src).eval()
    def words(self, w, sr, lines):
        """[[(word, start, end, score)]] a line, in seconds of the take"""
        x = torchaudio.functional.resample(torch.from_numpy(w.astype(np.float32)), sr, 16000)
        with torch.inference_mode(): e = torch.log_softmax(self.net(self.fx(x.numpy(), sampling_rate=16000, return_tensors="pt").input_values).logits, -1)
        said = [[(t, sounds(t, self.vocab)) for t in l.split()] for l in lines]; flat = [c for l in said for _, k in l for c in k]; pad = self.vocab.get("<pad>", 0)
        path, score = torchaudio.functional.forced_align(e, torch.tensor([flat]), blank=pad); spans = torchaudio.functional.merge_tokens(path[0], score[0].exp(), blank=pad); sec = len(x) / 16000 / e.shape[1]; out, i = [], 0
        for l in said:
            row = []
            for t, k in l:
                if k: q = spans[i: i + len(k)]; i += len(k); row.append((t, q[0].start * sec, q[-1].end * sec, float(np.mean([s.score for s in q]))))
                else: row.append((t, row[-1][2] if row else 0, row[-1][2] if row else 0, 1.0))
            out.append(row)
        return out

def layout(w, sr, rows):
    """Cut the take between its lines where it is quietest, tidy the pauses. -> sound, [(line start, line end, words)]"""
    n = int(sr * 0.01); e = np.sqrt((w[: len(w) // n * n].reshape(-1, n) ** 2).mean(1)); floor = max(e.max() * 0.010, 1e-4); parts, out, t, cut = [np.zeros(int(LEAD * sr), np.float32)], [], LEAD, []
    for i, row in enumerate(rows):
        lo = int(rows[i - 1][-1][2] * 100) if i else 0; hi = int(rows[i + 1][0][1] * 100) if i + 1 < len(rows) else len(e)
        a = int(row[0][1] * 100)
        while a > lo and e[max(a - 1, 0)] > floor: a -= 1
        b = min(len(e) - 1, int(row[-1][2] * 100))
        while b < hi - 1 and e[b] > floor: b += 1
        if i + 1 < len(rows) and b >= hi - 1: b = lo2 = int(row[-1][2] * 100) + int(np.argmin(e[int(row[-1][2] * 100): hi + 1]))
        cut.append((max(0, a - 2), min(len(e), b + 4)))
    for i, (row, (a, b)) in enumerate(zip(rows, cut)):
        s = w[a * n: b * n].copy()
        if i + 1 < len(rows) and b > cut[i + 1][0]:  # two lines said without a breath: the first sound of the next one belongs to the next one only
            k = max(0, cut[i + 1][0] - a) * n; f = int(sr * 0.012); s[k - f: k] *= np.linspace(1, 0, f); s[k:] = 0
        f = min(len(s) // 2, int(sr * 0.012)); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
        out.append((t + 0.02, t + len(s) / sr - 0.04, [(q, round(t + max(0, x - a / 100), 3), round(t + max(0, y - a / 100), 3)) for q, x, y, _ in row])); parts.append(s); t += len(s) / sr
        rest = TAIL if i + 1 == len(rows) else float(np.clip(rows[i + 1][0][1] - row[-1][2], *GAP)); parts.append(np.zeros(int(rest * sr), np.float32)); t += int(rest * sr) / sr
    return np.concatenate(parts), out

def main():
    name, take = sys.argv[1], sys.argv[2]; lines = json.loads((ROOT / "voice" / "series" / f"{name}.json").read_text("utf-8"))["say"]; w, sr = sf.read(take, dtype="float32")
    rows = Aligner().words(w, sr, lines); save(name, w, sr, rows)

def save(name, w, sr, rows):
    s, at = layout(w, sr, rows); D = ROOT / "out" / "voice" / name; D.mkdir(parents=True, exist_ok=True); sf.write(D / "voice.wav", s, sr); end = int(np.ceil(len(s) / sr * 30 / 2) * 2)
    T = ROOT / "src" / "films" / "series" / "timing"; T.mkdir(parents=True, exist_ok=True)
    (T / f"{name}.json").write_text(json.dumps({"end": end, "lines": [{"at": round(a, 3), "end": round(b, 3), "words": [list(x) for x in q]} for a, b, q in at]}, ensure_ascii=False).replace('{"at"', '\n {"at"') + "\n", "utf-8"); print(name, f"{end / 30:.1f}s", "weakest words:", sorted((round(x[3], 2), x[0]) for r in rows for x in r)[:4])

if __name__ == "__main__": main()
