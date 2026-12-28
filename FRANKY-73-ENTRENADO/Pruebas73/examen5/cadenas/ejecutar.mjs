import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import {correr} from '../../../Laboratorio60/lotes.mjs'
import {leer,guardar,evaluar} from './evaluar.mjs'
const [motor,ruta]=process.argv.slice(2)
if(!(motor==='B'&&!ruta||motor==='A'&&ruta&&isAbsolute(ruta)))throw Error('Argumentos incorrectos')
const entradas=leer('entradas'),oraculos=leer('oraculos')
const salidas=await correr(motor==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):ruta,entradas.map(x=>x.turnos),{lote:40,paralelo:1})
if(salidas.length!==entradas.length)throw Error('Filas')
const datos=entradas.map(({id,turnos},i)=>{
 const respuestas=salidas[i]
 if(turnos.length!==respuestas.length||respuestas.some(s=>typeof s!=='string'))throw Error('Desajuste '+id)
 return {id,respuestas,...evaluar(respuestas.at(-1),oraculos[i])}
})
guardar(motor,datos)
guardar('fallos'+motor,datos.filter(x=>!x.ok).map(({id,respuestas,clase})=>({id,ultima:respuestas.at(-1),clase})))
console.log(motor,datos.filter(x=>x.ok).length)
