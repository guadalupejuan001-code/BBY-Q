import test from 'node:test'
import assert from 'node:assert/strict'
import {relato56} from '../app/relato56.mjs'
import {interpretarEscenarios58 as interpretar} from '../app/escenarios58.mjs'

function consulta(enunciados,intercambios=[]){
 const r=relato56()
 for(const s of enunciados)r.turno(s)
 const ctx={enunciados,intercambios:[...enunciados,...intercambios],hechos:r.sucesos()}
 const previo=structuredClone(ctx)
 return q=>{
  const xs=interpretar(q,ctx)
  assert.deepEqual(ctx,previo)
  for(const x of xs)if(!x.duda){
   assert.ok(x.verificado&&x.criterios.length&&x.fuentes.length)
   assert.equal(x.tipo,'escenario')
  }
  return xs[0]
 }
}
test('Las alternativas se calculan desde la misma base sin modificar los sucesos',()=>{
 const preguntar=consulta(['En mi bolsa hay 17 piedras.'],['Imagina que saco cuatro piedras.'])
 assert.match(preguntar('Imagina que saco cuatro piedras. ¿Cuántas quedarían?').respuesta,/13 piedras/)
 assert.match(preguntar('Imagina que en vez de sacar cuatro meto cinco piedras en la bolsa. ¿Cuántas habría?').respuesta,/22 piedras/)
 assert.ok(preguntar('Imagina que saco 24 piedras. ¿Cuántas quedarían?').duda)
 assert.ok(preguntar('Imagina que meto tres peras. ¿Cuántas piedras habría?').duda)
 assert.ok(preguntar('Imagina que meto 4 piedras en el saco. ¿Cuántas habría?').duda)
})
test('La comparación respeta el orden y la unidad',()=>{
 const preguntar=consulta(['Tengo ahorradas 50 fichas.'],['Si elijo el barco pagaré 12 fichas.','Si elijo el coche pagaré 19.'])
 assert.match(preguntar('¿Cuántas fichas más conservaría si elijo el barco en vez del coche?').respuesta,/7 fichas más/)
 assert.match(preguntar('¿Cuántas fichas más conservaría si elijo el coche en vez del barco?').respuesta,/7 fichas menos/)
 assert.ok(preguntar('¿Cuántas cajas más conservaría si elijo el barco en vez del coche?').duda)
 assert.match(consulta(['Tengo 18 premios.'])('Si en vez de regalar 7 regalara solo 3, ¿cuántos premios más me quedarían que antes?').respuesta,/4 premios más/)
})
test('Un traslado imaginado no sustituye a la posición observada',()=>{
 const preguntar=consulta(['Guardé el mapa en la mochila.'],['Imagina que lo llevo a la oficina.','En esa historia imagina que después lo dejo en la mesa.'])
 assert.match(preguntar('¿Dónde terminaría el mapa en esa historia?').respuesta,/mesa/)
 assert.match(preguntar('¿Dónde está el mapa en realidad?').respuesta,/mochila/)
})
test('Los cambios sugeridos no alteran el calendario ni el turno',()=>{
 assert.match(consulta(['La clase está programada para el martes.'],['Si la paso al lunes llego antes.'])('¿Para qué día sigue programada la clase de verdad?').respuesta,/martes/)
 assert.match(consulta(['Hoy le toca a Julia abrir la escuela.'],['Podría cambiar con su hermano.'])('Sin hacer los cambios, ¿a quién le toca abrir hoy?').respuesta,/Julia/)
})
test('Sólo cuenta una incorporación confirmada en el lugar de partida',()=>{
 const q='¿Cuántas revistas tengo ahora de verdad?'
 const preguntar=consulta(['Mi estudio tiene 11 revistas.','En realidad compré tres revistas y las puse en el estudio.'],['Si comprara 5 revistas más, ¿cuántas tendría?'])
 assert.match(preguntar(q).respuesta,/14 revistas/)
 assert.equal(preguntar('Si comprara dos revistas más, ¿cuántas tendría?'),undefined)
})
test('Una cantidad supuesta no cambia la observada',()=>{
 const sup='Supongamos que tuviera doce discos. ¿Cuántos tendría en ese caso?'
 const preguntar=consulta(['Tengo 9 discos en el armario.'],[sup])
 assert.match(preguntar(sup).respuesta,/12 discos/)
 assert.match(preguntar('Volvamos a la realidad. ¿Cuántos discos tengo en el armario?').respuesta,/9 discos/)
 assert.equal(preguntar('¿Cuántos discos tengo en el armario?'),undefined)
})
test('Dos tarifas para una misma opción y cantidades no enteras no dan un resultado verificado',()=>{
 const q='¿Cuántas fichas más conservaría si elijo el barco en vez del coche?'
 for(const tarifa of [['Si elijo el barco pagaré 3.', 'Si elijo el barco pagaré 7.'],['Si elijo el barco pagaré 2,5.']]){
  assert.ok(consulta(['Tengo 20 fichas.'],['Si elijo el coche pagaré 10.', ...tarifa])(q).duda)
 }
})
