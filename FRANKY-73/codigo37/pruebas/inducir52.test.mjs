import test from 'node:test'
import assert from 'node:assert/strict'
import {inducir52,aplicar52,validar52,formula52} from '../app/inducir52.mjs'

const muestras=[[],[0],[1],[-2],[2,3],[3,-1],[-1,0,2],[1,2,3]]
const pliegue=xs=>xs.reduce((h,x)=>2*h+3*x+1,2)
const pares=(xs,f)=>xs.map(x=>[x,f(x)])
const mezcla=[...muestras,[0,0],[1,1],[-2,1,1],[-4,-4,-3,7],[1,0,-3,1,1],[-1,2,-3,4,-5,6],[0,0,0,0],[1,2,2,3,3,4,4]]
const pruebas=[[2,4,-7,1,1,-2,2,4],[-5,6,-2,-2,1,2,0,3,0],[0,0,-3,4,4,-8,1,-7,6,6,6,5]]
test('52 · distingue entre dos bucles que ajustan los ejemplos y comprueba el siguiente caso',()=>{
 const serie=pares(muestras,pliegue),d=inducir52(serie)
 assert.equal(d.estado,'duda')
 const {entrada,predicciones}=d.sonda
 assert.notEqual(...predicciones)
 assert.ok(!muestras.some(x=>JSON.stringify(x)===JSON.stringify(entrada)))
 assert.deepEqual(entrada,[0,0])
 assert.equal(predicciones[0],aplicar52(d.programa,entrada))
 const caso=[entrada,pliegue(entrada)]
 assert.ok(predicciones.includes(caso[1]))
 const r=inducir52([...serie,caso])
 assert.equal(r.estado,'propuesta')
 assert.equal(r.recorte,false)
 assert.deepEqual(r.programa,{version:1,inicio:2,memoria:2,entrada:3,rasgo:'ninguno',peso:0,sesgo:1})
 assert.equal(r.formula,formula52(r.programa))
 assert.equal(r.ajustes,1)
 assert.deepEqual(inducir52([caso,...serie.reverse()]),r)
 for(const x of pruebas)assert.equal(aplicar52(r.programa,x),pliegue(x))
})

test('52 · recupera multiplicadores grandes y de ambos signos, incluso divisibles entre primos de la criba',()=>{
 const xs=[[],[1],[0],[-2],[1,1],[0,0],[2,-3],[-5,7],[-1,-1],[-4,7,-2],[0,2,4],[2,9,1],[-1,0,4]]
 for(const a of [-1000000,-2941,-43,0,1,47,53,59,98303,1000000]){
  const f=x=>x.reduce((s,t)=>a*s+559*t-9,0)
  const r=inducir52(pares(xs,f))
  assert.equal(r.estado,'propuesta')
  assert.equal(r.programa.memoria,a)
  assert.equal(r.programa.entrada,559)
  assert.equal(r.programa.sesgo,-9)
  assert.equal(aplicar52(r.programa,[2,4,3]),f([2,4,3]))
 }
})

test('52 · sostiene 16 rasgos con pesos aprendidos en entradas reservadas más largas',()=>{
 const metodos=[
   (x,v,i)=>Math.abs(x),(x,v,i)=>x*x,(x,v,i)=>x-v,(x,v,i)=>Math.abs(x-v),
   (x,v,i)=>i===1?0:x-v,(x,v,i)=>i===1?0:Math.abs(x-v),(x,v,i)=>x*v,
   (x,v,i)=>i*x,(x,v,i)=>i%2?x:-x,(x,v,i)=>i,(x,v,i)=>Math.sign(x),
   (x,v,i)=>i>1&&x>v?1:0,(x,v,i)=>i>1&&x===v?1:0,
   (x,v,i)=>i%2?1:-1,(x,v,i,xs)=>x*(xs[i-3]??0),(x,v,i,xs)=>x*(xs[i-4]??0)
 ]
 for(const [j,rasgo] of metodos.entries()){
  const f=xs=>xs.reduce((h,x,i)=>-3*h+(111+j)*x-(113+j)*rasgo(x,xs[i-1]??0,i+1,xs)+41,-13)
  const r=inducir52(pares(mezcla,f))
  assert.equal(r.estado,'propuesta','rasgo '+j)
  const p=JSON.parse(JSON.stringify(r.programa))
  assert.deepEqual(validar52(p),r.programa)
  assert.equal(formula52(p),r.formula)
  for(const x of pruebas)assert.equal(aplicar52(p,x),f(x))
 }
})

