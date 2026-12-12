import { chromium } from '/private/tmp/claude-501/-Users-mac-sabi-consults/9ca700ba-7fe2-45a4-914f-83e2e4e98e0a/scratchpad/pw/node_modules/playwright-core/index.mjs';
const dir = process.argv[2];
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('file://' + dir + '/slides.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
const n = await p.locator('section.s').count();
for (let i = 0; i < n; i++) await p.locator('section.s').nth(i).screenshot({ path: `${dir}/png/${String(i).padStart(2, '0')}.png` });
await p.pdf({ path: dir + '/day-2.pdf', width: '1920px', height: '1080px', printBackground: true });
console.log(n, 'rendered'); await b.close();
