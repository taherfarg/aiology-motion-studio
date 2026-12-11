"""Generate the people-free asset set for the final film with Nano Banana Pro.
usage: python3 gen_assets.py [names...]   (default: all missing)"""
import sys, json, base64, urllib.request, pathlib, time
HERE = pathlib.Path(__file__).parent; OUT = HERE / 'assets'
MODEL = 'gemini-3-pro-image'
STYLE = ("Premium cinematic commercial photograph, photorealistic, shot on a full-frame camera, clean composition, "
         "cool navy-blue and warm amber colour grade. ABSOLUTELY NO PEOPLE, no hands, no silhouettes of people. "
         "No text, no logos, no brand badges or emblems on any vehicle, no readable number plates, no watermark. ")
CAR = ("a sleek white mid-size SUV of a generic, invented design that does not resemble any real manufacturer's model: "
       "smooth closed grille panel, thin full-width LED light bar, flush door handles, black roof, no emblem at all")
A = {  # name: (aspect, prompt, [reference asset names])
 'car-port':     ('9:16', f"{CAR} parked on the quay of a large Dubai container port at golden hour, gantry cranes and stacked containers behind, Dubai skyline faint on the horizon, low three-quarter front angle, wet reflective concrete.", []),
 'container-in': ('9:16', f"View from the open doors of a 40-foot shipping container: {CAR} — the same car as the reference — sits inside, wheels secured with yellow ratchet straps, warm light spilling in, corrugated steel walls.", ['car-port']),
 'crane-lift':   ('9:16', "A closed navy-blue 40-foot shipping container being lifted by a port gantry crane at blue hour, looking up from below, dramatic sky, port lights.", []),
 'ship-sea':     ('9:16', "Top-down drone shot of a large container ship sailing across deep blue open sea, long white wake, colourful containers on deck, ship fills the lower two thirds diagonally.", []),
 'port-arrive':  ('9:16', "A container port at sunrise, a container ship moored at the berth, cranes unloading, calm water, soft pink and gold light, wide establishing shot.", []),
 'delivered':    ('9:16', f"{CAR} — the same car as the reference — parked in the driveway of a modern warm-white villa at golden hour, a car key fob resting on a small leather tray on a low wall in the sharp foreground, the car softly out of focus.", ['car-port']),
 'veh-suv':      ('1:1', f"{CAR} — the same car as the reference — three-quarter front view, isolated on a perfectly clean plain warm off-white #F4F1EC seamless studio background, crisp, no haze or fog, soft contact shadow, product shot.", ['car-port']),
 'docs':         ('9:16', "Top-down flat lay on a warm beige desk: a closed dark-green generic passport with no emblem, a plain vehicle registration card, a folded invoice sheet and a car key, all text blurred and illegible, soft daylight, lots of empty space.", []),
}
names = sys.argv[1:] or [n for n in A if not (OUT / f'{n}.jpg').exists() and not (OUT / f'{n}.png').exists()]
for n in names:
    ar, prompt, refs = A[n]
    parts = []
    for rf in refs:
        f = next(OUT.glob(rf + '.*'))
        parts.append({"inlineData": {"mimeType": "image/jpeg" if f.suffix == '.jpg' else 'image/png', "data": base64.b64encode(f.read_bytes()).decode()}})
    parts.append({"text": (prompt[8:] + ' No people. No text.') if prompt.startswith('GRAPHIC:') else STYLE + prompt})
    body = {"contents": [{"parts": parts}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": ar, "imageSize": "2K"}}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
          data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": "proxy-injected"})
    for _ in range(4):
        try: r = json.load(urllib.request.urlopen(req, timeout=300)); break
        except urllib.error.HTTPError as e: print(n, e.code, e.read()[:300]); time.sleep(20)
    else: continue
    img = [p for p in r['candidates'][0]['content']['parts'] if 'inlineData' in p]
    if not img: print(n, 'no image', json.dumps(r)[:300]); continue
    ext = 'png' if 'png' in img[0]['inlineData']['mimeType'] else 'jpg'
    (OUT / f'{n}.{ext}').write_bytes(base64.b64decode(img[0]['inlineData']['data'])); print('wrote', n, ext, flush=True)
