// Repite ambos motores con los evaluadores independientes del quinto corte.
// Verifica los resultados contra las salidas archivadas, sin sobrescribirlas.
import {execFileSync} from 'node:child_process'
import {cpSync,mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const src=fileURLToPath(new URL('../',import.meta.url))
const base=mkdtempSync(join(tmpdir(),'genesis-5-'))
const ejecutar=(cwd,cmd,...args)=>execFileSync(cmd,args,{cwd,encoding:'utf8',stdio:['ignore','pipe','inherit'],timeout:300000,maxBuffer:16000000})
const verificar=(cwd,lista)=>ejecutar(cwd,'sha256sum','--quiet','-c',lista)
const js=(dir,...args)=>ejecutar(dir,process.execPath,...args)
const ver=p=>JSON.parse(readFileSync(p))
let inicial
try{
 verificar(src,'Pruebas72/sello72.sha256')
 inicial=js(src,'Laboratorio72/repetir-corte.mjs','--tercero','--original','--restaurar').trim()
 for(const d of ['codigo37','Laboratorio60','Pruebas72/inedita'])cpSync(join(src,d),join(base,d),{recursive:true})
 verificar(base,join(src,'Pruebas72/sello72.sha256'))
 for(const panel of ['chat','contexto','transferencia']){
  const cwd=join(base,'Pruebas72/inedita',panel)
  const revisar=()=>{for(const n of ['SELLO.sha256','RESULTADOS.sha256'])verificar(cwd,n)}
  revisar()
  // Forzar la regeneración de las salidas, sin permitir que una copia
  // archivada suplante una medición que no se llegó a ejecutar.
  const previas=panel==='chat'?['A.json','B.json','A-notas.json','B-notas.json','A-fallos.json','B-fallos.json','comparacion.md']:
   panel==='contexto'?['salidas-A.json','salidas-B.json','fallos-A.json','fallos-B.json','comparacion.tsv','trios.tsv','resumen.tsv']:
   ['A','B','comparacion.json','datos.json','oraculos.json','preguntas.json','ramas.json']
  for(const nombre of previas)rmSync(join(cwd,nombre),{recursive:true,force:true})
  const chat=join(inicial,'codigo37/app/reverse.mjs')
  if(panel==='chat'){
   js(cwd,'ejecutar.mjs','B')
   js(cwd,'ejecutar.mjs','A',chat)
  }else if(panel==='contexto'){
   js(cwd,'ejecutar.mjs')
   js(cwd,'ejecutar.mjs',chat)
  }else{
   js(cwd,'generar.mjs')
   verificar(cwd,'SELLO.sha256')
   js(cwd,'evaluar.mjs','B')
   js(cwd,'evaluar.mjs','A',join(inicial,'codigo37/app/induccion72.mjs'))
  }
  js(cwd,'comparar.mjs')
  revisar()
  const puntos=['A','B'].map(v=>{
   if(panel==='transferencia')return ver(join(cwd,v,'resumen.json')).total.transferencia.exactas
   if(panel==='chat')return ver(join(cwd,v+'-notas.json')).filter(x=>x.bien).length
   return ver(join(cwd,'salidas-'+v+'.json')).filter(x=>x.acierto).length
  })
  console.log(panel+' · A '+puntos[0]+' · B '+puntos[1]+' · sellos verificados')
 }
}finally{
 rmSync(base,{recursive:true,force:true})
 if(inicial)rmSync(inicial,{recursive:true,force:true})
}
