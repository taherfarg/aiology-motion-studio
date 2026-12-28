# xray: five things never to type into an AI

AIOLOGY, vertical, silent, 36 s. 1080 x 1920, 30 fps, 120 BPM grid (a beat is 15 frames), 1080 frames.

**Idea.** Your message is a suitcase. Before you send it, put it through the scanner. Everything in the film is seen the way an airport X-ray sees it, so you look straight through the hand, the phone and the bag to the thing that should not be there.

| frames | what happens |
| --- | --- |
| 0-90 | A beam is already crossing the picture. On one side a black hand with a black phone, on the other its bones, its battery and what it is typing: a password. |
| 90-180 | The message is a suitcase. It comes through the lead curtain; the camera drops into it, down to the padlock, without a cut. |
| 180-480 | Password, ID number, card number, work secrets, medical reports. Two seconds each, one camera move from thing to thing, each caught and turned red. |
| 480-690 | Why: what you write may be stored, a person may review it, a new model may learn from it. The bags become the letters AI. |
| 690-900 | What to do: take out names and numbers, turn training off, use a temporary chat. |
| 900-975 | Through. |
| 975-1080 | The mark, scanned, then solid. |

**Layout.** Every word sits inside x 60-960, y 108-1600 px, clear of TikTok's buttons and caption. Engine units: x -480..420, y -852..640.

**How the picture is made.** No stock, no generated images. Every object is a closed solid modelled in code. Each surface adds or takes away its distance to the lens, so what is left at a pixel is the exact thickness of each material along that line of sight; four sums (organic, light mineral, metal, forbidden) go through Beer-Lambert absorption into scanner colours. On white the scan multiplies what is under it, on black it glows. Depth has a dense slab, so the camera can fly through things.

- `ray.ts` the scanner, `stuff.ts` densities, `geo.ts` solids
- `body.ts` hand, bones and watch, `phone.ts`, `things.ts` everything in the bag, `ink.ts` what is printed on it
- `type.ts` words, signs, brackets, the beam; `draw.ts` the film; `time.ts` the grid

**What it claims, and where that comes from** (read 28 December 2026)

- People may review some chats, and Google asks users not to enter confidential information: Gemini Apps Privacy Hub, support.google.com/gemini/answer/13594961
- "Improve the model for everyone" can be switched off; temporary chats are not used for training and are deleted after a period: OpenAI Data Controls FAQ, help.openai.com/en/articles/7730893-data-controls-faq
- It differs by company and by setting, so the film says "may" and carries "depending on the company and your settings" through the whole passage.

All documents are invented: zeros for numbers, a made-up name, no real bank, country or brand.

**Rebuild.** `node scripts/render-film.mjs xray 4`

**Type.** Almarai (Boutros, SIL OFL 1.1); Cairo for the mark (SIL OFL 1.1).
