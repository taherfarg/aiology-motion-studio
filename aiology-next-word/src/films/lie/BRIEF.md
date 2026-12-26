# واحدة فيهم كدب (One of these is a lie)

Vertical AIOLOGY film. 1080 × 1920, 30 fps, 1086 frames (36.2 s), silent. Egyptian Arabic. For adults: type, colour fields, interface parts and one camera; no illustration, no characters, no generated images.

**Idea.** The viewer plays first: two AI answers, one is false, three seconds. The film then uses that same false sentence to show why a language model can be wrong with full confidence, and what to do about it.

| Frames | Picture | Words |
|---|---|---|
| 0–90 | Two answer cards land, camera checks each one on a 3-2-1 count | واحدة فيهم كدب. / الأخطبوط عنده 3 قلوب / سور الصين بيتشاف من القمر |
| 90–180 | One turns green, the other is struck out and stamped; the camera dives into the stamp's colour | كدب |
| 180–292 | Two confidence dials hit the same mark, then become one | والـ AI ممكن يقولك الاتنين / بنفس الثقة. |
| 292–334 | The question fills the frame; the camera enters its dot | ليه؟ |
| 334–482 | A search field is crossed out and flattens into the line a sentence is written on; a reel picks the last word | مش بيدوّر على الحقيقة. / بيكمّل بالكلمة اللي شكلها صح. |
| 482–622 | That sentence pulls back into a wall of itself; one line is different; dive to it | اتكررت كتير. / والصح؟ مدفون وسطها. |
| 622–716 | Two words flip | هو مش بيكدب. → هو بس بيخمّن. |
| 716–804 | A chat: ask, get a link, click it | قبل ما تصدّق: اسأله عن المصدر. |
| 804–904 | The link grows into its page | 404 / الصفحة مش موجودة / حتى المصدر… افتحه بنفسك. |
| 904–1000 | The word for confidence loses its weight | صدّق عينك. مش ثقته. |
| 1000–1086 | The whole film shrinks into the O | AIOLOGY / الذكاء الاصطناعي ببساطة |

## Accuracy

- Octopuses have three hearts. The Great Wall is not visible to the naked eye from the Moon.
- The film says an AI *may* give both. Many current models answer the Great Wall question correctly: the example is illustrative and is labelled «مثال للتوضيح».
- «بيكمّل بالكلمة اللي شكلها صح» simplifies next-token prediction. Repetition in training text is one strong influence on what looks likely, not the only one.
- «مش بيدوّر على الحقيقة» describes the language model itself. Some assistants also run a web search; their sources still need opening.
- The dials are a picture of tone, not a measured confidence score.
- The chat, the link and the 404 page are staged. Models can cite pages that do not exist.

## Build

- `engine.ts` WebGL2 compositor: layers in 2.5D, signed-distance shapes, variable-weight Arabic type, screen masks. 16 to 32 instants per frame are averaged in linear light for motion blur and edges.
- `scenes.ts` the scenes, `draw.ts` the order, transitions and lens, `time.ts` the clock, `Film.tsx` the Remotion composition (`lie`).
- Render: `node scripts/render-film.mjs lie 4` (restartable), then a two-pass export to `export/aiology-lie-silent.mp4`.

## Credits

Cairo variable, SIL Open Font License 1.1, from `@fontsource-variable/cairo`. Everything else is drawn in code.
