import {correr} from '../../../Laboratorio60/lotes.mjs'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import {writeFileSync} from 'node:fs'
import {casos} from './casos.mjs'
const [, , v, ruta]=process.argv
if(!['A','B'].includes(v)||(v==='A'&&!isAbsolute(ruta??'')))throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/reverse.mjs')
const motor=v==='A'?ruta:fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url))
const historias=casos.flatMap(c=>c.ramas.map(r=>r.chat))
const salida=await correr(motor,historias,{lote:40,paralelo:1})
if(salida.length!==historias.length||salida.some((s,i)=>s.length!==historias[i].length||s.some(t=>typeof t!=='string')))throw Error('Formato de respuestas inesperado')
writeFileSync(new URL(v+'.json',import.meta.url),JSON.stringify(salida,null,2)+'\n')
