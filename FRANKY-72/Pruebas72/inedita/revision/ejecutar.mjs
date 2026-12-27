import {correr} from '../../../Laboratorio60/lotes.mjs'
import {historias} from './datos.mjs'
import {isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
const [version,alternativa] = process.argv.slice(2)
if (!['A','B'].includes(version) || (version==='A' && !isAbsolute(alternativa||''))) throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/reverse.mjs')
const ruta = version==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):alternativa
const respuestas = await correr(ruta,historias.map(h=>[...h.turnos]),{lote:40,paralelo:1})
if(respuestas.length!==historias.length) throw Error('Faltan historias')
const datos = historias.map((h,i)=>{
  if(respuestas[i].length!==h.turnos.length || !respuestas[i].every(r=>typeof r==='string')) throw Error('Matriz inesperada en '+i)
  return {...h,respuestas:respuestas[i]}
})
writeFileSync(new URL('respuestas-'+version+'.json',import.meta.url),JSON.stringify(datos,null,2)+'\n')
console.log(version,datos.length)
