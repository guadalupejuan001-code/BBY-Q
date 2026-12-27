import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
execFileSync('sha256sum',['-c','SELLO.sha256'])
const leer=f=>JSON.parse(readFileSync(f+'.json','utf8'))
const casos=leer('reserva')
const datos={}
for(const v of ['A','B']){
 const filas=leer('salidas-'+v)
 assert.equal(filas.length,casos.length*6)
 for(const {id,n,modo,respuestas} of filas){
  const c=casos[id-1]
  assert.equal(id,c.id)
  assert.deepEqual(respuestas.map(p=>p.x),c.consultas.map(([x])=>x))
  const llave=[v,n,modo,id].join('/')
  assert(!datos[llave])
  datos[llave]=respuestas.map((p,i)=>{
   const esperado=c.consultas[i][1],cubre=Number.isFinite(p.valor)
   const exacta=cubre&&p.valor===esperado
   const alta=cubre&&!exacta&&Number.isFinite(p.confianza)&&p.confianza>=0.8
   return {...p,esperado,cubre,exacta,alta}
  })
 }
}
const indicadores=gs=>{
 const xs=gs.flat(),total=xs.length
 const exactas=xs.filter(p=>p.exacta).length,cubiertas=xs.filter(p=>p.cubre).length
 return {total,exactas,cubiertas,porcentajeExactas:+(100*exactas/total).toFixed(2),
 porcentajeCobertura:+(100*cubiertas/total).toFixed(2),grupos:gs.length,completos:gs.filter(g=>g.every(p=>p.exacta)).length,
 erroresAlta:xs.filter(p=>p.alta).length,excepciones:xs.filter(p=>Object.hasOwn(p,'error')).length}
}
function cambios(antes,despues){
 const contar=(a,b)=>a.filter((p,i)=>!p&&b[i]).length
 const det=(a,b)=>({mejoras:contar(a,b),regresiones:contar(b,a)})
 const x=g=>g.map(ps=>ps.every(p=>p.exacta))
 const q=g=>g.flat().map(p=>p.exacta)
 return {consultas:det(q(antes),q(despues)),grupos:det(x(antes),x(despues))}
}
const modos=['transferencia','solo','distractor']
function resumen(cs,n){
 const r={}
 const g=(v,m,d=n)=>cs.map(c=>datos[[v,d,m,c.id].join('/')])
 for(const v of ['A','B']){
  r[v]={}
  for(const m of modos)r[v][m]=indicadores(g(v,m))
  for(const m of modos.slice(1))r[v]['desde_'+m]=cambios(g(v,m),g(v,'transferencia'))
  if(n===64)r[v].desde24=cambios(g(v,'transferencia',24),g(v,'transferencia'))
 }
 r.deAaB=Object.fromEntries(modos.map(m=>[m,cambios(g('A',m),g('B',m))]))
 return r
}
const resultado={}
for(const n of [24,64]){
 const familias=[...new Set(casos.map(c=>c.familia))]
 resultado[n]={global:resumen(casos,n),familias:Object.fromEntries(familias.map(f=>[f,resumen(casos.filter(c=>c.familia===f),n)]))}
 console.log(n,JSON.stringify(resultado[n].global))
}
const fallos=[]
for(const [clave,ps] of Object.entries(datos)){
 const [version,n,modo,id]=clave.split('/')
 for(const p of ps)if(!p.exacta)fallos.push({version,n:+n,modo,id:+id,...p})
}
for(const [nombre,valor] of Object.entries({resultado,fallos}))writeFileSync(nombre+'.json',JSON.stringify(valor,null,1)+'\n')
