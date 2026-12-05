// Los fundidos a negro y desde negro, con tramado: la entrada al combate sobre el mapa (un destello blanco y la
// pantalla que se apaga celda a celda), la aparición y la salida del combate, la presentación de jefe y la vuelta al
// mapa. La celda mide unos píxeles de la sala, como el tramado del pixel art.
import { nivelTramado, tapada, type FaseEntrada } from '../core/impacto';
import { IMPACTO } from '../data/datos';
import { cssPorLogico, rectSala, SALA_ANCHO } from './pantalla';

/** El mismo negro violáceo de los fondos de la interfaz. */
const OSCURO = '#08040c';

/** Un patrón de 4×4 por nivel (0 a 16 celdas tapadas), hechos la primera vez; y la escala que se les pone. */
let patrones: (CanvasPattern | null)[] | null = null;
let escala: DOMMatrix | null = null;

function crearPatrones(ctx: CanvasRenderingContext2D): (CanvasPattern | null)[] {
  return Array.from({ length: 17 }, (_, nivel) => {
    const c = document.createElement('canvas');
    c.width = c.height = 4;
    const g = c.getContext('2d')!;
    g.fillStyle = OSCURO;
    for (let i = 0; i < 16; i++) if (tapada(i, nivel)) g.fillRect(i % 4, Math.floor(i / 4), 1, 1);
    return ctx.createPattern(c, 'repeat');
  });
}

/**
 * Tapa el rectángulo con el negro tramado de un fundido que va por `negro` (0 = nada, 1 = negro del todo). `celda` es
 * el lado de cada celda en las unidades del contexto (ver `celdaTramado`).
 */
export function veloTramado(
  ctx: CanvasRenderingContext2D,
  negro: number,
  celda: number,
  x: number,
  y: number,
  ancho: number,
  alto: number,
): void {
  const nivel = nivelTramado(negro);
  if (nivel === 0) return;
  if (nivel === 16) {
    ctx.fillStyle = OSCURO;
  } else {
    patrones ??= crearPatrones(ctx);
    escala ??= new DOMMatrix();
    const p = patrones[nivel];
    if (!p) return;
    escala.a = escala.d = celda;
    p.setTransform(escala);
    ctx.fillStyle = p;
  }
  ctx.fillRect(x, y, ancho, alto);
}

/** Lado de la celda del tramado en unidades lógicas de la forma de colocar activa (ver `entrada.celda`). */
export function celdaTramado(): number {
  return (IMPACTO.entrada.celda * rectSala().ancho) / SALA_ANCHO / cssPorLogico();
}

/** Dibuja la fase `fase` de la entrada sobre un área de `ancho` × `alto` (coordenadas de la ventana del mapa). */
export function dibujarEntrada(
  ctx: CanvasRenderingContext2D,
  fase: FaseEntrada,
  ancho: number,
  alto: number,
): void {
  if (fase.destello > 0) {
    ctx.globalAlpha = fase.destello;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, ancho, alto);
    ctx.globalAlpha = 1;
  }
  veloTramado(ctx, fase.negro, celdaTramado(), 0, 0, ancho, alto);
}
