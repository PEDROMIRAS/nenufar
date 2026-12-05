# Herramientas del pixel art

Diseño: `docs/superpowers/specs/2026-12-05-pixel-art-design.md`; cómo se llegó a cada número (rampas, luces,
viñeta, lava, fuente): `docs/superpowers/specs/2026-12-05-pixel-art-3d-estado.md`.

Requisitos: `npm run dev -- --port 5199` en marcha; Playwright en `tools/video` (`cd tools/video && npm install`) con el
Chrome del sistema; para los `.py`, Python con Pillow y NumPy (`python3 -m venv venv && venv/bin/pip install pillow numpy`).

`codixel/` es el núcleo de Codixel (`mankidev/codixel`, licencia MIT en `codixel/LICENSE`): `P.hueRamp`,
`P.hueRampFrom`, `P.load`, `P.save`, `P.sheet`… La skill completa se instala aparte en `.claude/skills/codixel/`.

## Capturas

- `node tools/pixel/portada.mjs '<query>' salida.png`: una sala sin partida, p. ej.
  `'portada=cripta_combate_01&vista=10.5,6.5,22'`.
- `node tools/pixel/captura.mjs '&zona=2' salida.png [ancho] [alto] [arriba]`: empieza partida (`?semilla=7`),
  pasa los menús y la pantalla de Habilidades y sube `arriba` salas.
- `combate.mjs`, `serie.mjs` (ráfaga de fotogramas), `mover.mjs` y `video.mjs` (la heroína andando, para medir el
  centelleo y el viento).

## Rampas

- `node tools/pixel/rampas_medidas.cjs hoja.png`: mide 6 rampas por zona sobre los tilesets (k-medias en OKLab +
  `P.hueRampFrom`) y dibuja la hoja.
- `node tools/pixel/variantes.cjs <zona>`: imprime variantes de rampas como `{nombre: base64}`; cada base64 va en
  `?rampas=` (atajo de desarrollo, en todas las zonas) para verlas sin tocar el JSON. Las variantes se editan en el propio script.
- `node tools/pixel/aplicar.cjs <zona> '{"5":[290,0.72,{"shift":30}]}'`: escribe esas rampas (índice → `[tono, sat,
  opciones de P.hueRamp]`) en `src/data/hd2d.json`. Busca el primer `rampas` dentro de la zona. Después, `npx prettier --write src/data/hd2d.json`.

## Comparar y medir

- `python tools/pixel/comparar.py salida.png "titulo=img.png" ...`: rejilla de 3 columnas con un recorte ampliado debajo.
- `mide.py` (cambio de píxeles entre fotogramas seguidos) y `analiza.py` (colores de una captura).
