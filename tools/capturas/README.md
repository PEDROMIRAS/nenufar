# Capturas del README

Rehacen las imágenes de `docs/capturas/` y `public/og.png` (la de `og:image`) jugando el juego con Playwright.

Requisitos: `npm run dev -- --port 5199` en marcha y Playwright instalado en `tools/video` (`cd tools/video && npm
install`), que usa el Chrome del sistema.

- `node tools/capturas/todas.mjs`: todas, en dos tandas en paralelo (unos 2-3 minutos).
- `node tools/capturas/capturar.mjs '<query>' '<pasos>' [ancho alto escala tactil]`: una sola, con pasos propios
  (la lista de pasos está al principio del archivo). Ejemplo: `node tools/capturas/capturar.mjs '?reto=gana'
  'W:2500,S:reto'`. Con `SALIDA=carpeta` se guarda en otro sitio, para probar sin tocar las del README.
- `node tools/capturas/og.mjs`: solo `public/og.png`.

El juego se abre en `http://localhost:5199/` (la raíz): en `/nenufar/` también carga, pero sin la letra Space Mono.

Los recorridos dependen de `?semilla=7` y de cuánto tiempo se mantiene cada flecha. Si cambian el generador de zonas,
las plantillas o la velocidad de la heroína, alguna captura puede salir en otra sala o abrir un menú: mirarlas
todas antes de subirlas.
