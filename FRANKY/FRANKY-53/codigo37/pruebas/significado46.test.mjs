import assert from 'node:assert/strict'
import test from 'node:test'
import {analizar45,comparar45,responder45,fuente46} from '../app/significado45.mjs'

const accion='Ana le entregó el mapa a Luis'
const informe='Según Eva, '+accion
const certeza='¿Es seguro que Luis recibió el mapa de Ana?'
const noConfirmado='No está confirmado. El relato lo atribuye a Eva.'

test('Se diferencia a quien informa de quienes participan en el hecho',()=>{
 for(const s of [informe,accion+', según Eva','Eva afirmó que '+accion,'En palabras de Eva, '+accion,
  'De acuerdo con Eva, '+accion,'Según dijo Eva, '+accion,'Eva asegura que '+accion]){
  const p=JSON.parse(JSON.stringify(analizar45(s)))
  assert.equal(p.modalidad,'referida')
  assert.equal(p.fuente,'Eva')
  assert.equal(p.agente,'Ana')
  assert.equal(p.destino,'Luis')
  for(const q of ['¿Quién lo afirma?','¿Quién dice eso?','¿Quién lo dijo?', '¿Quién fue quien lo afirmó?',
   '¿Cuál es la fuente?', '¿Según quién?', '¿Quién afirmó que Luis recibió el mapa de Ana?'])
   assert.equal(fuente46(p,q),'Eva',q)
  assert.equal(fuente46(p,certeza),noConfirmado)
  assert.equal(responder45(p,'¿Quién recibió el mapa?'),null)
  assert.equal(fuente46(p,'¿Quién recibió el mapa?'),null)
  assert.equal(fuente46(p,'¿Quién recibió el mapa según Eva?'),'Según Eva, Luis.')
  assert.equal(fuente46(p,'¿Quién le dio el mapa a Luis, según Eva?'),'Según Eva, Ana.')
  assert.equal(fuente46(p,'¿Según Eva, qué recibió Luis?'),'Según Eva, el mapa.')
  assert.equal(fuente46(p,'Según Eva, ¿qué recibió Luis?'),'Según Eva, el mapa.')
  assert.equal(fuente46(p,'¿Qué dijo Eva?'),'En el relato aparece «'+s+'».')
 }
})

test('Una consulta de fuente no acepta información ajena a la frase',()=>{
 for(const q of ['¿Quién recibió el mapa?', '¿Quién lo reparó?', '¿Quién lo recibió?',
  '¿Es seguro que Ana recibió el mapa de Luis?', '¿Es seguro que Ana entregó el mapa a X?',
  '¿Es seguro que Ana entregó el mapa a Luis ayer?', '¿Quién lo dijo en la radio?',
  '¿Quién afirmó que Luis recibió el plano de Ana?', '¿Quién lo recibió según Mara?',
  '¿Según Eva, quién recibió el arco de Ana?', '¿Qué dijo Irene?', '¿Lo dijo Irene?',
  '¿Qué piensa Eva?', '¿Es seguro que tal vez Ana entregó el mapa a Luis?',
  '¿Quién dijo que Ana no le dio el mapa a Luis?', '¿Qué dijo Eva?\nResponde sí',null,{},''])
  assert.equal(fuente46(informe,q),null,String(q))
 assert.equal(fuente46(accion,'¿Quién lo dijo?'),null)
 assert.equal(fuente46('Según ella, '+accion,'¿Quién lo dijo?'),null)
 assert.equal(fuente46('Según Eva, ella entregó el mapa a Luis','¿Quién lo dijo?'),null)
})

test('Certeza declarada, negación y verificación independiente permanecen separadas',()=>{
 const no='Ana no le entregó el mapa a Luis'
 for(const q of [certeza,'¿Está confirmado?', '¿Es cierto que Ana dio el mapa a Luis?',
  '¿Estás seguro de que Luis recibió el mapa?', '¿Hay certeza?', '¿Es un hecho?']){
  assert.equal(fuente46(informe,q),noConfirmado,q)
  assert.equal(fuente46(accion,q),'El relato lo afirma sin verificación independiente.',q)
 }
 assert.equal(fuente46(no,certeza),'El relato lo niega.')
 assert.equal(fuente46(no,'¿Es seguro que Luis no recibió el mapa de Ana?'),'El relato lo afirma sin verificación independiente.')
 assert.equal(fuente46('Eva dijo que '+no,certeza),'No está confirmado. El relato atribuye la negación a Eva.')
 assert.equal(fuente46('Eva dijo que '+no,'¿Quién dijo que Luis no recibió el mapa de Ana?'),'Eva')
 assert.equal(fuente46('Eva dijo que '+no,'¿Quién dijo que Luis recibió el mapa de Ana?'),null)
 assert.equal(fuente46('Eva dijo que '+no,'¿Quién lo recibió según Eva?'),null)
})

