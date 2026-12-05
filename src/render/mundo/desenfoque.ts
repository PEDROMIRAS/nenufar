/**
 * Desenfoque tilt-shift de dos pasadas (horizontal y vertical, 9 muestras) para el fondo del combate: más cuanto más
 * lejos de la línea `r` (0 abajo, 1 arriba), `px` por unidad de distancia.
 */
export function crearDesenfoque(horizontal: boolean): {
  name: string;
  uniforms: {
    tDiffuse: { value: unknown };
    px: { value: number };
    r: { value: number };
  };
  vertexShader: string;
  fragmentShader: string;
} {
  const dir = horizontal ? 'vec2( 1.0, 0.0 )' : 'vec2( 0.0, 1.0 )';
  return {
    name: horizontal ? 'DesenfoqueH' : 'DesenfoqueV',
    uniforms: {
      tDiffuse: { value: null },
      px: { value: 0 },
      r: { value: 0.5 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform float px;
      uniform float r;
      varying vec2 vUv;
      void main() {
        vec2 d = ${dir} * px * abs( r - vUv.y );
        vec4 sum = vec4( 0.0 );
        sum += texture2D( tDiffuse, vUv - 4.0 * d ) * 0.051;
        sum += texture2D( tDiffuse, vUv - 3.0 * d ) * 0.0918;
        sum += texture2D( tDiffuse, vUv - 2.0 * d ) * 0.12245;
        sum += texture2D( tDiffuse, vUv - 1.0 * d ) * 0.1531;
        sum += texture2D( tDiffuse, vUv ) * 0.1633;
        sum += texture2D( tDiffuse, vUv + 1.0 * d ) * 0.1531;
        sum += texture2D( tDiffuse, vUv + 2.0 * d ) * 0.12245;
        sum += texture2D( tDiffuse, vUv + 3.0 * d ) * 0.0918;
        sum += texture2D( tDiffuse, vUv + 4.0 * d ) * 0.051;
        gl_FragColor = sum;
      }`,
  };
}
