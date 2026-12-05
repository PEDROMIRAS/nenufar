# Pixel art en 3D: estado de la prueba (2026-12-05)

> **Cerrado (2026-12-05):** la prueba pasó a ser el único aspecto del juego (hito `pixel-art`, diseño en
> `2026-12-05-pixel-art-design.md`). Ya no hay `?pixel` ni los atajos de prueba de abajo, salvo `?rampas=`; los
> campos `luzPixel`, `vinetaPixel`, `emisivoPixel` e `intensidadPixel` pasaron a `cielo`/`principal`, `vineta`,
> `emisivo` e `intensidad`. Lo de abajo queda como historia de cómo se llegó a cada número.

Rama `prueba-pixel` (sale de `main`, sin fusionar). Es una **prueba**: solo se activa con `?pixel` en la dirección; sin
él, el juego se ve exactamente como en `main`. Este documento es para retomarla desde otro ordenador.

## Qué quiere Pedro

- Pasar el arte a **«pixel art moderno, pero programado»** sin dejar la escena 3D de Three.js. Eligió la **opción A**:
  dibujar el 3D a baja resolución (32 px por casilla), con paleta cerrada por zona y tramado (estilo Codixel).
- Para luz y sombras, la **opción B**: rampas de luz (10 rampas de 8 escalones por zona, de oscuro frío a claro cálido).
- **Oscuridad recuperada (2026-12-05, segunda sesión):** Pedro echaba de menos la oscuridad de la Cripta y el Cauce
  («esa oscuridad molaba mucho más»). Se probaron tres palancas y eligió **luz de antes + viñeta** (ver «Oscuridad»).
  Bosque y Ruinas, sin cambios.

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
4. **Rampas por zona** en `src/data/hd2d.json` → `zonas.<zona>.rampas` (10×8 colores, más la rampa de agua común de
   `rampasComunes`), más `brillo` y `pesoPropio`.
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

## Oscuridad (hecho, 2026-12-05)

Se había aclarado porque el 2026-11-20 se subieron las luces de la Cripta y el Cauce y el filtro las hereda, y porque
el modo pixel no lleva la viñeta de `main`. Se compararon tres palancas (`docs/previews/oscuridad_*.png`):

1. **Rampas oscuras** (curva de potencia en las de piedra y suelo, variantes `oscuras` de `variantes.cjs`):
   **descartada**. El filtro elige el color más cercano, así que la piedra se pasa a las rampas de acento (morado del
   camino en la Cripta, damero naranja en el Cauce) y apenas oscurece. Bajar solo `brillo` tampoco: lo apaga todo por
   igual y queda gris.
2. **Luz de antes** (`luzPixel` por zona: cielo 1,4 / 1,6, principal 1,0 / 1,2): **elegida**.
3. **Viñeta pixelada** (`vinetaPixel` por zona, 1,15 como `main`; en el filtro, antes de cuantizar, así que baja por
   los escalones de la paleta): **elegida**.

Con menos luz ambiente, el resplandor de la grieta de brasa sobre el camino del Cauce salía en bloques naranja planos
(la luz pesaba más que el tono propio): `pesoPropio` del Cauce pasa de 0,3 a 0,6 (con 1 o más la luz pierde el color).
Salas con pocas luces (todas las de la Cripta tienen candelabros; las que menos, `combate_01` y `combate_05`, dos; en
el Cauce, `combate_04` no tiene braseros y varias tienen dos; `docs/previews/oscuridad_salas_*.png`): ninguna queda
demasiado negra, se lee todo y la sombra se parece a la de `main`. El halo del fuego fatuo sobre el camino de la Cripta
salía rosa chillón (`cripta_combate_02`): `pesoPropio` de la Cripta pasa de 0,3 a 1 (`oscuridad_fatuo_cripta.png`).
Junto al altar del Cauce (`evento_02`) el camino sale lavanda tramado; en `main` también es lavanda (la luz del altar
es morada), así que se deja.

**Fondo del combate** (`docs/previews/combate_pixel_<zona>.png`, horizontal y 390×844): se lee bien, pero (a) pierde el
color de la zona: en `main` la Cripta es violeta y el Cauce rojizo, en pixel casi gris oscuro; no es la luz (con
`&luzActual` igual), sino que los escalones oscuros de las rampas son casi grises y en `main` el bloom y el desenfoque
reparten el color de las luces; (b) sale nítido (sin el desenfoque de `main`) y compite algo más con los personajes; en
vertical, un aro de fuego del muro del Cauce queda entre los nombres de los enemigos. **Desenfoque elegido por
Pedro:** el de `main`, antes de la paleta, solo en el combate y en calidad alta (calma el fondo y quita el aro; el
bloom casi no se notaba y se quitó). **Color: puestas `violeta fuerte` en la Cripta y `granate media` en el Cauce (recomendación mía, aceptada por Pedro;
`hd2d.json`; otras salas en `docs/previews/rampas_oscuras_otras.png`).** Medido en `main`, lo oscuro es violeta (matiz 252,
saturación 0,5-0,65) en la Cripta y granate (~350, 0,25-0,4) en el Cauce. Variantes `violeta` / `granate` `suave`,
`media` y `fuerte` en `variantes.cjs` (`tenidas`: tiñen la mitad oscura de las rampas de piedra y suelo sin tocar la
luminosidad): `docs/previews/rampas_oscuras_<zona>.png` (combate arriba, mapa abajo). Elegida una, se escribe en
`hd2d.json` (sus rampas salen de `variantes.cjs`).