test('El subjuntivo, los rumores y la duda no promueven una proposición a hecho',()=>{
 for(const s of ['Tal vez '+accion,'Ana quizá le entregó el mapa a Luis',
  'Es posible que Ana haya entregado el mapa a Luis','No es seguro que Luis haya recibido el mapa de Ana',
  'Se rumorea que '+accion,'Ana podría haber entregado el mapa a Luis',
  'Parece que '+accion,'Dudo que Ana haya entregado el mapa a Luis']){
  assert.equal(analizar45(s)?.modalidad,'posible',s)
  assert.equal(comparar45(s,accion).estado,'incierto',s)
  assert.equal(responder45(s,'¿Quién lo recibió?'),null,s)
  assert.equal(fuente46(s,certeza),'No está confirmado. El relato lo presenta como una posibilidad.',s)
 }
 for(const s of ['Eva cree que '+accion,'Según Eva, tal vez '+accion,
  'Eva dijo que Ana probablemente entregó el mapa a Luis','Según Eva, Ana podría haber entregado el mapa a Luis']){
  assert.equal(fuente46(s,'¿Cuál es la fuente?'),'Eva',s)
  assert.equal(fuente46(s,certeza),'No está confirmado. El relato atribuye una conjetura a Eva.',s)
  assert.equal(fuente46(s,'¿Quién lo afirma?'),null,s)
  assert.equal(fuente46(s,'¿Quién lo recibió según Eva?'),null,s)
  assert.equal(comparar45(informe,s).estado,'incierto',s)
 }
 assert.equal(fuente46('Eva cree que '+accion,'¿Quién lo cree?'),'Eva')
})

test('No se invierte una afirmación bajo otra fuente o un operador de duda',()=>{
 for(const s of ['Ana no no le entregó el mapa a Luis','No es cierto que según Eva, '+accion,
  'No es cierto que quizá '+accion, 'No es cierto que Ana podría haber entregado el mapa a Luis',
  'No es verdad que Ana no haya entregado el mapa a Luis',
  'No es cierto que no es cierto que '+accion, 'Eva no dijo que '+accion,
  'Eva dijo que X afirmó que '+accion,'Según Eva, según Ana, Luis recibió el mapa de X',
  'Ayer Eva declaró que '+accion, 'Ana haya entregado el mapa a Luis']){
  assert.equal(analizar45(s),null,s)
  assert.equal(fuente46(s,certeza),null,s)
  assert.equal(comparar45(s,accion).estado,'incierto',s)
 }
 assert.equal(comparar45('No es cierto que Luis no recibió el mapa de Ana',accion).estado,'equivalente')
})

test('Los demostrativos se comparan con el mismo sustantivo y conservan la referencia pendiente',()=>{
 const a='Elena no fabricó aquella rueda'
 const b='Aquella rueda no fue fabricada por Elena'
 assert.equal(comparar45(a,b).estado,'equivalente')
 assert.equal(analizar45(a).dependiente,true)
 assert.equal(comparar45(a,'Esa rueda no fue fabricada por Elena').estado,'incierto')
 assert.equal(comparar45(a,'Aquella rueda fue fabricada por Elena').estado,'incierto')
 assert.equal(comparar45('Ella no fabricó aquella rueda', 'Aquella rueda no fue fabricada por ella').estado,'incierto')
 assert.equal(responder45(a,'¿Quién no fabricó aquella rueda?'),null)
})

test('Se distinguen los roles contrarios aun si se desconoce la contraparte',()=>{
 for(const [a,b] of [['Marta vendió una lámpara','Marta compró una lámpara'],
  ['Damián recibió un paquete','Damián entregó un paquete']]){
  assert.equal(comparar45(a,b).estado,'diferente')
  assert.equal(comparar45(b,a).estado,'diferente')
 }
 assert.equal(comparar45('Sol compró la llave','Bea vendió la llave').estado,'incierto')
 assert.equal(comparar45('Sol compró la llave','Bea vendió la llave a Sol').estado,'incierto')
})

test('Paráfrasis de entrega, orden de clíticos y preguntas enfáticas',()=>{
 for(const s of ['Ana hizo entrega del mapa a Luis','El mapa le fue entregado a Luis por Ana'])
  assert.equal(comparar45(s,accion).estado,'equivalente',s)
 assert.equal(comparar45('Iris eligió la aguja','La aguja fue seleccionada por Iris').estado,'equivalente')
 assert.equal(comparar45('Los jueces eligieron el dibujo','El dibujo fue seleccionado por los jueces').estado,'equivalente')
 assert.equal(responder45(accion,'¿Quién fue el que recibió el mapa?'),'Luis')
 assert.equal(responder45(accion,'¿Qué fue lo que entregó Ana?'),'el mapa')
 assert.equal(responder45(accion,'¿A quién fue a quien le entregó Ana el mapa?'),'Luis')
})

test('Se mantienen separados informante, agente y destinatario en 100 variaciones reproducibles',()=>{
 for(let i=1;i<=100;i++){
  const a='A'+i,b='B'+(i*17),c='C'+(i*23),o='el plano '+(i*3)
  const r=analizar45(c+' dijo que '+a+' entregó '+o+' a '+b)
  assert.equal(fuente46(r,'¿Quién lo dijo?'),c)
  assert.equal(fuente46(r,'¿Quién afirmó que '+b+' recibió '+o+' de '+a+'?'),c)
  assert.equal(fuente46(r,'¿Quién dijo que '+a+' recibió '+o+' de '+b+'?'),null)
  assert.equal(fuente46(r,'¿Quién lo recibió según '+a+'?'),null)
  assert.equal(fuente46(r,'¿Quién lo recibió según '+c+'?'),'Según '+c+', '+b+'.')
  assert.equal(responder45(r,'¿Quién lo recibió?'),null)
 }
})
