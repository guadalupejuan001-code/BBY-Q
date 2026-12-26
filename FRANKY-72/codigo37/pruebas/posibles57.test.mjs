import test from 'node:test'
import assert from 'node:assert/strict'
import {posibles57} from '../app/posibles57.mjs'
import {relato56,saldo} from '../app/relato56.mjs'
import {sustantivo56} from '../app/numero56.mjs'

const evento=(lema,cantidad,extra={})=>({actor:'Ana',obj:sustantivo56('paletas'),lema,cantidad,tiempo:'pasado',...extra})
const historia=()=>[evento('tener',7),evento('vender',2)]
const probar=(q,h=historia())=>posibles57(q,h,saldo)

test('Una hipótesis no añade hechos ni otorga puntos, ni siquiera con el sujeto omitido',()=>{
 const r=relato56()
 r.turno('Ana tenía siete paletas. Ana vendió dos.')
 for(const [q,esperado] of [
  ['Si Ana comprara dos más, ¿cuántas tendría?',/7 paletas/],
  ['¿Y si vendiese cuatro?',/quedaría 1 paleta\./],
  ['Si Ana le regalara una paleta a Jorge, ¿cuántas le quedarían?',/4 paletas/],
  ['¿Y si le dieran dos?',/7 paletas/],
  ['¿Cuántas paletas tendría Ana si perdiera tres?',/2 paletas/]
 ]){
  const resultado=r.turno(q)
  assert.match(resultado?.texto,esperado,q)
  assert.equal(resultado.evento,null)
  assert.match(r.turno('¿Cuántas paletas tiene Ana?').texto,/5 paletas/)
 }
})

test('Sustituir o quitar un hecho reproduce la historia sobre una copia intacta',()=>{
 const h=historia()
 const antes=structuredClone(h)
 h.forEach(Object.freeze)
 Object.freeze(h)
 assert.match(probar('¿Y si Ana hubiera vendido cuatro paletas en lugar de dos?',h),/3 paletas/)
 assert.match(probar('Si en lugar de vender dos, Ana regalara tres, ¿cuántas tendría?',h),/4 paletas/)
 assert.match(probar('¿Y si no hubiera vendido dos paletas?',h),/7 paletas/)
 assert.match(probar('¿Cuántas le habrían quedado si no hubiera vendido dos paletas?',h),/7 paletas/)
 assert.match(probar('¿Y si vendiera tres en vez de cuatro?',h),/No encuentro/)
 assert.match(probar('¿Y si vendiera tres en vez de dos?',[...h,evento('vender',2)]),/varias/)
 assert.deepEqual(h,antes)
})

test('Dos escenarios parten del mismo saldo y la meta se calcula al revés',()=>{
 assert.match(probar('¿Y si Ana vende cuatro o cinco paletas?'),/1 paleta\n.*0 paletas/)
 assert.match(probar('¿Y si Ana vendiera tres o comprara dos?'),/2 paletas\n.*7 paletas/)
 assert.match(probar('¿Y si Ana vendiera tres o si comprara dos?'),/2 paletas\n.*7 paletas/)
 assert.match(probar('¿Cuántas paletas más le faltan a Ana para llegar a ocho?'),/faltan 3 paletas/)
 assert.match(probar('¿Cuántas más tendría que comprar Ana para llegar a 6?'),/falta 1 paleta\./)
 assert.match(probar('¿Cuántas necesita Ana para tener cinco paletas?'),/coincide/)
 assert.match(probar('¿Cuántas le faltan a Ana para tener dos?'),/supera.*3 paletas/)
 assert.match(probar('Juega con las posibilidades.'),/6 paletas.*4 paletas/)
})

test('No transforma incertidumbre, futuro o una cifra imposible en existencias',()=>{
 assert.match(probar('¿Y si vendiera seis?'),/contradicen/)
 assert.match(probar('¿Y si comprara una?',[evento('tener',Number.MAX_SAFE_INTEGER)]),/contradicen/)
 assert.match(probar('¿Y si comprara dos?',[evento('tener',null)]),/falta/i)
 assert.match(probar('¿Y si comprara dos?',[evento('vender',4)]),/falta/i)
 const h=[...historia(),evento('comprar',4,{tiempo:'futuro'}),evento('vender',4,{neg:true}),evento('recibir',6,{modo:'en curso'})]
 assert.match(probar('¿Y si comprara dos?',h),/7 paletas/)
 assert.match(probar('Juega con las posibilidades',[evento('tener',0)]),/quedaría 1 paleta.*cero/)
})

test('No adjudica un saldo ajeno ni mezcla objetos, participantes o diálogos',()=>{
 const h=[...historia(),evento('tener',8,{actor:'Luz'}),evento('tener',9,{obj:sustantivo56('libros')})]
 assert.match(probar('¿Y si comprara dos?',h),/varias/)
 assert.match(probar('¿Y si Ana comprara dos?',h),/varias/)
 assert.match(probar('¿Y si Ana comprara dos paletas?',h),/7 paletas/)
 assert.match(probar('¿Y si compro dos paletas?',h),/falta/i)
 assert.match(probar('¿Y si Luz comprara dos libros?',h),/falta/i)
 assert.equal(probar('¿Y si comprara dos?',[]),null)
 assert.equal(probar('Juega con las posibilidades',[evento('escribir',4)]),null)
 for(const q of ['Ana vendió dos.','¿Y si nos vamos?','¿Qué es un verbo?','¿Y si comprara 1,5?','¿Y si comprara -2?', 'No guardes esto, ¿y si comprara dos?']){
  assert.equal(probar(q),null,q)
 }
})

test('La consulta en primera persona llega al relato y deja los hechos intactos',()=>{
 const r=relato56()
 r.turno('Tengo una pera.')
 assert.match(r.turno('¿Cuántas tengo que comprar para tener seis?').texto,/5 peras/)
 assert.match(r.turno('Imagina que compro tres peras').texto,/4 peras/)
 assert.match(r.turno('¿Y si regalo una?').texto,/0 peras/)
 assert.match(r.turno('¿Cuántas peras tengo?').texto,/1 pera\./)
})
