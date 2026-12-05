// Uso: node captura.mjs <sufijo-url> <salida.png> [ancho] [alto] [arriba]
import { chromium } from '../video/node_modules/playwright/index.mjs';
const [, , extra = '', salida, ancho = '1280', alto = '800', arriba = '0'] = process.argv;
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=metal'] });
const p = await nav.newPage({ viewport: { width: +ancho, height: +alto } });
p.on('pageerror', (e) => console.log('ERROR', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('consola', m.text()); });
await p.goto(`http://localhost:5199/nenufar/?semilla=7${extra}`);
await p.waitForTimeout(2500);
for (let i = 0; i < 11; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(1500); }
for (let i = 0; i < 4; i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(200); }
await p.keyboard.press('Enter'); await p.waitForTimeout(2000);
for (let i = 0; i < +arriba; i++) { await p.keyboard.down('ArrowUp'); await p.waitForTimeout(500); await p.keyboard.up('ArrowUp'); await p.waitForTimeout(300); }
await p.waitForTimeout(1500);
await p.screenshot({ path: salida });
await nav.close();
