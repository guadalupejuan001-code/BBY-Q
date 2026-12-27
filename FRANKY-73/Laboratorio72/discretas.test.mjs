import {test} from 'node:test'
import assert from 'node:assert/strict'
import {discretas72,evaluarDiscreta72} from '../codigo37/app/discretas72.mjs'
import {inducir72,predecir72,transferir72,actualizar72} from '../codigo37/app/induccion72.mjs'

const m=(x,p)=>(x%p+p)%p
const d=(x,p)=>Math.abs(m(x,2*p)-p)
const signo=x=>m(x,2)?-1:1
const datos=f=>Array.from({length:52},(_,i)=>[i-24,f(i-24)])
const fuera=[-95037,-177,-50,122,581,31766]
const f=x=>3*d(x+3,6)-2*d(3*x-4,8)*signo(x)+13
const leyes=[
 f,
 x=>m(x,4)===1?3*d(x,7)-10:4*m(x,9)*signo(x)+6,
 x=>Math.abs(5*m(x,6)-11*m(Math.floor(x/6),4))+Math.floor(x/9),
 x=>Math.min(3*m(x+1,8),4*m(x,9))-signo(x)*Math.floor(x/7),
 x=>5*d(x-Math.floor(x/4),7)+2*m(x,5)*signo(Math.floor((x+1)/4))
]
test('Las expresiones discretas extrapolan con fases, escalas y operadores diferentes',()=>{
 for(const fn of leyes){
  const obs=datos(fn)
  const reglas=discretas72(obs)
  assert.ok(reglas.length,fn.toString())
  for(const r of reglas){
   assert.deepEqual(r.controles,[obs[0],obs.at(-1)])
   for(const x of fuera)assert.equal(evaluarDiscreta72(r,x),fn(x),r.formula)
  }
 }
})
test('Un extremo incompatible refuta la familia. Tampoco se ajustan constantes sin contraste',()=>{
 const obs=datos(f)
 obs.at(-1)[1]+=1
 assert.deepEqual(discretas72(obs),[])
 assert.deepEqual(discretas72(obs.slice(0,19)),[])
 assert.deepEqual(discretas72(datos(()=>0)),[])
})
test('Reglas transferibles reconstruibles tras serialización y sin confianza elevada',()=>{
 const src=inducir72(datos(f).reverse()),g=x=>9-3*f(16-x)
 const xs=[-51,-29,-19,-3,0,7,9,15,23,27,31,46,51]
 const mod=transferir72(src,xs.map(x=>[x,g(x)]))
 assert.equal(mod.transferencia,'validada')
 const copia=JSON.parse(JSON.stringify(mod))
 copia.reglas[0].formula='dato ajeno'
 assert.equal(predecir72(copia,581).valor,g(581))
 for(const x of fuera){
  const p=predecir72(mod,x)
  assert.equal(p.valor,g(x))
  assert.ok(p.confianza<=.35)
 }
 const conflicto=actualizar72(mod,-3,g(-3)+1)
 assert.equal(conflicto.estado,'contradiccion')
 assert.equal(predecir72(conflicto,581).valor,null)
 assert.equal(predecir72(mod,581).valor,g(581))
})
