# The talking films

Eight vertical AIOLOGY films, 1080 × 1920, 30 fps, Egyptian Arabic voice-over with sound effects and no music. Paper collage: black and white photo cut-outs, torn labels, halftone, one giant word a sheet. Each film has its own palette, photographs and devices.

| Name | Title | Length | About |
|---|---|---|---|
| `voice` | مش ابنك | 36.2 s | A call in your son's cloned voice, and three things to do |
| `fake` | محصلتش | 34.7 s | Four things to look for in a generated picture, and why the source matters more |
| `yes` | بيجاملك | 27.3 s | A chatbot flatters you; three sentences that get an honest opinion |
| `forget` | نسي | 32.0 s | The context window as a desk that fills up, and three habits |
| `job` | شغلك | 28.3 s | Your job is twenty tasks: sort them into three columns |
| `study` | امتحنّي | 28.7 s | Make it ask you instead of answering for you |
| `snap` | صوّر | 33.5 s | Send a photo instead of typing: menu, washing machine, fridge, bill |
| `terms` | 5 كلمات | 31.6 s | Model, prompt, token, hallucination, agent, then all five in one sentence |

**The voice leads the picture.** The words are in `voice/series/<name>.json`. A take is recorded, every word is found in it (`voice/align.py`), and the result, `timing/<name>.json`, is the film's clock: one sheet a spoken line, and a hit on frame `w(i)`, where the sheet's i-th word starts.

**The picture calls the sounds.** Every helper in `kit.ts` that makes something land also says so (`sfx(role, frame, gain, side)`). `scripts/cues.mjs` reads that list from the drawing code and `voice/sound.py` plays a recording for each entry, its attack on that frame. The same list shakes the camera and sets the motion blur, so they cannot drift apart.

**Characters.** The robot photographs are the AI, the wooden mannequin is you.

**Safe area.** Every word to be read sits inside 60–960 × 108–1600 px, clear of what TikTok, Reels and Shorts lay over a video. The foot of the page is decoration.

## Accuracy

- `fake`: the four signs are clues, not proof, and the film says that newer models get them right. That is why it ends on the source.
- `yes`: flattery comes partly from training on people's ratings. The three sentences reduce it; they do not remove it.
- `forget`: a chat drops or compresses what no longer fits its context window. Some apps also keep a separate memory.
- `terms`: one-line meanings for a first encounter, not definitions.
- `snap`: medicine and electricity go to a specialist, and names and numbers are covered before sending a bill. The menu and the bill are invented.

## Build

```
node scripts/render-film.mjs series/voice 4      # out/voice.mp4, restartable; LOOK=30,90 draws only those frames
node scripts/cues.mjs voice                      # out/voice/voice/cues.json
python voice/sound.py voice --sfx <folder>       # out/voice-final.mp4
```

Remotion shows them as `say-voice`, `say-fake` and so on. `kit.ts` has the helpers, `<name>.ts` the sheets.

## Credits

Photographs from Pexels (Pexels License: free to use and edit, credit not required), background removed, black and white, in `public/collage/`. Photo numbers: handset 821754, wooden hand 10029709, mirror 6059749, lock 16564254, microphone 7564375, clock 18911015, brain 15410078, books 41357933, stack 41276488, gloves 6296062, trophy 10435675, case 11623262, washer 4700384, eggs 19891628, receipt 4959907, plug 14071432, scissors 211710, typewriter 31608387, robots 8294568 8294625 8294592, mannequins 12266786 9129096 11348067 20385167, masks 3470618, cassette 3920974 (brand covered), puzzle 9227506, bulb 577528, balloon 4046701, cheese 4187779, tomato 28971157, open book 17165091, pencil 7917565, viewer 14749287, pills 5207333, thumb 7718876, tin robot 4102557. The rest come from the earlier posters (`../collage/BRIEF.md`).

Sound effects from Mixkit (Mixkit Sound Effects Free License), numbers in `voice/sound.py`. The recordings are not in this repository. Voice: Google `gemini-3.8-flash-tts`, voice `Algenib`; also not in this repository.

Alexandria and Cairo variable fonts, SIL Open Font License 1.1.
