import test from 'node:test'
import assert from 'node:assert/strict'
import {evidencia46} from '../app/evidencia46.mjs'
import {interpretar45} from '../app/habla45.mjs'
import {loto43} from '../app/loto43.mjs'

function notas(frase){
 const l=loto43()
 l.turno('/loto abrir')
 l.turno(frase)
 return l.turno('/loto').split('\n').filter(x=>/^(Lo que observaste|Interpretación pendiente|Impulso|Lo que sientes|Intención) · /.test(x))
}

test('Habla 47 · las apariencias y las expresiones figuradas no prueban un estado ajeno',()=>{
 for(const sujeto of [
  'mi jefe se hizo el sordo a propósito','la turista se moría de ganas de subir',
  'los vecinos desconfían del chofer','el cantante no se arrepintió de ir',
  'a mis primas les dolieron sus palabras','al jefe le da vergüenza volver',
  'mi amiga se puso nerviosa','el guía no soporta las demoras'
 ]){
  for(const prefijo of ['Observé que ','Noté en su mirada que ','Me di cuenta de que ']){
   const frase=prefijo+sujeto
   const r=evidencia46(frase)
   assert.equal(r?.tipo,'hipotesis',frase)
   assert.equal(r.observacion,'',frase)
   assert.equal(r.hipotesis,sujeto,frase)
   assert.deepEqual(notas(frase),['Interpretación pendiente · '+sujeto],frase)
  }
 }
 for(const frase of ['Mi hija puso un libro en la mesa','Mi hija se puso el abrigo','Se hizo el desayuno'])
  assert.deepEqual(notas(frase),['Lo que observaste · '+frase],frase)
})

test('Habla 47 · la posición de la finalidad conserva la acción, el sujeto y la negación',()=>{
 const sujetos=['Mariana','Mi primo','El artesano','La dueña']
 const acciones=['decoró la pared','no pintó la mesa','puso unas cajas afuera','metió la bolsa al auto','cobró la entrada']
 const fines=['para ahorrar tiempo','para sorprender a su hermano','con la intención de apurar la salida','a fin de ayudar al equipo']
 for(const quien of sujetos)for(const accion of acciones)for(const fin of fines){
  const acto=quien+' '+accion
  for(const frase of [acto+' '+fin,fin+', '+acto,quien+', '+fin+', '+accion,'Vi que '+acto+' '+fin]){
   const r=evidencia46(frase)
   assert.deepEqual([r?.tipo,r?.observacion,r?.hipotesis],['separada',acto,fin],frase)
  }
 }
 assert.deepEqual(notas('Con la intención de saludar, mi sobrino puso una mano en alto.'),[
  'Lo que observaste · mi sobrino puso una mano en alto','Interpretación pendiente · Con la intención de saludar'
 ])
})

test('Habla 47 · un testimonio conserva la fuente y un rumor queda sin atribuir',()=>{
 for(const [frase,fuente] of [
  ['La plaza cierra a las seis, me comunicó Luis','Luis'],
  ['La plaza cierra a las seis, según dijo Irene','Irene'],
  ['Por medio de Julia supe que la plaza cierra a las seis','Julia'],
  ['Me enteré por el coordinador de que la plaza cierra a las seis','el coordinador'],
  ['Leí en el periódico que la plaza cierra a las seis','el periódico']
 ]){
  const r=evidencia46(frase)
  assert.equal(r?.tipo,'fuente',frase)
  assert.equal(r.fuente,fuente)
  assert.equal(r.hipotesis.toLowerCase(),'la plaza cierra a las seis')
  assert.equal(r.observacion,'')
  assert.deepEqual(notas(frase),[],frase)
 }
 for(const frase of ['Se rumorea que llueve','Me llegó el chisme de que cerraron','Me contaron que la fila avanza','No me contaron que ganó']){
  assert.equal(evidencia46(frase)?.tipo,'incierta',frase)
  assert.deepEqual(notas(frase),[],frase)
 }
})

test('Habla 47 · los matices no borran una negación ni confunden emoción con conjetura',()=>{
 for(const [frase,tipo,valor] of [
  ['Pz, como que me dan ganas de salir','impulso','salir'],
  ['Medio que se me antoja no ir','impulso','no ir'],
  ['Como que me siento sola','sensacion','sola'],
  ['Como que me da miedo salir','sensacion','miedo salir'],
  ['Como que siento que me mintió','hipotesis','me mintió']
 ])assert.deepEqual(interpretar45(frase)?.notas,[{tipo,valor}],frase)
 for(const frase of ['Como que no tengo ganas de salir','Como que quiero correr','¿Como que me dan ganas de ir?','No anotes esto, como que me siento sola','Como que me dijeron que se cayó'])
  assert.deepEqual(notas(frase),[],frase)
})

test('Habla 47 · distingue la lectura de una hora de un grupo de objetos',()=>{
 assert.deepEqual(notas('Vi la hora en mi reloj. Eran las diez y cuarto.'),['Lo que observaste · la hora en mi reloj','Lo que observaste · Eran las diez y cuarto'])
 assert.deepEqual(notas('Eran las tres sillas.'),[])
})

test('Habla 47 · sentarse no es expresar una sensación',()=>{
 for(const frase of ['Me siento a comer','Me siento a leer un libro','Me siento en el sillón','Me senté en la banca'])
  assert.deepEqual(notas(frase),['Lo que observaste · '+frase],frase)
 for(const vivencia of ['a salvo','a gusto','en paz','en peligro'])
  assert.deepEqual(notas('Me siento '+vivencia),['Lo que sientes · '+vivencia],vivencia)
})
