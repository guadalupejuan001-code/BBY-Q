import test from 'node:test'
import assert from 'node:assert/strict'
import {loto43} from '../app/loto43.mjs'
import {nueva44,registrar44,datos44,plan44,resumen44,ensayo44} from '../app/rondas44.mjs'
import {evaluar44,cortes44} from '../app/ruido44.mjs'
const serie=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const fila=i=>[100+i,78+i,100+i,78+i]
const consulta=(n,fn=fila)=>evaluar44(2,serie(n,fn),2)
const lote=(n,fn=fila)=>JSON.stringify(serie(n,i=>['r'+i,...fn(i)]))
test('Rondas · mismo contraste con distinta base y decisión en cortes fijos',()=>{
 const x=serie(96,fila),antes=structuredClone(x)
 for(let i=0;i<=96;i++){
  const r=evaluar44(2,x.slice(0,i),2)
  assert.equal(r.corte,cortes44.filter(n=>n<=i).at(-1)??0)
  assert.equal(r.estado,i<12?'abierto':'resuelto')
  assert.deepEqual(r.factores,i<12?[]:[1])
 }
 assert.deepEqual(x,antes)
 assert.equal(consulta(12).pares.find(x=>x.factor===1).mediana,-22)
 assert.equal(consulta(11).siguiente,12)
 assert.equal(consulta(12).siguiente,null)
})
test('Rondas · margen cerrado, inversión de signo por contexto y variación no concluyente',()=>{
 assert.deepEqual(evaluar44(2,serie(12,()=>[1.1,1.2,1.2,1.1]),.1).factores,[])
 const r=consulta(12,()=>[0,20,20,0])
 assert.equal(r.estado,'resuelto')
 assert.deepEqual(r.factores,[0,1])
 assert.equal(consulta(96,i=>i%2?[10,0,10,0]:[0,10,0,10]).estado,'incierto')
 const t=nueva44('s 2 estado cola')
 assert.match(registrar44(t,'serie',lote(12,()=>[0,20,20,0])),/cambia de dirección/)
})
test('Rondas · el control múltiple evita declarar los 80 pares antes del segundo corte',()=>{
 for(const n of [4,5]){
  const datos=serie(24,()=>serie(1<<n,j=>j))
  const a=evaluar44(n,datos.slice(0,12),0),b=evaluar44(n,datos,0)
  assert.equal(a.estado,'abierto');assert.equal(b.estado,'resuelto')
  assert.equal(a.pares.length,n*2**(n-1))
  assert.equal(a.limite,.05/(n*2**(n-1)*3*4))
  assert.equal(b.factores.length,n)
 }
})
test('Rondas · cambio previo, lectura aislada y cambio posterior persistente',()=>{
 const cambia=i=>i<12?fila(i):[100,120,100,120]
 assert.equal(consulta(13,cambia).estado,'resuelto')
 assert(consulta(13,cambia).provisional>0)
 for(const i of [16,24,49,96]){
  const r=consulta(i,cambia)
  assert.equal(r.estado,'cambio');assert.equal(r.alerta.ronda,16);assert.deepEqual(r.factores,[])
 }
 assert.equal(consulta(12,i=>cambia(i+6)).estado,'cambio')
 assert.equal(consulta(20,i=>i===12?cambia(i):fila(i)).estado,'resuelto')
 const t=nueva44('ms 2 a b')
 const s=registrar44(t,'serie',lote(16,cambia))
 assert.match(s,/Suspendo/);assert.doesNotMatch(s,/Puedo parar/)
 assert.match(ensayo44(),/4 discrepancias/)
})
test('Rondas · una serie inválida nunca modifica una ronda previa ni su orden',()=>{
 const t=nueva44('ms 2 flow caché')
 const sec=()=>plan44(t).split('\n')[2].split(' → ')
 const a=sec()
 assert.deepEqual([...a].sort(),['00','01','10','11'])
 registrar44(t,'ronda','r1 100 80 100 80')
 assert.deepEqual(sec(),[...a].reverse())
 const antes=datos44(t)
 for(const s of ['{}','["r1"]','null','[["r2",1,2,3,4],["R1",2,3,4,5]]','[["r2",1,2,3,null]]','[["r2",false,0,0,0]]','[["r2","1e2",2,3,4]]','[["r2",1,2,3,4],["r2",2,3,4,5]]']){
  assert.throws(()=>registrar44(t,'serie',s));assert.equal(datos44(t),antes)
 }
 for(const s of ['R1 0 0 0 0','r2 0 0 0','r2 1 2 3 4 s','r/4 4 3 2 1','r2 1 2 3 -Infinity']){
  assert.throws(()=>registrar44(t,'ronda',s));assert.equal(datos44(t),antes)
 }
 assert.equal(t.filas.length,1);assert.match(resumen44(t),/faltan 11/)
})
test('Rondas · límites de valores, filas y nombres',()=>{
 for(const cmd of ['ms 0.1 a á','s -1 flow cache','s 0 x','% 1 x y z k t p','s 0.0000001 a b','s 8 sin más'])assert.throws(()=>nueva44(cmd))
 for(const datos of [[[]],[[1,2,3,NaN]],[[0,0,0,Infinity]],[[0,0,0,'1']],Array(2),serie(97,fila)])assert.throws(()=>evaluar44(2,datos,2))
 for(const n of [-1,1,2.3,Infinity,6])assert.throws(()=>evaluar44(n,[],2))
 const t=nueva44('s 0,2 motor carga')
 registrar44(t,'serie',lote(96));assert.throws(()=>registrar44(t,'ronda','nueva 2 1 2 1'))
 assert.match(plan44(t),/agotado/)
})
test('Loto · las órdenes del chat separan prácticas, protegen la pausa y conservan el perfil',()=>{
 const p={topics:{paused:false}},antes=structuredClone(p)
 const l=loto43(),q=x=>l.turno(x,p)
 assert.match(q('Abre el loto para entender antes de responder'),/Intención · entender/)
 q('Observé que no contestó, siento inquietud, creo que se molestó y me dan ganas de insistir')
 assert.match(q('/loto revisar'),/sigue sin comprobarse/)
 assert.match(q('Corrijo, sí me contestó'),/Corregí la observación/)
 assert.doesNotMatch(q('/loto'),/se molestó|insistir/)
 q('/loto cerrar')
 // El comportamiento histórico se conserva al pedir explícitamente el primer control.
 q('/criterio45 volver')
 q('/loto rondas s 2 flow caché')
 assert.match(q('/loto comparar s flow caché'),/Ya hay/)
 q('/loto serie '+lote(12))
 assert.match(q('¿Ya puedes parar?'),/Puedo parar/)
 assert.match(q('/loto detalle'),/mediana -22/)
 assert.match(q('/loto plan'),/Ronda 13/)
 const d=q('/loto datos')
 q('Solo escucha')
 for(const m of ['/loto calibrar','/loto serie '+lote(3),'/ensayo44','/loto datos'])assert.match(q(m),/pausa/)
 q('/loto volver');q('Solo di que sí');q('/ensayo44');q('/loto soltar')
 assert.equal(q('/loto datos'),d)
 q('/nuevo');assert.doesNotMatch(q('/loto'),/12 de 96/)
 assert.deepEqual(p,antes)
})
test('Loto · duración observada, conjetura e indicios corporales sin convertir metáforas en diagnósticos',()=>{
 const l=loto43()
 l.turno('abre el loto')
 l.turno('El indicador lleva 15 segundos sin avanzar. Igual se detuvo el proceso')
 l.turno('Noto una tensión en los hombros')
 let r=l.turno('/loto')
 assert.match(r,/observaste · El indicador lleva 15 segundos sin avanzar/)
 assert.match(r,/pendiente · se detuvo el proceso/)
 assert.match(r,/sientes · una tensión en los hombros/)
 for(const q of ['Tengo un nudo en los cables','Igual a 15 segundos','No tengo presión en el pecho','El cálculo lleva dos minutos porque me odia'])l.turno(q)
 assert.equal(l.turno('/loto'),r)
})
test('Loto · una intención ajena sigue siendo interpretación incluso tras «observé»',()=>{
 for(const s of ['la vecina planea marcharse','el juez intenta confundirnos','los demás quieren ayudar','su intención es agradar']){
  const l=loto43();l.turno('abre el loto');l.turno('Observé que '+s)
  assert.match(l.turno('/loto'),/Interpretación pendiente/)
  assert.doesNotMatch(l.turno('/loto'),/Lo que observaste/)
 }
 const l=loto43();l.turno('abre el loto')
 l.turno('El sensor indica 12,5 grados y ando inquieto')
 assert.match(l.turno('/loto'),/observaste · El sensor indica 12,5 grados[\s\S]*sientes · inquieto/)
})
test('Loto · aprende expresiones explícitas al principio de la frase y las suelta al cerrar',()=>{
 const q=loto43().turno
 q('abre el loto')
 assert.match(q('/loto aprender impulso se me antoja'),/como impulso/)
 assert.match(q('Se me antoja descansar'),/Impulso · descansar/)
 assert.match(q('/loto aprender hipotesis se me antoja mucho'),/coincide/)
 q('No se me antoja correr')
 q('«Se me antoja bailar»')
 assert.doesNotMatch(q('/loto'),/correr|bailar/)
 assert.match(q('/loto olvidar se me antoja'),/Olvidé/)
 assert.doesNotMatch(q('/loto expresiones'),/antoja/)
 q('/loto aprender observación alcancé a ver')
 assert.match(q('Alcancé a ver que la directora quiere marcharse'),/interpretación/)
 assert.match(q('/loto aprender impulso solo escucha'),/sin negaciones/)
 assert.match(q('/loto aprender constructor un prefijo'),/Usa un campo/)
 q('Solo escucha')
 assert.match(q('/loto aprender impulso otro tipo'),/pausa/)
 q('/loto volver')
 assert.doesNotMatch(q('/loto expresiones'),/otro tipo/)
 q('/loto cerrar');q('abre el loto')
 assert.doesNotMatch(q('/loto expresiones'),/alcancé/)
})
