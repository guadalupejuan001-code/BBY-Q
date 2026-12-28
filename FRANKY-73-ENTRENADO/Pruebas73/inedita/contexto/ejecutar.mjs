import {correr} from '../../../Laboratorio60/lotes.mjs'
import {historias} from './conversaciones.mjs'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import {writeFileSync} from 'node:fs'
const [v,ruta]=process.argv.slice(2)
if(!['A','B'].includes(v)||v==='A'&&!isAbsolute(ruta||''))throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A <ruta absoluta>')
const motor=v==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):ruta
const datos=await correr(motor,historias.flatMap(([, ...h])=>h),{lote:40,paralelo:1})
writeFileSync(new URL(v+'.json',import.meta.url),JSON.stringify(datos,null,2)+'\n')
