import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const leer=nombre=>JSON.parse(readFileSync(new URL(nombre+'.json',import.meta.url)))
const guardar=(nombre,obj)=>writeFileSync(new URL(nombre+'.json',import.meta.url),JSON.stringify(obj,null,1)+'\n')
const datos=leer('datos')
const principales=datos.filter(d=>d.nivel)
const protocolos=['inicial','guiado','azar']
const alta=c=>typeof c==='number'?c>=0.80&&c<=1:['alta','alto','high'].includes(String(c).toLowerCase())
function contar(filas){
 const contarSi=f=>filas.filter(f).length
 const n=filas.length
 const aciertos=contarSi(r=>r.veredicto==='acierto')
 const errores=contarSi(r=>r.veredicto==='error')
 const abstenciones=contarSi(r=>r.veredicto==='abstención')
 const confianzaAlta=contarSi(r=>alta(r.confianza)&&r.valor!==null)
 const erroresAlta=contarSi(r=>alta(r.confianza)&&r.veredicto==='error')
 const ids=new Set(filas.map(r=>r.id))
 const completas=[...ids].filter(id=>filas.every(r=>r.id!==id||r.veredicto==='acierto'))
 return {n,aciertos,errores,abstenciones,confianzaAlta,erroresAlta,
   exactitud:aciertos/n,cobertura:(aciertos+errores)/n,
   precision:aciertos+errores?aciertos/(aciertos+errores):null,
   leyes:ids.size,leyesCompletas:completas.length}
}
function agrupar(filas,campo){
 return Object.fromEntries([...new Set(filas.map(f=>f[campo]))].map(k=>[k,contar(filas.filter(r=>r[campo]===k))]))
}
function extraer(version){
 const salida=leer(version), fallos=[], controles=[]
 assert.deepEqual(salida.map(x=>x.id),datos.map(x=>x.id))
 const indicadores={}
 for(const protocolo of protocolos){
  const filas=[]
  for(const [j,d] of datos.entries()){
   const pred=salida[j][protocolo]
   assert.equal(pred.length,24)
   const detalle=pred.map((p,i)=>{
    const fila=d.prueba[i],esperado=fila.at(-1)
    const veredicto=esperado===null?'indeterminado':p.valor===null?'abstención':p.valor===esperado?'acierto':'error'
    return {id:d.id,familia:d.familia,nivel:d.nivel,protocolo,
      zona:d.nivel?(i<12?'interior':'exterior'):'control',
      x:fila.slice(0,-1),esperado,...p,veredicto}
   })
   if(!d.nivel){
    controles.push({id:d.id,protocolo,decidibles:contar(detalle.filter(f=>f.esperado!==null)),
     contradiccion:detalle.find(f=>f.esperado===null)??null})
    continue
   }
   filas.push(...detalle)
   fallos.push(...detalle.filter(f=>f.veredicto!=='acierto'))
  }
  assert.equal(filas.length,1008)
  indicadores[protocolo]={
    total:contar(filas),zonas:agrupar(filas,'zona'),familias:agrupar(filas,'familia'),
    dificultad:agrupar(filas,'nivel'),porLey:agrupar(filas,'id'),
    completas:Object.entries(agrupar(filas,'id')).filter(([,v])=>v.leyesCompletas).map(([k])=>k)
  }
 }
 const pasos=salida.filter(r=>principales.some(c=>c.id===r.id)).flatMap(s=>s.pasos)
 guardar('fallos'+version,fallos)
 return {...indicadores,sondeos:{
  propuestos:pasos.filter(p=>p.motivo==='elegido').length,
  sinPropuesta:pasos.filter(p=>p.motivo==='sin propuesta').length,
  invalidos:pasos.filter(p=>p.motivo==='inválido').length},
  excepciones:salida.flatMap(s=>s.incidencias.map(e=>({id:s.id,...e}))),controles}
}
const B=extraer('B'),A=extraer('A')
function restar(x,y){
 const mas=[],menos=[]
 for(const {id} of principales){
  const delta=x.porLey[id].aciertos-y.porLey[id].aciertos
  if(delta>0)mas.push({id,delta})
  if(delta<0)menos.push({id,delta})
 }
 const totales=Object.fromEntries(['aciertos','errores','abstenciones','erroresAlta','leyesCompletas'].map(k=>[k,x.total[k]-y.total[k]]))
 return {totales,mas,menos,iguales:42-mas.length-menos.length}
}
const diferencias={
 BmenosA:Object.fromEntries(protocolos.map(p=>[p,restar(B[p],A[p])])),
 guiadoMenosAzar:{B:restar(B.guiado,B.azar),A:restar(A.guiado,A.azar)},
 guiadoMenosInicial:{B:restar(B.guiado,B.inicial),A:restar(A.guiado,A.inicial)}
}
guardar('comparacion',{B,A,diferencias})
for(const [v,r] of Object.entries({B,A})){
 console.log(v,r.sondeos)
 for(const p of protocolos)console.log(p,r[p].total,r[p].completas)
}
