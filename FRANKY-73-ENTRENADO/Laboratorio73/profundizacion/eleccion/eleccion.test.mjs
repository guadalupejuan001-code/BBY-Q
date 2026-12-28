import {test} from 'node:test'
import assert from 'node:assert/strict'
import {eleccionDialogo73 as leer} from '../../../codigo37/app/eleccionDialogo73.mjs'

function turno(...h){
 const q=h.pop()
 const fs=h.flatMap((s,i)=>s.split('. ').map((s,j)=>({s,i:i+1,j:j+1})))
 const r=leer(q,fs)
 if(r){
  assert(r.evidencia.length>0)
  for(const e of r.evidencia)assert(fs.some(f=>f.i===e.turno&&f.j===e.clausula&&f.s===e.contenido))
  if(r.valor!==null){
   assert.equal(r.estado,'hipotesis')
   assert(r.evidencia.some(e=>e.contenido.includes(r.valor)))
  }
 }
 return r
}
const valor=(v,...h)=>assert.equal(turno(...h)?.valor,v)
const sinDato=(...h)=>assert.equal(turno(...h)?.valor??null,null)

test('Las selecciones se mantienen separadas por actor',()=>{
 const a='La sopa va en la fuente grande y el puré en la pequeña'
 for(const [x,y] of [['grande','pequeña'],['pequeña','grande']]){
  const h=[a,'Amelia escogió la '+x,'Víctor eligió la '+y]
  valor(x==='grande'?'sopa':'puré',...h,'¿Qué va a comer Amelia?')
  valor(y==='grande'?'sopa':'puré',...h,'¿Qué va a comer Víctor?')
  sinDato(...h,'¿Qué va a comer María?')
 }
 valor('puré',a,'Elijo la pequeña','Mi hermana ha elegido la grande','¿Qué voy a comer?')
})
test('Retirar lo seleccionado exige un nuevo dato',()=>{
 const h=['El arroz va en el cuenco alto y el maíz en el bajo','Elijo el alto']
 const q='¿Qué voy a comer?'
 valor('maíz',...h,'No, mejor el bajo',q)
 for(const s of ['El alto ya no','El alto se ha agotado','No me acuerdo de cuál escogí']){
  const r=turno(...h,s,q)
  assert.equal(r.valor,null)
  assert.equal(r.decisivo,true)
  assert.equal(r.evidencia.at(-1).contenido,s)
 }
 sinDato(h[0],'Quizás elija el alto',q)
})
test('Un descarte explícito permite seleccionar la otra opción',()=>{
 const h='Alejo y Leila pueden ir'
 const q='¿Quién va?'
 valor('Leila',h,'Alejo no, la otra',q)
 valor('Alejo',h,'No es Leila sino Alejo',q)
 valor('Alejo',h,'Alejo sí, Leila no',q)
 sinDato(h,'Uno de los dos',q)
})
test('Se conserva el cambio de atributo aunque el nuevo número omita el nombre',()=>{
 const h=['Mi vuelo salía de la puerta ocho','Cambio de puerta']
 const q='¿A qué puerta voy?'
 valor('nueve',...h,'Ahora será la nueve',q)
 valor(null,...h,'Aún no sabemos el número',q)
 valor('55','La sala es la 41','La cambiaron por la 55','¿A qué sala llego?')
 valor('martes','Mi clase será el lunes','La cambiaron al martes','¿Qué día es mi clase?')
})
test('Una escena ajena al lugar revisado no hereda la actualización',()=>{
 const h=['El partido será en el patio','Lo cambiaron de lugar','Ahora se juega en el salón']
 valor('salón',...h,'¿Dónde vamos a jugar?')
 sinDato(...h,'¿Dónde vive Susana?')
 sinDato(...h,'¿Dónde duermo?')
 valor('plaza','Quedamos para pedalear junto al puente','Hemos cambiado el punto de encuentro a la plaza','¿Dónde nos vemos al final?')
})
test('Cambio de tema y reanudación explícita',()=>{
 const h=['Otra cosa, el baile es en el jardín','Retomemos lo del encargo','¿Adónde voy?']
 valor('taller','El encargo se recoge en el taller',...h)
 sinDato('El encargo ya está listo',...h)
})
test('Distingue acciones de interlocutores, pendientes y citas',()=>{
 valor('Celia','Tú eres Celia y yo soy Ana','Tú cocinas y yo como','¿Quién cocina?')
 valor('Juan','A Elsa ya la avisé y a Juan aún no','¿A quién me falta avisar?')
 valor('Pilar','Pilar escribió «Yo me encargo de pintar»','¿Quién se encarga de pintar?')
 sinDato('Me llegó «Yo me encargo de pintar»','¿Quién se encarga de pintar?')
})
test('Reparto completo, permutación y observación ausente',()=>{
 const h=['Tengo dos gorras, una blanca y otra azul','Una es de Carolina y la otra mía']
 const q='¿De qué color es la mía?'
 valor('azul',...h,'La blanca es de Carolina',q)
 valor('blanca',...h,'La azul es de Carolina',q)
 sinDato(...h,q)
 sinDato(h[0],'La azul es de Carolina',q)
})
test('Una referencia pronominal ambigua no selecciona un nombre por recencia',()=>{
 const h='Elisa viajó en tren y Sandra en avión'
 sinDato(h,'Ubaldo viajó igual que ella','¿En qué viajó Ubaldo?')
 valor('tren',h,'Ubaldo viajó igual que Elisa','¿En qué viajó Ubaldo?')
})
test('Rechazo de entradas no declarativas y ajenas a este lector',()=>{
 assert.equal(leer('¿Quién?',[]),null)
 assert.equal(leer('¿Quién?',[{s:'¿Otra pregunta?'}]),null)
 assert.equal(leer('¿Qué?',Array(25).fill({s:'Elijo el más barato'})),null)
 assert.equal(leer('¿Qué?', [{s:null}]),null)
})
