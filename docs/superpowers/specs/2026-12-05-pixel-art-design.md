# Pixel art en 3D como único aspecto: diseño

Fecha: 2026-12-05. Rama `pixel-art` (sale de `prueba-pixel`).

## Qué y por qué

La prueba de la rama `prueba-pixel` (estado y decisiones en `2026-12-05-pixel-art-3d-estado.md`) dibuja la escena 3D a
32 px por casilla con una paleta cerrada por zona, tramado y rampas de luz. Pedro la ha afinado zona a zona y decidió
(2026-12-05) que **sustituye al aspecto actual**, no como opción en Ajustes: dos aspectos doblan el trabajo de revisión
de cada cambio de luz, arte o salas.

Este hito convierte en el comportamiento normal todo lo que hoy cuelga de `?pixel` y borra el camino del aspecto
anterior. **El aspecto no cambia** respecto a `?pixel` en la rama de prueba: se comprueba con capturas antes y después.

## Qué cambia

1. **Sin `?pixel`.** El filtro de paleta, el pase sin luz (albedo), la cámara a la rejilla, los sprites de píxel en
   píxel, el viento en las hojas, la viñeta pegada a la sala, las luces quietas y el desenfoque en el combate, la lava
   que brilla y la intensidad propia de las luces pasan a ser siempre así.
2. **Se borra el camino anterior:** bloom (`UnrealBloomPass`, `bloom` de `hd2d.json`), viñeta de pantalla
   (`VignetteShader`), desenfoque de los bordes del mapa (`enfocarBordes`, `bordes` de `hd2d.json` y el modo `bordes`
   de `desenfoque.ts`), sombras suaves (`PCFSoftShadowMap`) y la resolución de pantalla (`resolucionMaxima`).
3. **Los números de la prueba, a sus campos definitivos en `hd2d.json`** (ninguno en el código):
   - `luzPixel` de la Cripta y el Cauce sustituye a su `cielo.intensidad` y `principal.intensidad` (1,4 / 1,0 y
     1,6 / 1,2) y desaparece.
   - `vinetaPixel` de cada zona pasa a `vineta` (la oscuridad; sin ella, sin viñeta) y el `vineta` general queda solo
     con `offset`.
   - `hundido.emisivoPixel` pasa a `hundido.emisivo`.
   - `intensidadPixel` de la hoguera sustituye a su `intensidad` (8).
   - El tramado (0,15, hoy en el código) pasa a `pixel.tramado`.
   - `rampas`, `brillo`, `pesoPropio` y `rampasComunes` dejan de ser opcionales.
4. **El filtro pierde el modo B** (`cercano` 0: rampa por el tono propio y escalón por la luz) y sus dos pesos
   (`pesoLuz`, `pesoIluminado`): nunca se eligió.
5. **Atajos de prueba:** se quitan todos (`tramado`, `brillo`, `pesoLuz`, `pesoIluminado`, `cercano`, `pesoPropio`,
   `sinrejilla`, `sinviento`, `luzActual`, `vineta`, `lava`). Se queda **`?rampas=`** (JSON en base64, solo en
   desarrollo), que usan las herramientas de `tools/pixel` para comparar paletas: pasa a `core/atajos.ts` con su test,
   como los demás, y `main.ts` lo pone en las rampas de todas las zonas.
6. **Calidad baja:** igual que en la prueba (sin desenfoque en el combate, sin sombras, sin relieve).

## Fuera del hito

- Capturas del README (`docs/capturas/`) y la imagen para compartir (`public/og.png`): siguen siendo del aspecto
  anterior. Se rehacen en un paso aparte.
- Ideas de las referencias (agua en capas, transiciones con tramado, chispas en la lava, CRT).
- Probar en un móvil real (lo hace Pedro).

## Cómo se comprueba

- Capturas con la rama de prueba y `?pixel` (portada de las cuatro zonas, fuente, portada vertical, tres combates y la
  calidad baja) frente a las del hito sin parámetros: diferencia del orden del ruido de las animaciones (≤ 5 %).
- `npm test`, `npm run lint` y `npm run build`.
- Revisión final con un revisor nuevo (Opus).
