// Makes the three cheat-sheet PDFs in public/guides from the HTML beside this file (one A4 page each).
// Run from a folder that has playwright-core:  node build.mjs   (CHROME_PATH picks another Chrome)
import { chromium } from 'playwright-core';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '../../public/guides');
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
for (const name of ['scale-and-rhythm-cheat-sheet', 'type-review-checklist', 'naming-type-cheat-sheet', 'finishing-touches-cheat-sheet']) {
  const p = await b.newPage();
  await p.goto(pathToFileURL(path.join(here, name + '.html')).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const over = await p.evaluate(() => { const m = document.querySelector('main'), f = document.querySelector('footer'); return Math.round(m.scrollHeight - m.clientHeight) + ' ' + Math.round(document.body.scrollHeight - document.body.clientHeight) + ' footer top ' + Math.round(f.getBoundingClientRect().top) + ' of ' + Math.round(document.body.getBoundingClientRect().height); });
  await p.pdf({ path: path.join(out, name + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await p.setViewportSize({ width: 794, height: 1123 });
  await p.screenshot({ path: path.join(process.env.SHOTS || out, name + '.png') });
  console.log(name, 'overflow:', over);
  await p.close();
}
await b.close();
