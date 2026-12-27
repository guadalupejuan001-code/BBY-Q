import {correr} from '../../../Laboratorio60/lotes.mjs'
import {isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import {writeFile} from 'node:fs/promises'
import reserva from './reserva.mjs'
import {evaluar} from './criterios.mjs'
const [version,ruta]=process.argv.slice(2)
if(!['A','B'].includes(version)||version==='A'&&!ruta||ruta&&!isAbsolute(ruta))throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/absoluta/reverse.mjs')
const reverse=ruta??fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url))
const casos=reserva.flatMap(t=>t.historias.map((usuario,i)=>({t,i,usuario})))
const resultados=await correr(reverse,casos.map(c=>c.usuario),{lote:40,paralelo:1})
if(resultados.length!==casos.length)throw Error('Faltan historias')
const detalle=casos.map(({t,i,usuario},j)=>{
 const respuestas=resultados[j]
 if(respuestas.length!==usuario.length)throw Error('Faltan turnos de '+t.id)
 const [acierto,motivo]=evaluar(t,i,respuestas.at(-1))
 return {id:t.id,forma:['directa','reformulada','incompleta'][i],oraculo:i===2?t.falta:t.meta,usuario,respuestas,acierto,motivo}
})
const guardar=(file,data)=>writeFile(new URL(file,import.meta.url),JSON.stringify(data,null,2)+'\n')
await guardar(version+'.json',detalle)
await guardar('fallos-'+version+'.json',detalle.filter(x=>!x.acierto))
console.log(version,detalle.filter(x=>x.acierto).length,'/',detalle.length)
