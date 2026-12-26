# AIOLOGY: إزاي الـ AI بيرسم من تشويش؟

Vertical explainer, 1080x1920, 30 fps, 50.2 s, **silent by request** (timings are for reading, provisional if a voice is added).

Story: there is a cat in this noise and you cannot see it, until the model takes the noise away; so we go back to how it learned, run it on a new description, change one word of it, then count the fingers of a hand.
One material: 1,764 clay cubes are the noise, every picture, the storm between scenes and the closing mark. Colour: lavender = the model, coral = the description and noise, mint = the picture.

| Frames | Beat |
|---|---|
| 0-182 | hook: في قطة هنا… شايفها؟ The noise clears from the middle, the cat blinks |
| 182-316 | the cubes storm and land as a flower: training starts from real pictures |
| 316-512 | noise is added in steps, then lifts off as its own layer: what the model learns to tell apart |
| 512-660 | pull back over the wall of pictures, dive back into pure noise |
| 694-962 | the description drops in, the model's frame passes over the board, a little less noise each time |
| 962-1176 | same noise, new description, another picture |
| 1176-1356 | a hand with six fingers: it can get details wrong |
| 1366-1506 | AIOLOGY |

## Accuracy
- This is the diffusion idea: noise is added to training images, a network learns to predict it, generation starts from noise and removes it over several steps, guided by text. Not every image generator works this way.
- Many systems do this in a compressed (latent) space, usually over tens of steps; the film shows ten passes in all, on visible cubes.
- The cubes switch from noise to picture at their own moments so colours stay clean. Real noise is a continuous blend.
- "مش بيدوّر على صورة جاهزة": it does not search a library. Models can sometimes reproduce training images closely, so the film does not claim originality.
- The pictures are drawn in code, not model output. The six-finger hand illustrates a known kind of error that newer models make less often.
