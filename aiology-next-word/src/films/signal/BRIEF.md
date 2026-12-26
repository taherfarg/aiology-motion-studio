# AIOLOGY: أسيب شغلي؟ (the grown-up cut of the journey)

Vertical, 1080x1920, 30 fps, 37.3 s, **silent by request**. Replaces the illustrated look of `journey`, which read as a children's drawing.
Direction: solid worlds under real light, one deep colour each, no characters, no illustration. Coloured grounds are requested; the closing mark returns to white.

A person asks an AI whether to quit their job. The question travels to the machines that answer it, one multiplication at a time, and the answer lands on the point: the AI calculates, the decision is yours.

| Frames | World | Words on screen |
|---|---|---|
| 0-126 | phone; the blocks around it turn out to be a city | أسيب شغلي؟ / سؤالك راح فين؟ |
| 117-214 | the planet, light leaves Egypt | ممكن يعدّي قارات |
| 211-306 | strands of glass, then inside one | نور جوّه شعرة إزاز |
| 298-392 | data hall, aisle to horizon | آلاف الأجهزة |
| 385-500 | circuit board, the die | وشرايح بتحسب |
| 495-716 | 0.8 x 0.3 = 0.24, a sea of blocks, one word | ضرب وجمع. بس. / مليارات المرات / عشان كلمة واحدة |
| 716-782 | the way back through every world | |
| 782-906 | the answer, a flash of computing before each word | وبيعيدها مع كل كلمة / احسبها الأول، والقرار ليك. |
| 906-1016 | the point, as solid type | الـ AI بيحسب. والقرار ليك. |
| 1016-1120 | AIOLOGY | الذكاء الاصطناعي ببساطة |

## How it is made
All geometry, light and motion is code (three.js, own shaders in `gl.ts`). No generated images, no footage, no stock models.
Every frame averages 16 to 32 instants, each with its own time, lens point and light direction: that one loop gives motion blur, depth of field, soft shadows and ambient occlusion. Arabic is shaped by the browser, then traced and extruded (`words.ts`).
Render: `node scripts/render-film.mjs signal 4` (restartable segments in `out/signal/`, then `out/signal.mp4`).
Coastlines: Natural Earth (public domain) through `world-atlas` (ISC). City lights sit at real city positions; their size is illustrative.

## Accuracy
- "ممكن يعدّي قارات": the route depends on the service. The destination drawn is an example, not any company's.
- "ضرب وجمع. بس.": a deliberate simplification. Nearly all the work is matrix multiplication and addition; models also apply a few simple functions. The one sum shown is correct.
- "مليارات المرات": order of magnitude for one word (token) in a large model.
- "وبيعيدها مع كل كلمة": text is produced token by token; a token can be part of a word. The computing repeats, not the trip.
- The board, chip and hall are original designs, not a real product.
