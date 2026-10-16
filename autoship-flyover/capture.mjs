// Capture autoship.ae: page without lifted pieces, each piece alone (transparent, 28px pad), positions -> capture/layers.json
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const URL = process.argv[2] || 'https://autoship.ae/';
const PAD = 28, DPR = 2, STRIP = 4096; // strip height in device px (GPU max texture is 16384)
mkdirSync('capture/pieces', { recursive: true });

const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: DPR });
await p.goto(URL, { waitUntil: 'networkidle', timeout: 120000 });
for (let y = 0; y < 12000; y += 300) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.waitForTimeout(1500);
await p.evaluate(() => scrollTo(0, 0));
await p.addStyleTag({ content: `*,*::before,*::after{animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}
  .autoship-whatsapp{display:none!important}
  .autoship-hero-slide{animation:none!important;opacity:0!important}
  .autoship-hero-slide:first-of-type{opacity:1!important}` });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(500);

// Mark the pieces that lift. kind drives the motion in film.html.
const data = await p.evaluate(() => {
  const L = [];
  const q = (s, root = document) => [...root.querySelectorAll(s)];
  const add = (el, id, kind) => { if (!el) return; el.setAttribute('data-layer', id); L.push({ id, kind, el }); };
  const hero = q('section.autoship-hero')[0];
  const textHas = (el, ...t) => t.every(x => (el.textContent || '').includes(x));
  // language switch: smallest element holding AR, EN and FR
  const lang = q('header *').filter(e => textHas(e, 'AR', 'EN', 'FR')).sort((a, b) => a.textContent.length - b.textContent.length)[0];
  add(q('header img[src*="logo"]')[0], 'hero-logo', 'chip');
  add(q('.site-navigation')[0], 'hero-nav', 'chip');
  add(lang, 'hero-lang', 'chip');
  add(q('.autoship-hero-destination', hero)[0], 'hero-cta', 'button');
  q('.autoship-vehicle-icon').forEach((e, i) => add(e.parentElement, 'vehicle-' + i, 'chip2'));
  add(q('.autoship-about-media')[0], 'about-media', 'photo');
  add(q('.autoship-about-panel')[0], 'about-panel', 'card');
  q('.autoship-about article').forEach((e, i) => add(e, 'about-card-' + i, 'card'));
  q('.autoship-services article').forEach((e, i) => add(e, 'service-' + i, 'card'));
  add(q('.autoship-calculator-visual')[0], 'calc-photo', 'photo');
  add(q('.autoship-calculator-panel')[0], 'calc-panel', 'card');
  add(q('.autoship-app-panel')[0], 'app-panel', 'card');
  add(q('.autoship-app-visual')[0], 'app-visual', 'card');
  q('.iphone-frame').forEach((e, i) => add(e, 'phone-' + i, 'phone'));
  q('.autoship-review-card').forEach((e, i) => add(e, 'review-' + i, i === 1 ? 'testimonial' : 'card'));
  q('.autoship-team-card').forEach((e, i) => add(e, 'team-' + i, 'photo'));
  add(q('.autoship-story-media')[0], 'story', 'photo');
  add(q('.autoship-contact-form')[0], 'contact', 'card');

  const rect = e => { const r = e.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }; };
  const depthOf = e => { let d = 0; for (let a = e.parentElement; a; a = a.parentElement) if (a.hasAttribute('data-layer')) d++; return d; };
  const heads = q('.autoship-section-head h2, .autoship-section-head h3, .autoship-section-head .pbmit-title');
  const footerTitle = q('footer h2, footer h3, footer h4').find(e => (e.textContent || '').includes('تطبيق')) || q('footer')[0];
  const sections = q('body section, body footer').filter(s => s.getBoundingClientRect().height > 80)
    .map(s => ({ cls: String(s.className).split(' ')[0], ...rect(s) }));
  return {
    W: document.documentElement.scrollWidth, H: document.documentElement.scrollHeight,
    hero: rect(hero), cta: rect(q('.autoship-hero-destination', hero)[0]),
    secondTitle: heads[0] ? rect(heads[0]) : null, footerTitle: rect(footerTitle),
    sections,
    layers: L.map(({ id, kind, el }) => ({ id, kind, depth: depthOf(el), ...rect(el) })),
  };
});
console.log(`page ${data.W}x${data.H}, ${data.layers.length} layers`);

// 1. full page with every piece hidden, shot in strips: one capture over 16384 device px wraps around
const hideAll = await p.addStyleTag({ content: '[data-layer]{visibility:hidden!important}' });
data.strips = [];
for (let y = 0, i = 0; y < data.H; y += STRIP / DPR, i++) {
  const h = Math.min(STRIP / DPR, data.H - y);
  await p.screenshot({ path: `capture/strip-${i}.png`, fullPage: true, clip: { x: 0, y, width: data.W, height: h } });
  data.strips.push({ file: `strip-${i}.png`, y, h });
}
await hideAll.evaluate(e => e.remove());

// 2. each piece alone on transparent
for (const l of data.layers) {
  const css = `html,body{background:transparent!important}body *{visibility:hidden!important}
    [data-layer="${l.id}"],[data-layer="${l.id}"] *{visibility:visible!important}
    [data-layer="${l.id}"] [data-layer],[data-layer="${l.id}"] [data-layer] *{visibility:hidden!important}`;
  const tag = await p.addStyleTag({ content: css });
  const clip = { x: l.x - PAD, y: l.y - PAD, width: l.w + 2 * PAD, height: l.h + 2 * PAD };
  await p.screenshot({ path: `capture/pieces/${l.id}.png`, fullPage: true, omitBackground: true, clip });
  await tag.evaluate(e => e.remove());
  Object.assign(l, { file: `pieces/${l.id}.png`, px: clip.x, py: clip.y, pw: clip.width, ph: clip.height });
}
await b.close();

data.dpr = DPR; data.pad = PAD;
writeFileSync('capture/layers.json', JSON.stringify(data, null, 1));
console.log('strips', data.strips.length, 'secondTitle', data.secondTitle, 'footerTitle', data.footerTitle);
