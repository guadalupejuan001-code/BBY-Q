import {test} from 'node:test'
import assert from 'node:assert/strict'
import {correr} from '../Laboratorio60/lotes.mjs'

test('La consulta de capacidad distingue una descripción de una composición cuantificada y recupera las cantidades originales',async()=>{
 const sesiones=[
  ['Cada álbum tiene ocho páginas.','Cada página lleva seis fotos.',
   'Si cada página llevara cuatro fotos, ¿cuántas fotos cabrían en tres álbumes?',
   'Sin ese supuesto, ¿cuántas fotos caben en tres álbumes?'],
  ['Cada estante tiene tres cajas.','Cada caja lleva cinco vasos.','¿Cuántos vasos caben en cuatro estantes?'],
  ['Una lenda es una bolsa para guardar platos.','¿Cuántos platos caben en una lenda?']
 ]
 const [album,estante,bolsa]=await correr('codigo37/app/reverse.mjs',sesiones,{lote:1,paralelo:2})
 assert.match(album.at(-2),/96 fotos/)
 assert.match(album.at(-1),/144 fotos/)
 assert.match(estante.at(-1),/60 vasos/)
 assert.match(bolsa.at(-1),/No sé/)
})

test('Los roles del agente y de X no desplazan seguimientos numéricos expresados con palabras',async()=>{
 const cuerpo=['Un zalmo es un marco con cuatro tablas.','¿Qué son los zalmos?','¿Cuántas tablas necesito para hacer tres zalmos?']
 const [a,b]=await correr('codigo37/app/reverse.mjs',[
  ['Soy ChatGPT, X me envió.',...cuerpo,'¿Y si fueran treinta y dos?','¿Cómo lo sabes?','¿Quién te mandó a ChatGPT?'],
  ['Soy X, tu capitán.',...cuerpo,'¿Y si fueran nueve?','¿Cómo lo sabes?']
 ],{lote:1,paralelo:2})
 assert.match(a[4],/128 tablas/)
 assert.match(a[6],/ChatGPT.*X/)
 assert.match(b[4],/36 tablas/)
})
