import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'
const nuevo=()=>crearLenguaje67()
const cable='En mi equipo, una trilfa es una cinta que conecta el imán con la pila.'
const caja='En mi taller una nula es una bolsa que guarda lentes.'
test('Pedir una relación directamente, por referencia, con un verbo equivalente y por el objeto',()=>{
 for(const q of ['¿Qué conectan las trilfas?','¿Qué une una trilfa?','Compré dos trilfas. ¿Qué comunican?','¿Y eso para qué me sirve?','¿Qué harías con ella?','¿Qué enlazan?']){
  const x=nuevo()
  x.turno(cable)
  assert.match(x.turno(q),/imán.*pila/,q)
  assert.match(x.turno('/razon68'),/trilfa.*imán.*pila/)
 }
 const y=nuevo()
 y.turno(caja)
 assert.match(y.turno('¿Dónde guardo mis lentes?'),/nula/)
})
test('Corregir en conversación sin mezclar atributos ni guardar ejemplos temporales',()=>{
 const x=nuevo()
 x.turno(caja)
 assert.match(x.turno('¿Qué guardan las nulas?'),/lentes/)
 assert.match(x.turno('No, ahora guardan mapas.'),/mapas/)
 const q=x.turno('¿Qué guarda una nula?')
 assert.match(q,/mapas/)
 assert.doesNotMatch(q,/lentes/)
 x.turno('/nuevo')
 assert.equal(x.turno('¿Qué guarda una nula?'),null)
})
test('Una negación explícita bloquea la relación discutida. Una pregunta no la sustituye',()=>{
 const x=nuevo()
 x.turno(cable)
 assert.match(x.turno('¿La trilfa conecta el imán con el monitor?'),/No puedo confirmar/)
 assert.match(x.turno('¿Qué une una trilfa?'),/imán.*pila/)
 assert.match(x.turno('La trilfa no conecta el imán con la pila. ¿Qué conecta entonces?'),/duda|contradice/)
 assert.doesNotMatch(x.turno('¿Qué une la trilfa?'),/pila/)
 x.turno('Corrijo. Una trilfa es una cinta que conecta un panel con un foco.')
 assert.match(x.turno('¿Qué une una trilfa?'),/panel.*foco/)
})
test('No usar una pregunta de identidad, una pausa o un tema distinto como antecedente',()=>{
 for(const q of ['¿Cómo te llamas?','¿Cuánto es 4 más 2?','Cambiemos de tema.','/pausa','/nuevo','/salir','No aprendas nada de esto.']){
  const x=nuevo()
  x.turno(cable);x.turno('¿Qué enlaza?');x.turno(q)
  assert.doesNotMatch(x.turno('¿Qué conecta?')||'',/imán|pila/,q)
 }
})
test('La ambigüedad pide otra pista y una negación no inventa un uso',()=>{
 const x=nuevo()
 x.turno('Una lenda es una bolsa para guardar platos. Una mauca es una bolsa para guardar papel.')
 assert.match(x.turno('¿Qué guardan?'),/posibilidades|refieres/)
 assert.match(x.turno('¿Qué guardan las lendas y qué guardan las maucas?'),/platos.*papel/)
 assert.match(x.turno('¿Cuál sirve para el papel?'),/mauca/)
 assert.match(x.turno('¿Cuántos platos caben en una lenda?'),/No sé/)
 x.turno('Un tarro es un recipiente que no sirve para llevar agua.')
 assert.doesNotMatch(x.turno('¿Qué lleva el tarro?')||'',/^Lleva agua/i)
})
test('Verbo adquirido, consulta del perfil previo y reinicio del hilo',()=>{
 const p={asociaciones24:[{tipo:'voz',tema:'mufo',k:'mufo',v:'un arnés para sujetar cascos'}]}
 const x=crearLenguaje67({perfil:p})
 assert.match(x.turno('Cuando digo zurpar aquí quiero decir sujetar.'),/sujetar/)
 assert.match(x.turno('¿Qué zurpan los mufos?'),/cascos/)
 x.turno('/nuevo')
 assert.doesNotMatch(x.turno('¿Qué zurpan los mufos?')||'',/^Sujetan/)
 assert.match(x.turno('¿Qué sujetan los mufos?'),/cascos/)
 p.asociaciones24[0].v='un brazo para sujetar tabletas'
 assert.match(x.turno('¿Qué sujetan los mufos?'),/tabletas/)
 assert.equal(x.turno('¿Qué sujetan los mufos?',true),null)
})
test('No confundir el uso de una bolsa con su contenido actual y no atribuir un evento',()=>{
 const x=nuevo()
 x.turno(caja)
 assert.match(x.turno('¿Qué guardan las nulas si están vacías?'),/no contiene nada/)
 assert.match(x.turno('¿Qué guardó ayer una nula?'),/no demuestra/)
})
test('Dos verbos de la misma descripción y un hecho de un solo turno',()=>{
 const x=nuevo()
 x.turno('Un zifro es un aparato que imprime tarjetas y recorta papel.')
 assert.match(x.turno('¿Qué recortan los zifros?'),/papel/)
 assert.doesNotMatch(x.turno('¿Qué imprimen los zifros?')||'',/papel/)
 assert.match(x.turno('Un telpo es una cinta para unir la caja con la tapa. ¿Qué conecta un telpo?'),/caja.*tapa/)
})
test('Realimentación sin grabar datos privados ni trasladar otra pregunta a la anterior',()=>{
 let escrituras=0
 const x=crearLenguaje67({guardar:()=>escrituras++})
 x.turno('No guardes nada. En mi taller un lotoz es una caja que guarda alfileres.')
 assert.equal(x.turno('¿Qué guardan los lotoz?'),null)
 x.turno(caja)
 assert.doesNotMatch(x.turno('No hablo de la nula. ¿Qué guarda el armario?')||'',/lentes/)
 assert.equal(escrituras,0)
})

