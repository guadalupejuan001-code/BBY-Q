import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciar35} from '../app/entrenar35.mjs';

// Resuelve solo con los datos visibles, sin acceder al generador ni a su clave.
function leer(texto, numero) {
  assert.doesNotMatch(texto, /[:;]/);
  const partes = texto.split('Simulación · Caso ');
  assert.equal(partes.length, 2);
  const caso = partes[1];
  assert.ok(caso.startsWith(numero + '/3\n'));
  const opciones = [...caso.matchAll(/^([ABC])\) (.+)$/gm)];
  assert.equal(opciones.map(m => m[1]).join(''), 'ABC');
  const datos = [...caso.matchAll(/^(Sol|Luna|Antes|Después) · ([\d, ]+)/gm)]
    .map(m => m[2].split(',').map(Number));
  assert.equal(datos.length, 2);
  const central = serie => [...serie].sort((a,b) => a-b)[serie.length >> 1];
  const [a, b] = datos.map(central);
  const correcta = numero === 3 ? 'Falta aislar la causa.' : a < b ? 'Sol' : 'Luna';
  return {letra: opciones.find(m => m[2] === correcta)[1], caso, datos, a, b};
}

test('Tres casos reservados con cálculo independiente y dos factores de confusión', () => {
  const claves = [new Set(), new Set(), new Set()];
  const factores = new Set(), coincidencias = new Set();
  for (let semilla = 0; semilla < 200; semilla++) {
    const practica = iniciar35(semilla);
    assert.deepEqual(Object.keys(practica).sort(), ['responder','texto']);
    assert.match(practica.texto, /Ejemplo/);
    const numeros = [];
    let texto = practica.texto;
    for (let i = 1; i <= 3; i++) {
      const {letra, caso, datos, a, b} = leer(texto, i);
      numeros.push(...datos.flat());
      claves[i-1].add(letra);
      if (i === 1) {
        const pasos = [...caso.matchAll(/(\d+) millones/g)].map(m => Number(m[1]));
        assert.equal(pasos.length, 2);
        numeros.push(...pasos);
        coincidencias.add((a < b) === (pasos[0] > pasos[1]));
      } else if (i === 2) {
        assert.deepEqual(datos.map(x => x.length), [3, 3]);
        assert.notEqual(a < b, Math.min(...datos[0]) < Math.min(...datos[1]));
      } else {
        factores.add(caso.match(/caché fría|un hilo/)[0]);
        assert.ok(a > b);
      }
      const r = practica.responder(letra.toLowerCase());
      assert.equal(r.total, 3);
      assert.equal(r.aciertos, i);
      assert.equal(r.final, i === 3);
      assert.equal(r.superado, i === 3);
      assert.match(r.texto, /^Acertaste\./);
      if (i === 1) assert.ok(r.texto.includes('llegó ' + Math.abs(a-b) + ' s antes'));
      if (i === 2) assert.ok(r.texto.includes(`Sol es ${a} s y el de Luna es ${b} s`));
      if (i === 3) {
        assert.ok(r.texto.includes('ahorraron ' + (a-b) + ' s'));
        assert.match(r.texto, /causa sigue abierta.*con y sin/);
      }
      texto = r.texto;
    }
    assert.equal(new Set(numeros).size, numeros.length);
  }
  assert.deepEqual(claves.map(s => s.size), [3, 3, 3]);
  assert.equal(coincidencias.size, 2);
  assert.equal(factores.size, 2);
});

test('Los 27 patrones de respuesta se califican sin repetir ni regalar aciertos', () => {
  for (let n = 0; n < 27; n++) {
    const sesion = iniciar35(392);
    let texto = sesion.texto, suma = 0;
    for (let i = 0; i < 3; i++) {
      const {letra} = leer(texto, i + 1);
      const elegida = 'ABC'[Math.floor(n / 3**i) % 3];
      const r = sesion.responder(elegida);
      if (elegida === letra) suma++;
      else assert.ok(r.texto.startsWith('La respuesta era ' + letra + '.'));
      assert.equal(r.aciertos, suma);
      assert.equal(r.superado, suma === 3);
      texto = r.texto;
    }
    const extra = sesion.responder('a');
    assert.equal(extra.aciertos, suma);
    assert.equal(extra.final, true);
    assert.doesNotMatch(extra.texto, /Caso /);
  }
});

test('Semilla reproducible y sesión independiente. Una entrada inválida no consume intento', () => {
  const otra = iniciar35(15);
  const una = iniciar35(15);
  assert.equal(otra.texto, una.texto);
  assert.notEqual(otra.texto, iniciar35(16).texto);
  for (const x of ['abc','',undefined,{},'a o b']) {
    const r = otra.responder(x);
    assert.equal(r.aciertos, 0);
    assert.equal(r.final, false);
  }
  for (const x of ['a','c','b']) assert.deepEqual(otra.responder(x), una.responder(x));
  for (const x of [undefined, 1.5, NaN, Infinity, '3']) assert.throws(() => iniciar35(x), TypeError);
});
