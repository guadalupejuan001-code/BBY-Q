import {sesion64} from '../codigo37/app/dialogo64.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('No descartar minutos al leer el horario',()=>{
 for(const [ini,fin,min] of [['08:40','10:05',85],['12:50','14:00',70],['07:11','07:31',20]]){
  const h=sesion64()
  h.turno('El tren salió a las '+ini+' y llegó a las '+fin+'.',{},false)
  assert.match(h.turno('¿Cuánto duró el viaje en minutos?',{},false),new RegExp('\\b'+min+' minutos'))
 }
})
test('El módulo de lengua conserva el sujeto de la frase que debe flexionar',()=>{
 const h=sesion64()
 assert.equal(h.turno('Pasa al plural el sujeto de «La vecina pinta una ventana».',{},false),null)
})
