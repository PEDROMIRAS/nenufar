import { describe, expect, test } from 'vitest';
import { leerAtajos } from '../src/core/atajos';

describe('atajos de la URL', () => {
  test('sin parámetros, nada', () => {
    expect(leerAtajos('', true, 4)).toEqual({
      semilla: null,
      zona: 0,
      mando: false,
      puntos: 0,
      nivel: 0,
      equipo: null,
      combate: [],
      presentar: false,
      altar: false,
      reto: null,
      portada: null,
      vista: null,
      fecha: null,
      eventos: false,
      evento: null,
      presagio: null,
      descanso: false,
      hoguera: false,
      trampa: false,
      rampas: null,
    });
  });

  test('rampas: 10 de 8 colores en base64; si no, nada', () => {
    const rampas = Array.from({ length: 10 }, (_, i) =>
      Array.from({ length: 8 }, (_, k) => `#${(i * 8 + k).toString(16).padStart(2, '0')}fbfe`),
    );
    const b64 = btoa(JSON.stringify(rampas));
    expect(leerAtajos(`?rampas=${b64}`, true, 4).rampas).toEqual(rampas);
    expect(leerAtajos(`?rampas=${b64}`, false, 4).rampas).toBeNull();
    const nueve = btoa(JSON.stringify(rampas.slice(1)));
    for (const malo of [nueve, 'no-es-base64', btoa('[1,2]')])
      expect(leerAtajos(`?rampas=${malo}`, true, 4).rampas).toBeNull();
  });

  test('fuera de desarrollo solo cuenta la semilla', () => {
    const a = leerAtajos('?semilla=7&zona=2&mando&combate=limo&desafio&reto=gana', false, 4);
    expect(a.semilla).toBe(7);
    expect([a.zona, a.mando, a.combate, a.evento, a.eventos, a.reto]).toEqual([
      0,
      false,
      [],
      null,
      false,
      null,
    ]);
  });

  test('la semilla, entera y por debajo de 2³¹', () => {
    expect(leerAtajos('?semilla=2147483647', false, 4).semilla).toBe(2 ** 31 - 1);
    for (const s of ['2147483648', '0', '-3', '1.5', 'abc'])
      expect(leerAtajos(`?semilla=${s}`, false, 4).semilla).toBeNull();
  });

  test('la zona se queda entre la primera y la última', () => {
    expect(leerAtajos('?zona=2', true, 4).zona).toBe(2);
    expect(leerAtajos('?zona=9', true, 4).zona).toBe(3);
    expect(leerAtajos('?zona=-1', true, 4).zona).toBe(0);
  });

  test('combate, vista, fecha y reto', () => {
    const a = leerAtajos(
      '?combate=limo,jabali&vista=10.5,6.5,22&fecha=2026-11-18&reto=pierde',
      true,
      4,
    );
    expect(a.combate).toEqual(['limo', 'jabali']);
    expect(a.vista).toEqual({ x: 10.5, z: 6.5, ancho: 22 });
    expect(a.fecha).toEqual({ anio: 2026, mes: 11, dia: 18 });
    expect(a.reto).toBe('pierde');
    expect(leerAtajos('?reto=otro&fecha=18-11-2026', true, 4)).toMatchObject({
      reto: null,
      fecha: null,
    });
  });

  test('una sala de evento forzada también pone eventos en las zonas', () => {
    expect(leerAtajos('?evento', true, 4)).toMatchObject({ eventos: true, evento: null });
    for (const e of ['desafio', 'ermitano', 'mercader'])
      expect(leerAtajos(`?${e}`, true, 4)).toMatchObject({ eventos: true, evento: e });
  });

  test('?trampa: tesoro trampa en todas las zonas, empezando en su sala', () => {
    expect(leerAtajos('?trampa', true, 4).trampa).toBe(true);
    expect(leerAtajos('?trampa', false, 4).trampa).toBe(false);
  });

  test('?hoguera también empieza en el descanso', () => {
    expect(leerAtajos('?descanso', true, 4)).toMatchObject({ descanso: true, hoguera: false });
    expect(leerAtajos('?hoguera', true, 4)).toMatchObject({ descanso: true, hoguera: true });
    expect(leerAtajos('?hoguera', false, 4)).toMatchObject({ descanso: false, hoguera: false });
  });
});
