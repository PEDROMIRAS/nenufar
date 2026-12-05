import { describe, expect, test } from 'vitest';
import hd2d from '../src/data/hd2d.json';

// El filtro de pixel art no cambia la paleta si no tiene esta forma: la zona se quedaría con la de la anterior.
const color = /^#[0-9a-f]{6}$/i;
const rampas = (r: string[][], n: number) => {
  expect(r).toHaveLength(n);
  for (const rampa of r) {
    expect(rampa).toHaveLength(8);
    for (const c of rampa) expect(c).toMatch(color);
  }
};

describe('paletas de hd2d.json', () => {
  test('cada zona tiene 10 rampas de 8 colores', () => {
    for (const z of Object.values(hd2d.zonas)) rampas(z.rampas, 10);
  });

  test('una rampa común de 8 colores (el agua de la fuente)', () => {
    rampas(hd2d.rampasComunes, 1);
  });
});
