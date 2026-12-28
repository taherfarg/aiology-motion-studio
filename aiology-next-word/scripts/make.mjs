// A new video from a finished film: change the words, get the film.   (templates/README.md, in Arabic)
// node scripts/make.mjs list | new <template> <name> | look <name> | film <name> | templates (rebuild templates/*.json from the films)
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'; import os from 'os';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), W = createRequire(import.meta.url)('./words.cjs'), [cmd, a, b] = process.argv.slice(2); process.chdir(R);
const die = (m) => { console.error(m); process.exit(1); }, run = (c, args, env = {}) => { const r = spawnSync(c, args, { stdio: 'inherit', env: { ...process.env, ...env } }); if (r.error) die(`${c}: ${r.error.message}`); if (r.status) process.exit(r.status); };
// title, where the words live (in the order they appear), latin words shown on screen, colours that carry the look, frames to look at
const T = {
  xray: { title: 'أشعة المطار', files: ['draw.ts', 'ink.ts'], first: ['5 حاجات', 'متكتبهاش للـ AI'], extra: ['AI', 'ahmed1990', 'AHMED ALI', '0100000000', 'Improve the model for everyone'], colors: { '#FFC800': 'أصفر اللافتات', '#FF2D1C': 'أحمر الممنوع', '#00B368': 'أخضر عدّي' }, look: [0, 75, 145, 225, 285, 345, 405, 465, 500, 570, 620, 675, 750, 820, 880, 940] },
  collage: { title: 'بوسترات ورق', files: ['posters.ts'], colors: { '#DF2718': 'الأحمر', '#EFE4CB': 'الورق الكريمي', '#12100E': 'الأسود' }, look: [60, 135, 205, 275, 365, 455, 545, 635, 755, 850, 935, 1060] },
  lie: { title: 'صح ولا كدب', files: ['scenes.ts'], colors: { '#FF5533': 'المرجاني', '#FFC629': 'الأصفر', '#2FD79B': 'الأخضر', '#5B35F0': 'البنفسجي' }, look: [10, 60, 150, 215, 270, 310, 355, 420, 470, 540, 600, 660, 740, 820, 900, 1040] },
  signal: { title: 'رحلة السؤال 3D', files: ['city.ts', 'matrix.ts', 'draw.ts', 'words.ts'], colors: {}, look: [10, 80, 150, 260, 360, 440, 530, 600, 680, 780, 850, 900, 960, 1040] },
  journey: { title: 'رحلة السؤال 2D', files: ['home.ts', 'draw.ts', 'far.ts'], colors: { '#FF6B4A': 'المرجاني', '#F5BB42': 'الأصفر', '#47B78A': 'الأخضر', '#A78BCE': 'اللافندر' }, look: [10, 60, 130, 220, 300, 380, 470, 560, 650, 760, 860, 980, 1100, 1200] },
  main: { title: 'الكلمة الجاية', react: true, files: ['Film.tsx', 'timeline.ts', 'world.ts'], colors: { '#FF6B4A': 'المرجاني', '#F5BB42': 'الأصفر', '#47B78A': 'الأخضر', '#A78BCE': 'اللافندر' }, every: 86 },
  diffusion: { title: 'صورة من تشويش', react: true, files: ['Film.tsx', 'world.ts'], colors: {}, every: 95 },
};
const file = (n) => (n ? [n, `videos/${n}.json`, `videos/${n}`].find((f) => /\.json$/.test(f) && fs.existsSync(f)) : null) ?? die(`مش لاقي videos/${n ?? '<name>'}.json. ابدأ بـ: node scripts/make.mjs new xray ${n ?? 'my-video'}`);
const tile = (dir, out, cols) => { const n = fs.readdirSync(dir).filter((f) => /\.jpe?g$/.test(f)).length; run('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-start_number', '1', '-i', `${dir}/%02d.jpg`, '-vf', `scale=360:-2,tile=${cols}x${Math.ceil(n / cols)}:padding=8:color=black`, '-frames:v', '1', '-q:v', '3', out]); };

