import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {candidata,carpeta,sha} from './examen.mjs'
const leer=f=>JSON.parse(readFileSync(join(carpeta,f),'utf8'))
const medida=()=>({respuestas:0,primero:0,segundo:0,ambos:0,coincidencias:0})
const resultado={base:medida(),nueva:medida(),dialogos:0,preferencia2:{base:0,nueva:0,empate:0},mismaPreferencia:0,lotes:{}}
for(const t of ['platica','escucha','contexto']){
 const primero=leer(t+'/juicio.json'),segundo=leer(t+'/segundaLectura.json')
 assert.equal(primero.length,segundo.length)
 resultado.lotes[t]={base:0,nueva:0,huella:sha(readFileSync(join(carpeta,t,'segundaLectura.json'),'utf8'))}
 for(const a of primero){
  const b=segundo.find(v=>v.id===a.id)
  assert(b&&b.motivo?.trim().length>10&&['X','Y','='].includes(b.ganador))
  const nueva=candidata(t,a.id)
  resultado.dialogos++
  resultado.mismaPreferencia+=Number(a.ganador===b.ganador)
  resultado.preferencia2[b.ganador==='='?'empate':b.ganador===nueva?'nueva':'base']++
  for(const lado of ['X','Y']){
   const k=lado===nueva?'nueva':'base'
   const x=resultado[k]
   assert.equal(b[lado].length,5)
   for(const [i,valor] of a[lado].entries()){
    const v=b[lado][i]
    assert(v===0||v===1)
    x.respuestas++
    x.primero+=valor
    x.segundo+=v
    x.ambos+=valor*v
    x.coincidencias+=Number(valor===v)
    resultado.lotes[t][k]+=v
   }
  }
 }
}
const u=resultado.base,v=resultado.nueva
const n=u.respuestas+v.respuestas
const a=(u.primero+v.primero)/n,b=(u.segundo+v.segundo)/n
const po=(u.coincidencias+v.coincidencias)/n,pe=a*b+(1-a)*(1-b)
resultado.acuerdo=po
resultado.kappa=(po-pe)/(1-pe)
const texto=JSON.stringify(resultado,null,2)+'\n'
const archivo=join(carpeta,'acuerdo.json')
if(process.argv.includes('--verificar'))assert.equal(readFileSync(archivo,'utf8'),texto)
else writeFileSync(archivo,texto)
console.log(texto)
