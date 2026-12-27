import {writeFileSync} from 'node:fs'
import {deepStrictEqual as eq, ok} from 'node:assert'
let v=7612026
function rand(n){ v=(Math.imul(v,1664525)+1013904223)>>>0;return Math.floor(v* n/4294967296) }
function perm(xs){
  const p=xs.slice()
  for(let i=p.length-1;i>0;i--){const j=rand(i+1);[p[i],p[j]]=[p[j],p[i]]}
  return p
}
const seq=(n,b=0)=>Array.from({length:n},(_,i)=>i+b)
const md=(x,p)=>((x%p)+p)%p
const div=(x,p)=>Math.floor(x/p)
const tri=(x,p)=>Math.abs(md(x,2*p)-p)
const par=x=>md(x,2)?-1:1
// Cada cierre captura parámetros propios y un alfabeto barajado, si procede.
const familias=[
 ['Recta',({a,b})=>x=>a*x+b],
 ['Cuadrática',({a,b})=>x=>a*x*x-b*x+3*a],
 ['Cociente',({a,b})=>x=>a*div(x+b,7)-b],
 ['Dos rectas según paridad',({a,b})=>x=>par(x)*(a*x+b)+b],
 ['Tabla cíclica',({t})=>x=>t[md(x,11)]],
 ['Onda triangular',({a,b})=>x=>a*tri(x+b,6)-b],
 ['Islas inclinadas',({a,b,t})=>x=>a*x+t[md(x+b,11)]],
 ['Eco de peldaños',({a,b})=>x=>a*div(x,5)+par(div(x,5))*md(x+b,5)],
 ['Costura de dos ondas',({a,b})=>x=>a*tri(x+b,4)-tri(2*x-b,7)*par(x)],
 ['Retorno del índice',({a,b,t})=>x=>t[md(x+par(div(x,6))*md(x,3),11)]+a*md(x+b,4)],
 ['Peaje por acarreo',({a,b})=>x=>a*div(x+b,9)-md(x,4)+(md(x,9)+md(x,4)>=9?b:0)],
 ['Giro en la tercera vía',({a,b})=>x=>md(x,3)===1 ? b-tri(x,5) : a*md(x,7)*par(x)+b],
 ['Distancia al pliegue',({a,b})=>x=>Math.abs(a*md(x,8)-b*md(div(x,8),3))+div(x,8)],
 ['Dos agujas y un tope',({a,b})=>x=>Math.min(a*md(x,5),b*md(x+2,7))+par(x)*div(x,11)],
 ['Baldosas desfasadas',({a,b,t})=>x=>a*div(x,4)+t[md(div(x,4)+b*md(x,4),11)]],
 ['Rebote con arrastre',({a,b})=>x=>a*tri(x+div(x,6),5)+md(x,6)*par(div(x+b,3))]
]
function nueva(i){return familias[i][1]({a:2+rand(6),b:8+rand(10),t:perm([-19,-13,-9,-5,1,4,6,10,12,18,25])})}
const cambios=[
 ['Traslación de salida',f=>x=>f(x)+23],
 ['Desfase de entrada',f=>x=>f(x+7)],
 ['Reflexión y escala',f=>x=>2*f(5-x)-13]
]
const datos=[],oraculos=[],preguntas=[],ramas=[]
let k=0
for(const [i,[nombre]] of familias.entries()) for(const [j,[cambio,codificar]] of cambios.entries()){
  const id='T'+String(++k).padStart(2,'0')
  const f=nueva(i),g=codificar(f), d=nueva((i+7)%familias.length)
  const base=90+64*k, xs=seq(40,10+rand(31))
  const xt=seq(8).map(h=>base+6*h+rand(6))
  const cerca=perm(seq(48,base).filter(x=>!xt.includes(x))).slice(0,6).sort((a,b)=>a-b)
  const lejos=perm(seq(48,base+5000)).slice(0,6).sort((a,b)=>a-b)
  const pruebas=[...cerca,...lejos]
  datos.push({id,origen:xs.map(x=>[x,f(x)]),distractor:xs.map(x=>[x,d(x)]),destino:xt.map(x=>[x,g(x)]),pruebas})
  oraculos.push({id,tipo:i<6?'ordinaria':'inventada',nombre,cambio,correctos:pruebas.map(x=>g(x))})
}
// Las dos ramas de cada caso son indistinguibles en ambos conjuntos de ajuste.
for(const p of [2,3,5,7]) for(let j=0;j<3;j++){
  const n=preguntas.length, id='P'+String(n+1).padStart(2,'0'),u=(40000+1000*n)*p
  const a=rand(4)+2, b=rand(10)+3, h=rand(11)+1
  const f=x=>a*x+b
  const g=x=>f(x)+h*md(x,p)
  const origen=seq(40,1).map(i=>[i*p,f(i*p)])
  const destino=seq(8,1).map(i=>[u+i*p,f(u+i*p)])
  const clave=u+13*p+1
  const candidatos=perm([...seq(2,10).map(i=>u+i*p),clave,...seq(3,15).map(i=>u+i*p)])
  const pruebas=seq(4,20).map(i=>u+i*p+1)
  preguntas.push({id,origen,destino,candidatos,pruebas})
  ramas.push({id,p,clave,respuestas:[f,g].map(fn=>({y:candidatos.map(fn),correctos:pruebas.map(fn)}))})
  eq([...origen,...destino].map(([x])=>g(x)),[...origen,...destino].map(([,y])=>y))
  eq(candidatos.filter(x=>g(x)!==f(x)),[clave])
}
const vistas=new Set()
for(const [i,c] of [...datos,...preguntas].entries()){
  const xx=[...c.origen,...c.destino].map(([x])=>x).concat(c.pruebas,c.candidatos??[])
  eq(new Set(xx).size,xx.length)
  for(const x of xx)ok(Number.isSafeInteger(x)&&Math.abs(x)<=1e6)
  const yy=[...c.origen,...c.destino,...(c.distractor??[])].map(([,y])=>y)
  yy.push(...(oraculos[i]?.correctos??ramas[i-datos.length].respuestas.flatMap(r=>[...r.y,...r.correctos])))
  for(const y of yy)ok(Number.isSafeInteger(y)&&Math.abs(y)<=1e12)
  for(const x of [...c.pruebas,...(c.candidatos??[])]){ok(!vistas.has(x));vistas.add(x)}
}
for(const [archivo,objeto] of Object.entries({datos,oraculos,preguntas,ramas})){
  writeFileSync(new URL(archivo+'.json',import.meta.url),JSON.stringify(objeto,null,2)+'\n')
}
