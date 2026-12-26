import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearAplicaciones59} from '../app/aplicaciones59.mjs'
import {crearEjercicios59} from '../app/ejercicios59.mjs'
test('Sujeto, persona y verbos irregulares en huecos nuevos',()=>{
 const e=crearEjercicios59()
 const ejemplos=[
 ['Con el verbo ir en copretérito, completa «Mario y Luisa ___ cada mes».','iban'],
 ['Completa con poder en condicional simple «Tú ___ ir al cine».','podrías'],
 ['Completa con leer en pluscuamperfecto «Yo ya ___ ese libro».','había leído'],
 ['Completa con hacer en pasado simple «Mis tíos y yo ___ la cena».','hicimos'],
 ['Completa con tener en presente de subjuntivo «Espero que ustedes ___ tiempo».','tengan'],
 ['Con el verbo hacer en futuro simple completa «Yo ___ la sopa».','haré']
 ]
 for(const [q,a] of ejemplos)assert.equal(e.turno(q),a,q)
})
test('Una observación nueva invierte la elección. Limpiar el hilo elimina la inferencia',()=>{
 for(const [uno,dos,esperada] of [[40,10,'flor'],[30,55,'cruz'],[25,25,null]]){
  const e=crearAplicaciones59()
  e.turno('Hago fuerza perpendicular sobre una palanca para lograr el mismo giro.')
  e.turno('Dejo una flor a '+uno+' cm del eje y una cruz a '+dos+' cm del eje.')
  assert.equal(e.turno('¿Dónde se requiere menos fuerza? Solo el nombre.'),esperada)
  assert.equal(e.turno('¿Dónde se requiere menos fuerza? Solo el nombre.'),null)
 }
})
test('Comparar tiempos de paso medidos, independientemente de la dirección de la comparación',()=>{
 for(const [a,b,destino] of [[9,12,'grava'],[11,6,'tierra']]){
  const e=crearAplicaciones59()
  e.turno('El agua atravesó la tierra en '+b+' segundos y la grava en '+a+' segundos.')
  e.turno('Uso la misma cantidad y condiciones iguales.')
  assert.equal(e.turno('¿Cuál deja pasar el líquido primero? Solo el material.'),destino)
 }
})
