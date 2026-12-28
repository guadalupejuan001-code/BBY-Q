import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import {correr} from '../../../Laboratorio60/lotes.mjs'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const [version,ruta]=process.argv.slice(2)
if (!['A','B'].includes(version)||version==='A'&&!isAbsolute(ruta||'')) throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A <ruta absoluta>')
const historias=JSON.parse(readFileSync('historias.json'))
const salidas=await correr(version==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs', import.meta.url)):ruta,historias.map(h=>h.turnos),{lote:40,paralelo:1})
if(salidas.length!==historias.length || salidas.some((r,i)=>r.length!==historias[i].turnos.length||r.some(t=>typeof t!=='string')))throw Error('salidas incompletas')
writeFileSync(version+'.json',JSON.stringify(salidas,null,2)+'\n')
