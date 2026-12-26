import {test} from 'node:test'
import assert from 'node:assert/strict'
import {participantes72} from '../codigo37/app/participantes72.mjs'
import {recursosRelato72 as api} from '../codigo37/app/relato72.mjs'

function relato(...textos){
 const filas=textos.map((s,i)=>Object.freeze({s,i:i+1,j:1}))
 return q=>participantes72(Object.freeze(filas),Object.freeze(api.leer(q)),api)
}
test('Conserva el objeto y la grafía a través de un traslado',()=>{
 const p=relato('Dejé una lámpara en el salón','La saqué de allí y la puse en el balcón')
 const r=p('¿Dónde está la lámpara?')
 assert.equal(r.valor,'balcón')
 assert.deepEqual(r.evidencia.map(e=>e.turno),[1,2])
 assert.deepEqual(p('¿Dónde está la lámpara?'),r)
 assert.equal(p('¿Dónde está la radio?'),null)
})
test('Las variantes de orden mantienen la dependencia entre núcleo y adjetivo',()=>{
 for(const [p,q] of [['rojo','verde'],['verde','rojo']]){
  const leer=relato('Tengo un tulipán '+p+' y un jarrón '+q)
  assert.equal(leer('¿De qué color es el tulipán?').valor,p)
  assert.equal(leer('¿De qué color es el jarrón?').valor,q)
 }
})
test('Mantiene el autor del discurso referido y rechaza atribuciones sin referente',()=>{
 const p=relato('Dina afirmó que era difícil','Ruy dijo que era sencillo')
 assert.equal(p('¿Quién dijo que era difícil?').valor,'Dina')
 assert.equal(p('¿Quién dijo que era enorme?'),null)
 assert.equal(relato('Lina y Rita salieron','Una de ellas se quedó dormida')('¿Quién se durmió?').estado,'ambiguo')
})
test('Distingue la entrega del origen y el último destino de una ubicación retirada',()=>{
 const p=relato('Sira recibió un libro','Se lo entregó a Omar')
 assert.equal(p('¿Quién tiene el libro?').valor,'Omar')
 const a=relato('Puse una radio en la terraza','La retiré')
 assert.equal(a('¿Dónde está la radio?').estado,'ambiguo')
})
test('Una condición, una negación y una conjetura no bastan',()=>{
 for(const s of ['Si dejo la taza en el patio','No dejé la taza en el patio','Quizás dejé la taza en el patio'])
  assert.equal(relato(s)('¿Dónde está la taza?'),null)
 assert.equal(relato(...Array(25).fill('Mi abrigo es verde'))('¿De qué color es mi abrigo?'),null)
})
test('La posesión inicial no demuestra quién conserva el objeto',()=>{
 const p=relato('Elisa tiene el libro','Se lo prestó a Daniel')
 assert.equal(p('¿Quién tiene el libro?').valor,'Daniel')
 assert.equal(p('¿Quién tiene la libreta?'),null)
 const q=relato('Elisa tiene el libro','Se lo prestó a otra persona')
 assert.equal(q('¿Quién tiene el libro?').estado,'ambiguo')
})
test('Propaga la identidad del apodo cuando la oración de relativo aporta el vínculo',()=>{
 const p=relato('Aquí están Nerea, a la que llaman Luna, y Sara, a la que dicen Alba')
 assert.equal(p('¿Cuál es el nombre de Luna?').valor,'Nerea')
 assert.equal(p('¿Cuál es el nombre de Alba?').valor,'Sara')
 assert.equal(p('¿Cuál es el nombre de Lía?'),null)
})
