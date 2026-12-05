// Variantes de las rampas de una zona: node variantes.cjs <zona> -> JSON {nombre: base64}
const P = require('./codixel/pixel.js');
const hd = require(__dirname + '/../../src/data/hd2d.json');
const hex = (c) => '#' + [c & 255, (c >> 8) & 255, (c >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('');
const R = (hue, sat, opt = {}) => P.hueRamp(8, { hue, sat, light: [0.06, 0.82], shift: 25, ...opt }).map(hex);
const z = process.argv[2];
const base = hd.zonas[z].rampas;
const con = (cambios) => { const r = base.map((x) => x.slice()); for (const [i, v] of Object.entries(cambios)) r[i] = v; return r; };
// Oscurece las rampas `indices` con una curva de potencia por canal: el negro sigue negro y los claros bajan.
const oscuras = (indices, g) =>
  con(Object.fromEntries(indices.map((i) => [i, base[i].map((h) =>
    '#' + [1, 3, 5].map((k) => Math.round(255 * (parseInt(h.slice(k, k + 2), 16) / 255) ** g).toString(16).padStart(2, '0')).join(''))])));
// Tiñe la mitad oscura de las rampas `indices` hacia el matiz `h` (grados) con saturación `s` (HSL): del todo en el
// primer escalón y nada a partir del cuarto. La luminosidad no cambia.
const aHsl = (hex) => {
  const [r, g, b] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
  const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
const deHsl = ([h, s, l]) => {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
};
const tenidas = (indices, h, s) =>
  con(Object.fromEntries(indices.map((i) => [i, base[i].map((c, k) => {
    const w = Math.max(0, 1 - k / 4);
    if (w === 0) return c;
    const [h0, s0, l] = aHsl(c);
    const dh = ((h - h0 + 540) % 360) - 180; // por el camino corto
    return deHsl([(h0 + dh * w + 360) % 360, s0 + (s - s0) * w, l]);
  })])));
const V = {
  bosque: {
    '1 corregida': con({ 1: R(215, 0.12, { shift: 20 }), 2: R(188, 0.4), 5: R(100, 0.45) }),
    '2 viva': con({ 0: R(80, 0.5, { light: [0.1, 0.8] }), 1: R(215, 0.12, { shift: 20 }), 2: R(185, 0.42), 4: R(70, 0.4), 5: R(92, 0.55, { light: [0.08, 0.78] }) }),
    '3 fresca': con({ 1: R(215, 0.12, { shift: 20 }), 2: R(190, 0.38), 5: R(118, 0.4) }),
  },
  ruinas: {
    '1 calida': con({ 0: R(40, 0.18, { shift: 20 }), 3: R(28, 0.35), 4: R(35, 0.12, { shift: 15, light: [0.05, 0.6] }) }),
    '2 arenisca': con({ 0: R(42, 0.3, { shift: 20 }), 3: R(22, 0.38), 4: R(30, 0.18, { shift: 15, light: [0.05, 0.6] }) }),
    '2a sin claros': con({ 0: R(42, 0.3, { shift: 20, light: [0.06, 0.7] }), 3: R(22, 0.38, { light: [0.06, 0.7] }), 4: R(30, 0.18, { shift: 15, light: [0.05, 0.6] }), 5: R(38, 0.34, { light: [0.08, 0.7] }) }),
    '2b personajes oscuros': con({ 0: R(42, 0.3, { shift: 20 }), 3: R(22, 0.38), 4: R(30, 0.18, { shift: 15, light: [0.05, 0.6] }), 7: R(355, 0.6, { light: [0.06, 0.66] }), 9: R(268, 0.45, { light: [0.08, 0.66] }) }),
    '3 gris luz calida': con({ 0: R(220, 0.08, { shift: 80, satDrop: 0 }), 4: R(220, 0.06, { shift: 60, light: [0.05, 0.6] }) }),
  },
  cripta: {
    '1 mas morada': con({ 2: R(258, 0.3, { shift: 30 }), 3: R(248, 0.18, { shift: 25 }) }),
    '2 mas fria': con({ 2: R(228, 0.22, { shift: 25 }), 3: R(215, 0.12, { shift: 20 }) }),
    '4 camino intenso': con({ 5: R(290, 0.72, { shift: 30, satDrop: 0.1, light: [0.08, 0.78] }) }),
    '3 con musgo': con({ 2: R(258, 0.3, { shift: 30 }), 3: R(140, 0.3, { light: [0.05, 0.6] }) }),
    // Piedra y suelo (0-3) más oscuros; oro (4) y camino morado (5) igual.
    'oscuras 1,5': oscuras([0, 1, 2, 3], 1.5),
    'oscuras 2': oscuras([0, 1, 2, 3], 2),
    // Oscuros violetas como en `main` (medido: matiz 252, saturación 0,5-0,65).
    'violeta suave': tenidas([0, 1, 2, 3], 252, 0.3),
    'violeta media': tenidas([0, 1, 2, 3], 252, 0.45),
    'violeta fuerte': tenidas([0, 1, 2, 3], 252, 0.6),
  },
  cauce: {
    '1 lecho pardo': con({ 3: R(18, 0.25, { light: [0.04, 0.5] }), 4: R(24, 0.3) }),
    '2 obsidiana violacea': con({ 1: R(285, 0.22, { shift: 25 }), 3: R(18, 0.25, { light: [0.04, 0.5] }), 4: R(24, 0.3) }),
    '3 brasa viva': con({ 1: R(285, 0.22, { shift: 25 }), 2: R(12, 0.85, { shift: 45, satDrop: 0.1 }), 3: R(18, 0.25, { light: [0.04, 0.5] }), 4: R(24, 0.3), 5: R(30, 0.9, { satDrop: 0.1, light: [0.15, 0.85] }) }),
    // Obsidiana y lecho (0, 1, 3, 4) más oscuros; brasa (2) y fuego (5) igual.
    'oscuras 1,5': oscuras([0, 1, 3, 4], 1.5),
    'oscuras 2': oscuras([0, 1, 3, 4], 2),
    // Oscuros granates como en `main` (medido: matiz ~350, saturación 0,25-0,4).
    'granate suave': tenidas([0, 1, 3, 4], 350, 0.25),
    'granate media': tenidas([0, 1, 3, 4], 350, 0.38),
    'granate fuerte': tenidas([0, 1, 3, 4], 350, 0.5),
    // Lava: la rampa de brasa (2) más roja y saturada, amarilla solo arriba (las chispas).
    'lava roja': con({ 2: R(2, 0.92, { shift: 45, light: [0.07, 0.62] }) }),
    'lava roja oscura': con({ 2: R(0, 0.9, { shift: 50, light: [0.05, 0.55] }) }),
    'lava roja viva': con({ 2: R(10, 0.92, { shift: 35, light: [0.07, 0.62] }) }),
    'lava anaranjada': con({ 2: R(14, 0.95, { shift: 30, light: [0.08, 0.65] }) }),
  },
}[z];
const out = {};
for (const [k, r] of Object.entries(V)) out[k] = Buffer.from(JSON.stringify(r)).toString('base64');
console.log(JSON.stringify(out));
