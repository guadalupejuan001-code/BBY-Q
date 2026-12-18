// Las mediciones proceden del usuario. El taller puede comprobar consistencia,
// pero no certificar el origen de una lectura. Conservamos la huella de la
// matriz y las discrepancias. La suspensión se deduce del historial completo.
import {sello41} from './vigilia41.mjs'
import {aplicar41} from './eventos41.mjs'
import {muestra41} from './fabricar41.mjs'
const entero=Number.isSafeInteger
const en=(v,a,b)=>entero(v)&&v>=a&&v<=b
const exigir=(v,m='Historial de revisión de instrumentos inconsistente.')=>{if(!v)throw Error(m)}
const cantidad=(n,s,p=s+'s')=>n+' '+(n===1?s:p)
const historial=t=>t.revision43===undefined?[]:t.revision43

// Detecta una modificación accidental de la fórmula, el registro o las
// referencias a los controles. No es una firma frente a cambios deliberados.
function sello(d,t){
 const lecturas=historial(t).flatMap(r=>r.tipo==='corregir'?[]:d.usados.slice(r.desde,r.desde+r.n))
 return sello41([t.id,t.columnas,t.a,t.controles,t.revision43,lecturas])
}
function estado(t,d=null,asignadas=null){
 let suspendido=false,conflictos=0,reactivaciones=0,ensayos=0,inicio=0
 const pendientes=new Map(),registro=historial(t)
 exigir(Array.isArray(registro)&&registro.length<=8192)
 for(const r of registro){
  exigir(r&&typeof r==='object')
  if(r.tipo==='corregir'){
   const falta=pendientes.get(r.i)
   exigir(falta&&falta.prediccion===r.y)
   pendientes.delete(r.i)
   continue
  }
  const {tipo,desde,n,fallos,invalidas}=r
  exigir(en(desde,inicio,4095)&&Array.isArray(fallos)&&en(invalidas,0,n)&&fallos.length+invalidas<=n)
  if(tipo==='contraste')exigir(n===1&&!invalidas)
  else if(tipo==='validacion')exigir(!suspendido&&en(n,4,40))
  else exigir(tipo==='revision'&&suspendido&&pendientes.size===0&&en(n,8,40))
  inicio=desde+n
  if(d){
   exigir(inicio<=d.usados.length)
   for(let k=desde;k<inicio;k++){exigir(!asignadas.has(k));asignadas.add(k)}
  }
  let cursor=desde
  for(const f of fallos){
   exigir(f&&en(f.i,cursor,inicio-1)&&entero(f.prediccion)&&entero(f.medida)&&f.prediccion!==f.medida)
   cursor=f.i+1
   pendientes.set(f.i,f)
  }
  if(fallos.length)suspendido=true
  else if(tipo==='revision'&&!invalidas){suspendido=false;reactivaciones++}
  ensayos+=n
  conflictos+=fallos.length
 }
 return {suspendido,conflictos,pendientes,reactivaciones,ensayos}
}
export const suspendido43=t=>estado(t).suspendido
export function validarDesapego43(d){
 const vistas=['exploradas43','consultadas43'].flatMap(k=>{
  const lista=d[k]===undefined?[]:d[k]
  exigir(Array.isArray(lista)&&lista.length<=8192&&lista.every(h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h)))
  return lista
 })
 exigir(vistas.length<=8192&&new Set(vistas).size===vistas.length&&new Set(d.usados).size===d.usados.length)
 const asignadas=new Set()
 for(const t of d.propios){
  estado(t,d,asignadas)
  if(t.revision43!==undefined)exigir(t.revision43.length&&sello(d,t)===t.selloRevision43)
  else exigir(t.selloRevision43===undefined)
 }
}
export function balanceDesapego43(p){
 const registros=(p.instrumentos41?.propios??[]).map(t=>estado(t))
 const total=k=>registros.reduce((n,v)=>n+Number(v[k]),0)
 return 'Instrumentos personales · '+registros.length+' · suspendidos '+total('suspendido')+' · '+cantidad(total('conflictos'),'discrepancia histórica','discrepancias históricas')+' · '+cantidad(total('reactivaciones'),'reactivación','reactivaciones')+' · /ayuda41'
}
export function revisar43(d,t){
 const a=estado(t)
 const texto=[t.id+' · '+(a.suspendido?'suspendido':'activo')+' · '+t.controles+' controles iniciales · '+cantidad(a.ensayos,'lectura posterior','lecturas posteriores')+' · '+cantidad(a.conflictos,'discrepancia')+' · '+cantidad(a.reactivaciones,'reactivación','reactivaciones')+'.']
 if(a.pendientes.size){
  texto.push(cantidad(a.pendientes.size,'discrepancia pendiente','discrepancias pendientes')+'. Solo conservo las huellas de las matrices.')
  for(const f of [...a.pendientes.values()].slice(0,8))texto.push('Huella '+d.usados[f.i].slice(0,12)+' · predicción '+f.prediccion+' · medición '+f.medida)
  texto.push('Si hubo un error de medida, repite la medición y usa /revisar43 '+t.id+' corregir [MISMA_MATRIZ,entero]. Si se confirma la discrepancia, investiga otra regla con /fabricar41.')
 }else if(a.suspendido)texto.push('Faltan de 8 a 40 controles independientes con /revisar43 '+t.id+' [[MATRIZ,entero],…].')
 else texto.push('Puedes medir un caso nuevo con /contrastar43 '+t.id+' [MATRIZ,entero].')
 return texto.join('\n')
}

