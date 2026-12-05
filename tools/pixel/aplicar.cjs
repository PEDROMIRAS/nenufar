// node aplicar.cjs <zona> '<json de cambios {indice: [hue, sat, opciones]}>' : escribe las rampas en hd2d.json
const fs = require('fs');
const P = require('./codixel/pixel.js');
const ruta = __dirname + '/../../src/data/hd2d.json';
const hex = (c) => '#' + [c & 255, (c >> 8) & 255, (c >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('');
const R = (hue, sat, opt = {}) => P.hueRamp(8, { hue, sat, light: [0.06, 0.82], shift: 25, ...opt }).map(hex);
const [, , z, cambiosJson] = process.argv;
let t = fs.readFileSync(ruta, 'utf8');
const rampas = JSON.parse(t).zonas[z].rampas;
for (const [i, [h, s, o]] of Object.entries(JSON.parse(cambiosJson))) rampas[i] = R(h, s, o ?? {});
const re = new RegExp('("' + z + '": \\{\\s*"brillo": [0-9.]+,\\s*"pesoPropio": [0-9.]+,\\s*"rampas": )\\[(?:\\s*\\[[^\\]]*\\],?)*\\s*\\]');
if (!re.test(t)) throw new Error('no encuentro las rampas de ' + z);
fs.writeFileSync(ruta, t.replace(re, (m, a) => a + JSON.stringify(rampas)));
