import test from 'node:test'
import assert from 'node:assert/strict'
import {crearSaldos64} from '../codigo37/app/saldos64.mjs'

function consultar(...turnos) {
 const sesion=crearSaldos64()
 const respuesta=turnos.map(q=>sesion.turno(q)).at(-1)
 if(respuesta)for(const k of ['texto','operacion','datos','prueba','estado'])assert.equal(typeof respuesta[k],'string')
 return respuesta
}
test('Un cargo como sujeto de una cuenta no cambia la identidad del chat',()=>{
 for(const actor of ['La capitana','El agente','X','ChatGPT','Ángeles']){
  const r=consultar(actor+' tenía veintisiete postales y regaló diez. ¿Cuántas postales le quedan?')
  assert.match(r.texto,/17 postales/)
  assert.equal(r.estado,'comprobado')
 }
})
test('Rectificar sustituye un hecho y mantiene movimientos anteriores',()=>{
 const r=consultar('Luis tenía 35 globos.','Luis recibió 8 globos.','Luis regaló 5 globos.','Rectifico. Luis regaló 11 globos.','¿Cuántos globos tiene ahora Luis?')
 assert.match(r.texto,/32 globos/)
 assert.equal(r.datos,'35 + 8 − 11')
})
test('Dos propietarios de un mismo inventario se conservan por separado',()=>{
 const s=crearSaldos64()
 for(const t of ['Inés tenía 17 canicas.','Inés regaló 3.','Tomás tenía 36 canicas.','Tomás recibió 7.'])s.turno(t)
 assert.match(s.turno('¿Cuántas canicas tiene ahora Inés?').texto,/14 canicas/)
 assert.match(s.turno('¿Cuántas canicas tiene ahora Tomás?').texto,/43 canicas/)
 s.borrar()
 assert.equal(s.turno('¿Cuántas canicas tiene ahora Inés?'),null)
})
test('Repartir el material y contar grupos son operaciones distintas',()=>{
 const division=consultar('Tengo cuarenta botones. Los voy a repartir en cinco cajas por igual.','¿Qué operación uso para saber cuántos quedan en cada caja?')
 assert.match(division.texto,/40 ÷ 5 = 8/)
 const producto=consultar('¿Qué operación hago para contar el total de cuatro bolsas de cinco naranjas cada una?')
 assert.match(producto.texto,/4 × 5 = 20/)
})
test('La cantidad que falta considera lo que ya reuní',()=>{
 assert.match(consultar('Necesito entregar nueve lotes de tres vasos cada uno. Ya tengo 18 vasos.','¿Cuántos me faltan?').texto,/9 vasos/)
})
test('No confunde ingresos y ganancia ni admite saldos imposibles',()=>{
 assert.equal(consultar('Vendí ocho juguetes a diez pesos cada uno.','¿Cuánto es mi ganancia?').estado,'pendiente')
 assert.equal(consultar('Eva tenía 3 cintas y regaló 7. ¿Cuántas cintas le quedan?').estado,'pendiente')
})
test('Delega las medidas físicas y descarta el hilo al reiniciar',()=>{
 assert.equal(consultar('Tenía 33 gramos y recibí 5. ¿Cuántos gramos tengo?'),null)
 assert.equal(consultar('Eva tenía 13 cintas y regaló 7.','/nuevo','¿Cuántas cintas le quedan?'),null)
})
