import test from 'node:test'
import assert from 'node:assert/strict'
import {continuarCiencia60 as seguir} from '../app/continuarCiencia60.mjs'

test('La corrección conserva la masa, cambia el volumen y sigue en las unidades pedidas',()=>{
 const caso='Tengo 150 mg de sal en 250 ml de disolución. ¿Cuántos miligramos de sal por litro hay?'
 assert.match(seguir(caso),/600 mg\/L/)
 assert.match(seguir('Corrijo el volumen final, son 300 ml. ¿Cuál es la concentración?',[caso]),/500 mg\/L/)
 assert.equal(seguir('Corrijo el volumen final, son 300 mg. ¿Cuál es la concentración?',[caso]),null)
 assert.equal(seguir('Ahora agrego 300 ml. ¿Cuál es la concentración?',[caso]),null)
})

test('La masa se puede rectificar sin alterar el volumen de la solución',()=>{
 const caso='En una solución hay 2 g de sal en 400 ml. Calcula la concentración en g/L.'
 assert.match(seguir('Corrijo la masa de soluto, son 6 g.',[caso]),/15 g\/L/)
 assert.equal(seguir('Corrijo la masa de soluto, son 6 g.',[caso,'Hablemos del clima.']),null)
 assert.equal(seguir('Tengo 4 g de sal en 30 ml de agua. ¿Cuál es la concentración en g/L del soluto?'),null)
})

test('Los isótopos mantienen Z al variar N en cualquiera de los dos sentidos',()=>{
 const a='Un átomo con 6 protones y 7 neutrones. ¿Cuál es su número másico?'
 const b='Otro del mismo elemento tiene tres neutrones más. ¿Qué relación tienen?'
 assert.match(seguir(b,[a]),/isótopos.*6 protones.*7 neutrones.*10.*13 y 16/)
 assert.match(seguir(b.replace('más','menos'),[a]),/isótopos.*13 y 10/)
 assert.match(seguir(b.replace('tres neutrones más','nueve neutrones menos'),[a]),/negativa/)
 assert.equal(seguir(b.replace('mismo elemento','mismo grupo'),[a]),null)
 assert.equal(seguir(b),null)
})

test('Las medidas repetidas se comparan entre sí y con la referencia',()=>{
 const tema='¿Cuál es la diferencia entre exactitud y precisión?'
 const caso='Medimos varias veces un cable de 8,5 m y cada vez leímos 8,3 m. ¿Qué tuvimos?'
 assert.match(seguir(caso,[tema]),/precisión.*exactitud es limitada.*0.2 m/)
 assert.match(seguir(caso.replace('8,3','8,5'),[tema]),/coinciden.*exactitud/)
 assert.equal(seguir(caso.replace('8,3 m','8,3 mm'),[tema]),null)
 assert.equal(seguir(caso),null)
})

test('Cambiar de presa recorta un tramo de la cadena, sin perder al productor',()=>{
 const caso='El pasto alimenta al conejo, el zorro come conejo y el águila come zorro. ¿Qué nivel trófico ocupa el águila?'
 const pregunta='Si también come un conejo, ¿qué nivel ocupa?'
 assert.match(seguir(pregunta,[caso]),/nivel trófico 3.*pasto → conejo → águila/)
 assert.match(seguir(pregunta.replace('conejo','zorro'),[caso]),/nivel trófico 4/)
 assert.equal(seguir(pregunta.replace('conejo','ratón'),[caso]),null)
 assert.equal(seguir('Si la nutria come un conejo, ¿qué nivel ocupa?',[caso]),null)
})

test('Control y resultado se identifican con sus verbos, incluso con «Al» al inicio de oración',()=>{
 const caso='En un experimento de música modifico la duración del ensayo. Al terminar registro los errores por canción. ¿Qué variable es la independiente?'
 assert.match(seguir(caso),/independiente es la duración del ensayo/)
 assert.match(seguir('¿Y la dependiente?',[caso]),/los errores por canción/)
 assert.equal(seguir('¿Y la dependiente en otro estudio?',[caso]),null)
 assert.equal(seguir('¿Cuál es el número atómico de Al?',[caso]),null)
 assert.equal(seguir('¿En qué se distinguen la variable independiente y la dependiente?',[caso]),null)
})

test('El factor asignado puede ser una cantidad y la medida ir en la misma oración',()=>{
 const caso='En un estudio elijo cuántos ejercicios doy a los grupos y cuento las respuestas acertadas. ¿Cuál es la variable independiente?'
 assert.match(seguir(caso),/cantidad de ejercicios\./)
 assert.match(seguir('¿Y la variable dependiente?',[caso]),/las respuestas acertadas/)
})

test('Recupera una localidad declarada por nombre sin adjudicarle su orientación literal',()=>{
 const caso='El pueblo Valle Sur queda en el hemisferio norte.'
 const previo=[caso,'¿Cómo se produce un eclipse?']
 const q='Retomando Valle Sur, si en el hemisferio sur hay primavera, ¿qué estación es allí?'
 assert.match(seguir(q,previo),/hemisferio norte.*otoño/)
 assert.match(seguir(q.replace('en el hemisferio sur hay primavera','es primavera en el hemisferio norte'),previo),/también es primavera/)
 assert.equal(seguir(q.replace('Valle Sur','Otra Villa'),previo),null)
 assert.equal(seguir(q,[...previo,caso.replace('norte','sur')]),null)
 assert.equal(seguir(q,[caso,...Array(8).fill('Otro tema.')]),null)
})

test('Los turnos ajenos, vacíos y órdenes se delegan al resto de Franky',()=>{
 for(const q of [null,undefined,'','/nuevo','¿Cómo se halla la precisión?','¿Qué son los isótopos?','Me da miedo repetir errores.']){
  assert.equal(seguir(q,[]),null)
 }
})
