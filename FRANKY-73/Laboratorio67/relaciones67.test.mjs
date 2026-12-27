import test from 'node:test'
import assert from 'node:assert/strict'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'
test('Cambiar una propiedad de una categoría sin olvidar la categoría',()=>{
 const x=crearLenguaje67()
 x.turno('En mi cuento una mirta es una rana que salta por la mañana.')
 assert.match(x.turno('Corrijo. Una mirta salta al anochecer.'),/anochecer/)
 assert.match(x.turno('¿Qué es una mirta y cuándo salta?'),/rana.*anochecer/)
 assert.match(x.turno('¿De qué material está hecha la mirta?'),/No sé/)
 x.turno('/nuevo')
 assert.equal(x.turno('¿Cuándo salta una mirta?'),null)
})
test('Enlazar un nombre nuevo con su función, marcar la información ausente',()=>{
 const x=crearLenguaje67()
 x.turno('En esta isla llaman tefra a una caja para transportar botellas.')
 assert.match(x.turno('¿Para qué sirve una tefra?'),/transportar botellas/)
 assert.match(x.turno('¿Qué tienen en común una tefra y una mochila?'),/transportar/)
 assert.match(x.turno('¿De qué material es la tefra?'),/No sé/)
})
test('La respuesta cambia al intercambiar colores o personas. El hilo caduca',()=>{
 for(const [a,b] of [['azul','verde'],['verde','azul'],['violeta','naranja']]){
  const x=crearLenguaje67()
  x.turno('Ivo compró la gorra '+a+' y yo compré la '+b+'.')
  assert.match(x.turno('¿Quién eligió la '+a+'?'),/Ivo/)
  assert.ok(x.turno('¿Y de qué color era la mía?').includes(b))
  x.turno('/nuevo')
  assert.equal(x.turno('¿Y de qué color era la mía?'),null)
 }
})
test('Una excepción modifica el total una vez. El valor anterior se conserva como evidencia',()=>{
 const x=crearLenguaje67()
 x.turno('Un zarpo es un disco con siete puntos.')
 for(const m of [2,4,7,10,16])assert.ok(x.turno('Tengo '+m+' zarpos y se borró un punto. ¿Cuántos puntos quedan?').includes('quedan '+(7*m-1)+' puntos'))
 x.turno('Antes medía 40 metros. Corrijo, ahora mide 33 metros.')
 assert.match(x.turno('¿Cuál es la medida correcta ahora?'),/33 metros.*40 metros/)
})
test('Distingue acciones pasadas, en curso y proyectadas',()=>{
 const x=crearLenguaje67()
 x.turno('Ayer corrimos y hoy leemos. Mañana iremos al parque.')
 assert.match(x.turno('¿Cuál es el verbo en futuro?'),/iremos.*mañana/)
 assert.match(x.turno('Eva estaba escribiendo una carta. ¿Significa que la terminó?'),/en curso/)
 x.turno('Los viajeros llevan libros.')
 assert.match(x.turno('¿Cómo lo dirías si fuera un solo viajero y un solo libro ayer?'),/Ayer un viajero llevó un libro/)
})

