// Las repeticiones cronometran el coste. No se contabilizan como aciertos
// ni como nuevos datos de entrenamiento o validación.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {inducir73} from '../../../codigo37/app/programas73.mjs'

if(process.argv[2]==='--medir'){
 const simple=i=>[[i,4,i+4],[i+1,5,i+6],[i+2,-2,i]]
 const ajeno=i=>[[2,3,1,7,3000000000+i],[4,6,9,-1,2000000+i],[7,5,3,8,-4000000-i]]
 function medir(crear,n,espera){
  let exploradas=0,extra=0
  const inicio=performance.now()
  for(let i=0;i<n;i++){
   const m=inducir73(crear(i%900000))
   assert.equal(m.estado,espera)
   exploradas+=m.revisadas
   if(m.sintesis)extra++
  }
  return {llamadas:n,ampliadas:extra,exploradas,ms:Math.round(performance.now()-inicio)}
 }
 medir(simple,10000,'hipotesis')
 medir(ajeno,100,'sin ajuste')
 console.log(JSON.stringify({simple:medir(simple,1000000,'hipotesis'),sinAjuste:medir(ajeno,5000,'sin ajuste')}))
}else{
 const correr=sin=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--medir'],
  {encoding:'utf8',env:{...process.env,FRANKY_SIN_SINTESIS:sin?'1':'0',FRANKY_SINTESIS_UNIFORME:'0'}}))
 const inicial=correr(true),entrenado=correr(false)
 assert.equal(inicial.simple.exploradas,entrenado.simple.exploradas)
 assert.equal(entrenado.simple.ampliadas,0)
 assert.equal(entrenado.sinAjuste.ampliadas,5000)
 console.log(JSON.stringify({version:process.version,arquitectura:process.arch,inicial,entrenado},null,1))
}
