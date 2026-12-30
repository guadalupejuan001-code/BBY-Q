// La entrega se reproduce incluso sin repositorio Git ni la carpeta hermana 72.
import {mkdtempSync,rmSync,cpSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {gunzipSync} from 'node:zlib'
export const raiz=fileURLToPath(new URL('../',import.meta.url))
export const correr=(cwd,cmd,...args)=>execFileSync(cmd,args,{cwd,encoding:'utf8',timeout:600000,maxBuffer:16000000,stdio:['ignore','pipe','inherit']})
export const revisar=(cwd,lista)=>correr(cwd,'sha256sum','--quiet','-c',lista)
export function restaurar73(corte='final'){
 const dir=mkdtempSync(join(tmpdir(),'comparar73-'))
 const original=join(dir,'A'),actual=join(dir,'B')
 try{
  for(const ruta of [original,actual])for(const sub of ['codigo37','Laboratorio60'])cpSync(join(raiz,sub),join(ruta,sub),{recursive:true})
  const antes=join(raiz,'Pruebas73/base72')
  const sello=join(raiz,'Pruebas73',['primera','segunda'].includes(corte)?corte:'')
  function deshacer(base,destino){
   const piezas=JSON.parse(gunzipSync(readFileSync(join(base,'restaurar.json.gz'))))
   for(const [k,b] of Object.entries(piezas)){
    if(!/^[\w./-]+$/.test(k)||k.startsWith('/')||k.split('/').some(x=>x==='..'||!x))throw Error('Ruta no válida.')
    const p=join(destino,'codigo37',k)
    if(b===null)rmSync(p,{force:true})
    else writeFileSync(p,Buffer.from(b,'base64'))
   }
  }
  const platicar=join(raiz,'Pruebas73/platicar')
  deshacer(join(platicar,'base'),original)
  if(corte==='platicar'||corte==='platicar1'){
   const rama=corte==='platicar1'?join(platicar,'primera'):platicar
   if(corte==='platicar1')deshacer(rama,actual)
   function verificar(){
    revisar(original,join(raiz,'Pruebas73/charla/sello.sha256'))
    revisar(actual,join(rama,'sello.sha256'))
   }
   verificar()
   return {original,actual,dir,verificar,limpiar:()=>rmSync(dir,{recursive:true,force:true})}
  }
  deshacer(join(platicar,'base'),actual)
  const boca=join(raiz,'Pruebas73/charla/base')
  deshacer(boca,original)
  if(['charla','charla1','charla2'].includes(corte)){
   const anterior=({charla1:'primera',charla2:'segunda'})[corte]||''
   if(anterior)deshacer(join(raiz,'Pruebas73/charla',anterior),actual)
   function verificar(){
    revisar(original,join(raiz,'Pruebas73/estructura/sello.sha256'))
    revisar(actual,join(raiz,'Pruebas73/charla',anterior,'sello.sha256'))
   }
   verificar()
   return {original,actual,dir,verificar,limpiar:()=>rmSync(dir,{recursive:true,force:true})}
  }
  deshacer(boca,actual)
  const dif=join(raiz,'Pruebas73/estructura/base')
  deshacer(dif,original)
  if(corte==='estructura'||corte==='estructura1'){
   const primero=corte==='estructura1'
   const carpeta=join(raiz,'Pruebas73/estructura',primero?'corte1':'')
   if(primero)deshacer(carpeta,actual)
   function verificar(){
    revisar(original,join(raiz,'Pruebas73/contexto/sello.sha256'))
    revisar(actual,join(carpeta,'sello.sha256'))
   }
   verificar()
   return {original,actual,dir,verificar,limpiar:()=>rmSync(dir,{recursive:true,force:true})}
  }
  deshacer(dif,actual)
  const primeroContexto=join(raiz,'Pruebas73/contexto/corte1')
  deshacer(primeroContexto,original)
  if(corte!=='hilo')deshacer(primeroContexto,actual)
  const inicial=join(raiz,'Pruebas73/contexto/base')
  deshacer(inicial,original)
  if(corte==='hilo'||corte==='hilo1'){
   function verificar(){
    revisar(original,join(raiz,'Pruebas73/profundizacion/sello.sha256'))
    revisar(actual,corte==='hilo1'?join(primeroContexto,'sello.sha256'):join(raiz,'Pruebas73/contexto/sello.sha256'))
   }
   verificar()
   return {dir,original,actual,verificar,limpiar:()=>rmSync(dir,{recursive:true,force:true})}
  }
  deshacer(inicial,actual)
  const uno=join(raiz,'Pruebas73/profundizacion/corte1')
  deshacer(uno,original)
  if(corte!=='profundo')deshacer(uno,actual)
  const inicio=join(raiz,'Pruebas73/profundizacion/base')
  deshacer(inicio,original)
  if(corte==='profundo'||corte==='contexto1'){
   function verificar(){
    revisar(original,join(raiz,'Pruebas73/entrenamiento/sello.sha256'))
    revisar(actual,corte==='contexto1'?join(uno,'sello.sha256'):join(raiz,'Pruebas73/profundizacion/sello.sha256'))
   }
   verificar()
   return {dir,original,actual,verificar,limpiar:()=>rmSync(dir,{recursive:true,force:true})}
  }
  deshacer(inicio,actual)
  const base=join(raiz,'Pruebas73/entrenamiento/base')
  deshacer(base,original)
  if(['entrenado','primerEntrenado','segundoEntrenado'].includes(corte)){
   const primero=corte==='primerEntrenado'
   if(corte!=='entrenado')deshacer(join(raiz,'Pruebas73/entrenamiento/corte2'),actual)
   if(primero)cpSync(join(raiz,'Pruebas73/entrenamiento/corte1/extraccionAprendida73.txt'),join(actual,'codigo37/app/extraccionAprendida73.mjs'))
   function verificar(){
    revisar(original,join(raiz,'Pruebas73/sello73.sha256'))
    revisar(actual,join(raiz,'Pruebas73/entrenamiento',primero?'corte1':corte==='segundoEntrenado'?'corte2':'','sello.sha256'))
   }
   verificar()
   return {dir,original,actual,verificar,limpiar:()=>rmSync(dir,{recursive:true,force:true})}
  }
  deshacer(base,actual)
  deshacer(antes,original)
  if(corte!=='final')deshacer(sello,actual)
  function verificar(){
   revisar(original,join(antes,'sello72.sha256'))
   revisar(actual,join(sello,'sello73.sha256'))
  }
  verificar()
  return {dir,original,actual,verificar,limpiar:()=>rmSync(dir,{recursive:true,force:true})}
 }catch(e){rmSync(dir,{recursive:true,force:true});throw e}
}
