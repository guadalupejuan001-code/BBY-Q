import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearMapa69} from '../codigo37/app/mapear69.mjs'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'

// Se altera por separado el número de las etiquetas, el orden de la pregunta,
// el dominio y la definición. El resultado se compara por las dos asociaciones.
const esquemas=[
 ['los vértices','las aristas','El circuito está compuesto por islas unidas por túneles','islas','túneles'],
 ['los nodos','los enlaces','Los senderos unen las ermitas','ermitas','senderos'],
 ['los vehículos','las mercancías','Las gabarras transportan madera','gabarras','madera'],
 ['los medios de transporte','las cargas','El tractor lleva arcilla','tractor','arcilla'],
 ['los recipientes','los contenidos','Los silos almacenan sorgo','silos','sorgo'],
 ['los depósitos','los recursos','La laguna acumula lluvia','laguna','lluvia'],
 ['los remitentes','los destinatarios','Jara le envía una carta a Deni','Jara','Deni'],
 ['las emisoras','las receptoras','Uma recibe el mensaje que le manda Rosa','Rosa','Uma'],
 ['las prestamistas','las prestatarias','Kima presta una escalera a Xire','Kima','Xire']
]
const definiciones=[
 (a,b,x,y)=>'Entre los dibujantes, llamamos '+x+' a '+a+' y '+y+' a '+b+'.',
 (a,b,x,y)=>'Para nuestros apuntes, '+b+' se llaman '+y+' y '+a+' se llaman '+x+'.',
 (a,b,x,y)=>'En el manual, '+a+' reciben el nombre de '+x+'; '+b+' reciben el nombre de '+y+'.',
 (a,b,x,y)=>'Dentro del taller, '+a+' se denominan '+x+', y '+b+' se denominan '+y+'.'
]
const consultas=[
 (x,y)=>'Partiendo de esos términos, ¿cuáles son los '+x+' y cuáles los '+y+'?',
 (x,y)=>'Conforme a esas etiquetas, ¿qué serían los '+y+' y qué serían los '+x+'?',
 (x,y)=>'A partir de esa convención, ¿qué representa '+x+' y qué representa '+y+'?'
]
const turnos=(...preguntas)=>{
 const m=crearMapa69()
 return preguntas.map(q=>m.turno(q)).at(-1)
}
const acierta=(texto,x,a,y,b)=>texto?.includes('«'+x+'» corresponde a «'+a+'»')&&texto.includes('«'+y+'» corresponde a «'+b+'»')

test('Vinculación de nombres, concordancia e inversión en cinco familias',()=>{
 const errores=[]
 let total=0
 for(const [p,q,hecho,a,b] of esquemas)for(const definir of definiciones)
 for(const [u,v,x,y] of [['lúnez','sepal','lúneces','sepales'],['delis','toros','deli','toro'],['clanes','mules','clanes','mules']])
 for(const consultar of consultas){
  const pregunta=hecho+'. '+consultar(x,y)
  const sin=turnos(pregunta)
  total++
  if(!sin?.duda||!sin.texto.includes(x)||!sin.texto.includes(y)||sin.texto.includes('corresponde a «'))errores.push({pregunta,sin})
  for(const invertir of [true,false]){
   const definicion=definir(p,q,invertir?v:u,invertir?u:v)
   const texto=turnos(definicion,pregunta)?.texto
   total++
   if(!acierta(texto,x,invertir?b:a,y,invertir?a:b))errores.push({definicion,pregunta,texto})
  }
 }
 console.log('Vinculación, inversión y ausencia de definición',total-errores.length,total)
 assert.equal(errores.length,0,JSON.stringify(errores.slice(0,3)))
})

test('Ni una etiqueta repetida ni una función distinta justifican adivinar',()=>{
 const regla='Entre colegas, llamamos temra al depósito y liso al contenido.'
 for(const [definicion,destino] of [
  [regla,'Los toneles guardan mosto. ¿Qué sería temra y qué serían temras?'],
  [regla,'Los toneles guardan mosto. ¿Qué sería temra y qué sería brin?'],
  [regla,'Las barcas transportan trigo. ¿Qué serían temras y qué serían lisos?'],
  ['Los recipientes se llaman temras y los depósitos se llaman lisos.','Los toneles guardan mosto. ¿Qué serían temras y qué serían lisos?'],
  ['Los depósitos se llaman temras y los contenidos se llaman temras.','Los toneles guardan mosto. ¿Qué serían temras y qué serían lisos?'],
  [regla,'Entre rumores falsos, los toneles guardan mosto. ¿Qué serían temras y qué serían lisos?'],
  [regla,'Nadie guarda mosto. ¿Qué serían temras y qué serían lisos?'],
  [regla,'Los toneles tal vez guardan mosto. ¿Qué serían temras y qué serían lisos?']
 ]){
  const respuesta=turnos(definicion,destino)
  assert.ok(!respuesta||respuesta.duda&&!respuesta.texto.includes('corresponde a «'),JSON.stringify({definicion,destino,respuesta}))
 }
})
test('Conversación completa, contexto de grupo, plurales y borrado',()=>{
 for(const [p,q,hecho,a,b] of esquemas){
  const m=crearLenguaje67()
  const pregunta=hecho+'. '+consultas[0]('nuxos','lipes')
  m.turno(definiciones[0](p,q,'nuxo','lipe'))
  const respuesta=m.turno(pregunta)
  assert.ok(acierta(respuesta,'nuxos',a,'lipes',b),JSON.stringify({hecho,respuesta}))
  m.turno('/nuevo')
  assert.match(m.turno(pregunta),/¿Qué significan «nuxos» y «lipes»/)
 }
})