**Movimiento (2026-12-05):** medido con ráfagas de capturas (scripts en el scratchpad de esa sesión, temporal).
(1) Al andar en vertical, la viñeta, fija a la pantalla, resbalaba sobre el tramado y duplicaba el centelleo de los
bordes (Cripta 4,9 → 10,5 %, Cauce 7,3 → 13 % de píxeles que cambian tras alinear la cámara): **la viñeta va ahora
pegada a la sala** (uniforme `sala` del filtro) y queda como sin viñeta (5,7-7 %). En horizontal se ve igual; en
vertical el oscuro está en las paredes de los lados de la sala y no en los de la pantalla. (2) Fuego fatuo y grieta de
brasa en el mapa: cambian más que en `main` (cuantizar hace escalones del parpadeo), pero se ven bien; el anillo
magenta del fatuo sobre el camino de la Cripta acompaña a la luz (son los claros rosados de la rampa del camino).
`pesoPropio` no cambia el parpadeo de la grieta. (3) Fondo del combate: con el desenfoque, el parpadeo de las luces
movía el tramado de zonas grandes (5-14 % del fondo por fotograma; `main` 0-2 %): **en el combate en pixel las luces no
parpadean** (0-1,8 %). Sin tramado no mejoraba. **Lava del Cauce:** en pixel se veía apagada y parda (en `main` brilla
roja con chispas): es una lámina iluminada (Phong) y en pixel tiene menos luz y no hay bloom. Ahora brilla por sí misma
(`emisivoPixel` 0,3 en `zonas.cauce.hundido`; `&lava=x` para comparar) y la rampa de brasa (2) es más roja (`lava roja
viva` de `variantes.cjs`: sin ella, el brillo la volvía naranja o la llevaba a la rampa roja de los personajes, rosada).
Braseros, vetas y hoguera no cambian. Las chispas amarillas de `main` no salen. `docs/previews/pixel_lava_cauce.png`.

**Revisión del resto (2026-12-05)**, `docs/previews/revision_*.png`: el combate del Bosque y las Ruinas con desenfoque y
los jefes (Guardián, Gólem, Sacerdote; también en vertical) se leen bien y se parecen a `main` (en pixel el Bosque algo
más claro y verde y las Ruinas algo más amarillas); la calidad baja (mapa de tres zonas y combate) está bien; la portada
en vertical, bien. **Fuente, arreglada:** el agua salía cian pálida en el Bosque, lila en las Ruinas, casi blanca en la
Cripta y rosada en el Cauce (solo el Bosque tenía una rampa azul). Ahora hay una rampa de agua común a todas las zonas
(`rampasComunes` en `hd2d.json`, que se suma a las 10 de cada zona: el filtro tiene 11), del azul medido en `main`
(matiz 202) con saturación 0,85: con 0,6 o empezando más clara, la piedra gris azulada de la fuente se iba al azul.
Sin cambios en las demás salas (`docs/previews/pixel_fuente.png`). **Hoguera, arreglada:** hacía una mancha amarilla y
blanca más grande que en `main`; su luz lleva `intensidadPixel` 8 (20 fuera del modo pixel), un campo nuevo de las luces
de `hd2d.json` (`docs/previews/pixel_hoguera.png`). **Sin ver:** la presentación de los jefes (`?combate` se la salta). **Rendimiento** (móvil vertical
emulado, 390×844, dpr 3, CPU ×4; este Chrome dibuja a 165 Hz): mapa de la Cripta y combate del Cauce, igual que `main`
(165 fps, p95 6 ms); sala de descanso del Cauce, 128 fps (p95 12 ms); ningún fotograma de más de 33 ms. La GPU no se
puede frenar: el coste de dibujar dos veces en un móvil real sigue sin medir.

Para comparar: `&luzActual` quita la luz de antes, `&vineta=0` la viñeta y `&vineta=1.5` pone otra oscuridad. Visto
solo en `<zona>_combate_01`, en captura fija.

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
