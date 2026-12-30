// Las corridas de ajuste, elección y validación usan semillas disjuntas.
// El registro de errores separa abstenciones y predicciones equivocadas.
import {claveRed73,indexarRed73,sintetizarRed73,resultadoRed73} from '../../../codigo37/app/inducirRed73.mjs'
import {ejemploRed73} from './universos.mjs'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,renameSync,existsSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {join} from 'node:path'
import {Worker,workerData,isMainThread} from 'node:worker_threads'
const etapas=['ajuste','desarrollo','validacion']
const hash=x=>createHash('sha256').update(x).digest('hex')
const rutaModelo=new URL('../../../codigo37/app/datos/fiabilidadRed73.json',import.meta.url)
const version=hash(['./universos.mjs','./campana.mjs','../../../codigo37/app/inducirRed73.mjs'].map(x=>hash(readFileSync(new URL(x,import.meta.url)))).join(''))
const guardar=(archivo,val)=>{
 writeFileSync(archivo+'.tmp',Buffer.isBuffer(val)?val:JSON.stringify(val,null,1)+'\n')
 renameSync(archivo+'.tmp',archivo)
}
const vacio=()=>({total:0,bien:0,abstenciones:0,erroneas:0})
function simular(i,f,seed){
 const caso=ejemploRed73(i,f,seed)
 const gs=caso.ejemplos.map(indexarRed73)
 const modelo=sintetizarRed73(gs)
 const clasificar=r=>r.valor===caso.salida?'bien':r.valor===null?'abstenciones':'erroneas'
 const rival=modelo.coste===1&&modelo.programas.length>1||modelo.estado==='presupuesto'
 const simple=rival?sintetizarRed73(gs,false):modelo
 const antes=clasificar(resultadoRed73(simple,indexarRed73(caso.consulta)))
 // La petición depende sólo de las demostraciones, nunca de la nota ni de la consulta.
 const muestra=modelo.programas.length>1?caso.observar():null
 const activa=muestra?sintetizarRed73([...gs,indexarRed73(muestra)]):modelo
 const despues=clasificar(resultadoRed73(activa,indexarRed73(caso.consulta)))
 const real=resultadoRed73(modelo,indexarRed73(caso.consulta))
 const estado=real.valor===caso.salida?'bien':real.valor===null?'abstenciones':'erroneas'
 return {caso,modelo,real,estado,antes,despues,muestra}
}
const nombre=(dir,f,b)=>join(dir,etapas[f]+'-'+String(b).padStart(2,'0'))
const tam=32768
function bloque(dir,seed,f,b){
 const p=nombre(dir,f,b)
 if(existsSync(p+'.json')){
  const v=JSON.parse(readFileSync(p+'.json'))
  if(v.version!==version||v.seed!==seed||v.f!==f||v.b!==b||hash(readFileSync(p+'.gz'))!==v.lista)throw Error('Punto de recuperación incompatible.')
  return v
 }
 const errores=[],vistos=new Set(),traza=createHash('sha256')
 const o={version,seed,f,b,tipos:{},estratos:{},mundos:0,previa:vacio(),activa:vacio(),peticiones:0,examinar:0,total:vacio()}
 for(let j=0;j<tam;j++){
  const i=b*tam+j
  const {caso,modelo,real,estado,antes,despues,muestra}=simular(i,f,seed)
  o.previa[antes]++;o.previa.total++
  o.activa[despues]++;o.activa.total++
  o.peticiones+=Number(!!muestra)
  const entrada=JSON.stringify([caso.ejemplos,caso.consulta])
  if(vistos.has(entrada))throw Error('Escena repetida en el mismo bloque.')
  vistos.add(entrada)
  traza.update(entrada+'\n'+JSON.stringify([caso.salida,real,modelo.coste,modelo.programas.length,antes,despues,muestra])+'\n')
  const t=o.tipos[caso.tipo]??=vacio()
  t[estado]++;t.total++
  o.total[estado]++;o.total.total++
  o.mundos+=caso.ejemplos.length
  o.examinar+=modelo.examinadas
  if(estado!=='bien')errores.push(i*2+Number(estado==='erroneas'))
  if(real.valor!==null){
   const k=claveRed73(modelo)
   const str=o.estratos[k]??=[0,0]
   str[0]+=Number(estado==='bien');str[1]++
  }
 }
 const lista=gzipSync(JSON.stringify(errores))
 o.lista=hash(lista);o.huella=traza.digest('hex')
 guardar(p+'.gz',lista)
 guardar(p+'.json',o)
 return o
}
function agregar(xs){
 const v={mundos:0,examinar:0,total:vacio(),estratos:{},tipos:{},previa:vacio(),activa:vacio(),peticiones:0}
 for(const x of xs){
  v.peticiones+=x.peticiones
  for(const k of ['previa','activa'])for(const z in v[k])v[k][z]+=x[k][z]
  v.mundos+=x.mundos;v.examinar+=x.examinar
  for(const k in x.total)v.total[k]+=x.total[k]
  for(const k in x.tipos){
   const t=v.tipos[k]??=vacio()
   for(const s in t)t[s]+=x.tipos[k][s]
  }
  for(const k in x.estratos){
   const a=v.estratos[k]??=[0,0]
   a[0]+=x.estratos[k][0];a[1]+=x.estratos[k][1]
  }
 }
 return v
}
// Agrupación por aridad, coste, cantidad de ejemplos y número de reglas.
// Los estratos con poca evidencia se suavizan hacia la tasa global.
function estimar(datos,lambda){
 const n=datos.total.bien+datos.total.erroneas
 const base=(datos.total.bien+1)/(n+2)
 return {lambda,base,estratos:Object.fromEntries(Object.entries(datos.estratos).map(([k,[s,m]])=>[k,{p:(s+lambda*base)/(m+lambda),n:m}]))}
}
function medir(v,tabla){
 let n=0,brier=0,distancia=0,altas=0,erroresAlta=0
 for(const [k,[s,m]] of Object.entries(v.estratos)){
  const p=tabla.estratos[k]?.p??tabla.base
  brier+=s*(1-p)**2+(m-s)*p*p;n+=m;distancia+=Math.abs(s-m*p)
  if(p>=.8){altas+=m;erroresAlta+=m-s}
 }
 return {afirmaciones:n,brier:brier/n,desvioAbsolutoPorEstrato:distancia/n,altas,erroresAlta}
}
function principal(dir,seed,bloques,guardarModelo){
 const grupos=etapas.map((_,f)=>agregar(Array.from({length:bloques[f]},(_,b)=>bloque(dir,seed+f,f,b))))
 const alternativas=[1,4,16,64,256,1024].map(n=>estimar(grupos[0],n))
 const mejor=alternativas.sort((a,b)=>medir(grupos[1],a).brier-medir(grupos[1],b).brier)[0]
 const resumen={version,seed,bloques,tam,lambda:mejor.lambda}
 for(const [i,t] of etapas.entries())resumen[t]={...grupos[i],calibracion:medir(grupos[i],mejor)}
 guardar(join(dir,'resumen.json'),resumen)
 const escrito=JSON.stringify(mejor,null,1)+'\n'
 if(guardarModelo)writeFileSync(rutaModelo,escrito)
 else if(readFileSync(rutaModelo,'utf8')!==escrito)throw Error('El ajuste no coincide.')
 console.log(grupos.map(x=>x.total))
}
if(!isMainThread){
 const {dir,seed,pendientes}=workerData
 for(const [f,b] of pendientes)bloque(dir,seed+f,f,b)
}else{
 const [dir,modo='verificar',fase='0',indice='0']=process.argv.slice(2)
 const seed=1741913,bloques=[64,16,16]
 if(modo==='caso')console.log(JSON.stringify(simular(+indice,+fase,seed+Number(fase)),null,2))
 else{
  mkdirSync(dir,{recursive:true})
  const jobs=bloques.flatMap((m,f)=>Array.from({length:m},(_,j)=>[f,j]))
  await Promise.all([0,1].map(i=>new Promise((ok,fail)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{dir,seed,pendientes:jobs.filter((_,j)=>j%2===i)}})
   w.on('exit',n=>n?fail(Error('Ejecución interrumpida.')):ok())
   w.on('error',fail)
  })))
  principal(dir,seed,bloques,modo==='ajustar')
 }
}
