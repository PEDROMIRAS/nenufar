import * as THREE from 'three';
import { SALA_ALTO, SALA_ANCHO } from '../pantalla';

/**
 * El filtro de pixel art sobre el fotograma (la escena se dibuja a 32 px por casilla y se amplía sin suavizar): cada
 * píxel toma el color de la paleta de la zona más cercano al que tiene iluminado (en OKLab), sin alejarse mucho de su
 * tono propio sin luz (`pesoPropio`), con un tramado Bayer 4×4 en el borde entre dos escalones, anclado a la sala para
 * que no centellee al moverse la cámara. Lleva también la viñeta, pegada a la sala por lo mismo. Va después del
 * OutputPass, así que trabaja en sRGB y los colores de la paleta salen exactos.
 */

/**
 * El dibujo sin luz (albedo): con `uAlbedo` a 1, todo material de la escena devuelve su propio color (textura y
 * color, sin luces, sombras ni niebla). El filtro saca de él el tono propio, porque con luces de color (antorchas,
 * braseros, el fuego fatuo) el dibujo iluminado engaña: la obsidiana a la luz de un brasero parece brasa.
 */
export const uniformeAlbedo = { uAlbedo: { value: 0 } };

/** Añade al sombreador la salida sin luz; no toca los que no son materiales de la escena (los de los pases). */
export function inyectarAlbedo(shader: THREE.WebGLProgramParametersWithUniforms): void {
  const f = shader.fragmentShader;
  if (!f.includes('vec4 diffuseColor')) return;
  const fin = f.lastIndexOf('}');
  shader.uniforms.uAlbedo = uniformeAlbedo.uAlbedo;
  shader.fragmentShader =
    'uniform float uAlbedo;\n' +
    f.slice(0, fin) +
    'if (uAlbedo > 0.5) gl_FragColor = vec4(diffuseColor.rgb, gl_FragColor.a);\n' +
    f.slice(fin);
}

/** Todos los materiales sin parche propio llevan la salida sin luz. Antes de compilar nada. */
THREE.Material.prototype.onBeforeCompile = inyectarAlbedo;

/** Rampas (las 10 de la zona y las comunes) y escalones por rampa (el sombreador las recorre enteras). */
export const RAMPAS = 11;
export const PASOS = 8;
const COLORES = RAMPAS * PASOS;

/** sRGB (0-1) a OKLab, igual que en el sombreador. */
function oklab(r: number, g: number, b: number, destino: THREE.Vector3): void {
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [lr, lg, lb] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  destino.set(
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  );
}

/**
 * Pone en el filtro las rampas de la zona y las comunes a todas (el agua de la fuente), de 8 colores «#rrggbb» cada
 * una, de oscura a clara; si entre todas no son `RAMPAS` completas, no cambia nada.
 */
export function ponerRampas(
  uniforms: Record<string, THREE.IUniform>,
  rampas: readonly (readonly string[])[],
  comunes: readonly (readonly string[])[],
): void {
  const todas = [...rampas, ...comunes];
  if (todas.length !== RAMPAS || todas.some((r) => r.length !== PASOS)) return;
  const colores = uniforms.colores!.value as THREE.Vector3[];
  const labs = uniforms.labs!.value as THREE.Vector3[];
  const c = new THREE.Color();
  todas.flat().forEach((h, i) => {
    // THREE.Color guarda en lineal; el filtro trabaja en sRGB.
    c.set(h).convertLinearToSRGB();
    colores[i]!.set(c.r, c.g, c.b);
    oklab(c.r, c.g, c.b, labs[i]!);
  });
}

export function crearPixelado(p: { tramado: number; pesoLuz: number }) {
  return {
    uniforms: {
      tDiffuse: { value: null },
      /** El dibujo sin luz (lineal): de él sale el tono propio. */
      tAlbedo: { value: null as THREE.Texture | null },
      colores: { value: Array.from({ length: COLORES }, () => new THREE.Vector3()) },
      labs: { value: Array.from({ length: COLORES }, () => new THREE.Vector3()) },
      /** Cuánto mueve el tramado la luminosidad (OKLab) antes de elegir color (0 = sin tramado). */
      tramado: { value: p.tramado },
      /** Cuánto pesa la luminosidad frente al tono al elegir color (más de 1: si no, las sombras se aclaran). */
      pesoLuz: { value: p.pesoLuz },
      /** Cuánto se aclara el fotograma antes de llevarlo a la paleta (por zona). */
      brillo: { value: 1 },
      /** Cuánto se ha corrido el encuadre, en píxeles del dibujo: la trama se corre con él y no centellea. */
      origen: { value: new THREE.Vector2() },
      /** Cuánto se protege el tono propio al elegir color (por zona). */
      pesoPropio: { value: 0 },
      /** Oscuridad de la viñeta (0 = sin viñeta) y cuánto se extiende. */
      vineta: { value: 0 },
      vinetaOffset: { value: 1 },
      /** Esquina de arriba a la izquierda de la sala y alto del dibujo, en píxeles del dibujo (la viñeta va con la sala). */
      sala: { value: new THREE.Vector3() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      #define RAMPAS ${RAMPAS}
      #define PASOS ${PASOS}
      uniform sampler2D tDiffuse;
      uniform sampler2D tAlbedo;
      uniform vec3 colores[RAMPAS * PASOS];
      uniform vec3 labs[RAMPAS * PASOS];
      uniform float tramado;
      uniform float pesoLuz;
      uniform float brillo;
      uniform vec2 origen;
      uniform float pesoPropio;
      uniform float vineta;
      uniform float vinetaOffset;
      uniform vec3 sala;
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
        int t[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
        return (float(t[i.x + i.y * 4]) + 0.5) / 16.0;
      }
      void main() {
        // Posición en la sala (0-1) y la viñeta desde su centro, sin pasar en las esquinas de su máximo dentro de ella.
        vec2 enSala = vec2(gl_FragCoord.x - sala.x, sala.z - gl_FragCoord.y - sala.y) / vec2(${SALA_ANCHO}.0, ${SALA_ALTO}.0);
        vec2 v = (enSala - 0.5) * vinetaOffset;
        float cuanto = vineta > 0.0 ? min(dot(v, v), 0.5 * vinetaOffset * vinetaOffset) : 0.0;
        vec3 iluminado = mix(texture2D(tDiffuse, vUv).rgb * brillo, vec3(1.0 - vineta), cuanto);
        vec3 lab = oklab(clamp(iluminado, 0.0, 1.0));
        // El dibujo sin luz está en lineal (no pasa por el OutputPass): a sRGB.
        vec3 al = clamp(texture2D(tAlbedo, vUv).rgb, 0.0, 1.0);
        al = mix(al * 12.92, 1.055 * pow(al, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, al));
        vec3 propio = oklab(al);

        // El tono propio, con el croma que tendría a la luz que recibe el píxel.
        vec2 tono = propio.yz * (lab.x / max(propio.x, 1e-3));
        vec3 t = lab;
        t.x += (bayer(gl_FragCoord.xy - origen) - 0.5) * tramado;
        vec3 elegido = colores[0];
        float mejor = 1e9;
        for (int i = 0; i < RAMPAS * PASOS; i++) {
          vec3 d = labs[i] - t;
          d.x *= pesoLuz;
          vec2 g = labs[i].yz - tono;
          float e = dot(d, d) + pesoPropio * dot(g, g);
          if (e < mejor) { mejor = e; elegido = colores[i]; }
        }
        gl_FragColor = vec4(elegido, 1.0);
      }
    `,
  };
}
