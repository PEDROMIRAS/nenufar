import { describe, expect, test } from 'vitest';
import type { Evento, Luchador } from '../src/core/combate';
import {
  decaerTrauma,
  desplazamientoCamara,
  unidadTemblor,
  factorDestello,
  desplazamiento,
  factorTemblor,
  faseEntrada,
  suave,
  BAYER4,
  nivelTramado,
  tapada,
  juntarPausa,
  pesoDe,
  sumarTrauma,
  type FaseEntrada,
} from '../src/core/impacto';
import type { MonstruoJson } from '../src/core/types';
import { IMPACTO } from '../src/data/datos';
import sonido from '../src/data/sonido.json';

const heroina = { nombre: 'Rana', esHeroina: true, monstruo: null } as unknown as Luchador;
const limo = {
  nombre: 'Limo',
  esHeroina: false,
  monstruo: { jefe: false } as MonstruoJson,
} as unknown as Luchador;
const jefe = {
  nombre: 'Gólem',
  esHeroina: false,
  monstruo: { jefe: true } as MonstruoJson,
} as unknown as Luchador;

function golpe(origen: Luchador, objetivo: Luchador, critico = false, cargado = false): Evento {
  return { tipo: 'danio', origen, objetivo, cantidad: 5, critico, cargado };
}

describe('pesoDe', () => {
  test('un golpe normal es leve, lo dé o lo reciba la heroína', () => {
    expect(pesoDe(golpe(limo, heroina))).toBe('leve');
    expect(pesoDe(golpe(heroina, limo))).toBe('leve');
  });
  test('el crítico y los golpes con un jefe son fuertes', () => {
    expect(pesoDe(golpe(heroina, limo, true))).toBe('fuerte');
    expect(pesoDe(golpe(heroina, jefe))).toBe('fuerte');
    expect(pesoDe(golpe(jefe, heroina))).toBe('fuerte');
  });
  test('el golpe cargado es máximo, también si además es crítico', () => {
    expect(pesoDe(golpe(limo, heroina, false, true))).toBe('maximo');
    expect(pesoDe(golpe(limo, heroina, true, true))).toBe('maximo');
  });
  test('muertes: monstruo normal fuerte, jefe y heroína máximo', () => {
    expect(pesoDe({ tipo: 'muerte', objetivo: limo })).toBe('fuerte');
    expect(pesoDe({ tipo: 'muerte', objetivo: jefe })).toBe('maximo');
    expect(pesoDe({ tipo: 'muerte', objetivo: heroina })).toBe('maximo');
  });
  test('el daño por estado, las curas y la defensa no tienen peso', () => {
    expect(
      pesoDe({ tipo: 'danioEstado', objetivo: heroina, cantidad: 3, estado: 'Veneno' } as Evento),
    ).toBeNull();
    expect(pesoDe({ tipo: 'cura', objetivo: heroina, cantidad: 3 } as Evento)).toBeNull();
    expect(pesoDe({ tipo: 'defensa', actor: heroina, pm: 0 })).toBeNull();
  });
});

describe('trauma', () => {
  test('trauma con tope en 1', () => {
    expect(sumarTrauma(0.9, IMPACTO.pesos.maximo)).toBe(1);
    expect(sumarTrauma(0, IMPACTO.pesos.leve)).toBe(0.25);
  });
  test('decae 1,6 por segundo sin bajar de 0', () => {
    expect(decaerTrauma(0.5, 1, IMPACTO)).toBe(0);
    expect(decaerTrauma(1, 0.25, IMPACTO)).toBeCloseTo(0.6);
  });
});

describe('desplazamiento', () => {
  const salida = { x: 0, y: 0 };
  const maxX = (trauma: number): number => {
    let m = 0;
    for (let i = 0; i < 100; i++)
      m = Math.max(m, Math.abs(desplazamiento(trauma, i * 0.013, 1, IMPACTO, salida).x));
    return m;
  };
  test('sin trauma no se mueve', () => {
    expect(desplazamiento(0, 0.3, 1, IMPACTO, salida)).toEqual({ x: 0, y: 0 });
  });
  test('con trauma 1 no pasa de 6 px en x ni de 4 en y', () => {
    for (let i = 0; i < 100; i++) {
      const d = desplazamiento(1, i * 0.013, 1, IMPACTO, salida);
      expect(Math.abs(d.x)).toBeLessThanOrEqual(6);
      expect(Math.abs(d.y)).toBeLessThanOrEqual(4);
    }
    expect(maxX(1)).toBeGreaterThan(2);
  });
  test('crece con el cuadrado del trauma', () => {
    expect(maxX(0.5)).toBeLessThanOrEqual(maxX(1) / 4 + 1e-9);
  });
  test('con factor 0 no se mueve', () => {
    for (let i = 0; i < 20; i++) {
      const d = desplazamiento(1, i * 0.05, 0, IMPACTO, salida);
      expect(Math.abs(d.x) + Math.abs(d.y)).toBe(0);
    }
  });
  test('escribe en el objeto que recibe', () => {
    expect(desplazamiento(0.7, 0.2, 1, IMPACTO, salida)).toBe(salida);
  });
});

describe('pausa y ajuste', () => {
  test('pausas solapadas: manda la mayor', () => {
    expect(juntarPausa(0.1, 0.04)).toBe(0.1);
    expect(juntarPausa(0.02, 0.12)).toBe(0.12);
  });
  test('factorTemblor', () => {
    expect(factorTemblor(0.5, false)).toBe(0.5);
    expect(factorTemblor(1, true)).toBe(0);
    expect(factorTemblor(1.4, false)).toBe(1);
  });
});

