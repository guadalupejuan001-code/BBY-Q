import test from 'node:test';
import assert from 'node:assert/strict';
import {computar40, conmutativos40, nombres40, rasgos40} from '../app/lenguaje40.mjs';
import {recombinar40} from '../app/recombinar40.mjs';

const f = nombre => ['f', nombres40.indexOf(nombre)];
const k = n => ['k', n];
const u = f('segundo'), v = f('tercero'), w = f('cuarto');
const valores = [512,-377,183,-512,101,229,-207,405,-197,76,-84,241];
const divisores = [-31,4,-1,27,-13,-10,17,1,-30,-9,3,31];
const exponentes = [52,1,0,7,26,9,32,11,3,6,17,31];

// Listas sintéticas con rasgos independientes en las posiciones segunda y tercera.
function ejemplos(a, terceros = divisores) {
  return valores.map((x, i) => {
    const xs = Array.from({length: 9 + i % 5}, (_, j) => (i + 1) * (j + 3) * 167 % 1021 - 510);
    xs[1] = x;
    xs[2] = terceros[i];
    return [xs, computar40(a, xs)];
  });
}

// Aceptar el intercambio de ramas sólo si el operador lo permite.
function mismo(a, b) {
  if (a[0] !== b[0]) return false;
  if (a[0] === 'f' || a[0] === 'k') return a[1] === b[1];
  if (a.length === 2) return mismo(a[1], b[1]);
  return (mismo(a[1], b[1]) && mismo(a[2], b[2])) ||
    (conmutativos40.has(a[0]) && mismo(a[1], b[2]) && mismo(a[2], b[1]));
}

function buscar(pares, opciones) {
  const {candidatas, propuestas, refutadas} = recombinar40(pares, opciones);
  assert.ok(Number.isSafeInteger(propuestas) && propuestas > 0);
  assert.ok(Number.isSafeInteger(refutadas) && refutadas >= 0);
  assert.ok(Array.isArray(candidatas) && candidatas.length <= 64);
  const vectores = pares.map(([xs]) => rasgos40(xs));
  for (const {a} of candidatas) {
    for (const [i, [xs, y]] of pares.entries()) assert.equal(computar40(a, xs, vectores[i]), y);
  }
  return {candidatas, refutadas};
}

function exigir(candidatas, objetivo, via) {
  assert.ok(candidatas.some(c => c.via === via && mismo(c.a, objetivo)),
    `Falta ${JSON.stringify(objetivo)} por ${via}`);
}

for (const [posicion, esquema, valor] of [
  ['primera posición', (x, y, c) => ['restoTecho', ['-', c, y], x], 1024],
  ['segunda posición, con unarios intercalados', (x, y, c) => ['neg', ['restoRedondeo', ['~', x], ['abs', ['-', c, y]]]], -64],
  ['tercera posición', (x, y, c) => ['techo', ['-', x, y], c], -7]
]) {
  test(`transferencia cambia ambos índices y la constante en la ${posicion}`, () => {
    const anterior = esquema(f('penúltimo'), f('antepenúltimo'), k(13));
    const objetivo = esquema(u, v, k(valor));
    const {candidatas} = buscar(ejemplos(objetivo), {memoria: [anterior]});
    exigir(candidatas, objetivo, 'transferencia');
  });
}

const potencia = ['+', u, ['**', k(-2), v]];
const resta = ['-', u, ['techo', k(-512), v]];
const xor = ['^', u, ['redondeo', v, k(6)]];
for (const [objetivo, datos] of [
  [potencia, exponentes],
  [resta],
  [['-', ['>>>', u, k(3)], v]],
  [['*', v, ['restoPiso', k(512), u]]],
  [xor]
]) {
  test(`recombinación sin memoria de ${JSON.stringify(objetivo)}`, () => {
    const {candidatas} = buscar(ejemplos(objetivo, datos));
    exigir(candidatas, objetivo, 'recombinación');
  });
}

test('dos rasgos indistinguibles en seis pares permiten hipótesis distintas', () => {
  const pares = ejemplos(xor).slice(0, 6);
  for (const [xs] of pares) xs[3] = xs[1];
  const alternativa = ['^', w, xor[2]];
  const {candidatas} = buscar(pares);
  exigir(candidatas, xor, 'recombinación');
  exigir(candidatas, alternativa, 'recombinación');
  const nueva = [0, 2, 9, 3];
  assert.notEqual(computar40(xor, nueva), computar40(alternativa, nueva));
});

test('la salida nula admite muchas candidatas distintas y respeta el límite de 64', () => {
  const {candidatas} = buscar(ejemplos(k(0)));
  assert.ok(candidatas.length > 1);
  assert.equal(new Set(candidatas.map(({a}) => JSON.stringify(a))).size, candidatas.length);
});

test('el contraste 9+3 refuta al cambiar una sola etiqueta de los tres últimos pares', () => {
  const pares = ejemplos(resta);
  pares[10][1]++;
  const {refutadas, candidatas} = buscar(pares);
  assert.ok(refutadas > 0);
  assert.ok(!candidatas.some(c => mismo(c.a, resta)));
});

test('el contraste descarta el desbordamiento de (-2) elevado a 53', () => {
  const pares = ejemplos(potencia, exponentes);
  pares[11][0][2] = 53;
  assert.throws(() => computar40(potencia, pares[11][0]), RangeError);
  const {refutadas, candidatas} = buscar(pares);
  assert.ok(refutadas > 0);
  assert.ok(!candidatas.some(c => mismo(c.a, potencia)));
});
