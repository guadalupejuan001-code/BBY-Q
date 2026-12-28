import { correr } from '../../../Laboratorio60/lotes.mjs'
import banco from './historias.mjs'
import { fileURLToPath } from 'node:url'
import { isAbsolute } from 'node:path'
import { writeFileSync } from 'node:fs'
const [version, ruta] = process.argv.slice(2)
if (!(version === 'B' || (version === 'A' && ruta && isAbsolute(ruta)))) throw Error('B o A <ruta absoluta de reverse.mjs>')
const script = version === 'B' ? fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)) : ruta
const historias = banco.flatMap(t => t.historias)
const salida = await correr(script,historias,{lote:40,paralelo:1})
if (salida.length !== 60 || salida.some((r,i)=>r.length !== historias[i].length || r.some(x=>typeof x!=='string'))) throw Error('Matriz de respuestas incompleta')
writeFileSync(new URL(version+'.json',import.meta.url), JSON.stringify(salida,null,2)+'\n')
