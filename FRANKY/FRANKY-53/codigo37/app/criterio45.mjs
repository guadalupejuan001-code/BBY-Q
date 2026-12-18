// La política solo recibe el prefijo observado. La referencia futura se usa
// después de que todos los candidatos hayan fijado una predicción.
import {evaluar44,cortes44} from './ruido44.mjs'
export const politicas45=Object.freeze({
 inmediato:'Primer control concluyente',
 confirmar:'Dos controles concordantes',
 diferir:'Esperar al menos 48 rondas',
 triple:'Tres controles concordantes',
 completo:'Observar hasta la ronda 96'
})
const firma=r=>r.estado==='resuelto'&&!r.provisional?r.pares.map(p=>p.signo).join(','):null
function aprobar(k,serie){
 const ultimo=serie.at(-1)
 if(!ultimo||!firma(ultimo))return false
 if(k==='completo')return ultimo.corte===96
 if(k==='diferir')return ultimo.corte>=48
 const veces={inmediato:1,confirmar:2,triple:3}[k]
 return serie.length>=veces&&serie.slice(-veces).every(x=>firma(x)===firma(ultimo))
}
export function revisar45(t,r){
 const k=t.politica45||'inmediato'
 if(k==='inmediato'||r.estado!=='resuelto')return null
 const historia=cortes44.filter(c=>c<r.corte).map(c=>evaluar44(t.factores.length,t.filas.slice(0,c).map(f=>f.slice(1)),t.margen))
 if(aprobar(k,[...historia,r]))return null
 const siguiente=cortes44.find(c=>c>r.rondas)
 return 'Segundo orden · '+politicas45[k]+'. El primer análisis ya clasificó las comparaciones. '+
  (siguiente?'Aún no doy por cerrado el ensayo. Próximo control en la ronda '+siguiente+'.':'Se agotaron las 96 rondas sin la confirmación exigida. Me abstengo.')
}
export function registro45(n,filas,margen){
 if(filas.length!==96)throw Error('La evaluación retrospectiva necesita 96 rondas.')
 const historia=cortes44.map(c=>evaluar44(n,filas.slice(0,c),margen))
 return Object.fromEntries(Object.keys(politicas45).map(k=>{
  for(const [i,r] of historia.entries()){
   if(r.alerta)return [k,{rondas:r.corte,decision:null}]
   if(aprobar(k,historia.slice(0,i+1)))return [k,{rondas:r.corte,decision:firma(r)}]
  }
  return [k,{rondas:96,decision:null}]
 }))
}
// Referencia independiente del contraste de signos. Cada arista debe tener
// una clase con mayoría estricta en las nuevas rondas. Un empate se explicita.
export function referencia45(n,filas,m){
 if(!Number.isInteger(n)||n<2||n>5||!Number.isFinite(m)||m<0||!Array.isArray(filas)||filas.length<24||
  filas.some(f=>!Array.isArray(f)||f.length!==1<<n||!f.every(Number.isFinite)))throw Error('Referencia incompleta.')
 const resultado=[]
 for(let i=n-1;i>=0;i--)for(let a=0;a<(1<<n);a++)if(!(a&(1<<i))){
  const cuenta=[0,0,0]
  for(const f of filas){
   const x=f[a],y=f[a|(1<<i)],d=y-x
   const borde=m+4*Number.EPSILON*Math.max(Math.abs(x),Math.abs(y),m)
   cuenta[d< -borde?0:d>borde?2:1]++
  }
  const h=cuenta.findIndex(x=>2*x>filas.length)
  if(h<0)return null
  resultado.push(h-1)
 }
 return resultado.join(',')
}
export function puntuacion45(casos){
 if(!casos.length)throw Error('Falta evidencia.')
 return Object.fromEntries(Object.keys(politicas45).map(k=>{
  let aciertos=0,errores=0,abstenciones=0,rondas=0,indeterminadas=0
  for(const {predicciones,referencia} of casos){
   const p=predicciones[k]
   rondas+=p.rondas
   if(referencia===null)indeterminadas++
   if(p.decision===null)abstenciones++
   else if(referencia!==null&&p.decision===referencia)aciertos++
   else errores++ // tampoco se da crédito a una afirmación sin referencia estable
  }
  const total=casos.length
  return [k,{total,aciertos,errores,abstenciones,indeterminadas,rondas,
   media:+(rondas/total).toFixed(2),coste:+((10*errores+abstenciones+rondas/120)/total).toFixed(5)}]
 }))
}
export function elegir45(a,b,actual='inmediato'){
 if(!Object.hasOwn(politicas45,actual))throw Error('Política desconocida.')
 const candidato=Object.keys(politicas45).reduce((x,y)=>a[x].coste<=a[y].coste?x:y,actual)
 const x=b[candidato],y=b[actual]
 const acepta=candidato!==actual&&Math.min(a[candidato].total,x.total)>=48&&
  x.coste<y.coste&&x.errores<=y.errores&&x.aciertos>=.85*y.aciertos
 return {actual,candidato,elegido:acepta?candidato:actual,acepta}
}
function generador(semilla){
 let z=semilla>>>0
 return ()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296}
}
export function simular45(semilla,cantidad,entorno='mixto',detalle=false){
 if(!Number.isInteger(cantidad)||cantidad<1||cantidad>2048||!['mixto','estable','tardio'].includes(entorno))throw Error('Banco no válido.')
 const azar=generador(semilla),entero=n=>Math.floor(azar()*n)
 const casos=[]
 for(let j=0;j<cantidad;j++){
  const n=azar()<.85?2:3,ancho=1<<n,signo=()=>azar()<.5?-1:1
  const base=Array.from({length:n},()=>azar()<.22?0:signo()*(10+entero(8)))
  const interaccion=azar()<.24?signo()*29:0
  const cambio=entorno!=='estable'&&azar()<.32?(entorno==='tardio'?55+entero(34):12+entero(28)):Infinity
  const pos=entero(n),ruido=azar()<.2?3:1,atipico=azar()*.022
  const medir=t=>{
   const fondo=100+entero(21)
   return Array.from({length:ancho},(_,b)=>{
    let v=fondo+((b&3)===3?interaccion:0)
    for(let i=0;i<n;i++)if(b&(1<<i))v+=i===pos&&t>=cambio?(base[i]?-base[i]:14):base[i]
    return v+entero(2*ruido+1)-ruido+(azar()<atipico?signo()*38:0)
   })
  }
  const predicciones=registro45(n,Array.from({length:96},(_,t)=>medir(t)),2)
  const referencia=referencia45(n,Array.from({length:32},(_,t)=>medir(t+96)),2)
  casos.push({n,cambio:Number.isFinite(cambio)?cambio:null,predicciones,referencia})
 }
 const tabla=puntuacion45(casos)
 return detalle?{semilla,entorno,tabla,casos}:tabla
}
export function aprender45(entorno='mixto',actual='inmediato',semilla=450001){
 const seleccion=simular45(semilla,96,entorno)
 const validacion=simular45(semilla+1,96,entorno)
 return {...elegir45(seleccion,validacion,actual),entorno,semilla,seleccion,validacion}
}
export function compararCriterios45(a){
 const f=k=>{
  const x=a.validacion[k]
  return politicas45[k]+' · '+x.aciertos+' aciertos, '+x.errores+' errores, '+x.abstenciones+' abstenciones. Media de '+x.media+' rondas. Coste '+x.coste+'.'
 }
 return ['Segundo orden · simulación de un entorno '+a.entorno+'. 96 ensayos de selección y 96 distintos de validación.',
  'Reviso cuándo confiar en mi primera conclusión. Cada predicción se confronta con 32 rondas futuras.',
  'Validación · equivocarme cuesta 10, abstenerme cuesta 1 y cada ronda cuesta 1/120.',
  ...Object.keys(politicas45).map(f),
  (a.acepta?'Cambio de criterio. ':'Conservo el criterio anterior. ')+politicas45[a.elegido]+'.',
  'Exijo menor coste, sin aumentar los errores y conservando al menos el 85 % de los aciertos previos en validación. Sin puntos.'].join('\n')
}
export function balance45(t){
 if(t.filas.length!==96)return 'Para la auditoría de esta serie hacen falta 96 rondas. Las 48 finales se reservan como contraste retrospectivo.'
 const filas=t.filas.map(f=>f.slice(1)),n=t.factores.length
 const historia=[12,24,48].map(c=>evaluar44(n,filas.slice(0,c),t.margen))
 const apuestas=Object.keys(politicas45).map(k=>{
  const i=historia.findIndex((r,j)=>aprobar(k,historia.slice(0,j+1)))
  return {k,r:historia[i]}
 })
 const ref=referencia45(n,filas.slice(48),t.margen)
 return ['Revisión retrospectiva de tus lecturas. Para cada método simulo una parada antes o al llegar a 48 y contrasto con las últimas 48.',
  ...apuestas.map(({k,r})=>politicas45[k]+' · '+(!r?'se abstuvo':!ref?'sin referencia clara':'ronda '+r.corte+' · '+(firma(r)===ref?'coincidió':'discrepó'))+'.'),
  'El método de 96 rondas no es evaluable con solo 48 de observación.',
  'Un solo ensayo no basta para sustituir el criterio. Las alertas de cambio continúan vigentes.'].join('\n')
}
