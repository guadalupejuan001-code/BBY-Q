import test from 'node:test'
import assert from 'node:assert/strict'
import {vacio52,anticipar52,contrastar52,validarEspejo52} from '../app/espejo52.mjs'
import {puente52,ensayo52} from '../app/puente52.mjs'
import {pulso50} from '../app/pulso50.mjs'
const copia=s=>JSON.parse(JSON.stringify(s))
const ajuste=[[[],2],[[0],5],[[1],8],[[-2],-1],[[2,3],32],[[3,-1],26],[[-1,0,2],17],[[1,2,3],56],[[0,0],11]]
const verificar=[[[4],17],[[-3],-4],[[5,0],41],[[-7,4],-19],[[-1,2,0],23],[[2,-2,1,0],77]]
const frase='Primero ajustar el mástil y luego probar las velas'
function escenario(previo=vacio52(),expuesta){
 const pulso=pulso50(),p={topics:{},contraste52:previo},s={}
 const l={pausado:()=>false,abierto:()=>false}
 const puente=puente52(pulso,expuesta)
 return {p,s,l,pulso,puente,chat:q=>puente.turno(q,p,s,l,()=>{})}
}
test('52 · las previsiones se fijan antes del resultado y se consumen una sola vez',()=>{
 const d=vacio52(),a=anticipar52(d,'plan'),r=anticipar52(d,'regla')
 assert.ok(Object.isFrozen(a))
 assert.equal(a.valor,.5)
 const e=contrastar52(d,a,false)
 assert.throws(()=>contrastar52(e,a,false))
 assert.throws(()=>contrastar52(d,{...a,valor:1},true))
 assert.equal(e.plan.perdida,.25)
 assert.ok(anticipar52(e,'plan').confirmar)
 assert.deepEqual(anticipar52(e,'regla'),r)
 assert.equal(contrastar52(e,r,true).regla.si,1)
})
test('52 · perturbación del historial cambia la solicitud de confirmación sin cambiar los pasos',()=>{
 const d=vacio52(),a=anticipar52(d,'plan')
 const pos=escenario(contrastar52(d,a,true)),neg=escenario(contrastar52(d,a,false))
 const antes=pos.chat(frase),despues=neg.chat(frase)
 assert.equal(despues,antes+'\n¿He entendido bien esta vez?')
 assert.match(neg.chat('/espejo'),/34,7 %/)
 assert.equal(neg.chat('/plan52'),pos.chat('/plan52'))
 assert.match(neg.chat('¿Me entendiste?'),/Pendiente/)
 assert.equal(neg.p.contraste52.plan.n,1)
 assert.match(neg.chat('Sí, me entendiste'),/Acierto registrado/)
 neg.chat('Sí, me entendiste')
 assert.equal(neg.p.contraste52.plan.n,2)
 assert.equal(neg.p.contraste52.regla.n,0)
 assert.doesNotMatch(JSON.stringify(neg.p),/mástil|velas/)
})
test('52 · una duda no cuenta como acierto, un rechazo descarta la lectura y no borra el historial',()=>{
 const {chat,p}=escenario()
 chat(frase)
 assert.match(chat('No, me entendiste mal'),/Retiré/)
 assert.doesNotMatch(chat('/plan52'),/velas/)
 assert.equal(p.contraste52.plan.si,0)
 chat(frase)
 chat('Esto es privado, no lo guardes')
 chat('Sí, me entendiste')
 assert.equal(p.contraste52.plan.n,1)
 chat('/nuevo')
 assert.doesNotMatch(chat('/plan52'),/velas/)
 assert.match(chat('/conciencia'),/no demuestra/)
})
test('52 · pausa, escucha y Loto privado no reciben ejemplos ni valoraciones',()=>{
 for(const caso of [1,2,3]){
  const {s,l,p,chat,pulso}=escenario()
  chat(frase)
  if(caso===1)s.hilo23={escucha:true}
  if(caso===2)p.topics.paused=true
  if(caso===3)l.pausado=()=>true
  const texto=JSON.stringify(p),motor=pulso.exportar()
  chat('Sí, me entendiste')
  chat('/inventar52 '+JSON.stringify(ajuste))
  chat('/espejo borrar')
  assert.equal(JSON.stringify(p),texto)
  assert.deepEqual(pulso.exportar(),motor)
 }
})
test('52 · una refutación sube el requisito, sin usar esos controles para reajustar',()=>{
 const {chat,p}=escenario()
 const mal=copia(verificar);mal[0][1]++
 const orden='/inventar52 '+JSON.stringify(ajuste)
 assert.match(chat(orden),/50,0 %/)
 assert.match(chat('/validar52 '+JSON.stringify(mal)),/refutada/)
 assert.equal(p.contraste52.regla.n,1)
 assert.equal(p.inventos52,undefined)
 assert.match(chat(orden),/9 a 32/)
 const nuevos=Array.from({length:9},(_,i)=>[[i+11],5+3*(i+11)])
 assert.match(chat('/validar52 '+JSON.stringify(nuevos.slice(0,6))),/al menos 9/)
 assert.match(chat('/validar52 '+JSON.stringify([...verificar,...nuevos.slice(0,3)])),/usada o reservada/)
 assert.match(chat('/validar52 '+JSON.stringify(nuevos)),/9\/9/)
 assert.equal(p.contraste52.regla.n,2)
 assert.equal(p.contraste52.regla.si,1)
 assert.equal(p.inventos52.length,1)
})
test('52 · bloquea un control expuesto por otro taller',()=>{
 const {p,chat}=escenario(vacio52(),()=>true)
 chat('/inventar52 '+JSON.stringify(ajuste))
 assert.match(chat('/validar52 '+JSON.stringify(verificar)),/reservada/)
 assert.equal(p.contraste52.regla.n,0)
})
test('52 · 8192 predicciones con reinicios intercalados y restauración exacta',()=>{
 let d=vacio52(),x=1317227
 for(let i=0;i<8192;i++){
  x=(Math.imul(x,1664525)+1013904223)>>>0
  const grupo=x>0x80000000?'plan':'regla',a=anticipar52(d,grupo)
  assert.ok(a.valor>=0&&a.valor<=1)
  d=contrastar52(d,a,Boolean(x&256))
  if(i%67===0){
   const c=validarEspejo52(copia(d))
   assert.deepEqual(anticipar52(c,grupo),anticipar52(d,grupo))
   d=c
  }
 }
 assert.equal(d.plan.n+d.regla.n,8192)
 for(const k of ['n','si','reciente','perdida'])for(const v of [-1,Infinity,NaN,undefined,'0']){
  const t=copia(d);t.plan[k]=v;assert.throws(()=>validarEspejo52(t))
 }
 assert.throws(()=>validarEspejo52({...d,texto:'dato'}))
})
test('52 · la demostración contrasta una hipótesis y comprueba un valor nuevo',()=>{
 const s=ensayo52()
 assert.match(s,/6\/6 controles/)
 assert.match(s,/Resultado = 71/)
 assert.doesNotMatch(s,/FRANKY · null/)
})
test('52 · anticipa dos decisiones alternativas sin mezclar las simulaciones con la evidencia',()=>{
 const {p,pulso,chat}=escenario()
 chat(frase)
 const a=copia(p),b=pulso.exportar()
 const r=chat('¿Qué cambiaría si te equivocaras?')
 assert.equal(chat('/espejo prueba'),r)
 for(const x of ['65,3 %','34,7 %','9 controles','6 controles','pediría confirmación'])assert.ok(r.includes(x),x)
 assert.deepEqual(p,a)
 assert.deepEqual(pulso.exportar(),b)
 assert.match(chat('No, me entendiste mal'),/34,7 %/)
})
