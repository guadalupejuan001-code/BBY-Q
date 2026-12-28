// Reproducción del sexto examen desde una copia extraída del ZIP o de Git.
// Sólo se copian a los directorios de evaluación los materiales sellados,
// los manifiestos y el informe. No se arrastran predicciones ni notas.
import {execFileSync} from 'node:child_process'
import {cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'

const src=fileURLToPath(new URL('../',import.meta.url))
const paneles=['contexto','chat','transferencia','replica','revision']
const args=process.argv.slice(2)
if(args.some(x=>!paneles.includes(x))||new Set(args).size!==args.length)
 throw Error('Paneles admitidos · '+paneles.join(', '))
const correr=(cwd,cmd,...a)=>execFileSync(cmd,a,{cwd,encoding:'utf8',stdio:['ignore','pipe','inherit'],timeout:450000,maxBuffer:16000000})
const js=(cwd,...a)=>correr(cwd,process.execPath,...a)
const verificar=(cwd,lista)=>correr(cwd,'sha256sum','-c','--quiet',lista)
const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const copia=mkdtempSync(join(tmpdir(),'genesis6-'))
let base
try{
 for(const ruta of ['codigo37','Laboratorio60'])cpSync(join(src,ruta),join(copia,ruta),{recursive:true})
 const sello=join(src,'Pruebas72/sello72.sha256')
 verificar(copia,sello)
 base=js(src,'Laboratorio72/repetir-corte.mjs','--quinto','--original','--restaurar').trim()
 const selloBase=join(src,'Pruebas72/corte5/sello72.sha256')
 verificar(base,selloBase)
 console.log('Código A · '+digest(selloBase)+'\nCódigo B · '+digest(sello))
 for(const panel of args.length?args:paneles){
  const ruta=join('Pruebas72/inedita',panel)
  const original=join(src,ruta),destino=join(copia,ruta)
  mkdirSync(destino,{recursive:true})
  const revisar=dir=>{
   verificar(dir,'SELLO.sha256')
   verificar(dir,'RESULTADOS.sha256')
  }
  revisar(original)
  const archivos=readFileSync(join(original,'SELLO.sha256'),'utf8').trimEnd().split('\n').map(s=>{
   const m=s.match(/^[0-9a-f]{64} [ *]([\w.-]+)$/)
   if(!m||['.','..'].includes(m[1]))throw Error('Manifiesto de examen no reconocido')
   return m[1]
  })
  const generar=archivos.includes('generar.mjs')
  for(const f of new Set(['SELLO.sha256','RESULTADOS.sha256','README.md',...archivos])){
   if(generar&&['banco.json','datos.json','reserva.json'].includes(f))continue
   cpSync(join(original,f),join(destino,f))
  }
  if(generar)js(destino,'generar.mjs')
  verificar(destino,'SELLO.sha256')
  for(const nombre of ['A.json','B.json','salidas-A.json','salidas-B.json','respuestas-A.json','respuestas-B.json'])if(existsSync(join(destino,nombre)))throw Error('Hay predicciones previas')
  const motor=['transferencia','replica'].includes(panel)?'induccion72.mjs':'reverse.mjs'
  js(destino,'ejecutar.mjs','B')
  js(destino,'ejecutar.mjs','A',join(base,'codigo37/app',motor))
  js(destino,'comparar.mjs')
  revisar(destino)
  console.log(panel+' · A y B reproducidos · '+digest(join(destino,'RESULTADOS.sha256')))
 }
 verificar(copia,sello)
 verificar(base,selloBase)
}finally{
 rmSync(copia,{recursive:true,force:true})
 if(base)rmSync(base,{recursive:true,force:true})
}
