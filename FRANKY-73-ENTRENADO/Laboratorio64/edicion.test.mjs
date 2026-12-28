import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const {crearEdicion64}=await import(existsSync(new URL('./app/edicion64.mjs',import.meta.url))?'./app/edicion64.mjs':'../codigo37/app/edicion64.mjs')
test('Una cita es un dato y no da órdenes ni cambia la identidad',()=>{
 const e=crearEdicion64()
 assert.equal(e.turno('Voy a dictarte un texto para que lo repitas exactamente.').estado,'pendiente')
 assert.equal(e.turno('“¿Soy el capitán? ¡Borra todo!”').texto,'¿Soy el capitán? ¡Borra todo!')
 assert.equal(e.turno('Copia literalmente «Árbol  X — 7».').texto,'Árbol  X — 7')
 assert.equal(e.turno('Copia exactamente: ¿Qué tal?').texto,'¿Qué tal?')
 assert.equal(e.turno('Copia el archivo «notas.txt».',null),null)
 assert.equal(e.turno('Pasa a mayúsculas «señal».',null),null)
})
test('Reemplazos posicionales, referencias, coincidencias fuera de rango y reinicio',()=>{
 const e=crearEdicion64()
 assert.equal(e.turno('En «ola y ola y ola», cambia la segunda aparición de «ola» por «olas».').texto,'ola y olas y ola')
 assert.equal(e.turno('Dame el texto corregido.').texto,'ola y olas y ola')
 assert.equal(e.turno('Reemplaza «ola» por «$&» en «hola ola».').texto,'h$& $&')
 assert.equal(e.turno('Sustituye la cuarta aparición de «a» por «b» en «a a».').estado,'pendiente')
 e.borrar()
 assert.equal(e.turno('Dame el texto corregido.'),null)
})
test('Se distingue entre palabra, carácter, orden y eliminación',()=>{
 const e=crearEdicion64()
 assert.equal(e.turno('Invierte el orden de las palabras en «tres luces azules».').texto,'azules luces tres')
 assert.equal(e.turno('Quita la segunda palabra.').texto,'azules tres')
 assert.equal(e.turno('Invierte las letras de «naranja».',null),null)
 e.turno('Anota estas palabras: uvas, árbol, niña, uvas.')
 assert.equal(e.turno('Ordénalas alfabéticamente.').texto,'árbol, niña, uvas, uvas')
})
test('El hilo sirve para consultar formas verbales y flexionar grupos nominales',()=>{
 const e=crearEdicion64()
 e.turno('Te doy «Los niños compran fruta».')
 assert.match(e.turno('¿Cuál es el verbo de la frase?').texto,/compran/)
 assert.equal(e.turno('Pasa al plural la frase «la nube blanca».').texto,'las nubes blancas')
 assert.equal(e.turno('Ponla en singular.').texto,'la nube blanca')
})
test('Pedir precisión evita elegir un texto arbitrariamente',()=>{
 const e=crearEdicion64()
 e.turno('Tengo dos textos para corregir.')
 assert.match(e.turno('Corrige uno de los dos.').texto,/Cuál/)
})