test('52 · la segunda fase combina dos rasgos en 21 pares diferentes y conserva la regla al recargarla',()=>{
 const rasgos=[(x,i)=>i%2?-1:1,(x,i,v)=>x*(v[i-2]??0),(x,i,v)=>x*(v[i-3]??0),
  x=>Math.abs(x),x=>x*x,x=>Math.sign(x),(x,i)=>x*(i+1)]
 for(let i=0;i<rasgos.length;i++)for(let j=i+1;j<rasgos.length;j++){
  const f=xs=>xs.reduce((h,x,k)=>2*h+17*x+(44+i)*rasgos[i](x,k,xs)-(57+j)*rasgos[j](x,k,xs)-9,-8)
  const r=inducir52(pares(mezcla,f))
  assert.equal(r.estado,'propuesta')
  assert.equal(r.programa.version,2)
  const p=validar52(JSON.parse(JSON.stringify(r.programa)))
  assert.equal(formula52(p),r.formula)
  assert.deepEqual(p,r.programa)
  for(const x of pruebas)assert.equal(aplicar52(p,x),f(x))
 }
})

test('52 · el taller solo carga pares canónicos de rasgos distintos y pesos enteros no nulos',()=>{
 const f=xs=>xs.reduce((h,x,i)=>-h+11*Math.abs(x)-7*(i%2?1:-1),0)
 const r=inducir52(pares(mezcla,f))
 assert.equal(r.estado,'propuesta')
 const p=r.programa
 assert.equal(p.version,2)
 for(const cambio of [{extra:p.rasgo},{extra:'ninguno'},{extra:'x.constructor'},{pesoExtra:1.5},
  {pesoExtra:0},{peso:0},{version:1},{rasgo:p.extra,extra:p.rasgo},{codigo:'indefinido'}]){
  assert.throws(()=>validar52({...p,...cambio}),TypeError)
  assert.throws(()=>aplicar52({...p,...cambio},[2]),TypeError)
 }
})

test('52 · trata observaciones duplicadas, insuficientes, incompatibles o contradictorias por separado',()=>{
 const train=pares(muestras,pliegue)
 assert.equal(inducir52([]).estado,'duda')
 assert.equal(inducir52(Array(48).fill(train[0])).estado,'duda')
 assert.equal(inducir52(pares(mezcla,()=>0)).estado,'duda')
 assert.throws(()=>inducir52([...train,[[1],100]]),/contradictorios/)
 assert.equal(inducir52(muestras.map((x,i)=>[x,[9,9,3,40,-1,5,1,-4][i]])).estado,'sin ajuste')
 const z=inducir52(pares([1,2,3,4,5,6].map(x=>[x]),x=>x[0]))
 assert.equal(z.estado,'duda')
 assert.equal(z.recorte,true)
 assert.notEqual(...z.sonda.predicciones)
})

test('52 · las entradas no ejecutan texto, y los desbordamientos de la salida se rechazan',()=>{
 const programa=inducir52(pares([...muestras,[0,0]],pliegue)).programa
 for(const p of [null,{}, {...programa,inicio:'1'}, {...programa,version:2}, {...programa,memoria:1000001},
   {...programa,rasgo:'constructor',peso:1}, {...programa,ejecutar:'alert()'}, {...programa,peso:2},
   {...programa,entrada:1.01}, {...programa,sesgo:Infinity},Object.create(programa)]){
  assert.throws(()=>aplicar52(p,[0]),TypeError)
  assert.throws(()=>formula52(p),TypeError)
 }
 for(const x of [Array(65).fill(1),[1.5],[NaN],[true],[Number.MAX_VALUE],['0'],Array(1),[-1000001]]){
  assert.throws(()=>aplicar52(programa,x),TypeError)
  assert.throws(()=>inducir52([[x,123]]),TypeError)
 }
 for(const serie of [Array(49).fill([[],0]),Array(1),null,[[[],'1']],[[[],0,1]],[[[],2**53]]]){
  assert.throws(()=>inducir52(serie),TypeError)
 }
 assert.throws(()=>aplicar52(programa,Array(64).fill(1)),RangeError)
 const grande={...programa,memoria:1000000,inicio:Number.MAX_SAFE_INTEGER,entrada:Number.MAX_SAFE_INTEGER,sesgo:0}
 assert.equal(aplicar52(grande,[-1000000]),0)
 assert.equal(aplicar52({...programa,memoria:-1},Array(64).fill(-1000000)),2)
})

test('52 · los 48 pares de 64 elementos se procesan sin usar los datos de control',()=>{
 const lote=Array.from({length:48},(_,i)=>Array.from({length:64},(_,j)=>i-18+j%11))
 const r=inducir52(pares(lote,x=>x.reduce((t,v)=>t+v,0)))
 assert.equal(r.estado,'duda')
 assert.equal(r.recorte,true)
 assert.ok(r.ajustes>1)
 const puros=pares(mezcla,x=>x.reduce((t,v)=>t+v,0))
 const propuesta=inducir52(puros)
 assert.equal(propuesta.estado,'propuesta')
 for(const xs of lote)assert.equal(aplicar52(propuesta.programa,xs),xs.reduce((t,v)=>t+v,0))
})
