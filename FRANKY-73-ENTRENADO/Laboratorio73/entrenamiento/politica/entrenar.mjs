// Comparar acciones con las mismas tres observaciones iniciales y controles.
// Todas las alternativas se evalúan antes de actualizar la política.
import {estudiar73,metodos73} from '../../../codigo37/app/estrategias73.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const antiguo=JSON.parse(readFileSync(new URL('../../../codigo37/app/datos/politica73.json',import.meta.url)))
const inicial=structuredClone(antiguo)
const claves=new Set()
const banco=[
 [a=>Math.abs(a),a=>a*a,a=>2*a,a=>-a],
 [(a,b)=>a-b,(a,b)=>Math.floor(a/b),(a,b)=>Math.abs(a-b),(a,b)=>Math.max(a,b),(a,b)=>Math.min(a,b),
 (a,b)=>a*b,(a,b)=>a+b,(a,b)=>Math.max(0,a-b),(a,b)=>((a%b)+Math.abs(b))%Math.abs(b),
 (a,b)=>a*a+b,(a,b)=>Math.min(a,a*b),(a,b)=>Math.max(b,a*b),(a,b)=>a*b+b,(a,b)=>a*(b-a)],
 [(a,b,c)=>a*b-c,(a,b,c)=>Math.max(a+b,c),(a,b,c)=>Math.min(a,b+c),(a,b,c)=>Math.abs(a-b)*c,
 (a,b,c)=>Math.max(a,b)-c,(a,b,c)=>a*b+c,(a,b,c)=>(a+b)*c,(a,b,c)=>Math.min(a,b)*c,
 (a,b,c)=>Math.abs(a-c)+b,(a,b,c)=>Math.floor((a-b)/c),(a,b,c)=>a*b+c*c],
 [(a,b,c,d)=>a*b+c*d,(a,b,c,d)=>(a-b)*(c-d),(a,b,c,d)=>Math.min(a+b,c+d),
 (a,b,c,d)=>a*b-c*d,(a,b,c,d)=>a+b-c-d,(a,b,c,d)=>Math.max(a-b,c-d)]
]
function lote(semilla,n,tabla,incluir=false){
 let s=semilla
 const r=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s*n/2**32)}
 const contadores={},grupos={},tareas=[],h=createHash('sha256')
 for(let i=0;i<n;i++){
  const d=[1,2,2,2,2,3,3,3,4][r(9)],ley=r(banco[d-1].length),fn=banco[d-1][ley]
  const xs=new Set(),filas=[],tipo=r(8),separacion=r(11)-5
  while(filas.length<12){
   const pos=filas.length
   const x=Array.from({length:d},()=>r(81)-40)
   if(pos<3){
    if(tipo===0)x.fill(x[0])
    if(tipo===1)x.fill(1,1)
    if(tipo===5&&d>1)x[1]=x[0]+separacion
    if(tipo===2)x.sort((u,v)=>u-v)
    if(tipo===3)for(let j=0;j<d;j++)x[j]=Math.abs(x[j])
   }
   const y=fn(...x),k=x.join()
   if(xs.has(k)||!Number.isSafeInteger(y))continue
   xs.add(k)
   filas.push([...x,y])
  }
  const clave=createHash('sha256').update(JSON.stringify(filas)).digest('hex')
  if(claves.has(clave))throw Error('Repetición entre entrenamientos o validaciones.')
  claves.add(clave);h.update(clave)
  const t=estudiar73(filas,tabla)
  const g=grupos[t.grupo+'-'+t.estrato]??={n:0,recompensas:[0,0,0,0]}
  g.n++
  for(let j=0;j<4;j++)g.recompensas[j]+=t.puntos[j]
  const a=antiguo[t.grupo]??[0,0,0,0]
  const reg={fija:t.registros[0],anterior:t.registros[a.indexOf(Math.max(...a))],entrenada:t.elegido}
  for(const [k,v] of Object.entries(reg)){
   const z=contadores[k]??={aciertos:0,errores:0,puntos:0}
   for(const p of Object.keys(z))z[p]+=v[p]
  }
  if(incluir&&reg.anterior.metodo!==t.metodo&&tareas.length<15)tareas.push({i,d,tipo,ley,filas,antes:reg.anterior,despues:t.elegido})
 }
 return {semilla,n,consultas:3*n,huella:h.digest('hex'),contadores,grupos,tareas}
}
const ajuste=lote(1229781,49000,inicial)
const nueva={...structuredClone(inicial),estratos:{}}
for(const [k,v] of Object.entries(ajuste.grupos)){
 if(v.n<25)continue
 const prev=nueva[k.split('-').slice(0,4).join('-')]??[0,0,0,0]
 // Mantener la evidencia anterior y dejar influencia a la práctica personal.
 const sumas=v.recompensas.map((z,j)=>z+prev[j]*0.01)
 const max=Math.max(...sumas)
 nueva.estratos[k]=sumas.map(z=>Math.round((z-max)*Math.min(1,500/v.n)))
}
const validacion=lote(679433,12000,nueva,true)
writeFileSync(process.argv[2],JSON.stringify(nueva,null,1)+'\n')
console.log(JSON.stringify({ajuste,validacion},null,1))
