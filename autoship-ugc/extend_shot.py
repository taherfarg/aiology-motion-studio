"""Continue a presenter clip with Gemini Omni's 'extend' task, so she keeps the same voice across the whole film.
usage: python3 extend_shot.py <in.mp4> <out.mp4> <seconds> <prompt>"""
import sys, json, base64, urllib.request, time, pathlib
src, dst, secs, prompt = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
API = "https://generativelanguage.googleapis.com/v1beta/interactions"
H = {"Content-Type": "application/json", "x-goog-api-key": "proxy-injected"}
def call(url, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, headers=H)
    try: return json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e: print('HTTP', e.code, e.read().decode()[:1500]); sys.exit(1)
STYLE = ("Continue this exact video seamlessly: same woman, same voice, same Egyptian Cairene accent, same room, same light, "
         "same handheld framing, no cuts, no music, no on-screen text, clean quiet room tone. ")
body = {"model": "gemini-omni-1.2-flash", "background": True,
        "input": [{"type": "video", "mime_type": "video/mp4", "data": base64.b64encode(pathlib.Path(src).read_bytes()).decode()},
                  {"type": "text", "text": STYLE + prompt}],
        "response_modalities": ["video"], "generation_config": {"video_config": {"task": "extend"}},
        "response_format": {"type": "video", "duration": f"{secs}s", "resolution": "720p", "delivery": "inline"}}
t = time.time(); r = call(API, body); iid = r.get('id'); print('id', iid, r.get('status'), flush=True)
while r.get('status') not in ('completed', 'failed', 'cancelled', 'incomplete'):
    time.sleep(10); r = call(f"{API}/{iid}"); print('%4.0fs' % (time.time() - t), r.get('status'), flush=True)
n = 0
def walk(o):
    global n
    if isinstance(o, dict):
        if o.get('type') == 'video' and o.get('data'):
            pathlib.Path(dst).write_bytes(base64.b64decode(o['data'])); o['data'] = '<b64>'; n += 1; print('wrote', dst)
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk([st for st in r.get('steps', []) if st.get('type') != 'user_input']); pathlib.Path(dst).with_suffix('.json').write_text(json.dumps(r, ensure_ascii=False, indent=1))
print('usage', json.dumps(r.get('usage', {}).get('output_tokens_by_modality')))
if not n: print(r.get('status'), r.get('errors'))
