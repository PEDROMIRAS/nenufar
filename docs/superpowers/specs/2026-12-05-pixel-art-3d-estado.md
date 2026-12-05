# Pixel art en 3D: estado de la prueba (2026-12-05)

Rama `prueba-pixel` (sale de `main`, sin fusionar). Es una **prueba**: solo se activa con `?pixel` en la dirección; sin
él, el juego se ve exactamente como en `main`. Este documento es para retomarla desde otro ordenador.

## Qué quiere Pedro

- Pasar el arte a **«pixel art moderno, pero programado»** sin dejar la escena 3D de Three.js. Eligió la **opción A**:
  dibujar el 3D a baja resolución (32 px por casilla), con paleta cerrada por zona y tramado (estilo Codixel).
- Para luz y sombras, la **opción B**: rampas de luz (10 rampas de 8 escalones por zona, de oscuro frío a claro cálido).
- **Último comentario (2026-12-05), lo siguiente que hay que hacer:** le gusta más el pixelado, pero **echa de menos la
  sobriedad y la oscuridad que tenían algunas zonas con el aspecto de antes** («esa oscuridad molaba mucho más»). Las
  rampas afinadas aclararon todo (sobre todo la Cripta y el Cauce). Hay que recuperar esa oscuridad conservando el
  pixelado. **Falta preguntarle qué zonas** le gustaban oscuras (probablemente la Cripta y el Cauce, quizá el Bosque).

## Referencias

Vídeos de Instagram en `docs/superpowers/mockups/referencias-pixel-3d/` (6 MP4, 304 MB). **No están en git** (uno pasa
de los 100 MB que admite GitHub; la carpeta está en `.gitignore`). Como `~/Documents` está en iCloud, en otro Mac con la
misma cuenta deberían aparecer solos; si no, copiarlos a mano.

- asynkimo: nieve que se acumula por etapas, píxel a píxel.
- spritecook: «Traveling Waves» (hojas en grumos movidas por ondas: hecho, ver Viento), «Fix Boring Water» (agua en 6
  capas: profundidad, luz del cielo, reflejos de árboles, orilla, orilla de atrás, gotas y hojas), transiciones de
  pantalla (tramado y barrido), «Pixels → CRT» y una mazmorra con antorchas.
- andyesdev: VOXPIX (capa ASCII para agentes).
- codigollamingo: Codixel (paleta de 8/16/32 colores, tramado, Three.js).

SpriteCook (`github.com/SpriteCook/claude-plugin`) es un MCP alojado que gasta créditos (gratis: 40 cada 30 días, las
imágenes salen en su galería pública) y pide iniciar sesión por OAuth: **no está instalado**; si Pedro lo quiere, lo
instala él en una sesión interactiva. Sus técnicas se replican en código.

## Qué hay hecho (todo detrás de `?pixel`)

1. **Dibujo a la resolución de la sala** (`mundo.ts`, `ajustarTamano`): densidad `SALA_ANCHO / rectSala().ancho`, ampliado
   con `image-rendering: pixelated`. Sin tilt-shift, bloom ni viñeta; sombras `BasicShadowMap`. Cadena:
   `RenderPass → OutputPass → ShaderPass` de pixelado.
2. **Cámara a la rejilla** (`encuadrar`, `colocarActor`): el desplazamiento de la cámara y los actores se redondean a
   píxeles del dibujo (cambio de píxeles entre fotogramas al moverse: del 22-29 % al 6-12 %). `&sinrejilla` lo quita.
3. **Filtro de paleta** (`src/render/mundo/pixelar.ts`): cuantiza en OKLab contra las 80 entradas de la zona, con
   tramado Bayer 4×4 anclado al encuadre (uniforme `origen`, para que no centellee al moverse).
   - **Pase sin luz (albedo):** todo material lleva `uAlbedo` (parche global en `THREE.Material.prototype.onBeforeCompile`
     y en el parche de transparencia); `renderizar()` dibuja primero la escena sin luz a un `WebGLRenderTarget` y el
     filtro sabe el color propio de cada píxel (así la obsidiana a la luz de un brasero no se vuelve brasa).
   - **Modo por defecto (`cercano=1`):** el color de la paleta más cercano al iluminado, penalizando el que se aleja del
     tono propio (`pesoPropio` por zona). Conserva el color de la luz. `&cercano=0` da la B pura (rampa por el tono propio,
     escalón por la luz; pierde el color de la luz).
