import casos from './historias.mjs'
import {readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const guardar=(n,x)=>writeFileSync(n+'.json',JSON.stringify(x,null,2)+'\n')
const leer=n=>JSON.parse(readFileSync(n+'.json','utf8'))
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[¡!.,“”"«»*]/g,' ').trim().replace(/\s+/g,' ')
const corta=s=>norm(s).replace(/^(?:la respuesta es|es|son|sera|seria|a las|te quedan|te queda|tiene|esta|esta en|se llama|el resultado es)\s+/, (v)=>v==='esta en '?'en ':'')
function acierta(txt,c){
  return typeof txt==='string' && c.admite.map(norm).some(x=>[norm(txt),corta(txt)].includes(x))
}
function evaluar(nombre) {
 const matriz=leer(nombre)
 if(matriz.length!==72) throw Error('número de historias')
 const filas=casos.map((c,i)=>{
   const respuestas=matriz[i]
   if(respuestas.length!==c.turnos.length)throw Error(c.id)
   const final=respuestas.at(-1)
   return {...c,respuestas,final,ok:acierta(final,c),opuesta:acierta(final,casos[i^1])}
 })
 const pares=filas.filter((_,i)=>i%2===0).map((x,k)=>{
   const y=filas[2*k+1]
   return {grupo:x.grupo,tema:x.tema,ambas:x.ok&&y.ok,una:x.ok!==y.ok,distintas:norm(String(x.final))!==norm(String(y.final)),x:x.final,y:y.final}
 })
 guardar(nombre+'-detalle',filas)
 guardar(nombre+'-fallos',filas.filter(x=>!x.ok))
 guardar(nombre+'-pares',pares)
 const resumen=['total','cotidiano','inventado'].map(grupo=>{
   const en=x=>grupo==='total'||x.grupo===grupo
   const f=filas.filter(en),p=pares.filter(en)
   return {grupo,historias:f.length,aciertos:f.filter(x=>x.ok).length,opuestas:f.filter(x=>x.opuesta).length,pares:p.length,ambas:p.filter(x=>x.ambas).length,una:p.filter(x=>x.una).length,distintas:p.filter(x=>x.distintas).length}
 })
 guardar(nombre+'-resumen',resumen)
 console.table(resumen)
 return {filas,pares}
}
const [, , modo, ruta]=process.argv
if(modo==='sellar'){
 for(const [i,c] of casos.entries()) if(c.admite.some(s=>acierta(s,casos[i^1])))throw Error(c.id)
 guardar('entradas',casos)
} else if(['B','A'].includes(modo)) {
 if(modo==='A'&&!ruta)throw Error('Falta la ruta de A')
 const {correr}=await import('../../../Laboratorio60/lotes.mjs')
 const target=modo==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):resolve(ruta)
 const salidas=await correr(target,casos.map(c=>c.turnos),{lote:40,paralelo:1})
 guardar(modo,salidas)
 evaluar(modo)
} else if(modo==='comparar') {
 const a=evaluar('A'),b=evaluar('B')
 const cambios=b.filas.map((x,i)=>({id:x.id,grupo:x.grupo,tema:x.tema,antes:a.filas[i].final,ahora:x.final,okA:a.filas[i].ok,okB:x.ok})).filter(r=>r.antes!==r.ahora)
 const pares=b.pares.filter((x,i)=>x.ambas!==a.pares[i].ambas)
 const r={cambios,pares,mejoran:cambios.filter(x=>x.okB&&!x.okA).length,empeoran:cambios.filter(x=>!x.okB&&x.okA).length}
 guardar('comparacion',r)
 console.log(cambios.length,r.mejoran,r.empeoran,pares.length)
} else if(modo==='evaluar') evaluar(ruta)
else throw Error('Modo')
