// Una captura (o varias) del juego siguiendo una lista de pasos. Uso:
//   node tools/capturas/capturar.mjs '<query>' '<pasos>' [ancho alto escala tactil]
// Pasos separados por comas:
//   E          Enter (y 1,5 s de espera)       X  Escape          I  la tecla «i»
//   U|D|L|R:ms mantener esa flecha ms          W:ms  esperar
//   kTecla     pulsar Tecla (p. ej. kArrowDown) S:nombre  guardar <salida>/nombre.png
// Con RECORDS=1 en el entorno, la partida empieza con récords y bestiario de ejemplo (portada y bestiario).
// La salida es docs/capturas, o la carpeta de SALIDA.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(RAIZ, 'tools/video/package.json'))('playwright');

const [query = '', pasos = '', ancho = '1280', alto = '800', escala = '1', tactil = ''] = process.argv.slice(2);
const SALIDA = process.env.SALIDA ?? path.join(RAIZ, 'docs/capturas');
// Con `base: './'` el servidor de desarrollo sirve el juego en la raíz: en /nenufar/ la letra Space Mono no carga.
const URL_JUEGO = process.env.URL_JUEGO ?? 'http://localhost:5199/';

const RECORDS = process.env.RECORDS
  ? JSON.stringify({
      partidas: 9,
      victorias: 3,
      mejorTiempo: 1542,
      nivelMaximo: 12,
      porDificultad: { facil: { victorias: 1, mejorTiempo: 1602 }, normal: { victorias: 2, mejorTiempo: 1542 } },
      ganadasCon: ['ronin'],
      logros: ['primera'],
      bestiario: ['limo', 'murcielago', 'jabali', 'cuervo', 'esqueleto', 'arana', 'caballero', 'lobo', 'rey_limo',
        'limo_grande', 'golem', 'reina_arana', 'arbol_maldito'],
    })
  : null;

const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
const ctx = await nav.newContext({
  viewport: { width: +ancho, height: +alto },
  deviceScaleFactor: +escala,
  hasTouch: !!tactil,
  isMobile: !!tactil,
});
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('ERROR', e.message));
// Solo en la primera carga: una recarga del juego no debe borrar lo que guardó la partida.
await p.addInitScript((r) => {
  if (sessionStorage.getItem('capturas')) return;
  sessionStorage.setItem('capturas', '1');
  localStorage.clear();
  if (r) localStorage.setItem('nenufar.records', r);
}, RECORDS);
await p.goto(URL_JUEGO + query);
await p.waitForTimeout(3000);

const FLECHAS = { U: 'ArrowUp', D: 'ArrowDown', L: 'ArrowLeft', R: 'ArrowRight' };
for (const paso of pasos.split(',').filter(Boolean)) {
  const [k, v] = paso.split(':');
  if (k === 'E') {
    await p.keyboard.press('Enter');
    await p.waitForTimeout(1500);
  } else if (k === 'X' || k === 'I') {
    await p.keyboard.press(k === 'X' ? 'Escape' : 'i');
    await p.waitForTimeout(1000);
  } else if (k === 'W') await p.waitForTimeout(+v);
  else if (k === 'S') await p.screenshot({ path: path.join(SALIDA, v + '.png') });
  else if (FLECHAS[k]) {
    await p.keyboard.down(FLECHAS[k]);
    await p.waitForTimeout(+v);
    await p.keyboard.up(FLECHAS[k]);
    await p.waitForTimeout(300);
  } else if (k.startsWith('k')) {
    await p.keyboard.press(k.slice(1));
    await p.waitForTimeout(+v || 600);
  } else throw new Error(`Paso desconocido: ${paso}`);
}
await nav.close();
