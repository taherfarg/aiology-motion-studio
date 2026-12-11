"""Generate one talking-head shot with Gemini Omni (image-to-video).
usage: python3 gen_shot.py <shot#> [model] [char]"""
import sys, json, base64, urllib.request, pathlib, time
HERE = pathlib.Path(__file__).parent
SHOT = int(sys.argv[1]); MODEL = sys.argv[2] if len(sys.argv) > 2 else 'gemini-omni-1.2-flash'
CHAR = sys.argv[3] if len(sys.argv) > 3 else 'C'
AUDIO = sys.argv[4] if len(sys.argv) > 4 else None   # drive lip-sync from this wav
import os
TASK = os.environ.get('TASK', 'image_to_video') or None
TAG = '-' + pathlib.Path(AUDIO).stem if AUDIO else ''
BASE = ("Vertical 9:16 handheld iPhone talking-head video, same person, same outfit and same room as the "
        "reference image, which is the first frame. The presenter speaks directly to the camera in natural Egyptian "
        "Arabic (Cairene dialect), warm and conversational, slight hand gestures, subtle natural head movement, "
        "realistic lip-sync. Soft daylight, tiny handheld sway, no cuts, no on-screen text, no subtitles, no music, "
        "clean quiet room tone. ")
LINES = {
 1: 'She leans in slightly with a curious tone and says: "عربيتك في دبي وعايز تشحنها لبلدك؟ ومش عارف تبدأ منين؟" Slow push-in.',
 2: 'A light knowing laugh, she counts on her fingers and says: "ورق، وحاويات، وأسعار مش واضحة… أنا كنت كده بالظبط، لحد ما جربت أوتوشيب."',
 3: 'Relaxed and explaining, she glances to the side as if at a phone and says: "من التطبيق بتختار عربيتك، والخدمة اللي تناسبك… وعرض السعر بيوصلك جاهز."',
 4: 'With a confident nod she says: "ترفع ورقك من الموبايل، وتتابع شحنتك خطوة بخطوة لحد ما تستلمها."',
 5: 'With a big warm smile to camera she says: "نزّل أوتوشيب… واشحن عربيتك وانت مطمّن." then holds the smile.',
 # voice-only takes for the middle voice-over (only the audio is used): same voice as shots 1/5, one line each
 12: 'After half a second she says once, clearly and warmly, in the same voice: "مع أوتوشيب… كل حاجة بقت من موبايلك." then smiles silently.',
 13: 'After half a second she says once, clearly, naturally paced, in the same voice: "تختار عربيتك، والخدمة اللي تناسبك… وعرض السعر بيوصلك جاهز." then smiles silently.',
 14: 'After half a second she says once, lightly and confidently, in the same voice: "ترفع ورقك في ثواني…" then smiles silently and nods.',
 # 15 s takes: the whole voice-over from two generations (one voice per take; the film uses picture only for lines 1 and 6)
 21: ('She leans in slightly with a curious tone and says: "عربيتك في دبي وعايز تشحنها لبلدك؟ ومش عارف تبدأ منين؟" '
      'then a short pause, and continuing warmly in the same voice: "مع أوتوشيب… كل حاجة بقت من موبايلك." '
      'then: "تختار عربيتك، والخدمة اللي تناسبك… وعرض السعر بيوصلك جاهز." Natural pace with small pauses between sentences.'),
 22: ('Warm and confident, she says: "ترفع ورقك في ثواني…" then a short pause, then: "وتتابع شحنتك خطوة بخطوة… من دبي، لحد باب بيتك." '
      'then a short pause, and with a big warm smile to camera: "نزّل أوتوشيب… واشحن عربيتك وانت مطمّن." then holds the smile.'),
 15: 'After half a second she says once, warmly, naturally paced, in the same voice: "وتتابع شحنتك خطوة بخطوة… من دبي، لحد باب بيتك." then smiles silently.',
}
AUDIO_NOTE = ("Use the attached audio as the exact soundtrack of the video: the presenter speaks precisely these words with "
  "frame-accurate lip-sync to that audio, same timing, starting when the speech starts and closing her mouth during the silences. "
  "Do not add any other voice, music or sound. ")
API = "https://generativelanguage.googleapis.com/v1beta/interactions"
H = {"Content-Type": "application/json", "x-goog-api-key": "proxy-injected"}
def call(url, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, headers=H)
    try: return json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e: print('HTTP', e.code, e.read().decode()[:2000]); sys.exit(1)
img = (HERE / 'characters' / f'char-{CHAR}.jpg').read_bytes()
body = {"model": MODEL, "background": True,
        "input": [{"type": "image", "mime_type": "image/jpeg", "data": base64.b64encode(img).decode()}]
                 + ([{"type": "audio", "mime_type": "audio/mpeg" if AUDIO.endswith(".mp3") else "audio/wav", "data": base64.b64encode(pathlib.Path(AUDIO).read_bytes()).decode()}] if AUDIO else [])
                 + [{"type": "text", "text": (AUDIO_NOTE if AUDIO else '') + BASE + LINES[SHOT]}],
        "response_modalities": ["video"],
        **({"generation_config": {"video_config": {"task": TASK}}} if TASK else {}),
        "response_format": {"type": "video", "aspect_ratio": "9:16", "duration": os.environ.get("DUR", "8s"),
                            "resolution": os.environ.get("RES", "720p"), "delivery": "inline"}}
t = time.time(); r = call(API, body); iid = r.get('id'); print('id', iid, r.get('status'))
while r.get('status') not in ('completed', 'failed', 'cancelled', 'incomplete'):
    time.sleep(10); r = call(f"{API}/{iid}"); print('%4.0fs' % (time.time()-t), r.get('status'), flush=True)
out = HERE / 'shots'; out.mkdir(exist_ok=True); n = 0
def walk(o):
    global n
    if isinstance(o, dict):
        if o.get('type') == 'video' and (o.get('data') or o.get('uri')):
            f = out / f'shot-{SHOT}-{CHAR}{TAG}.mp4'
            if o.get('data'):
                f.write_bytes(base64.b64decode(o['data'])); o['data'] = '<b64 %d>' % len(o['data'])
            else:
                u = o['uri']; print('uri', u)
                dl = urllib.request.Request(u + ('&' if '?' in u else '?') + 'alt=media', headers=H)
                f.write_bytes(urllib.request.urlopen(dl, timeout=300).read())
            print('wrote', f); n += 1
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(r)
(out / f'shot-{SHOT}-{CHAR}{TAG}.json').write_text(json.dumps(r, ensure_ascii=False, indent=1))
print('usage', json.dumps(r.get('usage'), indent=1))
if not n: print(json.dumps(r, ensure_ascii=False)[:3000])
