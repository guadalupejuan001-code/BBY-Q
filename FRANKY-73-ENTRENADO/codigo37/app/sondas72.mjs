// Banco local de experimentos de caja negra. Las operaciones y los cambios
// de coordenadas se eligen antes de ver una salida. El alumno sólo recibe
// la abscisa que pidió y su resultado. La receta queda para la auditoría.
import {randomInt,createHash} from 'node:crypto'
import {cards,codes,run} from './genesis13.mjs'
const funciones=new Map()
for(const [id,k] of Object.entries(codes)){
 const c=cards[k]
 if(c.rep==='expression'&&!funciones.has(c.run.code))funciones.set(c.run.code,id)
}
const menu=[...funciones.values()]
const huella=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
export function crearSonda72(p,semilla=randomInt(0x100000000)){
 if(!Number.isSafeInteger(semilla)||semilla<0||semilla>0xffffffff)throw Error('Semilla inválida.')
 let n=semilla||0x9742351
 const azar=m=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)%m}
 const visitas=new Map(menu.map(k=>[k,0]))
 for(const c of p.genesis72?.conceptos??[]){
  for(const f of c.fuente?.receta??[])if(visitas.has(f.id))visitas.set(f.id,visitas.get(f.id)+1)
 }
 const receta=[]
 for(let j=0;j<2;j++){
  const disponibles=menu.filter(id=>!receta.some(r=>r.id===id))
  const min=Math.min(...disponibles.map(k=>visitas.get(k)))
  const nuevas=disponibles.filter(id=>visitas.get(id)===min)
  const id=nuevas[azar(nuevas.length)]
  const mascara=p.curiosidad35?.find(x=>x.id===codes[id])?.mascara||0
  const entradas=Array.from({length:4},(_,i)=>[mascara&&!(mascara&(1<<i))?0:azar(2)?1:-1,azar(25)-12])
  receta.push({id,entradas,peso:(azar(4)+1)*(azar(2)?-1:1)})
 }
 return {tipo:'sonda',id:huella(receta),semilla,receta,utilidad:1,url:''}
}
export function validarSonda72(f){
 if(!Array.isArray(f.receta)||f.receta.length!==2||!f.receta.every(r=>menu.includes(r.id)&&
   Number.isInteger(r.peso)&&Math.abs(r.peso)<=4&&r.peso!==0&&Array.isArray(r.entradas)&&r.entradas.length===4&&
   r.entradas.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isInteger)&&Math.abs(a[0])<=1&&Math.abs(a[1])<=12))||
   !Number.isInteger(f.semilla)||f.semilla<0||f.semilla>0xffffffff||![1,2,3,4,5].includes(f.utilidad)||f.url!==''||
   f.id!==huella(f.receta))throw Error('La receta de simulación no es verificable.')
}
export const opciones72=f=>f.tipo==='sonda'?Array.from({length:41},(_,j)=>j-20):f.filas.map(a=>a[0])
export function revelar72(f,x){
 if(f.tipo!=='sonda')return f.filas.find(a=>a[0]===x)[1]
 validarSonda72(f)
 if(!Number.isInteger(x)||Math.abs(x)>20)throw Error('Sonda fuera del dominio.')
 let y=0
 for(const {id,entradas,peso} of f.receta){
  const r=run(id,entradas.map(([a,b])=>a*x+b))
  if(r.status!=='answer'||!Number.isSafeInteger(r.value))throw Error('Medición incompleta.')
  y+=r.value*peso
 }
 return y
}
