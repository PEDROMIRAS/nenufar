import * as THREE from 'three';
import { inyectarAlbedo } from './pixelar';

/**
 * Lo que queda entre la cámara y la heroína se vuelve transparente: los fragmentos más cerca de la cámara
 * que ella (Z del mundo mayor que la suya) y dentro de un círculo de pantalla alrededor de ella se descartan
 * con un tramado ordenado. Así no hace falta ordenar transparencias y vale igual para árboles, muros y sprites.
 */
export const uniformesTransparencia = {
  /** Posición de la heroína en el mundo (casillas) y en pantalla (píxeles del dibujo). */
  uHeroe: { value: new THREE.Vector3() },
  uHeroePx: { value: new THREE.Vector2() },
  uRadioPx: { value: 1 },
  /** Casillas por delante de la heroína desde las que empieza, y opacidad que se quita como mucho. */
  uMargen: { value: 0 },
  uMaximo: { value: 0 },
};

/**
 * Viento en las hojas. Cada grumo (una bola de copa, un cono de pino, una instancia del borde) se
 * corre entero, sin deformarse, un número entero de píxeles del dibujo: una onda que llega antes a los grumos que
 * están más atrás en la dirección del viento, y ráfagas lentas que empujan uno más. Lo marca el define `VIENTO`.
 */
export const uniformesViento = {
  uVientoT: { value: 0 },
  /** Dirección en el suelo (x, z), unitaria. */
  uVientoDir: { value: new THREE.Vector2(1, 0) },
  /** Radianes de la onda por casilla y por segundo. */
  uVientoK: { value: 0 },
  uVientoW: { value: 0 },
  /** Píxeles que corre la onda como mucho, y los de más de una ráfaga. */
  uVientoPx: { value: 1 },
  uRafagaPx: { value: 1 },
  uRafagaK: { value: 0 },
  uRafagaW: { value: 0 },
  /** Desde dónde de la subida de cada ráfaga empieza a empujar (0-1; más, ráfagas más cortas). */
  uRafagaUmbral: { value: 0 },
  /** Casillas que mide un píxel del dibujo. */
  uPixelMundo: { value: 0 },
};

const VERTEX_DECL = /* glsl */ `varying vec3 vPosMundo;
#ifdef VIENTO
uniform float uVientoT;
uniform vec2 uVientoDir;
uniform float uVientoK;
uniform float uVientoW;
uniform float uVientoPx;
uniform float uRafagaPx;
uniform float uRafagaK;
uniform float uRafagaW;
uniform float uRafagaUmbral;
uniform float uPixelMundo;
#endif
void main() {`;
const VERTEX_VIENTO = /* glsl */ `#ifdef VIENTO
{
  mat4 mm = modelMatrix;
  #ifdef USE_INSTANCING
    mm = modelMatrix * instanceMatrix;
  #endif
  vec3 centro = mm[3].xyz;
  float lugar = dot(centro.xz, uVientoDir);
  float onda = 0.5 + 0.5 * sin(lugar * uVientoK - uVientoT * uVientoW);
  float rafaga = smoothstep(uRafagaUmbral, 1.0, 0.5 + 0.5 * sin(uVientoT * uRafagaW - lugar * uRafagaK));
  float px = floor(onda * uVientoPx + rafaga * uRafagaPx + 0.5);
  vec3 desp = vec3(uVientoDir.x, 0.0, uVientoDir.y) * px * uPixelMundo;
  transformed += inverse(mat3(mm)) * desp;
}
#endif
#include <project_vertex>`;
const VERTEX_POS = /* glsl */ `#include <project_vertex>
{
  vec4 pm = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    pm = instanceMatrix * pm;
  #endif
  vPosMundo = (modelMatrix * pm).xyz;
}`;
const FRAGMENT_DECL = /* glsl */ `varying vec3 vPosMundo;
uniform vec3 uHeroe;
uniform vec2 uHeroePx;
uniform float uRadioPx;
uniform float uMargen;
uniform float uMaximo;
const float BAYER[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
void main() {`;
const FRAGMENT_CORTE = /* glsl */ `#include <clipping_planes_fragment>
if (vPosMundo.z > uHeroe.z + uMargen) {
  vec2 d = (gl_FragCoord.xy - uHeroePx) / uRadioPx;
  float f = min(uMaximo, (1.0 - dot(d, d)) * 2.0);
  ivec2 p = ivec2(mod(gl_FragCoord.xy, 4.0));
  if (f > (BAYER[p.x + p.y * 4] + 0.5) / 16.0) discard;
}`;

function parche(shader: THREE.WebGLProgramParametersWithUniforms): void {
  inyectarAlbedo(shader);
  Object.assign(shader.uniforms, uniformesTransparencia, uniformesViento);
  shader.vertexShader = shader.vertexShader
    .replace('void main() {', VERTEX_DECL)
    .replace('#include <project_vertex>', VERTEX_POS)
    .replace('#include <project_vertex>', VERTEX_VIENTO);
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', FRAGMENT_DECL)
    .replace('#include <clipping_planes_fragment>', FRAGMENT_CORTE);
}

/** Hace que el material se vuelva transparente cuando tapa a la heroína. Devuelve el mismo material. */
export function transparentar<M extends THREE.Material>(material: M): M {
  material.onBeforeCompile = parche;
  return material;
}

/** Marca el material como hojas que mueve el viento. Devuelve el mismo material. */
export function conViento<M extends THREE.Material>(material: M): M {
  // three.js lee `defines` de cualquier material, aunque sus tipos solo lo declaren en ShaderMaterial.
  const m = material as M & { defines?: Record<string, string> };
  m.defines = { ...m.defines, VIENTO: '' };
  return material;
}
