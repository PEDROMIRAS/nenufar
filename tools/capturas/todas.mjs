// Rehace las capturas del README (docs/capturas) y public/og.png. Uso: node tools/capturas/todas.mjs
// Necesita `npm run dev -- --port 5199` en marcha. Los pasos dependen de ?semilla=7: si cambia el generador de
// zonas o las plantillas, puede haber que retocar los tiempos de andar (mirar cada captura antes de subirla).
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
// Hasta el mapa: portada, rana, nombre, dificultad, cinco páginas de historia y cartel; luego «Listo» en Habilidades.
const MAPA = 'E,E,E,E,E,E,E,E,E,kArrowDown,kArrowDown,kArrowDown,kArrowDown,E,W:2500';
const ARRIBA = 'U:500,U:500,U:500,U:500,W:2500'; // la sala de arriba del inicio: jabalí y murciélago
const MOVIL = ['390', '844', '2', 'tactil'];

const tandas = [
  [
    { records: true, args: ['?semilla=7', 'W:2000,S:portada,E,W:500,S:seleccion'] },
    { records: true, args: ['?semilla=7', 'I,W:1000,kArrowRight,kArrowRight,W:500,S:bestiario'] },
    { args: ['?semilla=7', `${MAPA},${ARRIBA},S:bosque,X,W:800,S:inventario,X,W:800,L:1300,W:9000,S:combate`] },
    { args: ['?semilla=7&altar', 'E,E,E,E,W:1500,S:altar'] },
    { args: ['?reto=gana', 'W:2500,S:reto'] },
    { args: ['?semilla=7&zona=2&combate=reina_arana', 'E,E,E,E,W:6000,S:jefe'] },
    { args: ['?semilla=7&zona=3&combate=rey_sin_charca', 'E,E,E,E,W:6000,S:rey'] },
  ],
  [
    // Las Ruinas de la semilla 7 tienen presagio: un cartel más.
    { args: ['?semilla=7&zona=1', `E,${MAPA},W:500,R:1800,W:2500,S:ruinas`] },
    { args: ['?semilla=7&zona=2', `${MAPA},U:2200,W:2000,S:cripta`] },
    { args: ['?semilla=7&zona=3', `${MAPA},U:2200,W:3000,S:cauce`] },
    { args: ['?semilla=7&mercader', `${MAPA},U:700,W:1500,S:mercader`] },
    { args: ['?semilla=7&descanso', `${MAPA},D:450,R:700,W:300,D:300,W:300,R:300,W:800,S:hoguera`] },
    { args: ['?semilla=7', `${MAPA},${ARRIBA},S:movil_mapa,L:1300,W:9000,S:movil_combate`, ...MOVIL] },
    { og: true },
  ],
];

const lanzar = ({ args = [], records, og }) =>
  new Promise((ok, mal) => {
    const script = path.join(AQUI, og ? 'og.mjs' : 'capturar.mjs');
    const env = records ? { ...process.env, RECORDS: '1' } : process.env;
    spawn(process.execPath, [script, ...args], { stdio: 'inherit', env }).on('exit', (c) =>
      c === 0 ? ok() : mal(new Error(`${og ? 'og' : args[1]} acabó con ${c}`)),
    );
  });

// Por tandas: muchas a la vez frenan el navegador y los tiempos de andar dejan de cuadrar.
for (const tanda of tandas) await Promise.all(tanda.map(lanzar));
console.log('Hecho: docs/capturas y public/og.png. Míralas antes de subirlas.');
