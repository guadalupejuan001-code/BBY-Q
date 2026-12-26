import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarRelaciones58 as leer} from '../app/relacionar58.mjs'

function r(q,...hechos){
 const xs=leer(q,{intercambios:Object.freeze([...hechos,q])})
 if(!xs[0]?.respuesta)return null
 assert.equal(xs.length,1)
 assert.ok(xs[0].verificado&&xs[0].fuentes.length&&xs[0].criterios.length)
 assert.ok(!xs[0].fuentes.includes(q))
 return xs[0].respuesta
}
test('acciones equivalentes conservan agente y objeto',()=>{
 const q='¿Quién arregló la radio?'
 assert.equal(r(q,'Luz reparó una radio.','Simón reparó el techo.'),'Luz.')
 assert.equal(r(q,'Luz reparó una radio.','Simón reparó la radio.'),null)
 assert.equal(r(q,'¿Luz reparó una radio?'),null)
 assert.equal(r(q,'Tal vez Luz reparó una radio.'),null)
})
test('identidad de un evento al reformular la pregunta',()=>{
 const q='¿Qué día se celebró la asamblea?'
 assert.equal(r(q,'La asamblea fue el miércoles.'),'Miércoles.')
 assert.equal(r(q,'La reunión fue el jueves.'),null)
})
test('desplazar fechas con ancla deíctica comprobada',()=>{
 const q='¿Cuándo sale el tren?'
 assert.equal(r(q,'Ayer fue sábado.','Pasado mañana sale el tren.'),'Martes.')
 assert.equal(r(q,'Mañana sale el tren.'),null)
 assert.equal(r(q,'Hoy es lunes.','Hoy es viernes.','Mañana sale el tren.'),null)
})
test('reemplazo y adelanto de fechas respetan el orden',()=>{
 const q='¿Para qué día quedó la reunión?'
 const inicio='La reunión iba a ser el miércoles.'
 assert.equal(r(q,inicio),null)
 assert.equal(r(q,inicio,'La movieron al domingo.','La adelantaron dos días.'),'Viernes.')
 assert.equal(r(q,inicio,'La pasaron para el martes.','La pasaron tres días antes.'),'Sábado.')
})
test('distingue ubicación directa, trayecto de tres niveles y ciclo',()=>{
 assert.equal(r('¿Dónde quedó el lápiz?','Puse el lápiz en la cómoda.'),'En la cómoda.')
 const q='¿En qué habitación están mis notas?'
 const datos=['Mis notas están dentro del sobre.','El sobre está en mi bolsa.']
 assert.equal(r(q,...datos,'Mi bolsa está en el salón.'),'En el salón.')
 assert.equal(r(q,...datos,'Mi bolsa está en el sobre.'),null)
})
test('concordancia de los pronombres de entrega y cambio de tema',()=>{
 const q='¿Quién tiene las cartas ahora?'
 const toma='Rosa recibió las cartas.'
 assert.equal(r(q,toma,'Se las entregó a Raúl.'),'Raúl.')
 assert.equal(r(q,toma,'Se lo entregó a Raúl.'),null)
 assert.equal(r(q,toma,'Luis tomó las bolsas.','Se las entregó a Raúl.'),null)
})

