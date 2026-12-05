import { chromium } from '../video/node_modules/playwright/index.mjs';
const [, , extra, salida] = process.argv;
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
const p = await nav.newPage({ viewport: { width: 1280, height: 800 } });
p.on('pageerror', (e) => console.log('ERROR', e.message));
await p.goto(`http://localhost:5199/nenufar/?semilla=7&combate=jabali,limo${extra}`);
await p.waitForTimeout(2500);
for (let i = 0; i < 12; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(1200); await p.screenshot({ path: `${salida}_${i}.png` }); }
await nav.close();
