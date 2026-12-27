import test from 'node:test'
import assert from 'node:assert/strict'
import {crearMapa69} from '../codigo37/app/mapear69.mjs'
import {crearSeleccion69} from '../codigo37/app/seleccion69.mjs'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'

const reglas=[
 (a,b)=>'En el archivo, se le dice '+a+' a quien presta y '+b+' a quien recibe lo prestado.',
 (a,b)=>'Quien toma prestado se llama '+b+' y quien presta se llama '+a+'.',
 (a,b)=>'Llamamos '+b+' al prestatario y '+a+' al prestamista.',
 (a,b)=>'Llamamos '+a+' a quienes prestan y '+b+' a quienes reciben.'
]
const relatos=[
 ['Lía le presta una bicicleta a Nil','Lía','Nil'],
 ['Lía le ha prestado un compás a Nil','Lía','Nil'],
 ['A Nil le prestó una guitarra Lía','Lía','Nil'],
 ['Ayer Lía prestó unos patines a Nil','Lía','Nil'],
 ['Unos patines fueron prestados por Lía a Nil','Lía','Nil'],
 ['La bicicleta será prestada a Nil por Lía','Lía','Nil'],
 ['Nil toma prestado un casco de Lía','Lía','Nil'],
 ['Nil recibió el casco prestado por Lía','Lía','Nil'],
 ['Nil recibe la bici que le presta Lía','Lía','Nil'],
 ['Las familias les prestan libros a los alumnos','familias','alumnos'],
 ['Los libros son prestados por las familias a los alumnos','familias','alumnos'],
 ['Los alumnos tomarán prestadas unas novelas de las familias','familias','alumnos']
]
const preguntas=['En el vocabulario que te enseñé, ¿quién hace de rofi y quién de mumi?','Con esas etiquetas, ¿quién es mumi y quién es rofi?','¿Quiénes hacen de mumi y quiénes de rofi?']
test('Préstamos entre ámbitos con las dos asignaciones y sin definiciones',()=>{
 for(const [frase,a,b] of relatos)for(const q of preguntas){
  const texto='Ahora pasamos a la escuela. '+frase+'. '+q
  const sin=crearMapa69().turno(texto)
  assert.ok(sin?.duda&&sin.texto.includes('rofi')&&sin.texto.includes('mumi'),texto)
  for(const regla of reglas)for(const [x,y] of [['rofi','mumi'],['mumi','rofi']]){
   const h=crearMapa69()
   const entrada=regla(x,y)
   h.turno(entrada)
   const r=h.turno(texto)?.texto
   for(const [nombre,actor] of [[x,a],[y,b]])assert.ok(r?.includes('«'+nombre+'» corresponde a «'+actor+'»'),JSON.stringify({entrada,texto,r}))
  }
 }
})
test('Los papeles no se asignan ante una negación, un modismo o un acto distinto',()=>{
 for(const frase of ['Lía no le presta el traje a Nil','Lía nunca prestará sus libros a Nil','El traje no fue prestado por Lía a Nil','Lía presta atención a Nil','A Nil le prestó una guitarra azul','Lía presta un libro a quien pregunta','Lía envía un mensaje a Nil','Lía dona un libro a Nil','Lía presta el libro a Nil o a Luz','Lía presta el libro a ella','Lía presta el libro a Lía']){
  const h=crearMapa69()
  h.turno(reglas[0]('rofi','mumi'))
  const r=h.turno(frase+'. '+preguntas[0])
  assert.ok(!r||r.duda,frase)
 }
 const h=crearMapa69()
 h.turno('Llamamos rofi a quien manda y mumi a quien recibe.')
 assert.ok(h.turno('Lía presta el abrigo a Nil. '+preguntas[0])?.duda)
})
test('Préstamo en conversación integrada, límite y cambio de hilo',()=>{
 const h=crearLenguaje67()
 const pregunta=relatos[0][0]+'. '+preguntas[0]
 h.turno(reglas[0]('rofi','mumi'))
 assert.match(h.turno(pregunta),/rofi» corresponde a «Lía.*mumi» corresponde a «Nil/)
 assert.match(h.turno('/limite69'),/devolución/)
 h.turno('/nuevo')
 assert.match(h.turno(pregunta),/Qué significan/)
})
test('Selección en inscripciones y transferencias entre conteos, incluidas las fronteras',()=>{
 for(const q of ['¿Con qué longitudes te quedas?','¿Cuáles eliges?','¿Cuáles se admiten?']){
  const destino='Aplica la misma condición a los recorridos. Los hay de 2, 6 y 12 pasos. '+q
  for(const [corte,resultado] of [['menos de',[2]],['como máximo',[2,6]],['al menos',[6,12]],['más de',[12]]]){
   for(const entrada of ['Solo se inscriben relatos de ','Se inscribirán textos de ','Solo serán inscritos cuentos de ']){
    const h=crearSeleccion69()
    h.turno(entrada+corte+' 6 páginas.')
    const r=h.turno(destino)
    assert.deepEqual(r?.texto.split('.')[0].match(/\d+/g)?.map(Number),resultado,entrada+q)
   }
  }
  const h=crearLenguaje67()
  assert.match(h.turno(destino),/umbral/)
  assert.match(h.turno('Hasta 6 pasos.'),/^Pasan los de 2 y 6 pasos/)
  for(const entrada of ['Nunca se inscriben relatos de menos de 6 páginas.','No se inscriben relatos de menos de 6 páginas.']){
   const m=crearSeleccion69()
   m.turno(entrada)
   assert.ok(m.turno(destino)?.duda)
  }
 }
})
