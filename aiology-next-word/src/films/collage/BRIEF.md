# اسأل صح (Ask it right)

Vertical AIOLOGY film. 1080 × 1920, 30 fps, 1080 frames (36 s), silent. Egyptian Arabic. Editorial paper collage: black and white photo cut-outs, cream paper, red and black ink, halftone, torn labels, one giant word per poster.

**Idea.** A bad answer from an AI usually starts with a short question. Four things fix it: the role, the goal, an example, the limits. The film writes one real question with them, ready to screenshot.

**Grid.** 120 BPM: one beat is 15 frames, every cut and hit lands on a beat or half beat, so any 120 BPM track fits from frame 0.

| Frames | Poster | Words |
|---|---|---|
| 0–75 | Crumpled paper | إجابة الـ AI وحشة؟ |
| 75–150 | A ringing telephone | غالبًا السؤال ناقص. |
| 150–225 | Plaster head, a strip over its eyes | هو مش بيقرا أفكارك. |
| 225–285 | A hand counts to four | قبل ما تسأل: 4 حاجات |
| 285–375 | Chess | 1 الدور: إنت خبير ميزانية بيت. |
| 375–465 | A dart hits the centre | 2 الهدف: عايز أوفّر 1000 جنيه في الشهر. |
| 465–555 | A camera prints the sample | 3 المثال: زي كده، مواصلات 300 جنيه |
| 555–645 | Tape measure | 4 الحدود: 4 بنود بس. ولو ناقصك حاجة اسألني. |
| 645–795 | The four labels on one sheet | سؤال كامل. |
| 795–915 | A phone with the plan: 300 + 400 + 150 + 150 = 1000 | نفس الـ AI، إجابة تانية. |
| 915–990 | Megaphone | لحد بيقول الـ AI وحش: ابعتها. |
| 990–1080 | Every cut-out around the mark | AIOLOGY / الذكاء الاصطناعي ببساطة |

**Safe area.** Every word to be read sits inside 60–960 × 108–1600 px, clear of what TikTok, Reels and Shorts lay over a video (`SAFE` in `posters.ts`). The foot of the page under it is only decoration.

## Accuracy

- «غالبًا» is deliberate: a clear request helps a lot, but models also make mistakes on good questions.
- Asking the model to say when information is missing makes it more likely to ask; it is not a guarantee.
- The budget is an invented example and is labelled «مثال للتوضيح» on the phone.

## Build

- `posters.ts` the twelve sheets, `draw.ts` camera and shutter, `time.ts` the grid, `stock.ts` fonts and photographs. It uses the compositor in `../lie/engine.ts`.
- Render: `node scripts/render-film.mjs collage 4` (restartable), then a two-pass export to `export/aiology-ask-posters-silent.mp4`.

## Credits

Photographs from Pexels (Pexels License: free to use and edit, credit not required), background removed, black and white, in `public/collage/`. Photo numbers: ball 845246, phone 13533950, bust 8443455, hand 8058729, chess 129742, camera 30469936, tape 3143082, cell 30909364, horn 8846035, dart 226569, board 10680031, paper 28380286. The dartboard was repaired sector by sector; the phone's screen is drawn.

Alexandria and Cairo variable fonts, SIL Open Font License 1.1.
