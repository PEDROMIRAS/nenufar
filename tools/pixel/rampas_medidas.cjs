// Rampas medidas sobre el arte de cada zona (método de Codixel: medir colores y P.hueRampFrom).
const P = require('./codixel/pixel.js');
const T = __dirname + '/../../public/assets/tilesets/';
const hex = (c) => '#' + [c & 255, (c >> 8) & 255, (c >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('');
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lab = ([r, g, b]) => {
  const [x, y, z] = [r, g, b].map((v) => lin(v / 255));
  const l = Math.cbrt(0.4122 * x + 0.5363 * y + 0.0514 * z), m = Math.cbrt(0.2119 * x + 0.6807 * y + 0.1074 * z), s = Math.cbrt(0.0883 * x + 0.2817 * y + 0.63 * z);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
};
const R = (hue, sat, opt = {}) => P.hueRamp(8, { hue, sat, light: [0.06, 0.82], shift: 25, ...opt }).map(hex);
const fijas = [R(110, 0.5), R(355, 0.6), R(42, 0.7, { light: [0.1, 0.88] }), R(268, 0.45, { light: [0.08, 0.85] })];
const NOMBRES_FIJAS = ['verde', 'rojo', 'oro', 'lavanda'];
const K = 6;
const salida = {}, hoja = [];
for (const z of ['bosque', 'ruinas', 'cripta', 'cauce']) {
  const cuenta = new Map();
  for (const f of [z + '.png', z + '_autotiles.png']) {
    const b = P.load(T + f);
    for (let i = 0; i < b.px.length; i++) {
      const c = b.px[i];
      if (c >>> 24 < 200) continue;
      cuenta.set(c & 0xffffff, (cuenta.get(c & 0xffffff) ?? 0) + 1);
    }
  }
  const cols = [...cuenta].map(([c, n]) => ({ rgb: [c & 255, (c >> 8) & 255, (c >> 16) & 255], n }));
  cols.forEach((c) => { const [L, a, bb] = lab(c.rgb); c.p = [L * 0.25, a, bb]; });
  // k-medias ponderadas por frecuencia, sobre el tono (a, b) y un poco de luz.
  const azar = P.rng(7);
  let cent = Array.from({ length: K }, () => cols[Math.floor(azar() * cols.length)].p.slice());
  let grupo = new Array(cols.length).fill(0);
  for (let it = 0; it < 40; it++) {
    cols.forEach((c, i) => {
      let mejor = 1e9;
      cent.forEach((k, j) => { const d = (k[0] - c.p[0]) ** 2 + (k[1] - c.p[1]) ** 2 + (k[2] - c.p[2]) ** 2; if (d < mejor) { mejor = d; grupo[i] = j; } });
    });
    cent = cent.map((k, j) => {
      let w = 0; const s = [0, 0, 0];
      cols.forEach((c, i) => { if (grupo[i] === j) { w += c.n; s.forEach((_, q) => (s[q] += c.p[q] * c.n)); } });
      return w ? s.map((v) => v / w) : k;
    });
  }
  const rampas = [];
  for (let j = 0; j < K; j++) {
    const miembros = cols.filter((_, i) => grupo[i] === j).sort((a, b) => b.n - a.n).slice(0, 40).map((c) => c.rgb);
    if (!miembros.length) continue;
    const ls = miembros.map((c) => P.toHsl(c)[2]);
    const r = P.hueRampFrom(miembros, 8, { shift: 25, light: [Math.max(0.04, Math.min(...ls) - 0.06), Math.min(0.88, Math.max(...ls) + 0.12)] });
    rampas.push(r.map(hex));
  }
  // Las Ruinas: su arte es gris y lo cálido lo pone la luz; sin una arenisca, el suelo iluminado sale gris.
  if (z === 'ruinas') rampas[rampas.length - 1] = R(38, 0.34, { light: [0.08, 0.8] });
  salida[z] = [...rampas, ...fijas];
  const b = new P.Buf(8 * 14, salida[z].length * 12);
  salida[z].forEach((r, j) => r.forEach((h, i) => b.rect(i * 14, j * 12, i * 14 + 14, j * 12 + 12, P.col([1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16))))));
  hoja.push({ buf: b, label: z.toUpperCase(), scale: 3 });
}
P.save(P.sheet(hoja, { cols: 4 }), process.argv[2]);
console.log(JSON.stringify(salida));
