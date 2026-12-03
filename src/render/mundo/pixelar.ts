import * as THREE from 'three';

/**
 * PRUEBA (rama `prueba-pixel`, desechable): lleva cada píxel del fotograma al color más cercano de una paleta
 * cerrada (comparando en OKLab, que se parece más a como vemos), con un tramado Bayer 4×4 suave antes de elegir.
 * Va después del OutputPass, así que trabaja en sRGB y los colores de la paleta salen exactos.
 */

/** PRUEBA: `?pixel` en la dirección pone el modo pixel art (filtro, rejilla y viento). */
export const PRUEBA = new URLSearchParams(location.search);
export const MODO_PIXEL = PRUEBA.has('pixel');

/** Cuántos colores lleva cada paleta (el sombreador la recorre entera). */
export const COLORES_PALETA = 32;

/** Pone `paleta` (colores «#rrggbb») en el filtro; si no tiene los 32 colores, no cambia nada. */
export function ponerPaleta(
  uniforms: { paleta?: { value: unknown } },
  paleta: readonly string[] | undefined,
): void {
  const destino = uniforms.paleta?.value as THREE.Vector3[] | undefined;
  if (!destino || !paleta || paleta.length !== COLORES_PALETA) return;
  for (let i = 0; i < COLORES_PALETA; i++) {
    const c = new THREE.Color(paleta[i]!);
    // THREE.Color pasa el hex a lineal; el filtro trabaja en sRGB.
    c.convertLinearToSRGB();
    destino[i]!.set(c.r, c.g, c.b);
  }
}

export function crearPixelado(tramado: number, brillo: number) {
  const colores = Array.from({ length: COLORES_PALETA }, () => new THREE.Vector3());
  return {
    uniforms: {
      tDiffuse: { value: null },
      paleta: { value: colores },
      tramado: { value: tramado },
      brillo: { value: brillo },
      /** Cuánto se ha corrido el encuadre, en píxeles del dibujo: la trama se corre con él y no centellea. */
      origen: { value: new THREE.Vector2() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform vec3 paleta[${colores.length}];
      uniform float tramado;
      uniform float brillo;
      uniform vec2 origen;
      varying vec2 vUv;

      vec3 lineal(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
      vec3 oklab(vec3 srgb) {
        vec3 c = lineal(srgb);
        float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
        float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
        float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
        l = pow(l, 1.0 / 3.0); m = pow(m, 1.0 / 3.0); s = pow(s, 1.0 / 3.0);
        return vec3(
          0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
          1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
          0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
      }
      float bayer(vec2 p) {
        ivec2 i = ivec2(mod(p, 4.0));
        int k = i.x + i.y * 4;
        int t[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
        return (float(t[k]) + 0.5) / 16.0 - 0.5;
      }
      void main() {
        vec3 c = texture2D(tDiffuse, vUv).rgb * brillo;
        c = clamp(c + bayer(gl_FragCoord.xy - origen) * tramado, 0.0, 1.0);
        vec3 lab = oklab(c);
        vec3 mejor = paleta[0];
        float dist = 1e9;
        for (int i = 0; i < ${colores.length}; i++) {
          vec3 d = oklab(paleta[i]) - lab;
          d.x *= 1.4; // la luminosidad pesa más: mantiene el volumen
          float e = dot(d, d);
          if (e < dist) { dist = e; mejor = paleta[i]; }
        }
        gl_FragColor = vec4(mejor, 1.0);
      }
    `,
  };
}
