import { correr } from '../../../Laboratorio60/lotes.mjs'
import { fileURLToPath } from 'node:url'
import { isAbsolute } from 'node:path'
import { writeFileSync } from 'node:fs'
import { evaluar } from './evaluar.mjs'
import panel from './panel.mjs'
const [v, ruta]=process.argv.slice(2)
if(!['A','B'].includes(v) || (ruta && !isAbsolute(ruta)) || (v==='A'&&!ruta)) throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/absoluta/reverse.mjs')
const reverse=ruta??fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url))
const salidas=await correr(reverse,panel.map(h=>h.turnos),{lote:40,paralelo:1})
if (salidas.length!==panel.length) throw Error('Lote incompleto')
const resultados=panel.map((h,i)=>{
  const respuestas=salidas[i]
  if(!Array.isArray(respuestas) || respuestas.length!==h.turnos.length) throw Error('Turnos incompletos '+h.id)
  const nota=evaluar(h,respuestas.at(-1))
  return {...h,respuestas,nota}
})
const guardar=(archivo,datos)=>writeFileSync(new URL(archivo,import.meta.url),JSON.stringify(datos,null,2)+'\n')
guardar(v+'.json',resultados)
const fallos=resultados.filter(r=>r.nota!=='acierto')
guardar('fallos-'+v+'.json',fallos)
console.log(v,'historias',resultados.length-fallos.length,'/',resultados.length,'pares',resultados.filter((r,i)=>i%2===0&&r.nota==='acierto'&&resultados[i+1].nota==='acierto').length,'/ 36')
