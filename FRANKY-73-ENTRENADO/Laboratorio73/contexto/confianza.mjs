// Diagnóstico a posteriori. Se reutilizan las notas de los jueces, sin
// intentar leer la confianza de un texto que otro lector haya sustituido.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {restaurar73,raiz} from '../restaurar.mjs'
const base=join(raiz,'Pruebas73/examen5')
const leer=f=>JSON.parse(readFileSync(join(base,f+'.json')))
const t=leer('cadenas/entradas')
const c=restaurar73('hilo')
const datos={}
try{
 for(const version of ['A','B']){
  const {crearGenesis72}=await import(join(version==='A'?c.original:c.actual,'codigo37/app/genesis72.mjs'))
  const g=crearGenesis72({},()=>{})
  datos[version]={}
  const notas=leer('duda/notas'+version)
  const entradas=leer('duda/entradas')
  const duda=leer('duda/salidas'+version).flatMap((respuestas,i)=>{
   const n=notas[Math.floor(i/3)],tipo=['primera','segunda','abstencion'][i%3]
   const turno=entradas[i],id=n.id+'-'+tipo
   if(i%3!==2)return [{id,turnos:turno,respuestas,ok:n[tipo]}]
   return [{id,turnos:turno.slice(0,-2),respuestas:respuestas.slice(0,-2),ok:n[tipo]},
    {id:n.id+'-recuperacion',turnos:turno,respuestas,ok:n.recuperacion}]
  })
  for(const panel of ['libre','cadenas','duda']){
   const libre=panel==='libre'
   const filas=panel==='duda'?duda:leer(panel+'/'+(libre?'salidas-':'')+version)
   const d=datos[version][panel]={total:filas.length,comparables:0,conValor:0,alta:0,erroresAlta:0,filas:[]}
   for(const [i,f] of filas.entries()){
    const id=f.id+(libre?'-'+f.clase:'')
    if(panel==='cadenas'&&f.id!==t[i].id)throw Error('Orden de las entradas')
    const turnos=f.turnos??t[i].turnos
    g.borrar()
    let ultima
    for(const s of turnos)ultima=await g.turno(s)
    const r=g.detalle()
    if(ultima==null||ultima.trim()!==f.respuestas.at(-1)?.trim()||!Number.isFinite(r?.confianza))continue
    d.comparables++
    if(r.valor==null)continue
    d.conValor++
    const ok=libre?f.acierto:f.ok
    if(typeof ok!=='boolean')throw Error(id)
    if(r.confianza>=.8){
     d.alta++
     if(!ok)d.erroresAlta++
    }
    d.filas.push({id,valor:r.valor,confianza:r.confianza,ok})
   }
  }
 }
 c.verificar()
 console.log(JSON.stringify(datos,null,2))
}finally{c.limpiar()}
