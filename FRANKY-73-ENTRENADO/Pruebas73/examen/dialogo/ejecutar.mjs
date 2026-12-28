import { correr } from '../../../Laboratorio60/lotes.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isAbsolute } from 'node:path'
const [version, base] = process.argv.slice(2)
if (!(version === 'B' || version === 'A' && base && isAbsolute(base))) throw Error('Se espera B o A con ruta absoluta a reverse.mjs')
const ruta = version === 'B' ? fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)) : base
const casos = JSON.parse(readFileSync(new URL('casos.json',import.meta.url)))
const datos = await correr(ruta, casos.map(c=>c.turnos), {lote:40,paralelo:1})
if (datos.length !== casos.length || datos.some((d,i)=>d.length!==casos[i].turnos.length)) throw Error('Matriz inesperada')
writeFileSync(new URL(version+'.json',import.meta.url),JSON.stringify(datos,null,2)+'\n')
