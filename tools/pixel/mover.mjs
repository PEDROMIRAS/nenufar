import { chromium } from '../video/node_modules/playwright/index.mjs';
const [, , extra, pref] = process.argv;
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
const p = await nav.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(`http://localhost:5199/nenufar/?semilla=7${extra}`);
await p.waitForTimeout(2500);
for (let i = 0; i < 11; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
for (let i = 0; i < 4; i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(200); }
await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
await p.keyboard.down('ArrowRight');
for (let i = 0; i < 8; i++) { await p.waitForTimeout(90); await p.screenshot({ path: `${pref}_${i}.png` }); }
await p.keyboard.up('ArrowRight');
await nav.close();