4. **Rampas por zona** en `src/data/hd2d.json` → `zonas.<zona>.rampas` (10×8 colores), más `brillo` y `pesoPropio`.
   6 rampas de material medidas sobre los tilesets (`tools/pixel/rampas_medidas.cjs`, k-medias + `P.hueRampFrom`) y
   afinadas con Pedro, y 4 fijas para personajes (verde, rojo, oro, lavanda). Elecciones de Pedro:
   - Bosque: «la 1 con la hierba de la 2» (verdes vivos, piedra gris, agua 188°).
   - Ruinas: arenisca, **sin losas gris claro en el camino** (rampa 4 con `light: [.05, .62]`).
   - Cripta: piedra violeta con el **camino morado intenso** (rampa 5, 290°, sat .72).
   - Cauce: obsidiana violácea (rampa 1, 285°) y lecho pardo (rampas 3 y 4).
   - `brillo`: Bosque 1,3, Ruinas 1,1, Cripta 1,3, Cauce 1,3. `pesoPropio`: 0,3 (Ruinas 0,08).
5. **Viento en las hojas** (`transparencia.ts`, `uniformesViento`; números en `viento` de `hd2d.json`): copas, agujas del
   pino y hojas del arbusto se desplazan en grumos rígidos un número entero de píxeles, con una onda que avanza en la
   dirección del viento y ráfagas. `&sinviento` lo quita.

Atajos de URL de la prueba (los lee `PRUEBA` en `pixelar.ts`): `pixel`, `tramado`, `brillo`, `pesoLuz`,
`pesoIluminado`, `cercano`, `pesoPropio`, `rampas` (base64 de un JSON 10×8, para comparar variantes sin tocar el JSON),
`sinrejilla`, `sinviento`.

Capturas: `docs/previews/pixel_cuatro_zonas.png` (antes / después, las cuatro), `pixel_mapa_bosque.png`,
`rampas_<zona>.png` (las variantes que se compararon), `prueba_pixel_*.png` y `prueba_pixel_viento.gif`.

## Cómo recuperar la oscuridad (siguiente paso, propuesta sin probar)

Por qué se aclaró: (a) `brillo` 1,3 multiplica el fotograma antes de cuantizar; (b) las rampas empiezan en una
luminosidad de 0,06 (HSL), así que no hay negros de verdad y las sombras profundas suben al primer escalón; (c) las
rampas afinadas tiran a claras en los suelos; (d) el 2026-11-20 se aclararon las luces de la Cripta y el Cauce en
`hd2d.json` (cielo 3,2 / 3,0 y principal 2,2), y el filtro hereda esa luz.

Palancas, de menos a más trabajo (todas por zona y comparables con la URL antes de tocar el JSON):

1. `&brillo=1` o menos en la Cripta y el Cauce (y quizá el Bosque).
2. Bajar el extremo oscuro de las rampas de material (`light: [0.02, …]`) para que haya casi negros y la sombra se
   quede negra, y bajar el extremo claro de los suelos.
3. Con `?pixel`, usar las luces de antes del 2026-11-20 en la Cripta y el Cauce (cielo 1,4 / 1,6, principal 1,0 / 1,2):
   un campo `pixel` dentro de cada zona de `hd2d.json` que pise esos valores solo en el modo pixel.
4. Que la cuantización pese más la luminosidad (`d.x *= 1.4` en el sombreador) para que no aclare las sombras.

Método: capturar el aspecto de `main` y el de `?pixel` con cada variante lado a lado (`tools/pixel/comparar.py`) y que
Pedro elija, como se hizo con las rampas.

## Qué falta además

- Probarlo en un **móvil real** y medir el rendimiento: cada fotograma se dibuja dos veces (con luz y sin luz).
- Revisar más salas: solo se afinó con una sala de combate por zona (`<zona>_combate_01`). Faltan salas oscuras, la
  fuente, el combate (su fondo), la portada en vertical y la calidad baja.
- Decidir con Pedro cómo entra en el juego: sustituye al aspecto actual o queda como opción en Ajustes. Después,
  convertirlo en un hito como los demás (spec, plan, revisión) y quitar el `?pixel`.
- Ideas de las referencias sin empezar: agua en capas, transiciones de pantalla con tramado, CRT, nieve por etapas,
  grumos de hojas más pequeños, sombras de las copas quietas con el viento.

## Herramientas (`tools/pixel/`)

Ver `tools/pixel/README.md`. Necesitan el servidor de desarrollo en el puerto 5199 (`npm run dev -- --port 5199`),
Playwright de `tools/video/node_modules` (`cd tools/video && npm install`) con el Chrome del sistema y, para los `.py`,
Python con Pillow y NumPy.
