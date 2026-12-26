import test from 'node:test'
import assert from 'node:assert/strict'
import {crearMapa69} from '../codigo37/app/mapear69.mjs'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'

const reglas=[
 (a,b)=>'En el jardín, un '+b+' es quien recibe un obsequio y un '+a+' es quien lo da.',
 (a,b)=>'Un '+a+' es quien da un obsequio y un '+b+' es quien lo recibe.',
 (a,b)=>'Llamamos '+a+' al donante y '+b+' al receptor.',
 (a,b)=>'Quien recibe un regalo es '+b+' y quien lo entrega es '+a+'.',
 (a,b)=>'Llamamos '+a+' a quien regala y '+b+' a quien recibe.'
]
const casos=[
 ['En la fiesta, Maite le regala una bufanda a Íñigo','Maite','Íñigo'],
 ['Íñigo donó sus libros a Maite','Íñigo','Maite'],
 ['A Maite le obsequió un pincel Íñigo','Íñigo','Maite'],
 ['La bici fue regalada por Maite a Íñigo','Maite','Íñigo'],
 ['Los libros fueron donados a las escuelas por las familias','familias','escuelas'],
 ['Maite recibió un obsequio de Íñigo','Íñigo','Maite'],
 ['Íñigo recibió la bufanda que le regaló Maite','Maite','Íñigo'],
 ['Maite entrega un regalo a Íñigo','Maite','Íñigo']
]
const pregunta='¿Quién hace de tafi y quién de mesu?'
test('La dirección del regalo se conserva al invertir la voz, las etiquetas y los actores',()=>{
 for(const [frase,origen,destino] of casos){
  const q=frase+'. '+pregunta
  const sin=crearMapa69().turno(q)
  assert.ok(sin?.duda&&sin.texto.includes('¿Qué significan «tafi» y «mesu»'),q)
  for(const regla of reglas)for(const [a,b] of [['tafi','mesu'],['mesu','tafi']]){
   const h=crearMapa69(),entrada=regla(a,b)
   h.turno(entrada)
   const r=h.turno(q)
   for(const [etiqueta,nombre] of [[a,origen],[b,destino]]){
    assert.ok(r?.texto.includes('«'+etiqueta+'» corresponde a «'+nombre+'»'),JSON.stringify({entrada,q,r}))
   }
  }
 }
})
test('Los regalos no heredan las etiquetas de mensajes o préstamos y viceversa',()=>{
 const regalo=reglas[0]('tafi','mesu')
 const otros=[
  ['Llamamos tafi a quien presta y mesu a quien recibe.','Maite le presta la bufanda a Íñigo'],
  ['Llamamos tafi a quien da el mensaje y mesu a quien lo recibe.','Maite da un mensaje a Íñigo']
 ]
 for(const [regla,acto] of otros)for(const [entrada,frase] of [[regalo,acto],[regla,casos[0][0]]]){
  const h=crearMapa69()
  h.turno(entrada)
  assert.ok(h.turno(frase+'. '+pregunta)?.duda,entrada+' '+frase)
 }
 for(const frase of ['Maite le da un libro a Íñigo','Maite regala un libro a ella','Maite regala un libro a Maite','Maite no regala un libro a Íñigo','Maite regala el libro a Íñigo o a Salma']){
  const h=crearMapa69()
  h.turno(regalo)
  const r=h.turno(frase+'. '+pregunta)
  assert.ok(!r||r.duda,frase)
 }
})
test('La conversación acepta invertir la convención y la olvida al reiniciar',()=>{
 const h=crearLenguaje67(),q=casos[0][0]+'. '+pregunta
 h.turno(reglas[0]('mesu','tafi'))
 assert.match(h.turno(q),/tafi» corresponde a «Íñigo.*mesu» corresponde a «Maite/)
 h.turno(reglas[1]('tafi','mesu'))
 assert.match(h.turno(q),/tafi» corresponde a «Maite.*mesu» corresponde a «Íñigo/)
 h.turno('/nuevo')
 assert.match(h.turno(q),/Qué significan «tafi» y «mesu»/)
})