describe('entrada al combate', () => {
  const fase: FaseEntrada = { destello: 0, negro: 0, terminada: false };
  test('destello al empezar que se apaga a los 0,08 s', () => {
    expect(faseEntrada(0, IMPACTO, fase)).toEqual({ destello: 0.45, negro: 0, terminada: false });
    expect(faseEntrada(0.08, IMPACTO, fase).destello).toBe(0);
  });
  test('se oscurece de 0,08 a 0,65 s, despacio al principio y al final', () => {
    expect(faseEntrada(0.365, IMPACTO, fase).negro).toBeCloseTo(0.5);
    // A un cuarto del tiempo lleva menos de un cuarto (arranca suave).
    expect(faseEntrada(0.08 + 0.57 / 4, IMPACTO, fase).negro).toBeLessThan(0.25);
    const fin = faseEntrada(0.65, IMPACTO, fase);
    expect(fin.negro).toBe(1);
    expect(fin.terminada).toBe(true);
    expect(faseEntrada(0.9, IMPACTO, fase).negro).toBe(1);
  });
  test('suave: 0 y 1 en los bordes, la mitad en medio, y no se sale', () => {
    expect([suave(0), suave(0.5), suave(1), suave(-1), suave(2)]).toEqual([0, 0.5, 1, 0, 1]);
  });
  test('escribe en el objeto que recibe', () => {
    expect(faseEntrada(0.2, IMPACTO, fase)).toBe(fase);
  });
  test('tramado: cada nivel tapa las celdas del anterior y una más, de ninguna a las 16', () => {
    expect([
      nivelTramado(0),
      nivelTramado(0.5),
      nivelTramado(1),
      nivelTramado(-1),
      nivelTramado(2),
    ]).toEqual([0, 8, 16, 0, 16]);
    expect([...BAYER4].sort((a, b) => a - b)).toEqual([...Array(16).keys()]);
    for (let nivel = 1; nivel <= 16; nivel++) {
      const antes = BAYER4.filter((_, i) => tapada(i, nivel - 1)).length;
      const ahora = BAYER4.filter((_, i) => tapada(i, nivel)).length;
      expect(ahora).toBe(antes + 1);
      for (let i = 0; i < 16; i++) if (tapada(i, nivel - 1)) expect(tapada(i, nivel)).toBe(true);
    }
  });
});

describe('sonidos del impacto', () => {
  test('todo sonido de un peso existe', () => {
    const nombres = Object.values(IMPACTO.pesos)
      .map((p) => p.sonido)
      .filter((s): s is string => s !== null);
    for (const n of [...nombres, 'encuentro']) expect(sonido.efectos).toHaveProperty(n);
  });
  test('toda variación nombra un efecto', () => {
    const variacion = (sonido as { variacion?: Record<string, number> }).variacion;
    expect(variacion).toBeDefined();
    for (const [n, v] of Object.entries(variacion ?? {})) {
      expect(sonido.efectos).toHaveProperty(n);
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThanOrEqual(0.1);
    }
  });
});

describe('revisión final', () => {
  test('la cámara se mueve al revés que el temblor en x, para que la sala vaya con los sprites', () => {
    const s = { x: 0, y: 0, z: 0 };
    desplazamientoCamara(3, 0, 2, 0.8, -0.6, s);
    expect(s.x).toBe(-6);
    desplazamientoCamara(0, 2, 1, 0.8, -0.6, s);
    expect(s.x).toBe(0);
    expect(s.y).toBeCloseTo(1.6);
    expect(s.z).toBeCloseTo(-1.2);
  });
  test('el fondo se mueve en pantalla lo mismo que la capa 2D, aunque tengan escalas distintas', () => {
    // Ventana de 1280×800: la interfaz de 480 se ve a 2,27 px por píxel lógico; la sala (21 casillas), a 1280 px.
    const u = unidadTemblor(800 / 352, 21, 1280);
    // 4 píxeles lógicos de temblor → unidades del mundo → píxeles de pantalla de la sala.
    expect(((4 * u) / 21) * 1280).toBeCloseTo((4 * 800) / 352);
    expect(unidadTemblor(2, 21, 0)).toBe(0);
  });
  test('sin temblor tampoco hay destellos', () => {
    expect(factorDestello(0)).toBe(0);
    expect(factorDestello(0.3)).toBe(1);
  });
});

describe('vibración', () => {
  test('cada peso vibra entre 0 y 1', () => {
    const todas = [
      ...Object.values(IMPACTO.pesos).map((p) => p.vibracion),
      IMPACTO.entrada.vibracion,
    ];
    for (const v of todas) {
      expect(v.duracion).toBeGreaterThan(0);
      expect(v.duracion).toBeLessThanOrEqual(0.3);
      for (const m of [v.fuerte, v.debil]) {
        expect(m).toBeGreaterThanOrEqual(0);
        expect(m).toBeLessThanOrEqual(1);
      }
    }
    const fuerza = (p: 'leve' | 'fuerte' | 'maximo'): number =>
      IMPACTO.pesos[p].vibracion.fuerte + IMPACTO.pesos[p].vibracion.debil;
    expect(fuerza('maximo')).toBeGreaterThan(fuerza('fuerte'));
    expect(fuerza('fuerte')).toBeGreaterThan(fuerza('leve'));
  });
});
