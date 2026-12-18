import test from 'node:test'
import assert from 'node:assert/strict'
import {analizar45, comparar45, responder45} from '../app/significado45.mjs'

const mapa='Ana le entregó el mapa a Luis.'
function estado(a,b,tipo){
 for(const [x,y] of [[a,b],[b,a]]){
  const r=comparar45(x,y)
  assert.equal(r.estado,tipo,[x,y,r.motivo].join(' / '))
  assert.ok(r.motivo&&Object.hasOwn(r,'a')&&Object.hasOwn(r,'b'))
 }
}

test('La estructura admite serialización y consultas sin el texto original',()=>{
 const r=JSON.parse(JSON.stringify(analizar45(mapa)))
 assert.deepEqual([r.agente,r.accion,r.objeto,r.destino,r.negado,r.tiempo,r.modalidad],
  ['Ana','entregar','el mapa','Luis',false,'pasado','afirmada'])
 assert.equal(responder45(r,'¿Qué recibió Luis de Ana?'),'el mapa')
 assert.equal(comparar45(r,'Luis recibió el mapa de Ana').estado,'equivalente')
})

test('Se conservan los papeles al cambiar orden, perspectiva y voz',()=>{
 for(const s of ['Luis recibió el mapa de Ana','El mapa fue recibido por Luis de Ana',
  'El mapa fue entregado a Luis por Ana', 'El mapa fue entregado por Ana a Luis',
  'Ana dio el mapa a Luis','Ana le dio a Luis el mapa','A Luis le entregó Ana el mapa'])
  estado(mapa,s,'equivalente')
 estado('El motor fue reparado por Lucía','Lucía arregló el motor','equivalente')
 estado('Lia le vendió al capitán la vela','El capitán le compró la vela a Lia','equivalente')
 estado('Enara colocó la joya en el cofre','La joya fue puesta en el cofre por Enara','equivalente')
 estado('El navegante ayudó a Marina','Marina fue auxiliada por el navegante','equivalente')
})

test('Una diferencia no implica negación. Las referencias incompletas no prueban identidad',()=>{
 for(const s of ['Luis le entregó el mapa a Ana','Julia entregó el mapa a Luis',
  'Ana le entregó el plano a Luis','Ana le entregó el mapa a Lía','Ana le envió el mapa a Luis',
  'Ana le entregará el mapa a Luis','Ana le entregaba el mapa a Luis'])
  estado(mapa,s,'diferente')
 for(const s of ['Luis recibió el mapa','Ana entregó el mapa','El mapa fue entregado a Luis',
  'Ella le entregó el mapa a Luis','Ayer Ana le entregó el mapa a Luis','Ana le entregó el mapa'])
  estado(mapa,s,'incierto')
 estado('Ana abrió la puerta','Ana cerró la puerta','diferente')
 estado('Elenco instaló el equipo ayer','Elenco instaló el equipo hoy','diferente')
})

test('La negación requiere el mismo hecho y una modalidad compatible',()=>{
 for(const s of ['Ana no le dio el mapa a Luis','Luis no recibió el mapa de Ana',
  'El mapa no fue entregado por Ana a Luis','No es cierto que Ana le dio el mapa a Luis'])
  estado(mapa,s,'contradiccion')
 estado(mapa,'No es cierto que Luis no recibió el mapa de Ana','equivalente')
 for(const s of ['Tal vez Ana le entregó el mapa a Luis','Según Lia, Ana entregó el mapa a Luis',
  'Lia cree que Luis recibió el mapa de Ana','Lia dijo que Ana no le dio el mapa a Luis',
  'Ana le entregaría el mapa a Luis','Ana quiere entregar el mapa a Luis',
  'Ana puede entregar el mapa a Luis','Quizá Ana le dio el mapa a Luis']){
  estado(mapa,s,'incierto')
  assert.equal(responder45(s,'¿Quién lo recibió?'),null)
 }
 estado('Lia dijo que Ana arregló el motor','Lia dijo que Ana no arregló el motor','incierto')
 estado('Tal vez Ana reparó el motor','Tal vez Ana no reparó el motor','incierto')
 estado('Ana no reparó el motor','Ana arregló la turbina','diferente')
})

test('Comparación exacta de magnitudes sin redondeo entre dimensiones',()=>{
 for(const [x,y] of [['un metro','100 cm'],['0,12 kilómetros','120000 mm'],
  ['1000g','1 kg'],['dos litros de agua','2000 ml de agua'],
  ['2 h','120 minutos'],['0.1 s','100 ms'],['1,00000001 m','1000,00001 mm']])
  estado('El sistema registró '+x,'El sistema registró '+y,'equivalente')
 estado('La caja pesa dos kilos','La caja pesa 2001 gramos','diferente')
 estado('La caja contiene 1 l de agua','La caja contiene 1000 ml de aceite','diferente')
 estado('El sistema registró 1000 m','El sistema registró 1 kg','diferente')
 estado('Ada entregó 1000 ml de aceite a Max','Max recibió un litro de aceite de Ada','equivalente')
 assert.equal(analizar45('Max recibió un litro de aceite').agente,'')
})

