// Validación de las hipótesis de desarrollo. No forma parte del examen inédito.
import {inducir72,transferir72,predecir72} from '../codigo37/app/induccion72.mjs'
const resto=(x,m)=>(x%m+m)%m
const reloj=(x,m)=>Math.floor(x/m)
const alterna=(x,m)=>resto(reloj(x,m),2)?-1:1
const onda=(x,m)=>Math.abs(resto(x,2*m)-m)
const familias={
 'superposición':(x,a,b)=>12+b*onda(3*x+2,5)+a*resto(x+3,7),
 'selección':(x,a,b)=>resto(x,4)===2?onda(x,8)+b:a*alterna(x,1)*resto(x,9)-6,
 'mínimo':(x,a,b)=>Math.min(a*resto(x+2,8),b*resto(x,9))-reloj(x,7),
 'magnitud':(x,a,b)=>Math.abs(a*resto(x,7)-b*resto(reloj(x,7),4))-reloj(x,5),
 'modulación':(x,a,b)=>b*resto(x,8)*alterna(x+2,4)-a*onda(x-reloj(x,7),6),
 'celda':(x,a,b,t)=>t[resto(reloj(x,3)+b*resto(x,3),t.length)]-a*reloj(x,3),
 'capa':(x,a,b,t)=>t[resto(x+2*alterna(x,4)*resto(x,5),t.length)]-a*resto(x+1,3),
 'contraste fuera de gramática':(x,a,b)=>Math.round(15*Math.sin((x+a)/b))+a*resto(x,9)
}
const seq=(n,start)=>Array.from({length:n},(_,i)=>i+start)
const instancias=[]
let s=574811
const rand=n=>(s=(Math.imul(s,1664525)+1013904223)>>>0)%n
for(const [clase,fn] of Object.entries(familias)){
 for(let ronda=0;ronda<4;ronda++){
  const a=3+rand(5),b=7+rand(6),t=seq(13,0).map(i=>3*i-19+rand(4))
  const f=x=>fn(x,a,b,t),h=rand(23)-11,k=ronda%2?-1:1
  const g=x=>2*f(k*x+h)-8
  const origen=seq(53,-21+rand(13)).map(x=>[x,f(x)])
  if(ronda>1)origen.splice(12,3)
  const destino=seq(9,0).map(i=>{const x=97+i*6+rand(5);return [x,g(x)]})
  const ini=inducir72(origen)
  const otros=inducir72(origen.map(([x],i)=>[x,origen[(i*7+2)%origen.length][1]]))
  const modelos={transferencia:transferir72(ini,destino),solo:inducir72(destino),distractor:transferir72(otros,destino)}
  const consultas=seq(12,0).map(i=>{const x=i%2?820+i*3:-109-i*5;return [x,g(x)]})
  const resultados={}
  for(const [k,m] of Object.entries(modelos)){
   const predicciones=consultas.map(([x])=>predecir72(m,x).valor)
   const exactas=predicciones.filter((v,i)=>v===consultas[i][1]).length
   const emitidas=predicciones.filter(v=>v!==null).length
   resultados[k]={exactas,emitidas,errores:emitidas-exactas,predicciones}
  }
  instancias.push({clase,ronda,origen,destino,consultas,resultados})
 }
}
const resumen={}
for(const k of Object.keys(familias)){
 const rs=instancias.filter(i=>i.clase===k)
 resumen[k]=Object.fromEntries(['transferencia','solo','distractor'].map(b=>[b,Object.fromEntries(
 ['exactas','emitidas','errores'].map(x=>[x,rs.reduce((n,r)=>n+r.resultados[b][x],0)]))]))
}
console.log(JSON.stringify({semilla:574811,resumen,instancias},null,1))
