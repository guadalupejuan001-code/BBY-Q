// Banco sintético independiente. Ningún modelo interviene en la construcción.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
let s=0x587d48a3
function azar(n){s=(Math.imul(1664525,s)+1013904223)>>>0;return Math.floor(s/4294967296*n)}
function mezcla(a){for(let i=a.length-1;i>0;i--){const j=azar(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const rango=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const q=Math.floor, r=(x,d)=>x-d*q(x/d), t=n=>n*(n+1)/2
const f=[
 x=>7*x-13,
 x=>2*x*x-9*x+6,
 x=>q((5*x+6)/9),
 x=>r(7*x+4,19),
 x=>Math.abs(3*x-106),
 x=>r(x,2)?4*x+7:11-x,
 // Composiciones originales del banco
 x=>5*x-8+(r(x,4)==3?17:0),
 x=>x*x-4*x+9-6*r(x,4),
 x=>7*q(x/6)+Math.min(r(x,6),5-r(x,6)),
 x=>2*x+q((x+1)/4)-q((x+2)/7),
 x=>r(x,4)==3?3*q(x/4)+1:8-2*x,
 x=>r(3*x+q(x/5),13)-6,
 x=>x+Math.abs(r(5*x+1,17)-8),
 x=>t(r(x,7))-3*q(x/7),
 x=>q((x+2)/5)*(2*r(x,5)-3),
 x=>r(q(x/3),2)?x*x+2*x:9-x*x,
 x=>(x^(x>>2))+3*r(x,4)-1,
 x=>2*x-5+(r((q(x/4)+1)*r(x,4),9))
]
const bases=mezcla(rango(0,115)).slice(0,48)
const pares=(xs,fn)=>xs.map(x=>[x,fn(x)])
const grupos=[]
for(let i=0;i<f.length;i++){
 const usados=new Set(),latentes=new Set()
 // Mantener los tres lotes disjuntos en el dominio latente y en el visible.
 for(let j=0;j<3;j++){
  const d=j===2?(i%2===0?13:-9):0
  const a=[1,[-2,1,-1][i%3],[-1,2,1][i%3]][j], b=[0,19-i*2,3*i-23][j]
  function sacar(lo,hi,n,ok=()=>true){
   const xs=mezcla(rango(lo,hi).filter(u=>!latentes.has(u)&&!usados.has(u+d)&&ok(u))).slice(0,n)
   assert.equal(xs.length,n)
   for(const u of xs){usados.add(u+d);latentes.add(u)}
   return xs.map(u=>u+d)
  }
  const destino=x=>a*f[i](x-d)+b
  const aprendizaje=sacar(140,319,10,u=>r(u,4)!==3)
  const consultas=[...sacar(140,319,10),...sacar(350,519,10)]
  const grupo={id:'F'+String(i+1).padStart(2,'0')+'-'+j,tipo:i<6?'clasica':'compuesta',
    cambio:['dominio','salida','entrada_salida'][j],d,a,b,
    origen:pares(bases,f[i]),ajeno:pares(bases,f[(i+7)%f.length]),destino:pares(aprendizaje,destino),consultas:pares(consultas,destino)}
  for(const campo of ['origen','ajeno','destino','consultas'])for(const [x,y] of grupo[campo]){
   assert(Number.isSafeInteger(x)&&Math.abs(x)<=1e6&&Number.isSafeInteger(y)&&Math.abs(y)<=1e12)
  }
  assert(grupo.origen.some(([,y],k)=>y!==grupo.ajeno[k][1]))
  grupos.push(grupo)
 }
}
const ambiguos=[
 [rango(2,11),[...rango(-8,-1),...rango(12,19)],rango(-18,-11),x=>3*x+5,x=>3*Math.abs(x)+5],
 [rango(1,10).map(x=>2*x),rango(22,37),rango(20,27).map(x=>2*x+1),x=>x+9,x=>x+9+3*r(x,2)],
 [rango(0,9),rango(10,25),rango(26,33),x=>4-x,x=>4-r(x,18)],
 [rango(1,10).map(x=>4*x),rango(44,59),rango(16,23).map(x=>4*x+3),x=>q(x/4),x=>q((x+2)/4)]
].map(([xs,p,prueba,h,g],k)=>{
 assert.deepEqual(pares(xs,h),pares(xs,g))
 assert.equal(p.filter(x=>h(x)!==g(x)).length,8)
 assert(prueba.every(x=>h(x)!==g(x)))
 return {id:'P'+(k+1),destino:pares(xs,h),candidatas:mezcla(p).map(x=>[x,h(x),g(x)]),consultas:prueba.map(x=>[x,h(x),g(x)])}
})
writeFileSync('banco.json',JSON.stringify({grupos,ambiguos},null,1)+'\n')
