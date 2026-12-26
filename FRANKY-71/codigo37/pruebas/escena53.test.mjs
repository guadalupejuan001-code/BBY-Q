import test from 'node:test'
import assert from 'node:assert/strict'
import {escena53} from '../app/escena53.mjs'
import {puente52} from '../app/puente52.mjs'
import {vacio52} from '../app/espejo52.mjs'
test('Historia · al transferir un objeto conserva tres momentos y el sentido del traspaso',()=>{
 const t=escena53().turno
 t('Luna tiene el lápiz')
 t('Luna se lo dio a Félix')
 t('Félix le prestó el lápiz a Matías')
 assert.match(t('¿Quién lo tiene ahora?').texto,/Matías/)
 assert.match(t('¿Quién lo tenía justo antes?').texto,/Félix/)
 assert.match(t('¿Quién lo tenía al principio?').texto,/Luna/)
 assert.match(t('¿Qué tiene Matías?').texto,/lápiz/)
 assert.match(t('¿Quién se lo prestó a Matías?').texto,/Félix/)
})
test('Historia · mover un contenedor arrastra su contenido y un ciclo no altera la memoria',()=>{
 const t=escena53().turno
 t('El cuaderno está en la mochila')
 t('La mochila está en la caja')
 t('Elia mueve la caja a la sala')
 assert.match(t('¿Dónde está el cuaderno?').texto,/mochila.*caja.*sala/)
 assert.equal(t('La caja está en la mochila').evento,'conflicto')
 assert.match(t('¿Dónde está la caja?').texto,/sala/)
 t('Elia saca el cuaderno de la mochila')
 assert.doesNotMatch(t('¿Dónde está el cuaderno?').texto,/mochila|caja|sala/)
})
test('Historia · descarta una observación corregida y mantiene el pasado anterior',()=>{
 const t=escena53().turno
 t('El pincel está en la caja')
 t('Elena lo pone sobre la mesa')
 t('Después lo guardó en el cajón')
 assert.match(t('¿Dónde estaba antes?').texto,/mesa/)
 t('Corrección, el pincel está en el bote')
 assert.match(t('¿Dónde está ahora?').texto,/bote/)
 assert.match(t('¿Dónde estaba antes?').texto,/mesa/)
})
test('Historia · dos candidatas, un pronombre y un dato ausente',()=>{
 const x=escena53(),t=x.turno
 t('Ana tiene una regla y Lucía tiene una hoja')
 const original=t('/escena').texto
 assert.equal(t('Se la entrega a José').evento,'duda')
 assert.equal(t('/escena').texto,original)
 assert.equal(t('¿Quién tiene el colador?').evento,'faltan')
 t('Lucía le da la hoja a Ana')
 assert.match(t('¿Qué tiene Ana?').texto,/regla.*hoja/)
 assert.equal(x.estado().objetos,2)
 t('/nuevo');assert.equal(x.estado().objetos,0)
})
test('Historia · hipótesis, datos reservados, citas y órdenes no producen hechos',()=>{
 const e=escena53()
 for(const s of ['Si Joan tiene la libreta, la pierde','Ana tiene mi contraseña','Lía dijo que Ana tiene la caja','No guardes esto, Ana tiene el bolígrafo','«El vaso está en el suelo»','/rumbo','¿Dónde está mi perfil?','Ana tiene el mapa\\nEl rey tiene la maleta','x'.repeat(1500)])assert.equal(e.turno(s),null,s)
 assert.equal(e.estado().objetos,0)
})
test('Historia · cuatrocientas entregas generadas y consultas intercaladas',()=>{
 const nombres=['Eva','Gael','José','Mar','Sol','Luz','Leo','Raúl']
 let seed=2903
 const azar=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0
 for(let i=0;i<40;i++){
  let j=azar()%nombres.length
  const e=escena53(),t=e.turno
  t(nombres[j]+' tiene el cuenco')
  for(let l=0;l<10;l++){
   const k=(j+1+azar()%7)%8
   const verbo=['dio','entregó','prestó','pasó'][azar()%4]
   assert.equal(t(nombres[j]+' se lo '+verbo+' a '+nombres[k]).evento,'verificada')
   assert.ok(t('¿Quién tiene el cuenco?').texto.includes(nombres[k]))
   assert.ok(t('¿Quién lo tenía antes?').texto.includes(nombres[j]))
   j=k
  }
  assert.equal(e.estado().observaciones,11)
 }
})
test('Puente · separa escenas, planes y valoraciones, limpia al pausar',()=>{
 const b=puente52({paso(){}}),p={topics:{},contraste52:vacio52()},s={},loto={pausado:()=>false,abierto:()=>false}
 const t=q=>b.turno(q,p,s,loto,()=>{})
 t('Primero mezclar la pintura y luego pintar el muro')
 t('Adrián tiene la escalera')
 assert.match(t('/plan53'),/mezclar/)
 assert.match(t('/escena'),/Adrián/)
 assert.doesNotMatch(JSON.stringify(p),/escalera|mezclar|Adrián/)
 t('/ensayo53');assert.match(t('/escena'),/Adrián/)
 t('/pausa')
 assert.doesNotMatch(t('/plan53'),/mezclar/)
 assert.doesNotMatch(t('/escena'),/Adrián/)
})
test('Historia · un dato negativo no atribuye un objeto a una persona distinta',()=>{
 const e=escena53(),t=e.turno
 t('Mar no tiene el medallón')
 assert.match(t('¿Tiene Mar el medallón?').texto,/^No/)
 assert.equal(t('¿Quién tiene el medallón?').evento,'faltan')
 t('Mar tiene el medallón')
 assert.match(t('¿Tiene Mar el medallón?').texto,/^Sí/)
 t('El medallón no está en la mochila')
 assert.match(t('¿Está el medallón en la mochila?').texto,/^No/)
 t('/escena borrar')
 assert.equal(t('¿Tiene Mar el medallón?'),null)
})
test('Historia · nombres con el mismo núcleo requieren preguntar por las diferencias',()=>{
 const t=escena53().turno
 t('Mateo tiene el barco blanco')
 t('Rosa tiene el barco azul')
 const respuesta=t('¿Quién tiene el barco?')
 assert.equal(respuesta.evento,'duda')
 assert.match(respuesta.texto,/blanco.*azul/)
 assert.match(t('¿Quién tiene el barco azul?').texto,/Rosa/)
})
