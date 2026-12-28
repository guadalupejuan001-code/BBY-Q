// Lector de desarrollo. Solo muestra la respuesta del módulo aislado.
import {enlacesMundo73} from '../../../codigo37/app/enlacesMundo73.mjs'
export function consultar(turnos){
 const filas=[]
 let pregunta
 turnos.forEach((s,i)=>{
  const [antes,q]=s.split('¿')
  if(q)pregunta=q
  antes.split(/[.!;]/u).map(x=>x.trim()).filter(Boolean).forEach((s,j)=>filas.push({s,i:i+1,j:j+1}))
 })
 return enlacesMundo73(pregunta,filas)
}
if(import.meta.main){
 const {readFileSync}=await import('node:fs')
 for(const {turnos,clave} of JSON.parse(readFileSync(process.argv[2],'utf8'))){
  const r=consultar(turnos)
  if(r)console.log(clave,r.valor??r.estado,r.evidencia.length)
 }
}
