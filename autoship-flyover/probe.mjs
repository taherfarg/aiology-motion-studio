import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('https://autoship.ae/', { waitUntil: 'networkidle', timeout: 90000 });
for (let y = 0; y < 9000; y += 400) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
const out = await p.evaluate(() => {
  const res = [];
  for (const e of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
    if (r.width < 30 || r.height < 24) continue;
    const card = (cs.boxShadow !== 'none' || parseFloat(cs.borderRadius) >= 8) && (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || e.tagName === 'IMG');
    const fixed = cs.position === 'fixed' || cs.position === 'sticky';
    if (card || fixed) res.push(`${fixed ? 'FIXED ' + cs.position : ''} ${e.tagName}.${String(e.className).slice(0, 50)} [${Math.round(r.x)},${Math.round(r.y + scrollY)},${Math.round(r.width)}x${Math.round(r.height)}] r=${cs.borderRadius} ${e.innerText ? e.innerText.slice(0, 25).replace(/\s+/g, ' ') : ''}`);
  }
  return res.join('\n') + '\nAOS:' + document.querySelectorAll('[data-aos]').length + ' html.cls=' + document.documentElement.className;
});
console.log(out);
await b.close();
