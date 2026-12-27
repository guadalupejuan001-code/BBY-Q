import { correr } from '../../../Laboratorio60/lotes.mjs'
import { historias } from './casos.mjs'
import { fileURLToPath } from 'node:url'
import { isAbsolute } from 'node:path'
import { writeFileSync } from 'node:fs'
const [v, ruta] = process.argv.slice(2)
if (v !== 'B' && !(v === 'A' && ruta && isAbsolute(ruta))) throw new Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/a/reverse.mjs')
const motor = v === 'A' ? ruta : fileURLToPath(new URL('../../../codigo37/app/reverse.mjs', import.meta.url))
const r = await correr(motor, historias, { lote:40, paralelo:1 })
if (!Array.isArray(r) || r.length !== historias.length || r.some((fila,i) => !Array.isArray(fila) || fila.length !== historias[i].length || fila.some(x=>typeof x !== 'string'))) throw new Error('Salida incompleta')
writeFileSync(new URL(v+'.json', import.meta.url), JSON.stringify(r,null,2)+'\n')
