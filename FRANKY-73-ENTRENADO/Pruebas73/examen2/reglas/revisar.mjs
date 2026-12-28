import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {leyes} from './leyes.mjs'
import {generar,clave} from './casos.mjs'
// Cálculos de contraste de cada etiqueta, sin cargar los modelos.
const piso=x=>Math.trunc(x)-Number(x<Math.trunc(x))
const residuo=(x,d)=>x-d*piso(x/d)
function trozos(x,b=10){let a=[];do{a.push(x%b);x=Math.trunc(x/b)}while(x);return a}
const suma=x=>x.reduce((a,b)=>a+b,0)
const producto=(x,k)=>suma(x.map((v,i)=>v*k[i]))
function contraste(id,x){
 const [a,b,c,d]=x
 switch(id){
  case 'L1':return 5-a-a-a
  case 'L2':return 7+producto(x,[2,-3])
  case 'L3':return 1+producto(x,[2,1,-1])
  case 'L4':return (a-c)+(b-d)
  case 'L5':return 11+producto(x,[-2,2,-2])
  case 'L6':return producto(x,[-3,5,2,-1])-4
  case 'P1':return a**2-5
  case 'P2':return c+b*a
  case 'P3':return a*a-b*b
  case 'P4':return suma(Array.from({length:a},(_,i)=>i))
  case 'P5':return (-c)*d+b*a
  case 'P6':return a*c-2*b*c+a-2*b+d
  case 'D1':return a>=4?a-4:4-a
  case 'D2':return a>b?b:a
  case 'D3':return Math.max(a,b)+Math.max(c,d)-Math.min(a,b)-Math.min(c,d)
  case 'D4':return suma(x)-Math.max(...x)-Math.min(...x)
  case 'D5':return Math.max(Math.abs(a-b),Math.abs(a-c),Math.abs(b-c))
  case 'D6':return Math.max(a+b,a+c,a+d,b+c,b+d,c+d)
  case 'R1':return residuo(a,5)
  case 'R2':return piso((2+a)/4)
  case 'R3':return piso((a+b-1)/b)
  case 'R4':return residuo(a+b+b,7)
  case 'R5':return residuo(Math.max(a,b)-Math.min(a,b),4)
  case 'R6':return piso(suma(x)/3)
  case 'B1':return a>3?a-3:0
  case 'B2':return (-1)**a*a
  case 'B3':return c*Number(!(a<b))
  case 'B4':return a>=0?1+a:a**2
  case 'B5':return a>b?d:c
  case 'B6':return a*a>b*b?b:a
  case 'N1':return residuo(a,10)
  case 'N2':return suma(trozos(a,2))
  case 'N3':return suma(trozos(a))
  case 'N4':for(let i=Math.min(a,b);i>0;i--)if(a%i===0&&b%i===0)return i;break
  case 'N5':return trozos(a).reduce((v,n)=>10*v+n,0)
  case 'N6':{let q=0;for(let j=1;j*j<=a;j++)if(a%j===0)q+=a===j*j?1:2;return q}
  case 'S1':return Number(a-b===0)
  case 'S2':return Number((a-b)*(c-b)<=0)
  case 'S3':return Number(b-a>=1&&c-b>=1)
  case 'S4':return x.filter((z,i)=>i===x.indexOf(z)).length
  case 'S5':return x.length-x.filter(z=>z<=0).length
  case 'S6':return x.slice(1).filter((z,i)=>z<x[i]).length
 }
 throw Error(id)
}
const datos=JSON.parse(readFileSync(new URL('datos.json',import.meta.url)))
assert.equal(JSON.stringify(generar()),JSON.stringify(datos))
assert.equal(datos.length,45)
assert.equal(new Set(datos.map(x=>x.id)).size,45)
let n=0
for(const l of leyes){
 const {id,ejemplo,k,f}=l
 assert(f(...ejemplo.slice(0,-1))===ejemplo.at(-1),id)
 const {interior:[lo,hi],exterior:[min,max],ajuste,candidatos,prueba}=datos.find(c=>c.id===id)
 assert.deepEqual([ajuste.length,candidatos.length,prueba.length],[14,16,24])
 const vistos=new Set()
 for(const [i,fila] of [...ajuste,...candidatos,...prueba].entries()){
   const x=fila.slice(0,-1), y=fila.at(-1)
   assert.equal(x.length,k)
   assert(x.every(t=>Number.isSafeInteger(t)&&t>=min&&t<=max))
   assert.equal(x.every(t=>t>=lo&&t<=hi),i<42)
   assert(!vistos.has(clave(x)),id);vistos.add(clave(x))
   assert(Number.isSafeInteger(y)&&Math.abs(y)<=1e12)
   assert(y===contraste(id,x),id+' '+fila)
   n++
 }
}
const [u,v,w]=datos.slice(-3)
assert.deepEqual(u.ajuste,v.ajuste)
assert(u.prueba.every(([a,y],i)=>a===v.prueba[i][0]&&y!==v.prueba[i][1]))
assert.deepEqual(w.ajuste.filter(([a])=>a===5),[[5,7],[5,-7]])
for(const caso of [u,v,w]){
 assert.equal(caso.prueba.length,24)
 for(const [x,y] of [...caso.ajuste,...caso.candidatos,...caso.prueba]){
   if(caso.id==='C3'&&x===5) continue
   assert(y===(caso.id==='C3'?x+2:caso.id==='C2'&&x<0?-x:x))
 }
}
console.log(leyes.length+' oráculos, '+n+' etiquetas cotejadas, 3 controles comprobados.')
