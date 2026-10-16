// One-off: inspect autoship.ae layout to choose which pieces lift.
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto('https://autoship.ae/', { waitUntil: 'networkidle', timeout: 90000 });
for (let y = 0; y < 30000; y += 400) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.waitForTimeout(1500);
await p.evaluate(() => scrollTo(0, 0));
const info = await p.evaluate(() => {
  const r = e => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y + scrollY), Math.round(b.width), Math.round(b.height)]; };
  const out = { H: document.documentElement.scrollHeight, sections: [], imgs: [] };
  for (const s of document.querySelectorAll('body section, body header, body footer, body > div > div > *')) {
    const [x, y, w, h] = r(s); if (h > 80) out.sections.push({ tag: s.tagName, cls: s.className.toString().slice(0, 60), y, h, text: s.innerText.slice(0, 70).replace(/\s+/g, ' ') });
  }
  for (const i of document.querySelectorAll('img')) { const [x, y, w, h] = r(i); if (w > 60 && h > 40) out.imgs.push({ src: i.getAttribute('src').slice(0, 60), x, y, w, h }); }
  return out;
});
console.log(JSON.stringify(info, null, 1));
await p.screenshot({ path: 'explore-full.png', fullPage: true });
await b.close();
