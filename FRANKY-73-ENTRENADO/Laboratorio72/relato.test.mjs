import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearGenesis72} from '../codigo37/app/genesis72.mjs'
import {crearRelato72} from '../codigo37/app/relato72.mjs'
function preguntar(...historia){
 const m=crearRelato72()
 for(const s of historia)m.turno(s)
 return t=>m.turno(t)
}
test('Induce columnas en dos turnos y aplica el camino al valor observado',()=>{
 const primera='El metal qira proyecta fil y el metal sora proyecta sol.'
 const segunda='El reflejo fil imprime mena y el reflejo sol imprime lura.'
 for(const [x,y] of [['qira','mena'],['sora','lura']]){
  const p=preguntar(primera,segunda,'Encontré el metal '+x+'.')
  const r=p('¿Qué imprime el reflejo?')
  assert.equal(r.valor,y)
  assert.deepEqual(new Set(r.evidencia.map(e=>e.turno)),new Set([1,2,3]))
  assert.deepEqual(p('¿Qué imprime el reflejo?'),r)
 }
 assert.equal(preguntar(primera,segunda)('¿Qué imprime el reflejo?'),null)
})
test('Negación explícita y sujeto ajeno no se presuponen',()=>{
 const reglas='Si sopla viento, se activa lima. Si no sopla viento, se activa cera.'
 for(const [premisa,valor] of [['Sopla viento.','lima'],['No sopla viento.','cera']]){
  const p=preguntar(reglas,premisa)
  assert.equal(p('¿Qué se activa?').valor,valor)
 }
 const p=preguntar('Todos los mirlos reciben cintas.','Ada es un mirlo.')
 assert.equal(p('¿Qué recibe Ada?').valor,'cintas')
 assert.equal(p('¿Qué recibe Pablo?'),null)
})
test('Elige el paso de la cadena que se consulta',()=>{
 const p=preguntar('Si aparece rufo, se activa linde.','Si se activa linde, sale vera.','Aparece rufo.')
 assert.equal(p('¿Qué se activa?').valor,'linde')
 assert.equal(p('¿Qué sale?').valor,'vera')
})
test('Una excepción requiere saber si se cumple en ese individuo',()=>{
 const ley='Los coris fabrican sel, salvo los coris con casco, que fabrican reti.'
 const alta='Leo es un cori.'
 assert.equal(preguntar(ley,alta)('¿Qué fabrica Leo?'),null)
 for(const [v,r] of [['lleva','reti'],['no lleva','sel']]){
  const p=preguntar(ley,alta,'Leo '+v+' casco.')
  assert.equal(p('¿Qué fabrica Leo?').valor,r)
 }
})
test('Compara cantidades del mismo tipo, conserva la igualdad',()=>{
 const regla='Un tubo de hasta siete cm recibe marca luna. Con más de siete cm recibe marca nube.'
 for(const [n,r] of [[7,'luna'],[8,'nube']]){
  const p=preguntar(regla,'Mi tubo mide '+n+' cm.')
  assert.equal(p('¿Qué marca recibe?').valor,r)
 }
 assert.equal(preguntar(regla,'Mi libro pesa siete kilos.')('¿Qué marca recibe?'),null)
})
test('Cuantifica cambios con referencias omitidas sin contaminar otros propietarios',()=>{
 const p=preguntar('Tengo doce peras.','Le regalo tres a la profesora.','Recibo seis peras.')
 assert.equal(p('¿Cuántas peras tengo?').valor,15)
 assert.equal(p('¿Cuántas bolsas hay?'),null)
 const q=preguntar('Una tiene ocho vasos.','Cora pierde tres vasos.')
 assert.equal(q('¿Cuántos vasos tiene Cora?'),null)
 const r=preguntar('Bela tiene nueve canicas.','Nara pierde cuatro canicas.')
 assert.equal(r('¿Cuántas canicas tiene Bela?'),null)
})
test('Conversión racional encadenada y rechazo de cocientes sin valor entero',()=>{
 const p=preguntar('Dos remos equivalen a tres anillos.','Tengo cinco remos.')
 assert.equal(p('¿Cuántos anillos obtengo?'),null)
 const b=preguntar('Una vela vale cuatro cintas y una cinta vale tres botones.','Tengo dos velas.')
 assert.equal(b('¿Cuántos botones obtengo?').valor,24)
})
test('Recorre un sistema de transiciones y se abstiene en un borde desconocido',()=>{
 const ley='El selector va de yuna a rodi, de rodi a meco y de meco a yuna.'
 const p=preguntar(ley,'Empiezo en meco.','Avanzo cuatro pasos.')
 assert.equal(p('¿En qué posición estoy?').valor,'yuna')
 assert.equal(preguntar('Pasa de nel a suv y de suv a bas.','Empiezo en suv.','Avanzo tres pasos.')('¿Dónde termino?'),null)
})
test('Las preguntas no enseñan por sí solas. La petición de privacidad y el reinicio borran el contexto',async()=>{
 const p={}
 const m=crearGenesis72(p,()=>assert.fail('El relato no debe persistir por omisión.'))
 for(const cierre of ['/nuevo','/pausa','No registres este comentario.','Mi contraseña es privada.']){
  await m.turno('El símbolo vea indica parar y el símbolo nas indica correr.')
  await m.turno('Veo el símbolo nas.')
  assert.equal(await m.turno('¿Qué debo hacer?'),'correr.')
  const evidencia=JSON.parse(await m.turno('/evidencia72'))
  assert.equal(evidencia.valor,'correr')
  await m.turno(cierre)
  assert.notEqual(await m.turno('¿Qué debo hacer?'),'correr.')
 }
 assert.deepEqual(p,{})
})
