import {readFileSync,writeFileSync} from 'node:fs'
import {isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import {correr} from '../../../Laboratorio60/lotes.mjs'
const [version,ruta] = process.argv.slice(2)
if(!(version==='B' && !ruta || version==='A' && ruta && isAbsolute(ruta))) throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/a/reverse.mjs')
const f=n=>new URL(n,import.meta.url)
const historias=JSON.parse(readFileSync(f('textos.json'),'utf8'))
const reverse=version==='B'?fileURLToPath(f('../../../codigo37/app/reverse.mjs')):ruta
const respuestas=await correr(reverse,historias.map(h=>h.turnos),{lote:40,paralelo:1})
if(respuestas.length!==historias.length)throw Error('Número de historias distinto al previsto.')
const lista=historias.map(({clave,turnos},i)=>{
  const r=respuestas[i]
  if(!Array.isArray(r)||r.length!==turnos.length||r.some(x=>typeof x!=='string'))throw Error('Formato inesperado '+clave+': '+JSON.stringify(r).slice(0,220))
  return {clave,respuestas:r}
})
writeFileSync(f(version+'.json'),JSON.stringify(lista,null,2)+'\n')
console.log(version,lista.length)