// Ninguna de estas operaciones cambia el perfil original. El taller publica
// el nuevo estado y persiste las huellas junto con la decisión en un solo paso.
function anotar(d,t,r){
 const nuevo={...t,revision43:[...historial(t),r]}
 nuevo.selloRevision43=sello(d,nuevo)
 return {datos:{...d,propios:d.propios.map(v=>v===t?nuevo:v)},nuevo}
}
export function reservar43(d,pares,columnas,exploradas,consultadas,contraste=false){
 const entradas=pares.map(([x])=>sello41(x))
 const previas=new Set([...(d.exploradas43??[]),...exploradas])
 // Las consultas pueden contrastarse una vez, pero nunca sirven de examen.
 const vistas=new Set([...d.usados,...previas])
 const lecturas=new Set([...(d.consultadas43??[]),...consultadas].filter(h=>!vistas.has(h)))
 if(!contraste)for(const h of lecturas)vistas.add(h)
 for(const h of entradas)lecturas.delete(h)
 exigir(previas.size+lecturas.size<=8192,'El registro de ajustes alcanzó su límite.')
 exigir(pares[0][0][0].length===columnas&&!entradas.some(h=>vistas.has(h)),'Usa controles inéditos, del mismo ancho y fuera del ajuste y las sondas.')
 exigir(entradas.length+d.usados.length<=4096,'No hay espacio para nuevas huellas de control.')
 return {...d,exploradas43:[...previas],consultadas43:[...lecturas],usados:[...d.usados,...entradas]}
}
export function evaluar43(a,pares,desde){
 let invalidas=0
 const fallos=[]
 for(const [k,[x,medida]] of pares.entries()){
  let prediccion
  try{prediccion=aplicar41(a,x)}catch{invalidas++;continue}
  if(prediccion!==medida)fallos.push({i:desde+k,prediccion,medida})
 }
 return {desde,n:pares.length,fallos,invalidas}
}
export const aciertos43=r=>r.n-r.fallos.length-r.invalidas
export function registrar43(datos,t,r){
 const {datos:salida,nuevo}=anotar(datos,t,r)
 let mensaje=aciertos43(r)+'/'+r.n+' controles · '
 if(r.tipo==='contraste')mensaje=r.fallos.length?'Predicción '+r.fallos[0].prediccion+' · medición '+r.fallos[0].medida+' · ':'Medición compatible · '
 if(r.invalidas)mensaje+=r.invalidas+' sin lectura · '
 if(suspendido43(nuevo))mensaje+=t.id+' suspendido. Consulta /revisar43 '+t.id+'.'
 else if(r.tipo==='revision')mensaje+=t.id+' reactivado. Se conserva el historial de discrepancias.'
 else mensaje+=t.id+' sigue activo.'
 return {datos:salida,mensaje}
}
export function cambio43(d,t,arg,contraste,exploradas,consultadas){
 const a=estado(t)
 if(!contraste){
  exigir(a.suspendido,t.id+' ya está activo. Usa /contrastar43 para aportar una nueva medición.')
  if(/^corregir\s/i.test(arg)){
   const [[x,y]]=muestra41([JSON.parse(arg.slice(8).trim())],1,1)
   const i=d.usados.indexOf(sello41(x)),f=a.pendientes.get(i)
   exigir(f,'La matriz debe coincidir con una discrepancia pendiente del instrumento.')
   exigir(y===f.prediccion&&aplicar41(t.a,x)===y,'La nueva medición aún contradice la regla. Se mantiene la suspensión.')
   const {datos,nuevo}=anotar(d,t,{tipo:'corregir',i,y})
   return {datos,mensaje:'Corrección registrada.\n'+revisar43(datos,nuevo)}
  }
  exigir(!a.pendientes.size,'Quedan discrepancias sin resolver. Consulta /revisar43 '+t.id+'.')
 }
 const pares=contraste?muestra41([JSON.parse(arg)],1,1):muestra41(JSON.parse(arg),8,40)
 const datos=reservar43(d,pares,t.columnas,exploradas,consultadas,contraste)
 const r=evaluar43(t.a,pares,d.usados.length)
 exigir(!contraste||!r.invalidas,'La entrada queda fuera del dominio. No hay una predicción que contrastar.')
 return registrar43(datos,t,{...r,tipo:contraste?'contraste':'revision'})
}
