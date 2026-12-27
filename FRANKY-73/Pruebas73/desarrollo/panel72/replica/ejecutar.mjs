import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {strict as assert} from 'node:assert'
const [version,ruta]=process.argv.slice(2)
assert(version==='B'&&!ruta||version==='A'&&ruta,'Uso: node ejecutar.mjs B | node ejecutar.mjs A <ruta>')
const url=ruta?pathToFileURL(ruta):new URL('../../../codigo37/app/induccion72.mjs',import.meta.url)
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
execFileSync('sha256sum',['-c','SELLO.sha256'])
const {inducir72,predecir72,transferir72}=await import(url)
const casos=JSON.parse(readFileSync('reserva.json','utf8'))
const salida=[]
for(const n of [24,64]){
 for(const {id,origen,distractor,destino,consultas} of casos){
   for(const modo of ['transferencia','solo','distractor']){
     let modelo,error
     try{
       const ejemplos=structuredClone(destino)
       const fuente=(modo==='transferencia'?origen:distractor).slice(32-n/2,32+n/2)
       modelo=modo==='solo'?inducir72(ejemplos):transferir72(inducir72(structuredClone(fuente)),ejemplos)
     }catch(e){error=String(e)}
     const respuestas=consultas.map(([x])=>{
       if(error)return {x,error}
       try{
         const {estado,valor,confianza,pregunta,motivo}=predecir72(modelo,x)
         return {x,estado,valor,confianza,pregunta,motivo}
       }catch(e){return {x,error:String(e)}}
     })
     salida.push({n,id,modo,respuestas})
   }
 }
 console.log(version,n,'terminado')
 writeFileSync('salidas-'+version+'.json',JSON.stringify(salida,null,1)+'\n')
}
