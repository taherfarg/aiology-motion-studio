// Drive film.html in headless Chromium (SwiftShader WebGL2).
//   node render.mjs stills 0,1.6,2.5,5,6.5,9.3,11   -> out/still-<t>.png
//   node render.mjs film [out/autoship-flyover.mp4] -> 60 fps H.264, adaptive motion-blur subframes (max 16)
import pw from '/opt/node-tools/node_modules/playwright/index.js';
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { W, H } from './camera.js';
const { chromium } = pw;
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer(async (q, r) => {
  try { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT)) throw 0;
    const body = await readFile(f); r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(body); }
  catch { r.writeHead(404); r.end(); }
}).listen(0);
const port = server.address().port;
const [mode = 'stills', arg] = process.argv.slice(2);
await mkdir(path.join(ROOT, 'out'), { recursive: true });

const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
p.on('console', m => console.log('[page]', m.text())); p.on('pageerror', e => { console.error('[page error]', e); process.exit(1); });
await p.goto(`http://127.0.0.1:${port}/film.html`);
await p.waitForFunction(() => window.ready);
console.log('setup', await p.evaluate(() => window.setup()));
const shot = () => p.screenshot({ clip: { x: 0, y: 0, width: W, height: H }, type: 'png' });
const subframes = async t => Math.max(1, Math.min(16, Math.ceil(await p.evaluate(t => window.motionAt(t), t) / 2)));

if (mode === 'stills') {
  for (const t of (arg || '0,1.6,2.5,5,6.5,9.3,11').split(',').map(Number)) {
    const n = await subframes(t), t0 = Date.now();
    await p.evaluate(([t, n]) => window.renderFrame(t, n), [t, n]);
    const f = path.join(ROOT, 'out', `still-${t.toFixed(2)}.png`);
    await (await import('node:fs/promises')).writeFile(f, await shot());
    console.log(`t=${t} n=${n} ${Date.now() - t0}ms -> ${f}`);
  }
} else {
  const out = arg || path.join(ROOT, 'out', 'autoship-flyover.mp4');
  const FPS = 60, N = Math.round(14.5 * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    const t = i / FPS, n = await subframes(t);
    await p.evaluate(([t, n]) => window.renderFrame(t, n), [t, n]);
    const buf = await shot();
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 30 === 0) console.log(`frame ${i}/${N} t=${t.toFixed(2)} n=${n} elapsed ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('wrote', out);
}
await b.close(); server.close();
