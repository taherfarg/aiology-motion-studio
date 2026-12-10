# Autoship flyover

A vertical (1080×1920, 9:16) 14.5 s, 60 fps camera flight over the captured autoship.ae landing page. It runs in four phases:

1. **Glide** (0–7.3 s): the camera holds a 40° tilt. Cards, photos, chips and phones lift off the page in right-to-left order and cast soft shadows.
2. **Rise** (7.3–9.25 s): the camera slows at the footer, tilts to overhead and pulls back until the whole page fits the frame.
3. **Dive** (9.47–9.97 s): the camera zooms into the hero. A rounded-rect mask shrinks onto the hero and everything outside it fades.
4. **End card** (9.97–14.5 s): the hero is framed with the white logo above it and the two-part closing line below it.

| File | Role |
|---|---|
| `capture.mjs` | Captures the page with the lifted pieces hidden (`capture/strip-*.png`), each piece alone (`capture/pieces/`), and their positions (`capture/layers.json`). |
| `camera.js` | Defines the one camera curve that the whole film uses. |
| `check.mjs` | Checks the camera numbers: glide monotonic, page bottom pinned 42 px from the frame bottom, hero top at 690 px, hero 1000 px wide. |
| `film.html` | WebGL2 renderer: page and pieces, shadows, motion-blur accumulation, 40-tap golden-angle depth of field, mask, overlay. |
| `render.mjs` | Headless Chromium driver. Renders review stills or the full H.264 MP4. |
| `closing.json` | Optional: `{ "line1": "...", "line2": "..." }`. Overrides the placeholder closing line. |

```sh
node check.mjs
node render.mjs stills 0,1.6,2.5,5,6.5,9.3,11   # -> out/still-*.png
node render.mjs film                             # -> out/autoship-flyover.mp4
```

Rendering uses SwiftShader, Chromium's CPU WebGL. The number of motion-blur subframes adapts to screen speed, up to 16 per frame. Depth of field is applied once per frame, after accumulation.
