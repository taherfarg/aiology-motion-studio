"""Generate fictional presenter looks with Gemini image model.
usage: python3 gen_char.py [model] [ids...]"""
import sys, json, base64, urllib.request, pathlib, time
MODEL = sys.argv[1] if len(sys.argv) > 1 else 'gemini-3-pro-image'
OUT = pathlib.Path(__file__).parent / 'characters'
BASE = ("Vertical 9:16 photorealistic frame from a social-media talking-head ad, shot on an iPhone, "
        "natural soft daylight, shallow depth of field, real skin texture, no retouching. "
        "Medium-wide shot, the presenter sits and looks straight into the lens with a warm, confident half-smile, "
        "relaxed posture, hands resting naturally. The photo fills the entire frame edge to edge, no borders or blank bands. "
        "This is an entirely fictional, AI-generated person who must not resemble any real celebrity or public figure. "
        "No text, no logos, no watermarks anywhere in the image. ")
CHARS = {
 'A': "A fictional Egyptian woman around 28 with dark shoulder-length curly hair, light makeup, wearing a camel-coloured "
      "blazer over a white t-shirt, sitting in a cream boucle armchair inside a modern car showroom; a blurred white SUV "
      "and warm ceiling lights in the background.",
 'B': "A fictional Egyptian Arab man around 32 with warm olive-brown skin, dark brown eyes, black hair and a neatly trimmed short black beard, wearing a navy overshirt "
      "over a grey t-shirt, sitting on a wooden stool in a bright shipping-company office; through the large window behind "
      "him, out of focus, colourful stacked shipping containers and a port crane.",
 'C': "A fictional young woman around 30 wearing a beige satin hijab and a long sand-coloured blazer, sitting in a "
      "light-oak armchair in a bright minimalist studio with green plants and a small scale-model car on a side table, "
      "white walls, soft window light.",
}
ids = sys.argv[2:] or list(CHARS)
for k in ids:
    body = {"contents": [{"parts": [{"text": BASE + CHARS[k]}]}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "9:16"}}}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
        data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": "proxy-injected"})
    for attempt in range(4):
        try:
            r = json.load(urllib.request.urlopen(req, timeout=300)); break
        except urllib.error.HTTPError as e:
            print(k, e.code, e.read()[:300]); time.sleep(20)
    else:
        continue
    parts = r['candidates'][0]['content']['parts']
    img = [p for p in parts if 'inlineData' in p]
    if not img: print(k, 'no image', json.dumps(r)[:400]); continue
    ext = 'png' if 'png' in img[0]['inlineData']['mimeType'] else 'jpg'
    p = OUT / f'char-{k}.{ext}'; p.write_bytes(base64.b64decode(img[0]['inlineData']['data'])); print('wrote', p)
