import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {bloques,retos}=JSON.parse(readFileSync('reserva.json'))
const leer=lado=>{
 const filas=readFileSync(lado+'.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s))
 assert.deepEqual(filas.map(f=>f.id),[...bloques,...retos].map(b=>b.id))
 return Object.fromEntries(filas.map(f=>[f.id,f]))
}
const dato={A:leer('A'),B:leer('B')}
const brazos=['transferencia','solo','distractor']
const num=p=>Number.isFinite(p?.valor)
const bien=(p,y)=>Number(num(p)&&p.valor===y)
const cauto=p=>!!p&&!p.error&&(p.valor===null||num(p)&&Number.isFinite(p.confianza)&&p.confianza<.8)
const incidencias=[]
function contar(lado,brazo,sub,indices){
 let n=0,aciertos=0,cubiertas=0,completos=0,erroresAltos=0,fallosAPI=0
 for(const b of sub){
   let ok=true
   const fila=dato[lado][b.id][brazo]
   assert.equal(fila.length,b.preguntas.length)
   for(const i of indices){
    const [x,y]=b.preguntas[i],pred=fila[i]
    n++; cubiertas+=+num(pred)
    if(bien(pred,y))aciertos++
    else{
      ok=false
      if(pred?.error)fallosAPI++
      if(num(pred)&&pred.confianza>=.8)erroresAltos++
      if(sub===bloques&&indices.length===12)incidencias.push({lado,brazo,id:b.id,x,y,pred})
    }
   }
   completos+=+ok
 }
 return {n,aciertos,cubiertas,erroresAltos,fallosAPI,bloques:sub.length,completos}
}
function contraste(l1,b1,l0,b0,sub){
 let ganancias=0,perdidas=0,suben=0,bajan=0
 for(const b of sub){
   let saldo=0
   b.preguntas.forEach(([,y],i)=>{
    const delta=bien(dato[l1][b.id][b1][i],y)-bien(dato[l0][b.id][b0][i],y)
    saldo+=delta; ganancias+=+(delta>0); perdidas+=+(delta<0)
   })
   suben+=+(saldo>0); bajan+=+(saldo<0)
 }
 return {ganancias,perdidas,neto:ganancias-perdidas,suben,bajan}
}
const tabla={}
function grupo(nombre,sub,indices=Array.from({length:12},(_,i)=>i)){
 const res=tabla[nombre]={}
 for(const lado of ['A','B']){
  const r=res[lado]={}
  for(const brazo of brazos)r[brazo]=contar(lado,brazo,sub,indices)
  if(indices.length===12)for(const brazo of brazos.slice(1))r['contra_'+brazo]=contraste(lado,'transferencia',lado,brazo,sub)
 }
 if(indices.length===12)res.B_contra_A=Object.fromEntries(brazos.map(b=>[b,contraste('B',b,'A',b,sub)]))
}
grupo('total',bloques)
for(const campo of ['tipo','modo','familia'])for(const v of new Set(bloques.map(b=>b[campo])))grupo(v,bloques.filter(b=>b[campo]===v))
grupo('cercano',bloques,[0,1,2,3,4,5]); grupo('lejano',bloques,[6,7,8,9,10,11])
const experimentos={}
for(const lado of ['A','B']){
 const datos=retos.map(({id,opciones})=>{
  const {propuesta,previas,ramas}=dato[lado][id]
  const es=opciones.map(([x,y,z],i)=>({x,y,z,i})).filter(u=>u.y!==u.z)
  const separa=es.some(u=>u.x===propuesta),validas=es.filter(u=>u.x!==propuesta)
  const prudentes=es.filter(u=>cauto(previas[u.i])).length
  let antes=0,despues=0,ganancias=0,perdidas=0,dobles=0
  if(separa)for(const {y,z,i} of validas){
   let cuenta=0
   for(const [j,v] of [y,z].entries()){
    const a=bien(previas[i],v),b=bien(ramas[j][i],v)
    antes+=a; despues+=b; cuenta+=b; ganancias+=+(b>a); perdidas+=+(a>b)
   }
   dobles+=+(cuenta===2)
  }
  return {id,propuesta,valida:+(ramas.length===2),separa:+separa,probAzar:es.length/6,
   contrastes:es.length,prudentes,cautoEnTodas:+(prudentes===es.length),n:separa?2*validas.length:0,
   antes,despues,ganancias,perdidas,dobles,mejora:+(despues>antes),domina:+(separa&&dobles===validas.length)}
 })
 const suma={retos:datos.length}
 for(const k of Object.keys(datos[0]).slice(2))suma[k]=datos.reduce((n,o)=>n+o[k],0)
 experimentos[lado]={suma,datos}
}
writeFileSync('comparacion.json',JSON.stringify({tabla,experimentos},null,2)+'\n')
writeFileSync('fallos.jsonl',incidencias.map(f=>JSON.stringify(f)).join('\n')+'\n')
console.log(JSON.stringify({total:tabla.total,A:experimentos.A.suma,B:experimentos.B.suma},null,2))
