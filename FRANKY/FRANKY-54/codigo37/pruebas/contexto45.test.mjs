import test from 'node:test'
import assert from 'node:assert/strict'
import {crearContexto45} from '../app/contexto45.mjs'
const frase='Ana entregó el mapa a Luis'
test('Relato · un referente explícito encadena la recepción y otra acción',()=>{
 const c=crearContexto45()
 assert.match(c.turno(frase),/Luis/)
 assert.match(c.turno('Quien recibió el mapa arregló la brújula'),/Luis/)
 assert.match(c.turno('¿Quién reparó la brújula?'),/Luis/)
 assert.match(c.turno('¿Quién le entregó el mapa a Luis?'),/Ana/)
 assert.match(c.turno('Luego Sara le entregó la brújula a Teo'),/Teo/)
})
test('Relato · transferencias encadenadas, corrección y respuestas incompatibles',()=>{
 const c=crearContexto45()
 c.turno('/sentido45 '+frase+'. Luego Luis se lo entregó a Sara')
 assert.match(c.turno('¿Quién fue la última en recibirlo?'),/Sara/)
 assert.match(c.turno('¿Quién fue el primero en recibirlo?'),/Luis/)
 assert.match(c.turno('¿Quién recibió el mapa?'),/varias/)
 assert.match(c.turno('Corrijo, Luis le entregó el mapa a Leo'),/Corregí/)
 assert.match(c.turno('¿Quién fue el último en recibirlo?'),/Leo/)
 assert.doesNotMatch(c.turno('/contexto45'),/Sara/)
})
test('Relato · no elige entre dos personas ni asume que una posibilidad ocurrió',()=>{
 const c=crearContexto45()
 c.turno(frase)
 const copia=c.turno('/contexto45')
 assert.match(c.turno('Luego él lo revisó'),/precises/)
 assert.match(c.turno('Ana no entregó el mapa a Luis'),/contradicción/)
 c.turno('/sentido45 Luis reparó la radio. texto inconexo')
 assert.equal(c.turno('/contexto45'),copia)
 c.turno('/contexto45 borrar')
 c.turno('/sentido45 Tal vez Ana entregó el mapa a Luis')
 assert.doesNotMatch(c.turno('¿Quién recibió el mapa?'),/Luis/)
 assert.doesNotMatch(c.turno('/preguntar45 ¿Quién fue el primero en recibirlo?'),/Luis/)
})
test('Relato · correferencias en una misma intervención, límites y eliminación',()=>{
 const c=crearContexto45()
 c.turno('Ana reparó el motor. Luego ella lo revisó.')
 assert.match(c.turno('¿Quién revisó el motor?'),/Ana/)
 for(let i=0;i<6;i++)c.turno('/sentido45 Mateo revisó el motor')
 assert.match(c.turno('/sentido45 Juan revisó el motor'),/ocho/)
 assert.doesNotMatch(c.turno('/contexto45'),/Juan/)
 c.turno('/nuevo')
 assert.match(c.turno('/contexto45'),/Sin relato/)
 assert.equal(c.turno('/loto'),null)
 assert.equal(c.turno('hola'),null)
})
test('Relato · solo escucha, cierre, perfiles y contexto separados',()=>{
 const c=crearContexto45(),p={topics:{}},antes=structuredClone(p)
 c.turno(frase,p)
 for(const s of [{hilo23:{escucha:true}},{sesion24:{escucha:true}}]){
  assert.match(c.turno('/contexto45',p,s),/pausa/)
  assert.equal(c.turno(frase,p,s),null)
 }
 assert.match(crearContexto45().turno('/contexto45'),/Sin relato/)
 for(const q of ['/loto cerrar','/pausa','/reiniciar-temas confirmar','/contexto45 borrar']){
  c.turno(frase,p)
  c.turno(q,p)
  assert.match(c.turno('/contexto45',p),/Sin relato/)
 }
 assert.deepEqual(p,antes)
})
