"""Edit character C into a younger version (same fictional person's look, outfit, room and framing).
usage: python3 gen_young.py <tag> [extra prompt]"""
import sys, json, base64, urllib.request, pathlib
TAG = sys.argv[1]; EXTRA = sys.argv[2] if len(sys.argv) > 2 else ''
HERE = pathlib.Path(__file__).parent
P = ("Edit this photo: keep exactly the same framing, pose, beige satin hijab, sand-coloured blazer, armchair, plants, "
     "scale-model car and bright white room. Make the woman clearly younger, about 24 years old: fresh youthful face, "
     "smooth even skin with natural texture, no forehead lines, bright lively eyes, soft natural makeup, a friendly "
     "genuine smile. Photorealistic iPhone photo, crisp and sharp, soft daylight. She remains an entirely fictional "
     "AI-generated person who does not resemble any real celebrity or public figure. No text, no logos. " + EXTRA)
img = base64.b64encode((HERE / 'characters' / 'char-C.jpg').read_bytes()).decode()
body = {"contents": [{"parts": [{"inlineData": {"mimeType": "image/jpeg", "data": img}}, {"text": P}]}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "9:16", "imageSize": "2K"}}}
req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent",
                             json.dumps(body).encode(), {"Content-Type": "application/json", "x-goog-api-key": "proxy-injected"})
r = json.load(urllib.request.urlopen(req, timeout=300))
part = [p for p in r['candidates'][0]['content']['parts'] if 'inlineData' in p][0]['inlineData']
out = HERE / 'characters' / f'char-{TAG}.jpg'
from PIL import Image; import io
Image.open(io.BytesIO(base64.b64decode(part['data']))).convert('RGB').save(out, quality=94); print('wrote', out)
