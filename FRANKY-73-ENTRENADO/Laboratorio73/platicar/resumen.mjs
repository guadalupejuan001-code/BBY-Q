// Cálculo posterior a la adjudicación. No usa el motor ni reinterpreta notas.
import {entrada,leer,sha,candidata,carpeta} from './examen.mjs'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const temas=['platica','escucha','contexto']
const conteo=()=>({dialogos:0,turnos:0,antes:0,ahora:0,soloAntes:0,soloAhora:0,ambas:0,ninguna:0,
 completosAntes:0,completosAhora:0,ganaAntes:0,ganaAhora:0,empates:0,abrenAntes:0,abrenAhora:0})
const posiciones=Array.from({length:5},()=>({base:0,actual:0,total:0}))
const total=conteo(),lotes={},vistos=new Set(),huellas={}
for(const tema of temas){
 const {dir,g}=entrada(tema),t=conteo()
 const archivos=['guiones.json','criterio.md','pares.json','juicio.json']
 huellas[tema]=Object.fromEntries(archivos.map(a=>[a,sha(leer(join(dir,a)))]))
 const r=JSON.parse(leer(join(dir,'pares.json'))),j=JSON.parse(leer(join(dir,'juicio.json')))
 assert.equal(r.length,g.length)
 assert.equal(j.length,r.length)
 const detalle=[]
 for(const [i,p] of r.entries()){
  const k=i+1
  assert.equal(p.id,k)
  const v=j.find(x=>x.id===k)
  assert(v&&['X','Y','='].includes(v.ganador)&&typeof v.motivo==='string'&&v.motivo.trim().length>10)
  const nueva=candidata(tema,k),anterior=nueva==='X'?'Y':'X'
  assert.deepEqual(p.turnos,g[i])
  assert(!vistos.has(JSON.stringify(p.turnos)))
  vistos.add(JSON.stringify(p.turnos))
  for(const etiqueta of ['X','Y']){
   assert.equal(p[etiqueta].length,p.turnos.length)
   assert.equal(v[etiqueta].length,p.turnos.length)
   assert(p[etiqueta].every(x=>typeof x==='string'))
   assert(v[etiqueta].every(x=>[0,1].includes(x)))
  }
  const actuales=v[nueva],previas=v[anterior]
  t.dialogos++
  t.turnos+=p.turnos.length
  t.abrenAntes+=previas[0]
  t.abrenAhora+=actuales[0]
  t.completosAhora+=Number(actuales.every(Boolean))
  t.completosAntes+=Number(previas.every(Boolean))
  t[v.ganador==='='?'empates':v.ganador===nueva?'ganaAhora':'ganaAntes']++
  for(const [z,b] of actuales.entries()){
   const a=previas[z]
   const punto=posiciones[z]
   punto.base+=a
   punto.actual+=b
   punto.total++
   t.antes+=a
   t.ahora+=b
   t[a?b?'ambas':'soloAntes':b?'soloAhora':'ninguna']++
  }
  detalle.push({id:k,actual:nueva,ganador:v.ganador==='='?'empate':v.ganador===nueva?'actual':'anterior',
   turnos:p.turnos.length,antes:previas.reduce((a,b)=>a+b),ahora:actuales.reduce((a,b)=>a+b)})
 }
 for(const k of Object.keys(t))total[k]+=t[k]
 lotes[tema]={cuenta:t,detalle}
}
assert.equal(total.turnos,total.soloAntes+total.soloAhora+total.ambas+total.ninguna)
assert.equal(total.dialogos,total.ganaAntes+total.ganaAhora+total.empates)
const json=JSON.stringify({total,posiciones,lotes,huellas},null,2)+'\n'
const ruta=join(carpeta,'resumen.json')
if(process.argv.includes('--verificar'))assert.equal(leer(ruta),json)
else writeFileSync(ruta,json)
console.log(JSON.stringify(total))
for(const k of temas)console.log(k,JSON.stringify(lotes[k].cuenta))
