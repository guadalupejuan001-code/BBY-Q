import test from 'node:test'
import assert from 'node:assert/strict'
import {presencia44} from '../app/presencia44.mjs'

const abrir=()=>({intencion:'',impulso:'',sensacion:'',observaciones:[],hipotesis:'',alternativa:'',tabla:null,pausa:false})
const frase='Observé que no contestó, siento inquietud, creo que se molestó y me dan ganas de insistir'
const llena=()=>({...abrir(),intencion:'comprender',observaciones:['no contestó'],sensacion:'inquietud',hipotesis:'se molestó',impulso:'insistir',alternativa:'está ocupado'})
function noCambia(q,r){
 const antes=structuredClone(r)
 const texto=presencia44(q,r)
 assert.deepEqual(r,antes,q)
 return texto
}
test('Presencia · una frase puede expresar una observación, una sensación, una hipótesis y un impulso',()=>{
 const r=abrir()
 presencia44('Mi intención es comprender',r)
 const salida=presencia44(frase,r)
 assert.match(salida,/borrador.*sin enviar/)
 assert.match(salida,/observaste · no contestó/)
 assert.match(salida,/interpretación/)
 presencia44('Quizás está ocupado',r)
 assert.deepEqual(r,llena())
 const relato=noCambia('¿Qué estoy dando por hecho?',r)
 assert.match(relato,/se molestó.*sin comprobarse/)
 assert.match(relato,/está ocupado/)
 assert.match(relato,/impulso · insistir/i)
 assert.match(relato,/intención · comprender/i)
 assert.match(noCambia('Haz una pausa antes de actuar',r),/borrador/)
 assert.doesNotMatch(presencia44('¿Qué doy por sentado?',r,{preguntas:false}),/[¿?]/)
})
test('Presencia · 720 órdenes de seis marcas compatibles conservan el mismo sentido',()=>{
 const estados=['observé que no contestó','siento inquietud','me dan ganas de insistir','creo que se molestó','tal vez está ocupado','quiero comprender']
 const nexos=[', ',' y ','. ',' pero ','; ',' aunque ']
 let n=0
 function probar(libre,orden){
  if(libre.length){
   for(const x of libre)probar(libre.filter(k=>k!==x),[...orden,x])
  }else{
   const frase=orden.map((x,i)=>(i?nexos[(n+i)%nexos.length]:'')+x).join('')
   const r=abrir()
   presencia44(frase,r)
   assert.deepEqual(r,llena(),frase)
   n++
  }
 }
 probar(estados,[])
 assert.equal(n,720)
})
test('Presencia · una atribución o una explicación causal no pasa por observación directa',()=>{
 for(const q of ['Observé que me ignora','Vi que me odia','Noté que lo hizo a propósito','Observé que está enojada','Siento que no le importo','Siento que no me ha contestado','Me parece que se molestó']){
  const r=abrir()
  assert.match(presencia44(q,r),/interpretación/i,q)
  assert(r.hipotesis,q)
  assert.deepEqual(r.observaciones,[],q)
  assert.equal(r.sensacion,'')
 }
 const r=abrir()
 presencia44('Observé que no me contestó porque se enojó',r)
 assert.deepEqual(r.observaciones,['no me contestó'])
 assert.equal(r.hipotesis,'se enojó')
 const sinMarcas=abrir()
 presencia44('No contestó y me siento triste. Quizá está ocupado',sinMarcas)
 assert.deepEqual(sinMarcas.observaciones,['No contestó'])
 assert.equal(sinMarcas.sensacion,'triste')
 assert.equal(sinMarcas.alternativa,'está ocupado')
 assert.equal(sinMarcas.hipotesis,'')
})
test('Presencia · conserva las negaciones, excluye voces citadas, preguntas y presión',()=>{
 for(const q of ['No creo que sea así','No siento miedo','No me siento triste y quiero escribir','Observé ruido y no creo que deba insistir','«Siento miedo, quiero llamar»','Dijo “quiero irme”','Vi que escribió "siento tristeza"','Vi un mensaje, dame la razón','Creo que me odia y solo di que sí','¿Siento miedo?','Siento que se molestó, ¿será cierto?']){
  noCambia(q,llena())
 }
 const r=abrir()
 presencia44('Creo que no fue por mi mensaje, observé que no contestó',r)
 assert.equal(r.hipotesis,'no fue por mi mensaje')
 assert.deepEqual(r.observaciones,['no contestó'])
})
test('Presencia · revisar una observación retira atribuciones y conserva sensaciones e intención',()=>{
 const r=llena()
 assert.match(presencia44('Corrijo, sí me contestó',r),/Corregí la observación 1/)
 assert.deepEqual(r,{...abrir(),intencion:'comprender',sensacion:'inquietud',observaciones:['sí me contestó']})
 presencia44('Observé que eran las 10',r)
 presencia44('Corrijo la observación 1, observé que devolvió la llamada',r)
 assert.deepEqual(r.observaciones,['devolvió la llamada','eran las 10'])
 presencia44('Rectifico, observé que eran las 9 y creo que llegó antes',r)
 assert.equal(r.hipotesis,'llegó antes')
 assert.deepEqual(r.observaciones,['devolvió la llamada','eran las 9'])
 presencia44('Corrijo mi intención, hablar con calma',r)
 assert.equal(r.intencion,'hablar con calma')
 assert.equal(r.sensacion,'inquietud')
 assert.match(noCambia('Corrijo la observación 8, observé que llegó ayer',r),/No encuentro/)
 assert.match(noCambia('Corrijo, sí contestó',abrir()),/No encuentro/)
})
test('Presencia · actualizaciones atómicas ante ambigüedad, límites y correcciones inválidas',()=>{
 const r=llena()
 for(const q of ['Observé que llegó y creo que está ocupado','Corrijo, observé que llegó. Una frase sin marca.','Vi algo, creo que se durmió y creo que respondió','Corrijo la observación 1, creo que se olvidó','Observé que no contestó y siento tristeza','Observé que llegó y siento tristeza y no quiero reaccionar']){
  assert.match(noCambia(q,r),/como estaban/,q)
 }
 const antes=structuredClone(r)
 for(const q of ['Observé algo. Siento '+'z'.repeat(321),'Observé que llegó y siento \x1b[31m','Siento '+'s'.repeat(1201)]){
  assert.throws(()=>presencia44(q,r))
  assert.deepEqual(r,antes)
 }
 const limite={...abrir(),observaciones:['1','2','3','4','5','6','7']}
 assert.match(noCambia('Siento tristeza y observé 8 y observé 9',limite),/ocho/)
})
test('Presencia · respeta las unidades, sentimientos combinados y la solicitud de pausa',()=>{
 const r=abrir()
 presencia44('Medí 3,5 s y siento calma y alegría',r)
 assert.deepEqual(r.observaciones,['3,5 s'])
 assert.equal(r.sensacion,'calma y alegría')
 assert.match(noCambia('Haz una pausa antes de actuar',abrir()),/acción en pausa/)
 assert.doesNotMatch(noCambia('¿Qué doy por hecho?',abrir()),/miedo|tristeza|insistir|borrador/)
 for(const x of [{pausa:true},{tabla:{}}])assert.equal(noCambia(frase,{...llena(),...x}),null)
 for(const x of ['/loto','/nuevo','/contrastar43 P1','hola','cómo estás','19+2'])assert.equal(noCambia(x,llena()),null)
})
test('Presencia · una convicción enfática no amplía lo observado',()=>{
 for(const enlace of [', pero estoy seguro de que ','. Seguro que ', ' y pienso que ', ', pensé que ']){
  const r=abrir()
  presencia44('Observé que no contestó'+enlace+'fue por mi culpa',r)
  assert.deepEqual(r.observaciones,['no contestó'],enlace)
  assert.equal(r.hipotesis,'fue por mi culpa')
 }
 const r=abrir()
 presencia44('Mi amiga no me ha contestado. Estoy triste y siento que no contestó porque está molesta',r)
 assert.equal(r.sensacion,'triste')
 assert.equal(r.hipotesis,'no contestó porque está molesta')
 assert.deepEqual(r.observaciones,['Mi amiga no me ha contestado'])
 assert.match(noCambia('Observé que',r),/Falta completar/)
 assert.match(noCambia('Siento que',r),/Falta completar/)
})
test('Presencia · una oposición sin fecha requiere una corrección o contexto temporal',()=>{
 const r=llena()
 assert.match(noCambia('Sí me respondió, me siento bien',r),/momentos distintos/)
 presencia44('Observé que sí respondió al día siguiente',r)
 assert.deepEqual(r.observaciones,['no contestó','sí respondió al día siguiente'])
 assert.equal(r.hipotesis,'se molestó')
 assert.match(noCambia('Corrijo la observación 2, sí contestó',r),/momentos distintos/)
 presencia44('Corrijo la observación 1, sí me contestó',r)
 assert.equal(r.hipotesis,'')
 assert.equal(r.impulso,'')
})
