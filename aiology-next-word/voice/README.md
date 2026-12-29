# صوت على الفيديو

السكريبت ده بيقرا كلام الفيديو، ويحط كل جملة في وقتها، ويظبط مستوى الصوت، ويطلع فيديو جاهز. الصورة مبتتغيّرش. فيه طريقتين: صوت من جوجل، أو صوتك المستنسخ.

كلام الفيديوهات: [`xray.json`](xray.json) (أشعة المطار) و[`ask.json`](ask.json) (بوسترات اسأل صح). أفلام السلسلة التمانية كلامها في [`series/`](series)، وليها طريقة مختلفة: شوف «أفلام السلسلة» تحت.

## صوت من جوجل

بيستخدم `gemini-3.8-flash-tts`. محتاج مفتاح Gemini API عليه رصيد (الفيديو بيكلّف حوالي سنت واحد)، وPython معاه `numpy` و`soundfile`، وFFmpeg.

```
python voice/speak.py xray --google Algenib
python voice/speak.py ask --google Algenib
```

المفتاح بيتقري من `GEMINI_API_KEY`. متكتبوش في أي ملف هنا، لأن المستودع عام. بيقرا الكلام كله في نَفَس واحد، فالنتيجة بتختلف شوية كل مرة: لو الأداء مش عاجبك امسح `out/voice/xray` وشغّله تاني. أصوات تانية تجرّبها: `Zubenelgenubi` و`Iapetus` و`Sulafat`.

## صوتك المستنسخ

عن طريق [voicetut-tts](https://pypi.org/project/voicetut-tts/).

شغّله على جهازك، بنفس الـ Python اللي متسطّب عليه voicetut-tts (فعّل الـ venv بتاعه الأول). محتاج FFmpeg كمان.

```
cd AIOLOGY/aiology-next-word
python voice/speak.py xray --ref "C:\path\my_voice.wav" --ref-text "الكلام اللي اتقال في التسجيل بالظبط"
python voice/speak.py ask --ref "C:\path\my_voice.wav" --ref-text "الكلام اللي اتقال في التسجيل بالظبط"
```

- `--ref` هو التسجيل اللي عملت بيه الاستنساخ: من 5 لـ 15 ثانية، صوت واضح من غير موسيقى.
- `--ref-text` لازم يكون نفس الكلام اللي في التسجيل. ممكن كمان تحطه في ملف `.txt` وتكتب مكانه.
- لو الموديل عندك في فولدر على الجهاز: `--model "C:\path\checkpoint"`.

الناتج: `out/xray-voice.mp4` و`out/ask-voice.mp4`.

## تعديلات

- **جملة مش عاجباك؟** `--redo 3,7` بيسجّل الجملتين دول تاني بس.
- **كلمة بتتنطق غلط؟** غيّرها في `say`، أو ضيفها بالتشكيل في `lexicon` في نفس الملف (التشكيل جوّه `say` نفسها بيتشال)، وشغّل نفس الأمر. لو غيّرت `lexicon` بس، استخدم `--redo` بأرقام الجمل.
- **جملة سريعة؟** السكريبت بينبّهك لو الكلام أطول من وقته. قصّرها.
- **فيديو تاني؟** انسخ ملف JSON وغيّر `film` و`end` والجمل. `at` و`until` بالثواني.

## مؤثرات صوتية

`sound.py` بيحط مؤثر على كل حركة، ويوطّي المؤثرات وقت الكلام، ويظبط المستوى على ‎-14 LUFS. مواعيد المؤثرات في سطر `cues` في ملف الفيديو: `slam@82` يعني خبطة على الفريم 82.

```
python voice/sound.py xray --sfx "C:\path\sfx" --film out/xray-voice.mp4 --voice out/xray-voice.mp4
```

`--sfx` فولدر فيه تسجيلات من [Mixkit](https://mixkit.co/free-sound-effects/) (مجانية)، كل ملف اسمه رقمه: `2182.wav`. الأرقام المطلوبة في `POOL` في أول `sound.py`. التسجيلات نفسها مش هنا لأن الترخيص مبيسمحش بنشرها كملفات. محتاج `scipy` كمان. لو عايز المؤثرات أعلى أو أوطى: `--fx 4` أو `--fx 0`.

## أفلام السلسلة

في الأفلام دي الصوت بيتسجّل الأول، والصورة بتمشي عليه:

1. اكتب الجمل في `series/<name>.json`.
2. سجّلها في ملف واحد، وشغّل `python voice/align.py <name> take.wav`. بيعرف كل كلمة بتبدأ إمتى ويكتبها في `src/films/series/timing/`. محتاج `torch` و`torchaudio` و`transformers`.
3. ارسم الفيلم في `src/films/series/<name>.ts`، مشهد لكل جملة.
4. `node scripts/render-film.mjs series/<name>`، وبعده `node scripts/cues.mjs <name>`، وبعده `python voice/sound.py <name> --sfx ...`.

التفاصيل: [`src/films/series/BRIEF.md`](../src/films/series/BRIEF.md).

تسجيلك والمقاطع بتفضل على جهازك: Git متظبط يتجاهل ملفات الصوت وفولدر `out/`. استخدم صوتك إنت، أو صوت حد وافق.