if (cmd === 'templates') {
  for (const [id, t] of Object.entries(T)) {
    const seen = new Set(), words = [], add = (s, note) => { if (!seen.has(s)) { seen.add(s); words.push({ from: s, to: s, ...(note ? { note } : {}) }); } };
    for (const s of t.first ?? []) add(s);
    for (const f of t.files) { const p = `src/films/${id}/${f}`; for (const n of W.strings(fs.readFileSync(p, 'utf8'), p)) if ((W.AR.test(n.text) && /[\u0621-\u064a]{2}/.test(n.text) && !['key', 'word'].includes(n.parent.name?.text)) || t.extra?.includes(n.text)) add(n.text); }
    fs.writeFileSync(`templates/${id}.json`, JSON.stringify({ template: id, title: t.title, words, colors: Object.entries(t.colors).map(([c, name]) => ({ name, from: c, to: c })) }, null, 2).replace(/\{\n\s+("(?:from|name)"[^{}]*?)\n\s+\}/g, (_, s) => `{ ${s.replace(/\n\s+/g, ' ')} }`) + '\n'); console.log(id, words.length);
  }
} else if (cmd === 'new') {
  if (!T[a]) die(`القوالب الموجودة: ${Object.keys(T).join(', ')}`); if (!/^[\w-]+$/.test(b ?? '')) die('اكتب اسم للفيديو بحروف إنجليزي، مثلًا: node scripts/make.mjs new xray my-video'); if (T[b]) die('الاسم ده بتاع قالب، اختار اسم تاني.');
  const to = `videos/${b}.json`; if (fs.existsSync(to)) die(`${to} موجود قبل كده. اختار اسم تاني.`); fs.mkdirSync('videos', { recursive: true }); fs.copyFileSync(`templates/${a}.json`, to); console.log(`اتعمل ${to}\nغيّر كلام "to" في كل سطر، وبعدها:\n  node scripts/make.mjs look ${b}`);
} else if (cmd === 'look' || cmd === 'film') {
  const f = file(a), n = path.basename(f, '.json'), t = W.load(f), d = T[t.template] ?? die(`${f}: مفيش قالب اسمه ${t.template}`), D = `out/${n}`; fs.mkdirSync(D, { recursive: true });
  const base = JSON.parse(fs.readFileSync(`templates/${t.template}.json`, 'utf8')), known = new Set(base.words.map((w) => w.from));
  for (const [x, y] of t.words) { if (!known.has(x)) console.log(`تنبيه: «${x}» مش من كلام القالب، فمش هيتغيّر. سيب "from" زي ما هو وغيّر "to" بس.`); else if ([...y].length > [...x].length * 1.35 + 2) console.log(`تنبيه: «${y}» أطول من «${x}»، فهيظهر أصغر.`); if (x.split('\n').length !== y.split('\n').length) console.log(`تنبيه: «${x.replace('\n', ' / ')}» سطرين، خلي الجديد سطرين برضه (\\n بينهم).`); }
  if (cmd === 'look') {
    fs.rmSync(`${D}/look`, { recursive: true, force: true });
    if (d.react) { run(process.execPath, ['node_modules/@remotion/cli/remotion-cli.js', 'render', 'src/index.ts', t.template, `${D}/look`, '--sequence', '--image-format=jpeg', `--every-nth-frame=${d.every}`, '--scale=0.4', '--log=error', ...remotion()], { WORDS: f }); fs.readdirSync(`${D}/look`).sort((p, q) => +p.match(/\d+/) - +q.match(/\d+/)).forEach((p, i) => fs.renameSync(`${D}/look/${p}`, `${D}/look/${String(i + 1).padStart(2, '0')}.jpg`)); }
    else run(process.execPath, ['scripts/render-film.mjs', f, '2'], { LOOK: d.look.join() });
    tile(`${D}/look`, `${D}/look.jpg`, 4); console.log(`شوف الصورة: ${D}/look.jpg\nلو تمام: node scripts/make.mjs film ${n}`);
  } else {
    const raw = `out/${n}.mp4`, fin = `out/${n}-tiktok.mp4`;
    if (d.react) run(process.execPath, ['node_modules/@remotion/cli/remotion-cli.js', 'render', 'src/index.ts', t.template, raw, '--muted', ...remotion()], { WORDS: f });
    else run(process.execPath, ['scripts/render-film.mjs', f, String(Math.max(1, Math.min(6, os.cpus().length)))]);
    run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-maxrate', '12M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', fin]);
    console.log(`الفيديو جاهز: ${fin} (${(fs.statSync(fin).size / 1e6).toFixed(0)} MB)`);
  }
} else { console.log(Object.entries(T).map(([id, t]) => `${id.padEnd(10)} ${t.title}`).join('\n') + '\n\nnode scripts/make.mjs new <template> <name>\nnode scripts/make.mjs look <name>\nnode scripts/make.mjs film <name>'); }
// the browser and graphics backend, when the machine needs them named
function remotion() { const e = process.env; return [e.CINETIC_BROWSER && `--browser-executable=${e.CINETIC_BROWSER}`, `--gl=${e.CINETIC_GL ?? 'angle'}`, e.CINETIC_CONCURRENCY && `--concurrency=${e.CINETIC_CONCURRENCY}`, '--timeout=180000'].filter(Boolean); }
