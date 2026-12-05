import { chromium } from '../video/node_modules/playwright/index.mjs';
const [, , extra, dir] = process.argv;
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
const p = await nav.newPage({ viewport: { width: 1280, height: 800 } });
await p.goto(`http://localhost:5199/nenufar/?${extra}`);
await p.waitForTimeout(4000);
const t0 = Date.now(); let i = 0;
while (Date.now() - t0 < 12000) { await p.screenshot({ path: `${dir}/f_${String(i++).padStart(3, '0')}.png`, clip: { x: 0, y: 130, width: 1280, height: 520 } }); }
console.log(i, 'fotogramas en 12 s');
await nav.close();
