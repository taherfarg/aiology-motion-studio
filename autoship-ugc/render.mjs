// Drive film.html in headless Chromium (autoship-ugc). PART=i/n SUB=8 node render.mjs film out/part-i.mp4
//   node render.mjs stills 1.85,9.7,15.8,23.7       -> out/still-<t>.png
//   node render.mjs beats                            -> out/beat-<b>.png (one frame per beat, mid-beat)
//   node render.mjs film [out.mp4]                   -> 60 fps, 4 subframes per frame blended with tmix
import pw from '/opt/node-tools/node_modules/playwright/index.js';
import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const server = http.createServer(async (q, r) => {
  try { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT)) throw 0;
    const body = await readFile(f); r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(body); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const [mode = 'stills', arg, arg2] = process.argv.slice(2);
await mkdir(path.join(ROOT, 'out'), { recursive: true });
const W = 1080, H = 1920, FPS = 60, SUB = +(process.env.SUB || 8), DUR = 32.5;
const b = await pw.chromium.launch();
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
p.on('pageerror', e => { console.error('[page error]', e); process.exit(1); });
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
await p.goto(`http://127.0.0.1:${server.address().port}/film.html`);
await p.waitForFunction(() => window.ready);
console.log('setup', await p.evaluate(() => window.setup()));
const shot = async t => { await p.evaluate(t => window.seek(t), t); return p.screenshot({ clip: { x: 0, y: 0, width: W, height: H }, type: 'png' }); };

if (mode === 'stills' || mode === 'beats') {
  const times = mode === 'beats' ? Array.from({ length: Math.ceil(DUR / 0.5) }, (_, i) => i * 0.5 + 0.25) : (arg || '1.85,9.7,15.8,23.7').split(',').map(Number);
  for (const t of times) {
    const t0 = Date.now(), buf = await shot(t);
    const name = mode === 'beats' ? `beat-${t.toFixed(2).padStart(5, '0')}.png` : `still-${t.toFixed(2)}.png`;
    await writeFile(path.join(ROOT, 'out', name), buf);
    console.log(`t=${t} ${Date.now() - t0}ms -> out/${name}`);
  }
} else {
  const out = arg || path.join(ROOT, 'out', 'film-silent.mp4');
  // PART=i/n renders frames [i*F/n, (i+1)*F/n) so several processes can share the work
  const F = Math.round(DUR * FPS), [pi, pn] = (process.env.PART || '0/1').split('/').map(Number);
  let k0 = Math.floor(pi * F / pn), k1 = Math.floor((pi + 1) * F / pn);
  if (process.env.FRAMES) [k0, k1] = process.env.FRAMES.split('-').map(Number);   // re-render a frame range [k0, k1)
  const N = (k1 - k0) * SUB;
  // tmix over SUB subframes, keep the last of each group: frame k = mean of subframes centred on k/60
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS * SUB), '-c:v', 'png', '-i', '-',
    '-vf', `tmix=frames=${SUB},select='eq(mod(n\\,${SUB})\\,${SUB - 1})',setpts=N/${FPS}/TB`, '-r', String(FPS),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    // subframes span one frame, centred on the frame time
    const k = k0 + Math.floor(i / SUB), j = i % SUB, t = (k + (j + 0.5) / SUB - 0.5) / FPS;
    const buf = await shot(Math.max(0, t));
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 480 === 0) console.log(`[${pi}/${pn}] sub ${i}/${N} t=${t.toFixed(2)} elapsed ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('wrote', out);
}
await b.close(); server.close();
