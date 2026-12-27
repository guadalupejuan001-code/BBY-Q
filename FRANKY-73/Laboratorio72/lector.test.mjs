import test from 'node:test'
import assert from 'node:assert/strict'
import {crearSemantica72} from '../codigo37/app/semantica72.mjs'

function historia(...datos){
 const g=crearSemantica72()
 for(const s of datos)g.turno(s)
 return q=>{
  const antes=g.exportar()
  assert.ok(g.turno(q),q)
  assert.deepEqual(g.exportar(),antes)
  return g.detalle()
 }
}
test('La flexión y los complementos separan acciones coordinadas',()=>{
 const q=historia('Rita pintó el farol y Marcos reparó la verja.')
 assert.equal(q('¿Quién pintó el farol?').valor,'rita')
 assert.equal(q('¿Quién reparó la verja?').valor,'marcos')
 assert.equal(q('¿Quién reparó el farol?').valor,null)
})
test('Forma superficial del color, núcleo compuesto y material',()=>{
 const q=historia('La cubierta del atlas es roja. La hoja es de algodón.')
 assert.equal(q('¿De qué color es la cubierta del atlas?').texto,'Roja.')
 assert.equal(q('¿De qué está hecha la hoja?').valor,'algodón')
 assert.equal(q('¿De qué color es la hoja?').valor,null)
})
test('La primera persona y los posesivos no se intercambian',()=>{
 const q=historia('Yo prefiero las uvas. Mi prima prefiere el melón.')
 assert.equal(q('¿Qué prefiero yo?').valor,'uvas')
 assert.equal(q('¿Qué prefiere mi prima?').valor,'melón')
})
test('Una salida de origen conocido sin destino no confirma otra ubicación',()=>{
 const q=historia('Puse el dado en el cubo.','Saqué el dado del cubo.')
 assert.equal(q('¿Dónde está el dado?').estado,'desconocido')
})
test('La persona que usa un objeto no tiene por qué ser su dueña',()=>{
 const q=historia('Elena tiene el pincel de Pablo.')
 assert.equal(q('¿A quién pertenece el pincel?').valor,'pablo')
 assert.equal(q('¿Quién tiene el pincel?').valor,'elena')
})
test('Intercambio con elipsis y cesión del objeto actual',()=>{
 const q=historia('Tania tenía el vaso azul y Nico el verde.','Intercambiaron los vasos.','Nico le dio el suyo a Olga.')
 assert.equal(q('¿Quién tiene el vaso azul?').valor,'olga')
 assert.equal(q('¿Quién tiene el vaso verde?').valor,'tania')
})
test('Orden parcial y extremos sin desempatar por orden de mención',()=>{
 const q=historia('Sara llegó antes que Leo.','Sara llegó antes que Iván.')
 assert.equal(q('¿Quién llegó primero?').valor,'sara')
 assert.equal(q('¿Quién llegó último?').estado,'ambiguo')
})
test('El autor del testimonio determina la perspectiva y conserva la evidencia',()=>{
 const q=historia('Gloria cree que la ficha es amarilla.','Rita piensa que la ficha es azul.')
 const d=q('Según Gloria, ¿de qué color es la ficha?')
 assert.equal(d.valor,'amarillo')
 assert.equal(d.evidencia[0].perspectiva,'Gloria')
 assert.equal(q('¿De qué color es la ficha?').estado,'desconocido')
})
test('No se atribuye la intención a la persona equivocada',()=>{
 const q=historia('Pablo quiere preparar zumo.','Inés quiere preparar té.')
 assert.equal(q('¿Qué piensa preparar Inés?').valor,'té')
 assert.equal(q('¿Qué quiere preparar Pablo?').valor,'zumo')
})
