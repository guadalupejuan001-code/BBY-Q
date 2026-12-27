import test from 'node:test'
import assert from 'node:assert/strict'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'

test('Recordar formas de una acción cuando vuelve a aparecer en oraciones separadas',()=>{
 const x=crearLenguaje67()
 x.turno('Ayer Eli hizo un pedido. Hoy hace dos y mañana hará tres.')
 assert.match(x.turno('¿Qué verbo se repite?'),/hacer.*hizo.*pasado.*hace.*presente.*hará.*futuro/)
 x.turno('/nuevo')
 assert.equal(x.turno('¿Qué verbo se repite?'),null)
 assert.match(x.turno('Ayer canté. Hoy canto. Mañana cantaré. ¿Qué verbo se repite?'),/cantar.*pasado.*presente.*futuro/)
})
test('Cambiar tiempo y número con concordancia en sujeto, verbo, determinante y objeto',()=>{
 const x=crearLenguaje67()
 x.turno('Hoy el pintor pinta una puerta roja.')
 assert.match(x.turno('Pasa todo a pasado y plural.'),/Ayer los pintores pintaron unas puertas rojas/)
 assert.match(x.turno('Hoy la niña lee un cuento. Pasa toda la frase a futuro y plural.'),/Mañana las niñas leerán unos cuentos/)
 x.turno('El niño guarda el lápiz.')
 assert.match(x.turno('Pasa todo a futuro plural.'),/niños guardarán los lápices/)
 x.turno('Las niñas leen los cuentos.')
 assert.match(x.turno('Cambia todo a singular y pasado.'),/la niña leyó el cuento/)
 x.turno('No sé qué dice el cuento.')
 assert.equal(x.turno('Cambia todo a singular y pasado.'),null)
})
test('Un anuncio posterior a una promesa puede cambiar la evidencia',()=>{
 const x=crearLenguaje67()
 x.turno('Marta dijo que abrirá la ventana por la tarde.')
 assert.match(x.turno('¿Podemos asegurar que abrió la ventana?'),/No podemos asegurarlo.*abrirá/)
 x.turno('Marta dijo que abrirá la ventana y luego la abrió.')
 assert.equal(x.turno('¿Podemos asegurar que abrió la ventana?'),null)
})
test('No confundir el atributo con el lugar y borrar el hilo al pausar',()=>{
 const x=crearLenguaje67()
 x.turno('El viajero puso una bufanda verde en la cesta.')
 assert.match(x.turno('¿Dónde quedó la bufanda?'),/en la cesta/)
 assert.match(x.turno('¿Y de qué color era?'),/verde/)
 x.turno('/pausa')
 assert.equal(x.turno('¿Y de qué color era?'),null)
 x.turno('El viajero no puso una bufanda verde en la cesta.')
 assert.equal(x.turno('¿Dónde quedó la bufanda?'),null)
})
test('Orden de las herramientas, empates y uso de etiquetas de conversación',()=>{
 for(const inverso of [false,true]){
  const x=crearLenguaje67()
  const objetos=['Una falma es una tela para limpiar la mesa','Una tolpa es una caja para guardar libros']
  x.turno((inverso?objetos.reverse():objetos).join('. ')+'.')
  assert.match(x.turno('Se ensució la mesa, ¿qué uso?'),/falma.*limpiar la mesa/)
  assert.match(x.turno('¿Para qué usamos las tolpas?'),/guardar libros/)
  x.turno('/nuevo')
  assert.equal(x.turno('¿Para qué usamos las tolpas?'),null)
  x.turno('Una jima es un saco para guardar hojas. Un defo es un bolso para guardar tubos.')
  assert.match(x.turno('¿Cuál uso para guardar?'),/posibilidades/)
 }
})

