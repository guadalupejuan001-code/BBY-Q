import {correr} from '../../../Laboratorio60/lotes.mjs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {historias} from './casos.mjs'
const alternativa=process.argv[2]
const version=alternativa?'A':'B'
const ruta=alternativa?resolve(alternativa):fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url))
const respuestas=await correr(ruta,historias.map(x=>x.turnos),{lote:40,paralelo:1})
writeFileSync(new URL(version+'.json',import.meta.url),JSON.stringify(respuestas,null,2)+'\n')
