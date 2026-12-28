# قوالب AIOLOGY

كل فيلم خلص هنا بقى قالب: **غيّر الكلام، يطلعلك فيديو جديد** بنفس الجرافيكس والحركة. المقاس 1080×1920 مناسب للتيك توك والريلز والشورتس، والفيديو بيطلع من غير صوت.

| القالب | شكله | ينفع لإيه |
|---|---|---|
| `xray` أشعة المطار (36 ث) | ![](preview/xray.jpg) | «5 حاجات متعملهاش»، تحذيرات، خصوصية |
| `collage` بوسترات ورق (36 ث) | ![](preview/collage.jpg) | «4 خطوات عشان…»، نصايح |
| `lie` صح ولا كدب (36 ث) | ![](preview/lie.jpg) | معلومة غلط منتشرة وتصحيحها |
| `signal` رحلة السؤال 3D | ![](preview/signal.jpg) | «بيحصل إيه لما…» |
| `journey` رحلة السؤال 2D | ![](preview/journey.jpg) | شرح رحلة خطوة بخطوة |
| `main` الكلمة الجاية | ![](preview/main.jpg) | شرح فكرة بهدوء على أبيض |
| `diffusion` صورة من تشويش | ![](preview/diffusion.jpg) | شرح إزاي الـ AI بيرسم |

الرسومات نفسها ثابتة (القفل، الجواز، التليفون…)، واللي بيتغيّر هو الكلام والألوان. فاختار موضوع يمشي مع الصور.

## أول مرة بس

محتاج [Node.js](https://nodejs.org) 22 أو أحدث، و[FFmpeg](https://ffmpeg.org/download.html)، وGit. الأوامر دي بتتكتب في PowerShell أو أي Terminal:

```
git clone --depth 1 -b master-mwi3pp https://github.com/taherfarg/aiology-motion-studio.git AIOLOGY
cd AIOLOGY/aiology-next-word
npm ci
npx playwright install chromium
```

## فيديو جديد في 3 خطوات

**1. خد نسخة من القالب** (الاسم بحروف إنجليزي):

```
node scripts/make.mjs new xray my-video
```

**2. غيّر الكلام** في `videos/my-video.json`. سيب `from` زي ما هو، وغيّر `to` بس:

```json
{ "from": "كلمة السر", "to": "مكانك دلوقتي" }
```

- لو السطر فيه `\n` يبقى سطرين، فخلّي الجديد سطرين برضه.
- كل ما الكلام قرّب من طول القديم كان أحلى. الأطول بيصغر لوحده عشان يدخل مكانه.
- الألوان في آخر الملف، بنفس الطريقة: `"to": "#FF8A00"`.

**3. شوف وبعدين صدّر:**

```
node scripts/make.mjs look my-video
node scripts/make.mjs film my-video
```

`look` بيطلع صورة واحدة فيها مشاهد الفيديو كلها (`out/my-video/look.jpg`) في دقيقة أو اتنين. راجعها الأول، لأن `film` بياخد وقت أطول بكتير. الفيديو النهائي بيبقى `out/my-video-tiktok.mp4`، ولو وقف في النص شغّل نفس الأمر تاني وهيكمّل من مكانه (في `xray` و`collage` و`lie` و`signal` و`journey`).

مثال جاهز: [`videos/example-xray.json`](../videos/example-xray.json)، قالب `xray` بموضوع «5 حاجات متنشرهاش أونلاين».

## لو عايز صوتك على الفيديو

شوف [`voice/README.md`](../voice/README.md).

## لو حصلت مشكلة

- **`ffmpeg: spawnSync ffmpeg ENOENT`**: الـ FFmpeg مش متسطّب أو مش في الـ PATH.
- **`Executable doesn't exist`**: شغّل `npx playwright install chromium`.
- **التصدير بطيء**: الرسم بيتعمل على المعالج عشان يطلع بنفس الشكل على أي جهاز. لو عندك كارت شاشة، على ويندوز اكتب `$env:FILM_GL="d3d11"` قبل الأمر. ده اختياري ومتجرّبش، فقارن صورة `look` الأول.

القوالب اتجرّبت على Linux. على ويندوز المفروض تشتغل بنفس الأوامر، بس لسه متجرّبتش هناك.
