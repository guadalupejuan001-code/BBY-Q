import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import {correr} from '../../../Laboratorio60/lotes.mjs'
const [motor,archivo]=process.argv.slice(2)
if(!((motor==='A'&&archivo&&isAbsolute(archivo))||(motor==='B'&&!archivo))) throw Error('Usar B o A <ruta absoluta>')
const ruta=motor==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):archivo
const entradas=JSON.parse(readFileSync('entradas.json','utf8'))
const res=await correr(ruta,entradas.map(e=>e.turnos),{lote:40,paralelo:1})
if(res.length!==entradas.length)throw Error('Número de historias')
const salida=entradas.map(({clave,turnos},i)=>{
  const respuestas=res[i]
  if(!Array.isArray(respuestas)||respuestas.length!==turnos.length||respuestas.some(x=>typeof x!=='string'))throw Error('Formato '+clave)
  return {clave,respuestas}
})
writeFileSync(motor+'.json',JSON.stringify(salida,null,2)+'\n')
