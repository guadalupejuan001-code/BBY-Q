import {correr} from '../../../Laboratorio60/lotes.mjs'
import {casos} from './reserva.mjs'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import {writeFileSync} from 'node:fs'
const [version,ruta]=process.argv.slice(2)
if(!((version==='B'&&!ruta)||(version==='A'&&ruta&&isAbsolute(ruta))))throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/a/reverse.mjs')
const motor=version==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):ruta
const filas=await correr(motor,casos.map(c=>c.historia),{lote:40,paralelo:1})
if(filas.length!==casos.length)throw Error('filas incompletas')
const registro=casos.map(({id,historia},k)=>{
 const respuestas=filas[k]
 if(!Array.isArray(respuestas)||respuestas.length!==historia.length||respuestas.some(r=>typeof r!=='string')) throw Error('turnos incorrectos '+id)
 return {id,historia,respuestas}
})
writeFileSync(new URL('salidas-'+version+'.json',import.meta.url),JSON.stringify(registro,null,2)+'\n')
