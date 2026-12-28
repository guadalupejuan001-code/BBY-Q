// Ejecutar los tres paneles retirados sin tocar sus informes archivados.
// El lote crea un entorno limpio, por eso cada variante usa su propia
// entrada temporal que establece la ablación antes de cargar el chat.
import {mkdtempSync,cpSync,readFileSync,writeFileSync,rmSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {correr} from '../../../Laboratorio60/lotes.mjs'
import {casos as chat} from '../../../Pruebas73/inedita/chat/casos.mjs'
import {historias as contexto} from '../../../Pruebas73/inedita/contexto/conversaciones.mjs'
import {historias as revision} from '../../../Pruebas73/inedita/revision/casos.mjs'
const motor=new URL('../../../codigo37/app/reverse.mjs',import.meta.url)
const dir=new URL('../../../Pruebas73/entrenamiento/conversacion/',import.meta.url)
const base=mkdtempSync(join(tmpdir(),'conversacion73-'))
const informe={}
try{
 const grupos={chat:chat.flatMap(c=>c.ramas.map(r=>r.chat)),contexto:contexto.flatMap(([, ...h])=>h),revision}
 for(const [g,h] of Object.entries(grupos)){
  const ruta=join(base,g)
  cpSync(new URL('../../../Pruebas73/inedita/'+g+'/',import.meta.url),ruta,{recursive:true})
  for(const variante of ['A','B']){
   const entrada=join(base,variante+'.mjs')
   writeFileSync(entrada,'process.env.FRANKY_SIN_EXTRACCION="1"\nprocess.env.FRANKY_SIN_CONVERSACION="'+(variante==='A'?'1':'0')+'"\nawait import('+JSON.stringify(motor.href)+')\n')
   const a=await correr(entrada,h,{lote:40,paralelo:1})
   writeFileSync(join(ruta,variante+'.json'),JSON.stringify(a))
  }
  execFileSync(process.execPath,['comparar.mjs'],{cwd:ruta})
  const x=JSON.parse(readFileSync(join(ruta,'comparacion.json')))
  const r=g==='chat'?x.resumen.total.condiciones:g==='revision'?x.total:null
  informe[g]=r?{n:h.length,sin:r.A,con:r.B,mejoras:r.mejoras??r.soloB,retrocesos:r.retrocesos??r.soloA}:
   {n:h.length,sin:x.A.total,con:x.B.total,mejoras:x.soloB,retrocesos:x.soloA}
  console.log(g,informe[g])
 }
 mkdirSync(dir,{recursive:true})
 writeFileSync(new URL('regresion.json',dir),JSON.stringify(informe,null,2)+'\n')
}finally{rmSync(base,{recursive:true,force:true})}
