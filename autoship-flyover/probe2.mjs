import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('https://autoship.ae/', { waitUntil: 'networkidle', timeout: 90000 });
await p.waitForTimeout(2000);
console.log(await p.evaluate(() => [...document.querySelectorAll('section.autoship-hero, section.autoship-hero *')].map(e => {
  const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
  return `${e.tagName}.${String(e.className).slice(0,40)} ${Math.round(r.width)}x${Math.round(r.height)} bg=${cs.backgroundImage.slice(0,70)} anim=${cs.animationName} op=${cs.opacity} pos=${cs.position}`;
}).filter(s => s.includes('url') || !s.includes('anim=none') || s.startsWith('VIDEO') || s.startsWith('CANVAS') || s.startsWith('IMG')).join('\n')));
await b.close();
