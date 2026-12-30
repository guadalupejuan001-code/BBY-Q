import test from 'node:test'
import assert from 'node:assert/strict'
import {inferenciaRelacional73} from '../../../codigo37/app/resolverInferenciaRelacional73.mjs'
import {filasDe} from './generar.mjs'

function leer(xs,q,previa=null){
 const filas=filasDe(xs)
 const r=inferenciaRelacional73(q,filas,previa)
 if(!r)return null
 assert.equal(r.pasos,r.evidencia.length)
 assert.ok(r.evidencia.length)
 assert.ok(r.evidencia.every(e=>filas.some(f=>f.i===e.turno&&f.j===e.clausula&&f.s===e.contenido)))
 assert.equal(r.decisivo,true)
 if(r.valor==null){
  assert.equal(r.confianza,0)
  assert.match(r.pregunta,/^¿.+\?$/u)
 }
 return r
}
const regla='Si X sigue a Y y Y visita a Z, entonces X avisa a Z'
const datos=[regla,'Lina sigue a Raúl','Raúl visita a Tami','Tami visita a Elu']
const pregunta='¿A quién avisa Lina?'
test('Une por la variable intermedia y conserva la dirección',()=>{
 assert.equal(leer(datos,pregunta).valor,'Tami')
 assert.equal(leer(datos,'¿Quién avisa a Tami?').valor,'Lina')
 assert.equal(leer(datos,'¿Quién avisa a Elu?').valor,null)
 assert.equal(leer(datos,'¿Y Tami?','¿Quién avisa a Elu?').valor,'Lina')
})
test('La misma variable impone igualdad en las dos posiciones',()=>{
 const xs=['Si X admira a X, X obtiene el rango nogal','Ema admira a Luz']
 const q='¿Qué rango obtiene Ema?'
 assert.equal(leer(xs,q).valor,null)
 assert.equal(leer([...xs,'Ema admira a Ema'],q).valor,'nogal')
})
test('Los testigos de dos condiciones no se pueden mezclar',()=>{
 const xs=['Todo zuno que tiene una mota y lleva una vara obtiene el sello de ámbar',
  'Mara es un zuno','Mara tiene una mota','Sino lleva una vara']
 const q='¿Qué sello obtiene Mara?'
 const a=leer(xs,q)
 assert.equal(a.valor,null)
 assert.match(a.pregunta,/Mara.+vara/u)
 assert.equal(leer([...xs,'Mara lleva una vara'],q).valor,'ámbar')
})
test('Dos variables tipadas y una alternativa irrelevante',()=>{
 const xs=['Si un pivo visita a un mel y el mel porta sal, el pivo abre la puerta oeste',
  'Ro es un pivo','Uma es un mel','Ro visita a Uma','Uma porta sal','Vae porta sal']
 assert.equal(leer(xs,'¿Qué puerta abre Ro?').valor,'oeste')
 assert.equal(leer(xs.filter(x=>x!=='Uma porta sal'),'¿Qué puerta abre Ro?').valor,null)
})
test('Negación explícita y contradicción intermedia',()=>{
 const xs=['Si alguien baila y no corre, recibe el premio de vidrio','Nela baila']
 const q='¿Qué premio recibe Nela?'
 assert.equal(leer(xs,q).valor,null)
 assert.equal(leer([...xs,'Nela no corre'],q).valor,'vidrio')
 assert.equal(leer([...xs,'Nela no corre','Nela corre'],q).estado,'contradiccion')
})
test('Dos resultados distintos, incluido uno directo, exigen aclarar',()=>{
 assert.equal(leer([...datos,'Lina avisa a Nur'],pregunta).valor,null)
 assert.equal(leer([...datos,'Raúl visita a Nur'],pregunta).valor,null)
 assert.equal(leer([...datos,'Raúl visita a Tami'],pregunta).valor,'Tami')
})
test('Un camino circular necesita al menos una observación',()=>{
 const xs=['Si X gira, X brilla','Si X brilla, X gira','Si X gira, X recibe una flor']
 const q='¿Qué recibe Romi?'
 assert.equal(leer(xs,q).valor,null)
 assert.equal(leer([...xs,'Romi brilla'],q).valor,'flor')
})
test('Pregunta de relativo en ambas direcciones',()=>{
 const xs=['Ida cuida a Mio','Mio lleva una baya','Nila lleva acero']
 assert.equal(leer(xs,'¿Quién cuida a quien lleva una baya?').valor,'Ida')
 assert.equal(leer(xs,'¿Qué lleva la persona a quien cuida Ida?').valor,'baya')
})
test('Condiciones pospuestas y efecto reflexivo',()=>{
 const xs=['La llama se enciende cuando la piedra gira','Si la llama se enciende, se abre la caja azul','La piedra gira']
 assert.equal(leer(xs,'¿Qué caja se abre?').valor,'azul')
})
test('Las alternativas y las excepciones no autorizan afirmar una rama',()=>{
 const xs=['Si Eri colorea la ficha, obtiene una moneda','Eri colorea la ficha o el disco']
 assert.equal(leer(xs,'¿Qué obtiene Eri?')?.valor??null,null)
 assert.equal(leer(['Si Eri colorea la ficha, obtiene una moneda salvo los martes','Eri colorea la ficha'],'¿Qué obtiene Eri?'),null)
})
test('La pregunta por la condición baja hasta el antecedente inicial',()=>{
 const xs=['Si el motor vibra, el aro gira','Si el aro gira, se enciende la luz azul']
 const r=leer(xs,'¿Qué luz se enciende?')
 assert.equal(r.valor,null)
 assert.match(r.pregunta,/motor vibra/u)
})
test('Un relativo con modificador nominal conserva la identidad del dueño',()=>{
 const xs=['La torre de Argos emite la señal rosa','La torre de Ivo emite la señal gris',
  'La nave Lua ve la señal de la torre de Argos','Las naves que ven la señal rosa pasan por Perú',
  'Las naves que ven la señal gris pasan por Chile']
 assert.equal(leer(xs,'¿Por dónde pasa la nave Lua?')?.valor,'Perú')
})
test('Fuera de competencia no hay respuesta',()=>{
 assert.equal(leer(['La casa está en Madrid'],'¿Dónde está la casa?'),null)
 assert.equal(leer(datos,'¿Cuánto cuesta una flor?'),null)
 assert.equal(inferenciaRelacional73('¿Qué obtiene Tami?',Array(25).fill({s:'Tami gira',i:1,j:1})),null)
 assert.equal(inferenciaRelacional73(null,null),null)
})
test('Un predicado auxiliar no oculta la negación del hecho de origen',()=>{
 const xs=['Cada luma con plata recibe una perla','Nati es un luma','Nati lleva plata','Nati no lleva plata']
 assert.equal(leer(xs,'¿Qué recibe Nati?').estado,'contradiccion')
})
test('Un conflicto de estado sólo bloquea la prueba que lo usa',()=>{
 const xs=['Cuando el agua está fría, Lara recibe cobre','El agua está fría','La tela está fría','La tela está caliente']
 assert.equal(leer(xs,'¿Qué recibe Lara?').valor,'cobre')
 assert.equal(leer([...xs,'El agua está caliente'],'¿Qué recibe Lara?').estado,'contradiccion')
})
test('La cabeza nominal descarta objetos ajenos al tipo solicitado',()=>{
 const xs=['Si la flor brilla, se abre la caja verde y se abre la ventana roja','La flor brilla']
 assert.equal(leer(xs,'¿Qué caja se abre?').valor,'verde')
})
