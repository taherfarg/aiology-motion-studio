"""Speak a film's lines in your own cloned voice with voicetut-tts, and lay them on the film.

Run it with the Python that has voicetut-tts installed (its venv):

    python voice/speak.py xray --ref my_voice.wav --ref-text "the exact words said in my_voice.wav"
    python voice/speak.py ask  --ref my_voice.wav --ref-text "..."

Writes out/voice/<name>/01.wav.. (one a line, kept so only changed lines are spoken again) and out/<name>-voice.mp4.
--mix only lays down wavs that are already there. --redo 3,7 speaks those lines again, for another take.
Your recording and the takes stay on this computer: out/ and *.wav here are never committed.
"""
import argparse, hashlib, json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
RATE, FASTEST = 48000, 1.3

def trim(w, sr):
    """Cut the silence round a take, leaving a breath, and the soft end of the last word."""
    w = np.asarray(w, dtype=np.float32).squeeze()
    if w.ndim > 1: w = w.mean(axis=int(w.shape[0] > w.shape[1]))
    n = max(1, int(sr * 0.01)); m = len(w) // n
    if not m: return w
    e = np.sqrt((w[: m * n].reshape(m, n) ** 2).mean(1)); on = np.flatnonzero(e > max(e.max() * 0.008, 1e-4))
    return w[max(0, (on[0] - 3) * n): (on[-1] + 7) * n] if len(on) else w

def speak(tts, line, voice, path, steps):
    """One line. Spoken naturally first; if that overruns its place in the film, asked again at the length it has."""
    room = line["until"] - line["at"]; sr = tts.sampling_rate; pace = line.get("pace", 1.0)
    w = trim(tts.synthesize(line["say"], num_step=steps, speed=pace, **voice), sr); n = len(w) / sr
    if n > room:
        rate = n / room
        if rate > FASTEST: print(f"  ! «{line['say']}» needs {n:.1f}s and has {room:.1f}s: shorten it for a natural read", flush=True)
        w = trim(tts.synthesize(line["say"], num_step=steps, speed=pace * min(rate * 1.03, FASTEST * 1.1), **voice), sr); n = len(w) / sr
    sf.write(path, w, sr); return n, room

def mix(film, lines, wavs, out, end):
    """Each take at its time, evened out, to -14 LUFS / -1.5 dBTP, on the untouched picture."""
    track = np.zeros(int(end * RATE) + 1, dtype=np.float32); tmp = out.with_suffix(".voice.wav")
    for line, p in zip(lines, wavs):
        room = line["until"] - line["at"]; info = sf.info(str(p)); k = max(1.0, info.duration / room); src = str(p)
        fit = f"atempo={k:.4f}," if k > 1.005 else ""  # the last few per cent, pitch kept
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-af", f"{fit}aresample={RATE}", "-ac", "1", "-f", "f32le", "-"], stdout=subprocess.PIPE, check=True).stdout
        w = np.frombuffer(raw, np.float32).copy(); rms = np.sqrt((w ** 2).mean()) or 1.0; w *= 0.1 / rms
        f = min(len(w) // 2, int(RATE * 0.008)); w[:f] *= np.linspace(0, 1, f); w[-f:] *= np.linspace(1, 0, f)
        a = int(line["at"] * RATE); w = w[: len(track) - a]; track[a: a + len(w)] += w
    peak = np.abs(track).max() or 1.0; sf.write(tmp, track * (0.9 / peak if peak > 0.9 else 1), RATE, subtype="FLOAT")
    chain = "pan=stereo|c0=c0|c1=c0,highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120"; level = lambda af: float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(tmp), "-af", f"{af},ebur128", "-f", "null", "-"], stderr=subprocess.PIPE, check=True).stderr.decode("utf8", "ignore"))[-1])
    af = f"{chain},volume={-14 - level(chain):.2f}dB,alimiter=limit=0.8:level=0:attack=3:release=60"; af += f",volume={max(0.0, min(3.0, -14 - level(af))):.2f}dB,alimiter=limit=0.8:level=0"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(film), "-i", str(tmp), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", f"{af},aresample={RATE}", "-c:a", "aac", "-b:a", "192k", "-t", str(end), "-movflags", "+faststart", str(out)], check=True); tmp.unlink()

def main():
    for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8", errors="replace")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("name", help="xray, ask, or a path to your own lines.json"); p.add_argument("--ref", help="your voice: a clean 5-15 s recording"); p.add_argument("--ref-text", help="exactly what is said in it (or a .txt file)")
    p.add_argument("--speaker", help="a built-in voice instead of yours"); p.add_argument("--model", default=None, help="checkpoint folder or Hugging Face id"); p.add_argument("--device"); p.add_argument("--film", help="another silent video to lay the voice on")
    p.add_argument("--steps", type=int, default=48); p.add_argument("--redo", default=""); p.add_argument("--mix", action="store_true"); a = p.parse_args()
    src = Path(a.name) if a.name.endswith(".json") else ROOT / "voice" / f"{a.name}.json"; job = json.loads(src.read_text("utf-8-sig")); name, lines = src.stem, job["lines"]
    film = Path(a.film) if a.film else ROOT / job["film"]; D = ROOT / "out" / "voice" / name; D.mkdir(parents=True, exist_ok=True); wavs = [D / f"{i + 1:02d}.wav" for i in range(len(lines))]
    if not film.exists(): sys.exit(f"no film at {film}")
    if not a.mix:
        if not (a.ref or a.speaker): p.error("--ref my_voice.wav (your voice) or --speaker NAME")
        text = Path(a.ref_text).read_text("utf-8-sig").strip() if a.ref_text and a.ref_text.endswith(".txt") else a.ref_text
        voice = {"speaker": a.speaker} if a.speaker else {"ref_audio": str(Path(a.ref).resolve()), "ref_text": text}
        who = a.speaker or hashlib.sha1(Path(a.ref).read_bytes()).hexdigest(); redo = {int(x) for x in a.redo.split(",") if x.strip()}
        seen = D / "takes.json"; had = json.loads(seen.read_text("utf-8")) if seen.exists() else {}
        keys = [hashlib.sha1(json.dumps([l["say"], l.get("pace", 1.0), round(l["until"] - l["at"], 3), who, text, a.model, a.steps], ensure_ascii=False).encode()).hexdigest() for l in lines]
        todo = [i for i in range(len(lines)) if i + 1 in redo or had.get(wavs[i].name) != keys[i] or not wavs[i].exists()]
        if todo:
            import torch
            from voicetut_tts import DEFAULT_REPO, VoiceTutTTS
            cuda = torch.cuda.is_available() if a.device is None else a.device.startswith("cuda")
            tts = VoiceTutTTS.from_pretrained(a.model or DEFAULT_REPO, device=a.device, dtype="float16" if cuda else "float32")
            tts.add_lexicon(job.get("lexicon", {}))
            for i in todo:
                n, room = speak(tts, lines[i], voice, wavs[i], a.steps); had[wavs[i].name] = keys[i]; seen.write_text(json.dumps(had), "utf-8"); print(f"{i + 1:2d}/{len(lines)}  {n:.2f}s of {room:.2f}s  {lines[i]['say']}", flush=True)
    gone = [w.name for w in wavs if not w.exists()]
    if gone: sys.exit(f"missing takes in {D}: {', '.join(gone)}")
    out = ROOT / "out" / f"{name}-voice.mp4"; mix(film, lines, wavs, out, job["end"]); print(f"\n{out}")

if __name__ == "__main__": main()
