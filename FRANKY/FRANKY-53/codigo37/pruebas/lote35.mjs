// Evaluador externo. El lote solo revela identificadores y observaciones.
// Las 64 entradas adicionales por tarea tienen al menos un valor de magnitud
// superior a 12 y se usan después de congelar la respuesta de cada modelo.
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const suma = x => x.reduce((a, b) => a + b, 0);
const cuadrados = x => suma(x.map(n => n ** 2));
const saltos = x => x.slice(1).map((n, i) => n - x[i]);
const variacion = x => suma(saltos(x).map(Math.abs));
const ascensos = x => saltos(x).filter(n => n > 0).length;
const pares = x => x.filter(n => n % 2 === 0).length;
const minimo = x => Math.min(...x);
const maximo = x => Math.max(...x);
const coral = x => variacion(x) + cuadrados(x);
const greda = x => suma(x) - ascensos(x);

function racha(x) {
  let mejor = 1, actual = 1;
  for (const d of saltos(x)) {
    actual = d === 0 ? actual + 1 : 1;
    if (actual > mejor) mejor = actual;
  }
  return mejor;
}

const tareas = new Map(Object.entries({
  alba: suma,
  roble: variacion,
  mora: cuadrados,
  tunel: minimo,
  isla: ascensos,
  laurel: x => saltos(x).filter(n => n < 0).length,
  jade: pares,
  senda: x => x.filter(n => n > 0).length,
  muelle: x => x.filter(n => n < 0).length,
  bosque: x => new Set(x).size,
  cedro: x => x.length - new Set(x).size,
  pino: x => x.filter(n => n === 0).length,
  musgo: x => [...x].sort((a, b) => a - b)[Math.ceil(x.length / 2) - 1],
  polo: x => suma(x.map((n, i) => n * (i + 1))),
  lago: x => suma(x.map((n, i) => i % 2 ? -n : n)),
  duna: x => suma(x.slice(1).map((n, i) => x[i] * n)),
  pico: x => x[0] - x.at(-1),
  bruma: x => maximo(x) - minimo(x),
  seda: x => saltos(x).filter(n => n !== 0).length,
  salvia: racha,
  trigo: x => suma(x.map((n, i) => n * (2 ** (x.length - 1 - i)))),
  plata: x => minimo(x) * maximo(x),
  luna: x => Math.abs(x[0] - x.at(-1)),
  ola: x => Math.abs(suma(x) - x.length),
  piedra: x => suma(x) ** 2,
  espejo: x => 3 * suma(x) - 5,
  canela: x => (minimo(x) + maximo(x)) ** 2,
  napa: x => Math.min(x[0], x.at(-1)),
  menta: x => pares(x) * ascensos(x),
  nogal: x => 2 * x.at(-1) * suma(x) + 7,
  coral, greda,
  // Estas composiciones tienen tres rasgos y reutilizan las dos anteriores.
  faro: x => coral(x) + minimo(x),
  marea: x => greda(x) + maximo(x),
  // Conservar el oráculo limpio y perturbar solo una observación final.
  cobre: x => 2 * cuadrados(x) + 3,
  sauce: x => variacion(x) - minimo(x)
}));

function generador(semilla) {
  if (!Number.isSafeInteger(semilla)) throw new TypeError('Se necesita una semilla entera.');
  let estado = semilla >>> 0;
  return tope => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return Math.floor(estado * tope / 4294967296);
  };
}

function entrada(azar, i, unitaria) {
  const n = [2, 3, 4, 5, 6, 7, 8, 5, 6, 7, 8, unitaria ? 1 : 3][i];
  const x = Array.from({length: n}, () => azar(25) - 12);
  // También se contrastan signos, empates, secuencias ordenadas y repeticiones.
  switch (i) {
    case 1: x[2] = x[0]; break;
    case 2: x[1] = x[2] = 0; break;
    case 3: return x.map(v => -Math.max(1, Math.abs(v)));
    case 4: return x.map(v => Math.max(1, Math.abs(v)));
    case 5: return x.map((v, j) => j % 2 ? -Math.abs(v) : Math.abs(v));
    case 6: x[1] = x[2] = x[3] = x[0]; x[6] = 0; break;
    case 7: return x.sort((a,b) => a - b);
    case 8: return x.sort((a,b) => b - a);
    case 9: x[4] = 0; x[5] = x[1]; break;
    case 10: x[0] = x[2] = x[n - 1] = -1 - azar(12); x[1] = 0; break;
  }
  return x;
}

function unica(vistas, crear) {
  for (let t = 0; t < 2048; t++) {
    const x = crear(), clave = JSON.stringify(x);
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    return x;
  }
  throw new Error('Se agotó el margen para generar listas únicas.');
}

export function lote35(seed = 35) {
  const azar = generador(seed), vistas = new Set();
  return [...tareas].map(([id, f], j) => {
    function serie(unitaria) {
      return Array.from({length: 12}, (_, i) => {
        const x = unica(vistas, () => entrada(azar, i, unitaria));
        return [x, f(x)];
      });
    }
    const ajuste = serie(j % 4 === 0), control = serie(j % 4 === 2);
    if (id === 'cobre') control[8][1] += 1;
    if (id === 'sauce') control[10][1] -= 1;
    return {id, ajuste, control};
  });
}

let reserva;
function reservar() {
  const azar = generador(0x35ea55), vistas = new Set(), banco = new Map();
  for (const id of tareas.keys()) {
    const listas = Array.from({length: 64}, (_, i) => unica(vistas, () => {
      const v = entrada(azar, i % 12, true);
      v[azar(v.length)] = (azar(2) ? 1 : -1) * (13 + azar(116));
      return v;
    }));
    banco.set(id, listas);
  }
  return banco;
}

export function adicionales35(id) {
  if (!tareas.has(id)) throw new RangeError('Identificador de ejercicio desconocido.');
  reserva ??= reservar();
  const f = tareas.get(id);
  return reserva.get(id).map(x => [x.slice(), f(x)]);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length > 3) throw new Error('Usa lote35.mjs y una semilla entera opcional.');
  const seed = process.argv.length === 3 ? Number(process.argv[2]) : 35;
  console.log(JSON.stringify(lote35(seed)));
}
