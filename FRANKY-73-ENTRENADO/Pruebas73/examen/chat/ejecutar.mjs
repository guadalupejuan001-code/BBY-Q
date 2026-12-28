import { correr } from '../../../Laboratorio60/lotes.mjs'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isAbsolute } from 'node:path'
import historias from './historias.mjs'
const [v,base]=process.argv.slice(2)
if(!['A','B'].includes(v) || (v==='A' && !isAbsolute(base||''))) throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/reverse.mjs')
const ruta=v==='A'?base:fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url))
const respuestas=await correr(ruta,historias.map(h=>h.turnos),{lote:40,paralelo:1})
if(respuestas.length!==historias.length) throw Error('Historias incompletas')
const datos=historias.map(({id,turnos},i)=>{
  const r=respuestas[i]
  if(!Array.isArray(r)||r.length!==turnos.length||!r.every(t=>typeof t==='string')) throw Error('Respuesta inesperada en '+id+' '+JSON.stringify(r))
  return {id,respuestas:r}
})
writeFileSync(new URL(v+'.json',import.meta.url),JSON.stringify(datos,null,2)+'\n')
