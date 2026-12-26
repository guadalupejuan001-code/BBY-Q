import test from 'node:test'
import assert from 'node:assert/strict'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'
import {crearInduccion69,ajustar69} from '../codigo37/app/inducir69.mjs'
const origen='2 → 5, 4 → 9, 7 → 15.'
const meta='En el desierto, aplica la misma regla a 9 dados.'
test('Dos hipótesis y la abstención para el mismo destino, también al cambiar de hilo',()=>{
 const s=crearLenguaje67()
 for(const [ejemplos,r] of [[origen,/obtengo 19\./],['2 → 5, 4 → 11, 7 → 20.',/obtengo 26\./]]){
  s.turno(ejemplos)
  assert.match(s.turno(meta),r)
  assert.match(s.turno('¿Cómo lo sabes?'),/Comparé la regla/)
  assert.match(s.turno('¿Cuándo deja de funcionar?'),/excepción/)
  s.turno('/nuevo')
  assert.match(s.turno(meta),/falta la regla/)
 }
})
test('Recuperar solo por nombre cuando hay cambio de tema y borrar en pausa',()=>{
 const s=crearLenguaje67()
 s.turno(origen)
 assert.match(s.turno('Guarda esa regla como faro.'),/faro/)
 s.turno('¿Cómo te llamas?')
 assert.match(s.turno(meta),/falta la regla/)
 assert.match(s.turno('Retoma la regla faro.'),/entrada/)
 assert.match(s.turno(meta),/obtengo 19/)
 s.turno('/pausa')
 assert.match(s.turno('/anclas69'),/No tengo/)
})
test('El contraejemplo impide extrapolar hasta que se corrige el dato',()=>{
 const s=crearLenguaje67()
 s.turno(origen)
 assert.match(s.turno('Otro ejemplo. 8 → 19.'),/contradice/)
 assert.doesNotMatch(s.turno(meta),/obtengo/)
 assert.match(s.turno('Corrijo, 8 → 17.'),/encaja/)
 assert.match(s.turno(meta),/obtengo 19/)
 assert.match(s.turno('Aplica esa regla a 9 cajas con otra escala.'),/condición cambió/)
})
test('El modelo anterior se usa con una comprobación adicional fuera del ajuste',()=>{
 const s=crearLenguaje67()
 assert.match(s.turno('1 → 1, 2 → 4, 3 → 9, 4 → 16.'),/x²/)
 assert.match(s.turno('¿Y si lo aplico a 6 parcelas?'),/obtengo 36/)
 assert.match(s.turno('/prueba69'),/predije 16/)
})
test('Reordenamiento por posiciones, no por las palabras de la muestra',()=>{
 const s=crearLenguaje67()
 s.turno('Observa el patrón. A B C → B C A.')
 assert.match(s.turno('En otro juego tengo Azul Verde Rojo. ¿Cómo quedan con esa regla?'),/Verde → Rojo → Azul/)
 assert.match(s.turno('¿Y si tengo Azul Verde?'),/2 elementos en lugar de 3/)
 assert.match(s.turno('A B A → B A A.'),/repite/)
})
test('Respeta otras tareas y rechaza conclusiones cuando cambia la hipótesis',()=>{
 const s=crearInduccion69()
 for(const q of ['Aprende la regla nube: 1→3, 2→5, 3→7','¿Es correcta la cuenta 12 − 4 = 8?','¿Cuánto vale x si 3x + 4 = 46?','¿Cuánto es 3 + 4?'])assert.equal(s.turno(q),null)
 assert.ok(ajustar69([{x:0,y:3},{x:0,y:4}]).error)
 assert.ok(ajustar69([{x:100001,y:8}]).error)
 const h=crearLenguaje67()
 h.turno(origen)
 h.turno('No aprendas nada de esto.')
 assert.doesNotMatch(h.turno(meta)||'',/obtengo 19/)
})
test('Palabras numéricas, fracciones y reuso de una pista de orden',()=>{
 const s=crearLenguaje67()
 s.turno('2 → 1, 4 → 2, 6 → 3.')
 assert.match(s.turno('Con esa regla, ¿qué valor da para siete piezas?'),/7\/2/)
 s.turno('Se atiende por orden de llegada.')
 s.turno('De acuerdo.')
 assert.match(s.turno('Llegaron Uno, Tres y Dos. ¿Quién sale primero?'),/Uno → Tres → Dos/)
 assert.match(s.turno('¿Y si Dos tiene prioridad?'),/prioridad/)
})

test('Retomar una hipótesis después de un contraejemplo conserva la objeción',()=>{
 const s=crearLenguaje67()
 s.turno(origen)
 s.turno('/ancla69 verde')
 s.turno('Otro ejemplo. 8 → 24.')
 s.turno('Otro tema.')
 assert.match(s.turno('/retoma69 verde'),/en duda/)
 assert.doesNotMatch(s.turno(meta),/obtengo 19/)
 s.turno('Corrijo, 8 → 17.')
 s.turno('Otro tema.')
 assert.match(s.turno('/retoma69 verde'),/entrada/)
 assert.match(s.turno(meta),/obtengo 19/)
})