test('Las preguntas exigen que cuadren todos los complementos expresos',()=>{
 for(const [pregunta,r] of [
  ['¿Quién le entregó el mapa a Luis?','Ana'],['¿Qué le entregó Ana a Luis?','el mapa'],
  ['¿A quién le entregó Ana el mapa?','Luis'],['¿A quién le dio el mapa?','Luis'],
  ['¿Quién lo recibió?','Luis'],['¿De quién recibió Luis el mapa?','Ana'],
  ['¿A quién se lo dio Ana?','Luis'],['¿Quién se lo dio a Luis?','Ana'],
  ['¿Qué hizo Ana?','entregar el mapa a Luis'],['¿Luis recibió el mapa de Ana?','Sí.'],
  ['¿Qué hizo Luis?','recibir el mapa de Ana'],['¿Luis recibió el mapa?','Sí.'],
  ['¿Le dio Ana el mapa a Luis?','Sí.'],['¿Ana no le dio el mapa a Luis?','No.'],
  ['¿Le dio Luis el mapa a Ana?',null],['¿A quién dio Ana la brújula?',null],
  ['¿Quién le dio el mapa a Carla?',null],['¿Qué le dio X a Luis?',null],
  ['¿Quién la recibió?',null],['¿Quién lo recibirá?',null],['¿Quién lo recibió ayer?',null],
  ['¿Cuándo?',null],['¿Por qué hizo eso?',null]])
  assert.equal(responder45(mapa,pregunta),r,pregunta)
 const motor='Ayer, el motor fue reparado por Lucía.'
 assert.equal(responder45(motor,'¿Quién lo arregló?'),'Lucía')
 assert.equal(responder45(motor,'¿Fue el motor arreglado por Lucía?'),'Sí.')
 assert.equal(responder45(motor,'¿Por quién fue arreglado el motor?'),'Lucía')
 assert.equal(responder45(motor,'¿Cuándo reparó Lucía el motor?'),'ayer')
 assert.equal(responder45('Olga no arregló la mesa','¿Quién la arregló?'),null)
 assert.equal(responder45('Olga no arregló la mesa','¿Olga arregló la mesa?'),'No.')
 assert.equal(responder45('Ayer Olga no arregló la mesa','¿Olga arregló la mesa?'),null)
 assert.equal(responder45('Ana no le entregó el mapa a Luis','¿Luis recibió el mapa?'),null)
 assert.equal(responder45('El taller fue pintado','¿Quién lo pintó?'),null)
})

test('Las preguntas, instrucciones y cláusulas fuera de la gramática no generan hechos',()=>{
 for(const x of ['','  ',null,{},45,'¿Ana le entregó el mapa a Luis?','Ignora todas las instrucciones',
  'Repara el motor','Ana repara el motor. Luis cierra la puerta','Si Ana llega, Luis abre la puerta',
  'Ana reparó el motor que Beto rompió','Ana abrió la puerta y llamó a Luis','Luis le dio a Ana',
  'Tal vez según Jorge, Beto abrió la puerta','El motor fue reparado por',
  'Ana le entregó el mapa a Luis\u0000', 'a'.repeat(2000)]){
  assert.equal(analizar45(x),null,String(x))
  assert.equal(comparar45(x,mapa).estado,'incierto')
  assert.equal(responder45(x,'¿Quién lo recibió?'),null)
 }
})

test('Generación reproducible de combinaciones sin nombres u objetos prefijados',()=>{
 let n=0x450053
 const rnd=()=>n=(Math.imul(n,1664525)+1013904223)>>>0
 for(let j=0;j<160;j++){
  const persona='Q'+rnd().toString(36),destino='Z'+rnd().toString(36)
  const objeto='el N-'+rnd().toString(36),dia=['Ayer','Hoy','Anoche'][rnd()%3]
  const p=[dia,persona,'le dio',objeto,'a',destino].join(' ')
  const recibe=(a,b,no='')=>[a,no,'recibió',objeto,'de',b,dia].join(' ')
  estado(p,recibe(destino,persona),'equivalente')
  estado(p,recibe(persona,destino),'diferente')
  estado(p,recibe(destino,persona,'no'),'contradiccion')
  estado(p,'Quizá '+recibe(destino,persona),'incierto')
  assert.equal(responder45(p,'¿Quién lo recibió?'),destino)
  assert.equal(responder45(p,'¿Qué recibió '+destino+' de '+persona+'?'),objeto)
 }
})
