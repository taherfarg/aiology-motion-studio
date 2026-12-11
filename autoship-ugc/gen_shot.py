"""Generate one talking-head shot with Gemini Omni (image-to-video).
usage: python3 gen_shot.py <shot#> [model] [char]"""
import sys, json, base64, urllib.request, pathlib, time
HERE = pathlib.Path(__file__).parent
SHOT = int(sys.argv[1]); MODEL = sys.argv[2] if len(sys.argv) > 2 else 'gemini-omni-1.2-flash'
CHAR = sys.argv[3] if len(sys.argv) > 3 else 'C'
BASE = ("Vertical 9:16 handheld iPhone talking-head video, 8 seconds, same person, same outfit and same room as the "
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
}
API = "https://generativelanguage.googleapis.com/v1beta/interactions"
H = {"Content-Type": "application/json", "x-goog-api-key": "proxy-injected"}
def call(url, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, headers=H)
    try: return json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e: print('HTTP', e.code, e.read().decode()[:2000]); sys.exit(1)
img = (HERE / 'characters' / f'char-{CHAR}.jpg').read_bytes()
body = {"model": MODEL, "background": True,
        "input": [{"type": "image", "mime_type": "image/jpeg", "data": base64.b64encode(img).decode()},
                  {"type": "text", "text": BASE + LINES[SHOT]}],
        "response_modalities": ["video"],
        "generation_config": {"video_config": {"task": "image_to_video"}},
        "response_format": {"type": "video", "aspect_ratio": "9:16", "duration": "8s",
                            "resolution": "720p", "delivery": "inline"}}
t = time.time(); r = call(API, body); iid = r.get('id'); print('id', iid, r.get('status'))
while r.get('status') not in ('completed', 'failed', 'cancelled', 'incomplete'):
    time.sleep(10); r = call(f"{API}/{iid}"); print('%4.0fs' % (time.time()-t), r.get('status'), flush=True)
out = HERE / 'shots'; out.mkdir(exist_ok=True); n = 0
def walk(o):
    global n
    if isinstance(o, dict):
        if o.get('type') == 'video' and (o.get('data') or o.get('uri')):
            f = out / f'shot-{SHOT}-{CHAR}.mp4'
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
(out / f'shot-{SHOT}-{CHAR}.json').write_text(json.dumps(r, ensure_ascii=False, indent=1))
print('usage', json.dumps(r.get('usage'), indent=1))
if not n: print(json.dumps(r, ensure_ascii=False)[:3000])
