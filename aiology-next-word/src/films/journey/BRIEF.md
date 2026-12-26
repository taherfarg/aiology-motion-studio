# AIOLOGY: سؤالك للـ AI بيروح فين؟

Vertical explainer, 1080x1920, 30 fps, 42 s, **silent by request** (reading times, provisional if a voice is added).
Coloured grounds are requested for this film: every world owns one field of the AIOLOGY palette. The closing mark returns to white.

One lens, one idea: a question is sent, and the camera never cuts. It pulls out from the send button to the planet, dives through the sea, a cable, a data centre and a chip, and rushes all the way back with one word. At the end the whole film turns out to be inside the O of AIOLOGY.

| Frames | World | Field |
|---|---|---|
| 0-17 | send button, thumb, press | coral |
| 17-108 | room, building, Cairo, Earth: four whips under one still title | yellow, mint, orange, violet |
| 128-206 | the question becomes light and leaves Egypt | violet |
| 206-322 | under the sea, inside the cable | teal |
| 322-394 | the tunnel of light: about 200,000 km a second | coral |
| 394-484 | data centre, cut-open ground | yellow |
| 484-554 | hall of racks | lavender |
| 554-654 | board, the chip's lid lifts | mint |
| 654-846 | one operation, then thousands of cells, then one word | coral |
| 886-956 | the rush home, the word rides the lens | all of them |
| 956-1154 | the chat: the sum repeats inside the slot of every next word | coral, mint, lavender, yellow |
| 1168-1260 | AIOLOGY | white |

## How it is made
`engine.ts` draws everything as vectors on a 2D canvas: grain-stippled shading, springs, Arabic set word by word. `dive()` nests worlds inside each other and zooms in log space. `draw.ts` averages up to 26 instants per frame in light (55 % shutter) for real motion blur. No generated images, no footage.
Coastlines: Natural Earth (public domain) through `world-atlas` (ISC), projected with `d3-geo` (ISC).

## Accuracy
- "ممكن يعدّي من تحت البحر": the route depends on the service. A nearby data centre may answer with no sea crossing. The route and destination drawn are an example, not any company's.
- "حوالي 200 ألف كم في الثانية": light in glass fibre, about two thirds of its speed in a vacuum. The whole trip is slower: routers, queues and the computing itself.
- "كله ضرب وجمع": the bulk of the work is matrix multiplication and addition. Models also apply other simple functions. The numbers shown are illustrative, and each one is computed correctly.
- "مليارات المرات": order of magnitude for one word (token) in a large model. It varies a lot with the model.
- "والحسبة بتتعاد مع كل كلمة": text is produced token by token, and a token can be part of a word. The question makes the trip once; what repeats is the computing.
- A reply may also use many chips together, and some models run on the phone itself.
