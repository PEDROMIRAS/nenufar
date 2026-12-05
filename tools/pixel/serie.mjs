import { chromium } from '../video/node_modules/playwright/index.mjs';
const [, , extra, pref, n = '16', paso = '250'] = process.argv;
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
const p = await nav.newPage({ viewport: { width: 1280, height: 800 } });
p.on('pageerror', (e) => console.log('ERROR', e.message));
await p.goto(`http://localhost:5199/nenufar/?${extra}`);
await p.waitForTimeout(4000);
for (let i = 0; i < +n; i++) { await p.screenshot({ path: `${pref}_${String(i).padStart(2, '0')}.png` }); await p.waitForTimeout(+paso); }
await nav.close();
