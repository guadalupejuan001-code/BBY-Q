import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearLogica64} from '../codigo37/app/logica64.mjs'
function hablar(...preguntas){
 const hilo=crearLogica64()
 return preguntas.map(p=>hilo.turno(p)).at(-1)
}
const fin='¿Hay un contraejemplo?'
test('Comprueba las dos condiciones y el resto aritmético sin favorecer al primer candidato',()=>{
 const r='Todo número impar es divisible por tres.'
 for(const lista of ['Tengo el 9 y el 11.','Tengo el 11 y el 9.']){
  const x=hablar(r,lista,fin)
  assert.match(x.texto,/11 es impar.*no es múltiplo de 3.*resto de 2/)
  for(const clave of ['texto','datos','operacion','prueba','estado'])assert.ok(typeof x[clave]==='string'&&x[clave])
 }
 assert.match(hablar(r,'Tengo el 4 y el 9.',fin).texto,/^No hay/)
})
test('No infiere que un identificador con la cifra buscada haya recibido premio',()=>{
 const r='Ningún cupón premiado termina en seis.'
 assert.equal(hablar(r,'El cupón 056 se vendió ayer.',fin).estado,'pendiente')
 assert.match(hablar(r,'El cupón 056 ganó un premio.',fin).prueba,/056.*termina en 6/)
 assert.match(hablar(r,'El cupón 056 ganó un premio.','Corrijo, el cupón 056 no ganó.',fin).texto,/^No hay/)
})
test('Distingue igualdad y unidad sin confundir precio, peso y cantidad',()=>{
 const r='Todo paquete nuevo pesa menos de diez gramos.'
 assert.match(hablar(r,'El paquete nuevo pesa diez gramos.',fin).texto,/10 < 10.*falsa/)
 assert.equal(hablar(r,'El paquete nuevo pesa 12 kilos.',fin).estado,'pendiente')
 assert.equal(hablar(r,'El paquete nuevo vale 12 gramos.',fin).estado,'pendiente')
 assert.equal(hablar(r,'El paquete pesa 12 gramos.',fin).estado,'pendiente')
})
test('Una prueba exhaustiva solo se aplica a su grupo y objeto',()=>{
 const r='Hay exactamente siete herramientas en el taller.'
 const s='Probé las siete en la cerradura y ninguna la abrió.'
 assert.match(hablar(r,s,'De esas herramientas, ¿puedo decir que ninguna abre la cerradura?').texto,/limitado.*7 de 7/)
 assert.equal(hablar(r,s,'De esas herramientas, ¿puedo decir que ninguna abre la maleta?'),null)
 assert.equal(hablar(r,s.replace('siete','cinco'),'De esas herramientas, ¿puedo decir que ninguna abre la cerradura?').estado,'pendiente')
})
test('Una afirmación existencial necesita un solo testigo. Su negación exige agotar el grupo',()=>{
 const r='Por lo menos una maleta del vagón tiene llave.'
 assert.equal(hablar(r,'Revisé una y no tenía llave. Quedan siete sin revisar.','¿Está demostrado?').estado,'pendiente')
 assert.match(hablar(r,'Revisé una y tenía llave. Quedan siete sin revisar.','¿Está demostrado?').texto,/Basta uno/)
})
test('Las cadenas se pueden introducir por separado, incluso con ciclos y contradicciones',()=>{
 const r=['Todos los balos son topis.','Todos los topis son balos.','Todos los topis tienen plumas.']
 const pregunta='¿Leo tiene plumas?'
 assert.equal(hablar(...r,'Leo es un balo.',pregunta).estado,'deducido')
 assert.equal(hablar(...r,'Ningún topi tiene plumas.','Leo es un balo.',pregunta).estado,'pendiente')
 assert.equal(hablar(...r,'Leo es un balo.','Corrijo, Leo es un rifo.',pregunta).estado,'pendiente')
})
test('Una rectificación sustituye una observación. Datos opuestos sin rectificación necesitan aclaración',()=>{
 const r='En un concurso, si una ficha es dorada, da nueve puntos.'
 const s='La ficha de Iker dio nueve puntos.'
 assert.equal(hablar(r,s,'¿A fuerzas es dorada?').estado,'pendiente')
 assert.equal(hablar(r,s,'La ficha de Iker no dio nueve puntos.','¿A fuerzas es dorada?').estado,'pendiente')
 assert.equal(hablar(r,s,'Corrijo, la ficha de Iker no dio nueve puntos.','¿A fuerzas es dorada?').estado,'deducido')
})
test('No cruza un dato de una persona con otra',()=>{
 assert.equal(hablar('En un tren, si un vagón lleva animales, tiene agua.','El vagón de Sara llevó animales.','¿Podemos asegurar que el vagón de José tiene agua?').estado,'pendiente')
})
test('El posesivo elidido se vincula con la regla. Una propiedad ajena no basta',()=>{
 const r='Cada patineta antigua lleva un timbre.'
 const s='La de Fabi es antigua y no lleva timbre.'
 assert.match(hablar(r,s,'La de Flor es antigua y lleva timbre.',fin).texto,/Fabi/)
 assert.doesNotMatch(hablar(r,s,'La de Flor es antigua y lleva timbre.',fin).texto,/Flor/)
 assert.equal(hablar(r,'La de Fabi no lleva timbre.',fin).estado,'pendiente')
})
test('Libera el hilo y delega las preguntas ajenas sin usarlas como observaciones',()=>{
 const h=crearLogica64()
 h.turno('Cada miércoles abre el cine.')
 h.turno('El lunes estuvo cerrado.')
 assert.equal(h.turno('¿Cuánto es dos más cuatro?'),null)
 assert.match(h.turno(fin).texto,/días distintos/)
 assert.match(h.turno('¿Cómo lo sabes?').texto,/miércoles/)
 h.borrar()
 assert.equal(h.turno(fin),null)
})
