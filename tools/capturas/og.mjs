// public/og.png (1200×630, la imagen de og:image): la escena 3D de la portada sin la capa 2D, con el logo y el
// subtítulo dibujados como en el título. Uso: node tools/capturas/og.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(RAIZ, 'tools/video/package.json'))('playwright');
const URL_JUEGO = process.env.URL_JUEGO ?? 'http://localhost:5199/';

const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
const p = await (await nav.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
await p.addInitScript(() => localStorage.clear());
await p.goto(URL_JUEGO + '?vista=10.7,7.0,10.5');
await p.waitForTimeout(4000);
const conLetra = await p.evaluate(() => {
  document.getElementById('juego').style.display = 'none';
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 630;
  c.style.cssText = 'position:fixed;inset:0;z-index:9';
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  // El mismo relieve que `escribir` de src/render/texto.ts: sombra negra, contorno oscuro y el color encima.
  const escribir = (texto, y, px, color) => {
    ctx.font = `bold ${px}px 'Space Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#000';
    ctx.fillText(texto, 600 + px / 10, y + px / 10);
    ctx.lineJoin = 'round';
    ctx.lineWidth = px / 7;
    ctx.strokeStyle = '#120c22';
    ctx.strokeText(texto, 600, y);
    ctx.fillStyle = color;
    ctx.fillText(texto, 600, y);
  };
  escribir('Nenúfar', 22, 96, '#c89bff');
  escribir('Un dungeon crawler de ranas', 160, 30, '#efe9da');
  return document.fonts.check("bold 96px 'Space Mono'");
});
if (!conLetra) throw new Error('Space Mono no ha cargado: ¿URL_JUEGO apunta a la raíz del servidor de desarrollo?');
await p.waitForTimeout(300);
await p.screenshot({ path: path.join(RAIZ, 'public/og.png') });
await nav.close();
