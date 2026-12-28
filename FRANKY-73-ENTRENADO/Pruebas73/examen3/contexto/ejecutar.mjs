import {correr} from '../../../Laboratorio60/lotes.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
const nombre=process.argv[2]
const ruta=nombre==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):process.argv[3]
if(!['B','A'].includes(nombre)||!ruta||!isAbsolute(ruta)) throw Error('Uso: node ejecutar.mjs B | A <reverse.mjs absoluto>')
const historias=JSON.parse(readFileSync(new URL('entradas.json',import.meta.url)))
const respuestas=await correr(ruta,historias.map(e=>e.turnos),{lote:40,paralelo:1})
if(respuestas.length!==historias.length) throw Error('Cantidad de historias')
const salida=historias.map(({caso,turnos},i)=>{
 if(respuestas[i].length!==turnos.length||!respuestas[i].every(x=>typeof x==='string'))throw Error('Turnos de '+caso)
 return {caso,respuestas:respuestas[i]}
})
writeFileSync(new URL('salidas-'+nombre+'.json',import.meta.url),JSON.stringify(salida,null,2)+'\n')
