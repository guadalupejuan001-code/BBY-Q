import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearGenesis72} from '../../../codigo37/app/genesis72.mjs'
const charla=async(...h)=>{
 const g=crearGenesis72({},()=>assert.fail('no se debe persistir'))
 for(const s of h)await g.turno(s)
 return g.detalle()
}
test('Una rectificación elíptica sólo se aplica al antecedente compatible',async()=>{
 const r=await charla('El tranvía circular se estrena en mayo.','El metro se estrena en marzo.','Perdón, es en julio.','¿En qué mes se estrena el tranvía circular?')
 assert.equal(r.valor,'mayo')
})
test('La interfaz completa resuelve dos predicados coordinados',async()=>{
 const r=await charla('Amalia estudia francés y Esther estudia alemán.','Entonces, ¿qué idioma estudia Esther?')
 assert.equal(r.valor,'alemán')
})
test('Reasignar las columnas de un relato cambia su respuesta',async()=>{
 for(const [x,valor] of [['mora','cobre'],['nuez','zinc']]){
  const r=await charla('Cada mora recibe cobre y cada nuez recibe zinc.','Tengo '+x+'.','¿Qué voy a recibir?')
  assert.equal(r.valor,valor)
  assert.equal(r.evidencia.length,2)
 }
})
test('Una declaración de olvido no convierte una conjetura en premisa',async()=>{
 const r=await charla('Mi asiento es el 52.','El de Julio es el 79.','Se me ha olvidado el número del mío.')
 assert.equal(r.valor,'52')
 assert(!r.evidencia.some(e=>e.contenido.includes('olvidado')))
})
test('Una ambigüedad persiste si no se fija el referente',async()=>{
 const r=await charla('Cada mora recibe cobre y cada nuez recibe zinc.','Tengo una mora.','Se perdió el registro.','¿Qué voy a recibir?')
 assert.equal(r.valor,null)
 assert.equal(r.confianza,0)
})
