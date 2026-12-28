import test from 'node:test'
import assert from 'node:assert/strict'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'
import {crearSeleccion69} from '../codigo37/app/seleccion69.mjs'

test('Los límites inclusivos y estrictos no se confunden en 1600 filtros con extremos conocidos',()=>{
 for(let i=1;i<=400;i++){
  for(const [rel,acepta] of [['más de',[i+1]],['menos de',[i-1]],['al menos',[i,i+1]],['como máximo',[i-1,i]]]){
   const s=crearSeleccion69()
   const x=i-1,y=i+1
   assert.ok(s.turno('En la feria solo entran piezas de '+rel+' '+i+' gramos.'))
   const r=s.turno('Con ese mismo criterio se clasifican paquetes de '+x+', '+i+' y '+y+' gramos. ¿Cuál pasa?')
   assert.deepEqual(r.texto.split('.')[0].match(/\d+/g).map(Number),acepta)
  }
 }
})
test('Pedir el criterio de selección y comprobar las unidades antes de comparar',()=>{
 const s=crearSeleccion69()
 const q='Con ese mismo criterio se clasifican lotes de 2, 8 y 13 litros. ¿Cuál pasa?'
 assert.match(s.turno(q).texto,/criterio/)
 s.turno('Solo se aceptan lotes de más de 8 kilos.')
 assert.match(s.turno(q).texto,/equivalencia/)
})
test('Cambio de condición de color sin transferir datos privados',()=>{
 const h=crearLenguaje67()
 for(const [color,quien] of [['azul','Ada'],['roja','Mia']]){
  h.turno('En un concurso solo entran quienes traen una ficha '+color+'.')
  assert.match(h.turno('Usa el mismo filtro. Ada tiene una ficha azul y Mia una ficha roja. ¿Quién pasa?'),new RegExp('Pasa '+quien))
  h.turno('/nuevo')
 }
 assert.doesNotMatch(h.turno('Esto es privado. Solo entran quienes tienen la ficha verde.')||'',/únicamente el color/)
})
test('Inferir una permutación en prosa, pedir la regla si solo se da el orden de entrada',()=>{
 const h=crearLenguaje67()
 const q='Entraron Oso, Lobo y Garza. ¿En qué orden saldrán?'
 h.turno('Llegan como Flor, Hierba y Luna y salen como Hierba, Luna y Flor.')
 assert.match(h.turno(q),/Lobo → Garza → Oso/)
 h.turno('/nuevo')
 assert.match(h.turno('Puse primero Oso, Lobo y Garza. ¿Quién sale primero?'),/orden de llegada/)
})
test('La premisa puede ser un intercambio y el segundo dominio puede cambiar de unidad',()=>{
 const h=crearLenguaje67()
 h.turno('En la sala de juegos reemplazo 2 por 10, 3 por 15 y 4 por 20.')
 assert.match(h.turno('Aplica esa regla a 6 cuadros.'),/obtengo 30/)
})
test('Una opción conocida cumple la función de un objeto declarado',()=>{
 const h=crearLenguaje67()
 h.turno('Una bodega guarda ropa para más tarde.')
 assert.match(h.turno('¿Cuál se parece a la bodega, la lente o el disco duro?'),/disco duro.*almacenan/)
})

