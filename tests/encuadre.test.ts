import { describe, expect, test } from 'vitest';
import {
  anchoPortada,
  colocarSala,
  cubrirSala,
  desplazamientoX,
  encajarSala,
  interfazAlta,
} from '../src/core/encuadre';
import { VERTICAL } from '../src/data/datos';

const SALA_ANCHO = 672;
const SALA_ALTO = 416;
const TILE = 32;
const d = { ...VERTICAL, franjaHud: 56 };

describe('encajarSala', () => {
  test('encaja la sala entera y la centra', () => {
    const c = encajarSala(1280, 720, SALA_ANCHO, SALA_ALTO);
    expect(c.escala).toBeCloseTo(720 / 416);
    expect(c.y).toBeCloseTo(0);
    expect(c.x).toBeCloseTo((1280 - (672 * 720) / 416) / 2);
  });
});

describe('colocarSala', () => {
  test('en horizontal es igual que encajarSala', () => {
    expect(colocarSala(1280, 720, d, SALA_ANCHO, SALA_ALTO, TILE)).toEqual(
      encajarSala(1280, 720, SALA_ANCHO, SALA_ALTO),
    );
  });

  test('una ventana cuadrada cuenta como horizontal', () => {
    expect(colocarSala(600, 600, d, SALA_ANCHO, SALA_ALTO, TILE)).toEqual(
      encajarSala(600, 600, SALA_ANCHO, SALA_ALTO),
    );
  });

  test('en vertical caben 11 columnas a todo el ancho y la sala se centra en alto', () => {
    const c = colocarSala(390, 844, d, SALA_ANCHO, SALA_ALTO, TILE);
    expect(c.escala).toBeCloseTo(390 / (11 * 32));
    expect(c.x).toBe(0);
    expect(c.y).toBeCloseTo((844 - 416 * c.escala) / 2);
  });

  test('en vertical muy bajo la sala cabe y no tapa la franja del HUD', () => {
    const c = colocarSala(390, 500, d, SALA_ANCHO, SALA_ALTO, TILE);
    expect(c.escala).toBeCloseTo((500 - 56) / 416);
    expect(c.x).toBe(0);
    expect(c.y).toBe(56);
    expect(c.y + 416 * c.escala).toBeLessThanOrEqual(500);
  });

  test('en vertical no encaja la sala entera: el fondo de combate usa encajarSala', () => {
    expect(colocarSala(390, 844, d, SALA_ANCHO, SALA_ALTO, TILE).escala).not.toBeCloseTo(
      encajarSala(390, 844, SALA_ANCHO, SALA_ALTO).escala,
    );
  });
});

describe('franja del HUD en vertical', () => {
  test('cubre el minimapa entero (6 de margen + 7·12 − 4 + 2·3 de alto), en unidades del HUD', () => {
    expect(VERTICAL.franjaHud).toBeGreaterThanOrEqual(6 + (7 * 12 - 4 + 2 * 3));
  });
});

describe('desplazamientoX', () => {
  test('la cámara sigue a la heroína y se detiene en los bordes de la sala', () => {
    expect(desplazamientoX(0, 352, SALA_ANCHO)).toBe(0);
    expect(desplazamientoX(336, 352, SALA_ANCHO)).toBe(160);
    expect(desplazamientoX(672, 352, SALA_ANCHO)).toBe(320);
  });

  test('si se ve más ancho que la sala no hay desplazamiento', () => {
    expect(desplazamientoX(100, 700, SALA_ANCHO)).toBe(0);
  });
});

describe('interfazAlta', () => {
  test('en un móvil de 390 de ancho la interfaz mide 320 de ancho lógico', () => {
    const i = interfazAlta(390, 844, VERTICAL);
    expect(i.escala).toBeCloseTo(390 / 320);
    expect(i.ancho).toBeCloseTo(320);
    expect(i.alto).toBeCloseTo(844 / (390 / 320));
  });

  test('en una tableta la escala tiene tope y la interfaz se ensancha', () => {
    const i = interfazAlta(768, 1024, VERTICAL);
    expect(i.escala).toBe(VERTICAL.escalaMax);
    expect(i.ancho).toBeCloseTo(768 / VERTICAL.escalaMax);
    expect(i.alto).toBeCloseTo(1024 / VERTICAL.escalaMax);
  });

  test('en un móvil estrecho el ancho lógico sigue siendo 320', () => {
    const i = interfazAlta(360, 640, VERTICAL);
    expect(i.ancho).toBeCloseTo(320);
    expect(i.alto).toBeCloseTo(640 / (360 / 320));
  });
});

describe('cubrirSala', () => {
  test('en vertical la sala cubre la ventana entera, recortada por los lados', () => {
    const c = cubrirSala(390, 844, SALA_ANCHO, SALA_ALTO);
    expect(c.escala).toBeCloseTo(844 / 416);
    expect(c.y).toBeCloseTo(0);
    expect(c.x).toBeLessThan(0);
    expect(c.x + SALA_ANCHO * c.escala).toBeGreaterThanOrEqual(390);
  });

  test('en horizontal alargado cubre a lo ancho y se centra en alto', () => {
    const c = cubrirSala(1280, 400, SALA_ANCHO, SALA_ALTO);
    expect(c.escala).toBeCloseTo(1280 / 672);
    expect(c.x).toBeCloseTo(0);
    expect(c.y).toBeLessThan(0);
  });
});

describe('anchoPortada', () => {
  test('con la sala entera a la vista, el encuadre de siempre', () => {
    expect(anchoPortada(15.4, 11, 1)).toBe(15.4);
  });
  test('recortada en vertical, ensancha hasta ver el mínimo de casillas', () => {
    // 390×844: se ve un 29 % de la sala; con 15,4 casillas serían 4,4.
    expect(anchoPortada(15.4, 11, 0.29) * 0.29).toBeCloseTo(11);
  });
  test('si ya se ve el mínimo, no cambia', () => {
    expect(anchoPortada(15.4, 11, 0.9)).toBe(15.4);
  });
});
