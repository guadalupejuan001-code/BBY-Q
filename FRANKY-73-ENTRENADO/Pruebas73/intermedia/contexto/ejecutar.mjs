import {correr} from '../../../Laboratorio60/lotes.mjs'
import {reserva} from './reserva.mjs'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import {isAbsolute} from 'node:path'
const [, , version, ruta] = process.argv
if (!(version === 'B' || (version === 'A' && ruta && isAbsolute(ruta)))) throw Error('Usa B o A con ruta absoluta')
const objetivo = version === 'B' ? fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)) : ruta
const historias = reserva.flatMap(caso=>caso.slice(5))
if (reserva.length !== 20 || historias.length !== 60 || historias.some(h=>h.length<2||h.length>5)) throw Error('Reserva incompleta')
const salidas = await correr(objetivo,historias,{lote:40,paralelo:1})
if (salidas.length !== historias.length || salidas.some((r,i)=>r.length!==historias[i].length||r.some(t=>typeof t!=='string'))) throw Error('Matriz inválida')
writeFileSync(new URL(version+'.json', import.meta.url), JSON.stringify(salidas,null,2)+'\n')
