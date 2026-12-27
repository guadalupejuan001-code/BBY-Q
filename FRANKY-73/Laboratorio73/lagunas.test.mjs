import test from 'node:test'
import assert from 'node:assert/strict'
import {crearRelato72,recursosRelato72 as api} from '../codigo37/app/relato72.mjs'
import {denominaciones73} from '../codigo37/app/denominaciones73.mjs'
import {laguna73,motivo73} from '../codigo37/app/lagunas73.mjs'
import {cantidades73} from '../codigo37/app/cantidades73.mjs'
const desde=(fn,...filas)=>p=>fn(filas.map((s,i)=>({s,i:i+1,j:1})),api.leer(p),api)

test('El orden de las horas y la identidad del evento preceden al cálculo',()=>{
 const p=desde(cantidades73,'La feria cierra a las cinco de la tarde.','Voy a ir a primera hora.')
 assert.match(p('¿A qué hora abre?').pregunta,/inicio/)
 const q=desde(cantidades73,'El museo abre a las siete y cuarto.')
 assert.equal(q('¿A qué hora abre el museo?').valor,'7:15')
 assert.equal(q('¿A qué hora abre el teatro?'),null)
 assert.equal(desde(cantidades73,'El museo abre a las 26:24.')('¿A qué hora abre el museo?'),null)
})
test('El nombre de una obra puede ocupar varias palabras',()=>{
 for(const titulo of ['Oro de Luna','Mareas del sur','Faro']){
  const p=desde(denominaciones73,'Leo un cuento que se llama '+titulo+'.')
  assert.equal(p('¿Cómo se llama el cuento?').valor,titulo)
  assert.equal(p('¿Cómo se llama mi revista?'),null)
  assert.equal(p('¿Cómo se llama el cuento que escribo?'),null)
 }
})
test('Las aposiciones se vinculan al núcleo y conservan ambigüedad',()=>{
 const p=desde(denominaciones73,'Tengo una mochila, Menta.','Tengo una mochila, Pardo.')
 assert.equal(p('¿Cómo se llama mi mochila?').estado,'ambiguo')
 assert.equal(desde(denominaciones73,'Su mochila se llama Nube.')('¿Cómo se llama mi mochila?'),null)
 assert.equal(desde(denominaciones73,'Mi mochila no se llama Nube.')('¿Cómo se llama mi mochila?'),null)
})
test('Una etiqueta numérica no se confunde con un recuento ni con un tercero',()=>{
 const p='¿Cuál es el número de mi fila?'
 assert.equal(desde(denominaciones73,'Estoy en la fila 0042.')(p).valor,'0042')
 for(const f of ['Lina está en la fila 33.','Estoy en la fila con 21 personas.','Estoy en la sala 77.','Me parece que estoy en la fila 33.'])assert.equal(desde(denominaciones73,f)(p),null)
})
test('Un conector causal enlaza los dos turnos y el orden por sí solo no basta',()=>{
 const m=crearRelato72()
 m.turno('Sopló viento fuerte.')
 m.turno('Por eso cayó el cartel.')
 const r=m.turno('¿Por qué cayó el cartel?')
 assert.equal(r.valor,'Sopló viento fuerte')
 assert.deepEqual(r.evidencia.map(e=>e.turno),[1,2])
 m.borrar()
 assert.equal(m.turno('¿Por qué cayó el cartel?'),null)
 const p=desde(motivo73,'Sopló viento fuerte.','Cayó el cartel.')
 assert.equal(p('¿Por qué cayó el cartel?').valor,null)
})
test('Un motivo con el mismo evento excluye el itinerario y la negación',()=>{
 const p=desde(motivo73,'Aplazaron el viaje por la inundación.')
 assert.equal(p('¿Por qué aplazaron el viaje?').valor,'la inundación')
 assert.equal(p('¿Por qué aplazaron la entrega?'),null)
 assert.equal(desde(motivo73,'Luz pasó por la plaza.')('¿Por qué pasó Luz?'),null)
 assert.equal(desde(motivo73,'No salí porque estaba enfermo.')('¿Por qué salí?'),null)
})
test('La evidencia incompleta permite preguntar por el campo y su referente',()=>{
 const p=desde(laguna73,'Rita envió una caja.')
 const r=p('¿A qué aldea va la caja?')
 assert.equal(r.valor,null)
 assert.equal(r.confianza,0)
 for(const pista of ['aldea','destino','caja'])assert.ok(r.pregunta.includes(pista))
 assert.equal(p('¿A qué aldea va el barco?'),null)
 assert.equal(p('¿Cuánto vale una libra?'),null)
})
