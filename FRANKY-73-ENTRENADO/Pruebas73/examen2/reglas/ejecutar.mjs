import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const local=f=>new URL(f,import.meta.url)
const datos=JSON.parse(readFileSync(local('datos.json')))
const clave=x=>x.join(',')
const soloX=f=>f.slice(0,-1)
function evaluar(caso,api){
 const {id,ajuste,candidatos,prueba}=caso
 const incidencias=[], pasos=[]
 function registrar(fase,e){incidencias.push({fase,error:e?.name||'Error'})}
 function ajustar(filas,fase){
   try{return api.inducir73(structuredClone(filas))}
   catch(e){registrar(fase,e);return null}
 }
 function predecir(m,fase){
  return prueba.map((fila,i)=>{
    let p
    try{if(m!=null)p=api.inferir73(m,soloX(fila))}
    catch(e){registrar(fase+'-'+i,e)}
    const valor=Number.isFinite(p?.valor)?p.valor:null
    const confianza=p?.confianza??null
    const estado=typeof p?.estado==='string'?p.estado:null
    return {valor,confianza,estado}
  })
 }
 let m=ajustar(ajuste,'inicial')
 const inicial=predecir(m,'inicial')
 const libres=candidatos.slice()
 const filas=ajuste.slice()
 for(let j=0;j<4;j++){
   let x
   try{if(m!=null)x=api.sondear73(m,libres.map(soloX))?.x}
   catch(e){registrar('sondeo-'+j,e)}
   const i=Array.isArray(x)?libres.findIndex(f=>clave(soloX(f))===clave(x)&&x.every(Number.isSafeInteger)):-1
   const motivo=i>=0?'elegido':x==null?'sin propuesta':'inválido'
   const fila=libres.splice(i>=0?i:0,1)[0]
   pasos.push({motivo,fila})
   filas.push(fila)
   m=ajustar(filas,'guiado-'+j)
 }
 const guiado=predecir(m,'guiado')
 const azar=predecir(ajustar([...ajuste,...candidatos.slice(0,4)],'azar'),'azar')
 return {id,pasos,incidencias,inicial,guiado,azar}
}
if(!isMainThread){
 const {indice,modulo}=workerData
 const api=await import(modulo)
 for(const nombre of ['inducir73','inferir73','sondear73'])assert.equal(typeof api[nombre],'function')
 const lote=datos.filter((_,i)=>i%4===indice).map(caso=>evaluar(caso,api))
 parentPort.postMessage(lote)
}else{
 const [version,ruta]=process.argv.slice(2)
 assert(['B','A'].includes(version))
 if(version==='A')assert(ruta,'Hace falta la ruta del módulo de A')
 const modulo=ruta?pathToFileURL(ruta).href:local('../../../codigo37/app/programas73.mjs').href
 const lotes=await Promise.all([0,1,2,3].map(indice=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{indice,modulo}})
  w.once('message',resolve); w.once('error',reject)
  w.once('exit',codigo=>{if(codigo!==0)reject(Error('Proceso '+codigo))})
 })))
 const salidas=datos.map(({id})=>lotes.flat().find(r=>r.id===id))
 assert(salidas.every(Boolean))
 writeFileSync(local(version+'.json'),JSON.stringify(salidas,null,1)+'\n')
 console.log(version+' completado, '+salidas.length+' casos, '+salidas.reduce((n,c)=>n+c.incidencias.length,0)+' excepciones')
}
