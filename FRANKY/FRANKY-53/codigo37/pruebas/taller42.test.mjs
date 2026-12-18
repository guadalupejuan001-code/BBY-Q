import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {crear42,sensor42,turno42,ensayo42} from '../app/taller42.mjs'
import {perfilFlujo35,puntosPractica35,ritmo37} from '../app/flujo35.mjs'
import {catalogo42,reutilizar42,validarOperaciones42} from '../app/vocabulario42.mjs'
import {preparar41} from '../app/taller41.mjs'
import {aplicar41,fuente41} from '../app/eventos41.mjs'
import {clave42,evaluar42} from '../app/primitiva42.mjs'
import {fuentes42} from '../app/fuentes42.mjs'
const perfil=()=>({topics:{paused:false},flujo35:perfilFlujo35()})
test('el descubrimiento se guarda una sola vez y su repetición no prolonga el plazo',()=>{
 const p=perfil()
 let io=0
 assert.match(crear42(p,()=>io++,()=>1300),/128\/128 controles/)
 const antes=JSON.stringify(p)
 assert.match(crear42(p,()=>io++,()=>33000),/Equivalente a U1/)
 assert.equal(io,1);assert.equal(JSON.stringify(p),antes)
 assert.equal(p.flujo35.puntos,1);assert.equal(p.flujo35.ultima,1300)
 const copia=JSON.parse(antes)
 validarOperaciones42(copia);perfilFlujo35(copia.flujo35)
 assert.match(turno42('/operacion42 U1 [1,0]',copia,{}),/U1 · 0/)
 copia.operaciones42.propias[0].tabla.salidas[0]++
 assert.throws(()=>validarOperaciones42(copia))
})
test('un disco lleno revierte premio, tabla y controles',()=>{
 const p=perfil(),antes=JSON.stringify(p)
 assert.throws(()=>crear42(p,()=>{throw Error('ENOSPC')}),/ENOSPC/)
 assert.equal(JSON.stringify(p),antes)
 p.topics.paused=true;assert.throws(()=>crear42(p,()=>{}),/pausa/)
 assert.match(turno42('/crear42',p,{hilo23:{escucha:true}}),/pausa/)
})
test('comprobar un hallazgo con reloj atrasado no renueva el plazo ni paga',()=>{
 const p=perfil()
 crear42(p,()=>{},()=>1e5)
 delete p.operaciones42
 const antes=clave42(p.flujo35)
 crear42(p,()=>{},()=>1)
 assert.equal(clave42(p.flujo35),antes)
})
test('el ensayo investiga desde cero y respeta el perfil',()=>{
 const p=perfil(),h=clave42(p),r=ensayo42(p)
 assert.equal(r.split('128/128').length,fuentes42().length+1)
 assert.equal(clave42(p),h)
})
test('el catálogo persistente reproduce las mediciones y se transfiere a un cálculo nuevo',()=>{
 const p=perfil(),t=catalogo42(p)
 assert.equal(t.filter(x=>x.formal).length,380)
 for(const f of fuentes42()){
  const op=t.find(q=>q.origen===f.id)
  for(const [x,y] of f.control)assert.equal(evaluar42(op.tabla,x),y)
 }
 const f=fuentes42()[1]
 const xs=f.control.slice(0,28).map(([x])=>x.slice(0,13))
 const pares=xs.map(x=>[x.map(c=>[c]),x.reduce((s,_,i)=>s+f.medir(x.slice(0,i+1)),0)])
 const {a}=preparar41({ajuste:pares.slice(0,12)},p)
 assert.equal(a.tipo,'scan42')
 const fn=runInNewContext(fuente41(a)+';instrumento41')
 for(const [x,y] of pares.slice(12)){assert.equal(aplicar41(a,x),y);assert.equal(fn(x),y)}
})
test('El enlace entre una secuencia y otro canal sigue disponible al vencer la ventana y no otorga puntos',()=>{
 const p=perfil(),resultado={final:true,superado:true,aciertos:3,total:3}
 for(let i=0;i<3;i++)puntosPractica35(p.flujo35,resultado,[1,2,3].map(j=>String(3*i+j)),8000+i)
 const copia=JSON.parse(JSON.stringify(p))
 copia.flujo35=perfilFlujo35(copia.flujo35)
 const f=fuentes42()[1]
 const pares=f.control.slice(0,28).map(([datos],k)=>{
  const x=datos.slice(0,13),z=x.map((c,i)=>[c,((k+3)*31+5*i)%107])
  return [z,x.reduce((s,_,i)=>s+11*f.medir(x.slice(0,i+1))-7*z[i][1],31)]
 })
 for(const ahora of [9000,9000+10800000]){
  assert.equal(ritmo37(copia.flujo35,ahora).refuerzo,ahora===9000)
  const [a]=reutilizar42(pares.slice(0,12),copia,ahora)
  assert.equal(a.tipo,'scan42')
  for(const [x,y]of pares.slice(12))assert.equal(aplicar41(a,x),y)
  assert.deepEqual(copia,p)
 }
})
const medir=x=>x.reduce((s,c)=>(s*3+c)%7,0)
async function conectar(p,modo='',save=()=>{}){
 const ajuste=Array.from({length:14},(_,i)=>(i+2).toString(2).slice(1).split('').map(Number)).map(x=>[x,medir(x)])
 let ultimo
 const lista=Array.from({length:20},(_,i)=>Array(40+i).fill(i%2))
 const control=lista.map(x=>[x,medir(x)])
 async function* entradas(){
  yield JSON.stringify({ajuste})
  while(ultimo.medir)yield JSON.stringify({y:medir(ultimo.medir)})
  if(!ultimo.cierre)return
  if(modo==='error')control[0][1]++
  if(modo==='repetir')control[0]=ajuste[0]
  yield JSON.stringify({cierre:modo==='cambiar'?'x':ultimo.cierre,control})
 }
 await sensor42('ejemplo',entradas(),p,save,v=>{ultimo=v})
 return ultimo
}
test('la fuente externa solo confirma después del cierre y no se premia',async()=>{
 const p=perfil(),r=await conectar(p)
 assert.match(r.mensaje,/20\/20.*U1/)
 assert.equal(p.flujo35.puntos,0);validarOperaciones42(p)
 assert.equal((await conectar(p)).estado,'equivalente')
})
test('se descartan controles expuestos, refutados y referencias de otro cierre',async()=>{
 const p=perfil()
 await assert.rejects(conectar(p,'repetir'),/Controles/)
 await assert.rejects(conectar(p,'cambiar'),/confirmación/)
 assert(!p.operaciones42)
 assert.match((await conectar(p,'error')).mensaje,/refutada/)
 assert.equal(p.operaciones42.propias.length,0)
 await assert.rejects(conectar(p),/Controles/)
})
