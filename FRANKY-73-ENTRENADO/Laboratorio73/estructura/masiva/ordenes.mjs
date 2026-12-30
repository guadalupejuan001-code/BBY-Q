// Prueba diferencial del mismo cierre que resuelve el chat. La familia
// contiene 2^26 grafos etiquetados distintos, no necesariamente no isomorfos.
// En cada grafo se consultan todos los pares no ordenados exactamente una vez.
import {cerrarOrden73,compararOrden73} from '../../../codigo37/app/ordenParcial73.mjs'
import {Worker,isMainThread,workerData} from 'node:worker_threads'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,renameSync,existsSync} from 'node:fs'
import {join} from 'node:path'
const version=createHash('sha256').update(readFileSync(new URL(import.meta.url))).update(readFileSync(new URL('../../../codigo37/app/ordenParcial73.mjs',import.meta.url))).digest('hex')
const n=20,porBloque=2**20,limite=64
const json=v=>JSON.stringify(v,null,1)+'\n'
function guardar(p,dato){
 writeFileSync(p+'.tmp',json(dato))
 renameSync(p+'.tmp',p)
}
function generador(seed){
 let estado=seed>>>0
 const azar=()=>{estado^=estado<<13;estado^=estado>>>17;estado^=estado<<5;return estado>>>0}
 const permutar=a=>{
  for(let i=a.length-1;i>0;i--){const j=azar()%(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const ids=permutar(Array.from({length:n},(_,i)=>i))
 const arcos=permutar(ids.flatMap((v,i)=>ids.slice(i+1).map(u=>[v,u])))
 const origen=arcos.map(a=>a[0]),bit=arcos.map(a=>1<<a[1])
 // El producto por un impar y la suma son una permutación módulo 2^26.
 // Los primeros 26 arcos del universo codifican el índice sin colisiones.
 // Los 164 restantes aportan distintas densidades y profundidades.
 function llenar(i,a){
  const codigo=(Math.imul(i,10000019)+seed)&0x3ffffff
  estado=(Math.imul(i+1,1664525)^seed)>>>0||1
  a.fill(0)
  for(let j=0;j<26;j++)if(codigo&(1<<j))a[origen[j]]|=bit[j]
  const densidad=[0,5,10,16,25,38,65,100][azar()&7]
  for(let j=26;j<190;j++)if((azar()>>>24)<densidad)a[origen[j]]|=bit[j]
 }
 return {llenar,ids}
}
// Oráculo independiente. Búsqueda en anchura desde cada vértice,
// sin usar el orden de construcción del generador ni las filas del cierre.
function comprobar(a,r,distancias,fila,cuenta){
 let firma=0,fallos=0
 for(let s=0;s<n;s++){
  let frente=a[s],vistos=0,pasos=0
  while(frente){
   vistos|=frente
   let siguiente=0
   while(frente){
    const bit=frente&-frente
    siguiente|=a[31-Math.clz32(bit)]
    frente^=bit
   }
   pasos++
   frente=siguiente&~vistos
  }
  distancias[pasos]++
  fila[s]=vistos
 }
 for(let s=0;s<n;s++){
  for(let t=s+1;t<n;t++){
   const esperado=fila[s]&(1<<t)?-1:fila[t]&(1<<s)?1:0
   const real=compararOrden73(r,s,t)
   if(real!==esperado)fallos++
   if(esperado===0)cuenta.incomparables++
   else if(a[s]&(1<<t)||a[t]&(1<<s))cuenta.directos++
   else cuenta.indirectos++
  }
  firma=Math.imul(firma^fila[s]^a[s],16777619)
 }
 cuenta.pares+=190
 cuenta.fallos+=fallos
 return firma
}
function bloque(dir,seed,b){
 const ruta=join(dir,'bloque-'+String(b).padStart(2,'0')+'.json')
 if(existsSync(ruta)){
  const previo=JSON.parse(readFileSync(ruta))
  if(previo.version!==version||previo.seed!==seed||previo.b!==b||previo.grafos!==porBloque||previo.pares!==porBloque*190||previo.directos+previo.indirectos+previo.incomparables!==previo.pares)throw Error('Bloque incompatible, elige otra carpeta.')
  return previo
 }
 const {llenar}=generador(seed)
 const c={version,seed,b,grafos:0,pares:0,directos:0,indirectos:0,incomparables:0,fallos:0,profundidadMaxima:Array(n).fill(0),indices:[]}
 const a=new Uint32Array(n),d=new Uint32Array(n),f=new Uint32Array(n)
 const firmas=new Int32Array(porBloque)
 for(let j=0;j<porBloque;j++){
  const i=b*porBloque+j
  llenar(i,a)
  const r=cerrarOrden73(a,d)
  if(!r)throw Error('Ciclo inesperado en '+i)
  const antes=c.fallos
  firmas[j]=comprobar(a,r,c.profundidadMaxima,f,c)
  if(c.fallos!==antes){
   c.indices.push(i)
   if(c.indices.length>=1024){guardar(ruta+'.fallos',c);throw Error('Detenido por fallos reiterados.')}
  }
  c.grafos++
 }
 c.huella=createHash('sha256').update(firmas).digest('hex')
 guardar(ruta,c)
 return c
}
if(!isMainThread){
 const {dir,seed,desde,paso,hasta}=workerData
 for(let b=desde;b<hasta;b+=paso){
  const r=bloque(dir,seed,b)
  console.log('Bloque',b,r.pares,'pares',r.fallos,'fallos')
 }
}else{
 const [dir,s='730941',h='64',p='2',indice]=process.argv.slice(2)
 const seed=Number(s),hasta=Number(h),paso=Number(p)
 if(!dir||![seed,hasta,paso].every(Number.isSafeInteger)||seed<=0||seed>=2**31||hasta<1||hasta>limite||paso<1||paso>4)throw Error('Indica carpeta, semilla, 1 a 64 bloques y 1 a 4 procesos.')
 if(indice!==undefined){
  const i=Number(indice)
  if(!Number.isInteger(i)||i<0||i>=limite*porBloque)throw Error('Índice incorrecto.')
  const a=new Uint32Array(n)
  generador(seed).llenar(i,a)
  const r=cerrarOrden73(a)
  console.log(json({i,seed,aristas:[...a],cierre:[...r]}))
 }else{
  mkdirSync(dir,{recursive:true})
  await Promise.all(Array.from({length:paso},(_,desde)=>new Promise((ok,fail)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{dir,seed,desde,paso,hasta}})
   w.on('error',fail)
   w.on('exit',n=>n?fail(Error('Ejecución interrumpida.')):ok())
  })))
  const xs=Array.from({length:hasta},(_,b)=>bloque(dir,seed,b))
  const total=Object.fromEntries(['grafos','pares','directos','indirectos','incomparables','fallos'].map(k=>[k,xs.reduce((a,x)=>a+x[k],0)]))
  guardar(join(dir,'resumen.json'),{version,seed,hasta,total,profundidadMaxima:xs[0].profundidadMaxima.map((_,i)=>xs.reduce((a,x)=>a+x.profundidadMaxima[i],0)),huellas:xs.map(x=>x.huella)})
  console.log(total)
 }
}
