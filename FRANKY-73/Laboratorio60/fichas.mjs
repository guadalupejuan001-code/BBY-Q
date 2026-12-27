// Regresión de acceso a la misma información. No es una prueba de comprensión inédita.
import {correr} from './lotes.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const app=resolve(process.argv[2]||'codigo37/app')
const cargar=s=>import(pathToFileURL(resolve(app,s+'.mjs')))
const {catalogo59}=await cargar('ciencias59')
const {normal59,areas59,terminos59}=await cargar('indice59')
const i=catalogo59(),equiv=new Map()
for(const f of i.porId.values()){
 const k=normal59(f.nombre)
 if(!equiv.has(k))equiv.set(k,[])
 equiv.get(k).push(f)
}
const casos=[]
for(const [titulo,alternas] of equiv){
 const f=alternas[0]
 const todas=campo=>[...new Set(alternas.map(x=>x[campo]).filter(Boolean))]
 const vecino=i.vecinos(f).find(x=>normal59(x.nombre)!==titulo)
 const marco=areas59[f.area]
 const turnos=['¿Qué es '+f.nombre+'?', '¿Me das un ejemplo?', '¿Y cuándo deja de servir?', '/fuente59',
 '¿Cómo se conecta eso con '+vecino.nombre+'?', '/nuevo',
 'Estoy estudiando '+marco+', ¿qué significa '+f.nombre+'?', '/nuevo']
 // La pista es un conjunto de palabras de una ficha sin su título. Esta prueba mide recuperación textual.
 const ban=new Set(terminos59(f.nombre))
 const palabras=new Map()
 for(const palabra of f.explicacion.match(/\p{L}+/gu)||[]){
  const t=terminos59(palabra)[0]
  if(t&&t.length>=3&&!ban.has(t)&&!palabras.has(t))palabras.set(t,palabra.toLowerCase())
 }
 const pista=[...palabras.values()].slice(0,9)
 turnos.push('¿Qué concepto describen estas pistas? '+pista.join(', '))
 casos.push({titulo,area:f.area,turnos,ids:todas('id'),vecino:vecino.nombre,pista,alternas})
}
const entrada=resolve(app,'reverse.mjs')
const resultados=await correr(entrada,casos.map(c=>c.turnos))
for(const [j,c] of casos.entries()){
 const r=resultados[j],x=c.alternas
 const coincide=(k,s)=>x.some(f=>s.includes(f[k]))
 const ficha=s=>coincide('explicacion',s)
 const nx=normal59(r[4]),textos=x.flatMap(f=>i.vecinos(f).filter(u=>u.nombre===c.vecino).map(u=>i.camino(f,u,1)[0]?.texto).filter(Boolean))
 const directa=textos.some(t=>r[4].includes(t))
 const reconoce=(s,t)=>(' '+normal59(s)+' ').includes(' '+normal59(t)+' ')
 c.ok={titulo:ficha(r[0]),ejemplo:coincide('ejemplo',r[1]),limite:coincide('limite',r[2]),fuente:coincide('fuente',r[3]),relacion:directa||(reconoce(nx,c.titulo)&&reconoce(nx,c.vecino)&&!/no encontre|ninguna ruta/.test(nx)),marco:ficha(r[6]),pistas:reconoce(r[8].split(/[·\n]/)[0],c.titulo)}
 c.ok.cuatro=['titulo','ejemplo','limite','fuente'].every(k=>c.ok[k])
 c.respuestas=r
 delete c.alternas
}
const contar=a=>Object.fromEntries([['total',a.length],...Object.keys(casos[0].ok).map(k=>[k,a.filter(c=>c.ok[k]).length])])
const resumen=contar(casos)
console.error(JSON.stringify(resumen))
console.log(JSON.stringify({motor:createHash('sha256').update(readFileSync(entrada)).digest('hex'),resumen,areas:Object.fromEntries(Object.keys(areas59).map(k=>[k,contar(casos.filter(c=>c.area===k))])),casos},null,1))
