import {correr} from '../../../Laboratorio60/lotes.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
const local=f=>new URL(f,import.meta.url)
const [motor,externo]=process.argv.slice(2)
if (!(motor==='A'&&externo&&isAbsolute(externo)||motor==='B'&&!externo)) throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/a/reverse.mjs')
const ruta=motor==='B'?fileURLToPath(local('../../../codigo37/app/reverse.mjs')):externo
const historias=JSON.parse(readFileSync(local('historias.json'),'utf8'))
const respuestas=await correr(ruta,historias.map(h=>h.turnos),{lote:40,paralelo:1})
if(respuestas.length!==historias.length) throw Error('Número de historias incorrecto')
const datos=historias.map(({id,turnos},i)=>{
 const r=respuestas[i]
 if(!Array.isArray(r)||r.length!==turnos.length||!r.every(s=>typeof s==='string'))throw Error('Matriz incorrecta en '+id)
 return {id,respuestas:r}
})
writeFileSync(local(motor+'.json'),JSON.stringify(datos,null,2)+'\n')
