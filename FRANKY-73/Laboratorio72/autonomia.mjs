// Estudio de desarrollo. Las etiquetas se calculan por primera vez tras
// recoger los pronósticos sobre la intersección de puntos sin consultar.
import {spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {crearGenesis72,validarPerfil72} from '../codigo37/app/genesis72.mjs'
import {aplicar72} from '../codigo37/app/agenda72.mjs'
import {revelar72,opciones72} from '../codigo37/app/sondas72.mjs'
import assert from 'node:assert/strict'
const archivo=fileURLToPath(import.meta.url)
function proceso(tarea){
 const r=spawnSync(process.execPath,[archivo,'--aislado'],{input:JSON.stringify(tarea),encoding:'utf8',maxBuffer:12000000,timeout:120000})
 assert.equal(r.status,0,r.stderr)
 return JSON.parse(r.stdout)
}
if(process.argv[2]==='--aislado'){
 const {tipo,lotes}=JSON.parse(readFileSync(0,'utf8'))
 const salida=[]
 for(const {p,semilla,xs} of lotes){
  validarPerfil72(p)
  if(tipo==='medir'){
   const m=crearGenesis72(p,()=>{})
   if(!p.genesis72)await m.turno('/sonda72 serie '+semilla)
   await m.turno('/investiga72 6')
   salida.push(p)
  }else{
   salida.push(xs.map(x=>{
    const {valor,confianza}=aplicar72(p,'serie',x)
    return [x,valor,confianza]
   }))
  }
 }
 console.log(JSON.stringify(salida))
}else{
 const cantidad=64,semillas=Array.from({length:cantidad},(_,i)=>70801+i*5303)
 const lotes=semillas.map(semilla=>({semilla,p:{}}))
 const historial=[]
 for(let i=0;i<3;i++){
  const perfiles=proceso({tipo:'medir',lotes})
  for(const [j,p] of perfiles.entries()){
   lotes[j].p=p
   assert.equal(p.genesis72.conceptos[0].datos.length,(i+1)*6)
  }
  historial.push(perfiles)
 }
 const ocultas=lotes.map(({p})=>{
  const c=p.genesis72.conceptos[0],xs=opciones72(c.fuente).filter(x=>!c.datos.some(t=>t[0]===x))
  assert.equal(xs.length,23)
  return xs
 })
 const pronosticos=historial.map(etapa=>proceso({tipo:'predecir',lotes:etapa.map((p,j)=>({p,xs:ocultas[j]}))}))
 const estados=pronosticos.map((a,i)=>({mediciones:(i+1)*6,n:0,aciertos:0,fallos:0,altos:0,abstenciones:0,completas:0}))
 const ensayos=lotes.map(({semilla,p},j)=>{
  const c=p.genesis72.conceptos[0],reservas=ocultas[j].map(x=>[x,revelar72(c.fuente,x)])
  const etapas=pronosticos.map((a,i)=>{
   const r=estados[i],resultado=a[j]
   let exactas=0
   for(const [k,[x,v,confianza]] of resultado.entries()){
    assert.equal(reservas[k][0],x)
    r.n++
    if(v===null)r.abstenciones++
    else if(v===reservas[k][1]){r.aciertos++;exactas++}
    else{r.fallos++;if(confianza>=.8)r.altos++}
   }
   if(exactas===resultado.length)r.completas++
   return resultado
  })
  return {semilla,receta:c.fuente.receta,observaciones:c.datos,reservas,etapas}
 })
 const unicas=new Set(lotes.map(x=>x.p.genesis72.conceptos[0].fuente.id)).size
 const salidas=new Set(ensayos.map(e=>JSON.stringify([...e.observaciones,...e.reservas].sort((a,b)=>a[0]-b[0])))).size
 console.log(JSON.stringify({cantidad,unicas,salidas,estados,ensayos}))
}
