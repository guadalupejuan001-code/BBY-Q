import {crearSelector72,elegirEntrada72} from './estrategias72.mjs'
import {opciones72,revelar72} from './sondas72.mjs'
import {predecir as predecir14} from './deduccion14.mjs'
// La agenda sólo entrega abscisas al selector. Una orden /fuente72 autoriza
// exactamente una lectura pública. Investigar después no vuelve a usar la red.
import {createHash} from 'node:crypto'
import {url65} from './fuentes65.mjs'
import {crearTransporte61} from './red61.mjs'
import {ritmo37,premiarControles72} from './flujo35.mjs'
import {activa35} from './proposito35.mjs'
import {inducir72,predecir72,transferir72} from './induccion72.mjs'
import {evaluar} from './laboratorio71.mjs'
import {inferir59,predecir59} from './induccion59.mjs'

export const vacio72=()=>({version:1,conceptos:[],historias:[],diario:[]})
export const buscar72=(d,k)=>d.conceptos.find(c=>c.nombre===k)
export const base72=nombre=>({nombre,datos:[],origen:null,cadena:null,fuente:null})
export function comprobarPares72(xs){
 if(!Array.isArray(xs)||xs.length>256||!xs.every(p=>Array.isArray(p)&&p.length===2&&
   Number.isSafeInteger(p[0])&&Math.abs(p[0])<=1e6&&Number.isSafeInteger(p[1])&&Math.abs(p[1])<=1e12))
   throw Error('Admito hasta 256 pares de enteros [x,y] con |x| ≤ 10⁶ e |y| ≤ 10¹².')
 return xs
}
export function fuente72(filas,url='',utilidad=1){
 comprobarPares72(filas)
 if(!filas.length||new Set(filas.map(([x])=>x)).size!==filas.length||![1,2,3,4,5].includes(utilidad))
   throw Error('Indica una tabla con entradas distintas y una utilidad entre 1 y 5.')
 if(url&&url65(url)!==url)throw Error('Fuente no válida.')
 const id=createHash('sha256').update(JSON.stringify(filas)).digest('hex')
 return {id,url,filas,utilidad}
}
export async function publica72(raw,leer=crearTransporte61({tiempo:6000,redirecciones:0})){
 const url=url65(raw)
 if(new URL(url).search)throw Error('Usa una URL pública sin parámetros.')
 const r=await leer(url)
 if(r.tipo!=='application/json'||r.bytes>32768||r.url!==url)throw Error('Necesito una matriz JSON de hasta 32 KiB, sin redirección.')
 let filas
 try{filas=JSON.parse(r.buffer.toString('utf8'))}catch{throw Error('JSON inválido.')}
 return fuente72(filas,url)
}
export function registrar72(d,e){
 // El diario es una ventana de diagnóstico. Las observaciones no caducan.
 d.diario.push(e)
 if(d.diario.length>256)d.diario.shift()
}
export function modelo72(d,c){
 if(!c||c.cadena)throw Error('Necesito un concepto de observaciones.')
 return c.origen?transferir72(modelo72(d,buscar72(d,c.origen)),c.datos):inducir72(c.datos)
}
export function resumen72(m){
 return {estado:m.estado,observaciones:m.datos.length,transferencia:m.transferencia,
   candidatas:m.reglas.slice(0,4).map(r=>({formula:r.formula,soporte:r.soporte,errores:r.errores,elegida:r.seleccionada})),
   contradicciones:m.contradicciones,anomalias:m.anomalias}
}
const desconocido=motivo=>({estado:'desconocido',valor:null,confianza:0,motivo,pregunta:'¿Qué observaciones permiten comprobarlo?',evidencia:[]})
// La composición referencia conceptos vivos. Corregir una premisa invalida las
// conclusiones que dependían de ella. Los círculos se rechazan al guardar.
export function aplicar72(p,k,x){
 const d=p.genesis72??vacio72(),pasos=[]
 let restante=32
 function aplicar(nombre,v){
  if(--restante<0||!Number.isSafeInteger(v)||Math.abs(v)>1e6)return desconocido('Fuera del presupuesto o del intervalo de entrada.')
  const c=buscar72(d,nombre)
  if(c?.cadena){
   let r={valor:v},confianza=1,estado='conocido'
   for(const etapa of c.cadena){
    r=aplicar(etapa,r.valor)
    if(r.valor===null)return r
    confianza=Math.min(confianza,r.confianza)
    if(r.estado!=='conocido')estado='hipotesis'
   }
   return {...r,estado,confianza,motivo:'Composición de '+c.cadena.join(' → ')}
  }
  let r
  if(c)r=predecir72(modelo72(d,c),v)
  else{
   const a=p.saber71?.find(u=>u.nombre===nombre)?.modelo
   const b=p.aprendiz59?.reglas?.find(u=>u.nombre===nombre)
   const l=p.leyes14?.['ley_'+nombre]
   if([a,b,l].filter(Boolean).length>1)return desconocido('Hay dos reglas históricas con ese nombre.')
   const y=a?evaluar(a,v):b&&!b.fallo?predecir59(inferir59(b.ajuste),v):l&&Math.abs(v)<=10000?predecir14(l.modelo,v):null
   r=Number.isSafeInteger(y)?{estado:'hipotesis',valor:y,confianza:0.6,motivo:'Regla de la edición '+(a?'71':b?'59':'14'),
      evidencia:a?[a]:b?b.controles:[{formula:l.formula,prueba:l.prueba}],pregunta:null}:desconocido('Regla ausente o suspendida.')
  }
  pasos.push({nombre,entrada:v,estado:r.estado,valor:r.valor,confianza:r.confianza,motivo:r.motivo,evidencia:r.evidencia})
  return r
 }
 const r=aplicar(k,x)
 return {...r,pasos}
}
function prioridad(p,d,c,f){
 const xs=opciones72(c.fuente).filter(x=>!c.datos.some(a=>a[0]===x))
 if(!xs.length||c.datos.length>=256)return null
 const m=modelo72(d,c)
 const h=d.diario.filter(e=>e.nombre===c.nombre&&e.tipo==='prueba').slice(-8)
 const aciertos=a=>a.filter(v=>v.resultado==='confirmacion').length/Math.max(1,a.length)
 const avance=aciertos(h.slice(-4))-aciertos(h.slice(0,-4))
 const debilidad=1-aciertos(h)
 const incertidumbre=m.estado!=='candidata'?1:1-predecir72(m,xs[0]).confianza
 const meta=p.viaje35?activa35(p.viaje35)?.meta:''
 const afinidad=meta?.toLowerCase().split(/[^\p{L}\d]+/u).includes(c.nombre)?1:0
 const curiosidad=(1+Number(!!p.curiosidad35?.at(-1)?.inestable))/Math.sqrt(1+c.datos.length)
 const utilidad=c.fuente.utilidad+afinidad
 const peso=utilidad+debilidad*2+incertidumbre+curiosidad+avance*f.intensidad
 return {c,xs,m,peso,criterio:{utilidad,debilidad,incertidumbre,curiosidad,avance}}
}
const selectores=new WeakMap()
export function estratega72(p,d,excluir){
 if(!selectores.has(p))selectores.set(p,crearSelector72())
 return selectores.get(p)(d,excluir)
}
export function proxima72(p,d){
 const f=ritmo37(p.flujo35??{})
 const opciones=d.conceptos.filter(c=>c.fuente).map(c=>prioridad(p,d,c,f)).filter(Boolean)
 const a=opciones.sort((a,b)=>b.peso-a.peso)[0]
 if(!a)return null
 const {c,xs,m,criterio}=a
 // Frente a una refutación, buscar la frontera local del error.
 const ultimo=d.diario.findLast(e=>e.nombre===c.nombre&&e.tipo==='prueba')
 const sondear=ultimo?.resultado==='refutacion'
 const politica=!sondear&&!c.origen&&c.datos.length<8?estratega72(p,d,c.nombre):null
 const metodo=politica?.metodo??'separar'
 const x=sondear?xs.sort((a,b)=>Math.abs(a-ultimo.x)-Math.abs(b-ultimo.x))[0]:elegirEntrada72(m,xs,metodo)??xs[0]
 if(!xs.includes(x))throw Error('No hay medición disponible para esa entrada.')
 const pred=predecir72(m,x)
 if(politica?.ensayos.length)criterio.muestreo={metodo,memorias:politica.ensayos.length,ventaja:politica.tabla.find(f=>f.metodo===metodo).puntos}
 return {nombre:c.nombre,x,criterio,pred,estrategia:sondear?'delimitar el error':metodo==='separar'?'separar hipótesis':metodo,
    alternativas:m.reglas.slice(0,4).map(r=>r.formula)}
}
// Una analogía entre dominios compite con el ajuste local en dos controles
// prospectivos. Para impedir ciclos sólo se prueban conceptos anteriores.
function rivales(d,c,x){
 if(c.origen||c.datos.length<3||c.datos.length>20)return []
 const otros=d.conceptos.slice(0,d.conceptos.indexOf(c)).filter(o=>!o.cadena&&!o.origen&&o.datos.length>=4)
 const r=[]
 for(const o of otros.slice(-8)){
  const m=transferir72(modelo72(d,o),c.datos)
  if(m.transferencia!=='validada')continue
  const y=predecir72(m,x)
  if(y.valor!==null)r.push({origen:o.nombre,valor:y.valor,confianza:y.confianza})
 }
 return r
}
export function premio72(p,d,e){
 const c=buscar72(d,e.nombre)
 if(!p.flujo35||c.fuente.url||c.fuente.tipo==='sonda'||c.origen||e.resultado!=='confirmacion')return ''
 const pruebas=d.diario.filter(r=>r.nombre===e.nombre).slice(-3)
 if(pruebas.length!==3||pruebas.some(r=>r.tipo!=='prueba'||r.resultado!=='confirmacion'))return ''
 const anteriores=c.datos.slice(0,-3),m=inducir72(anteriores)
 const elegidas=m.reglas.filter(r=>r.seleccionada)
 if(elegidas.length!==1||m.anomalias.length||pruebas.some((r,i)=>
  c.datos[anteriores.length+i][0]!==r.x||c.datos[anteriores.length+i][1]!==r.y||
  anteriores.some(a=>a[0]===r.x)||predecir72(m,r.x).valor!==r.y))return ''
 return premiarControles72(p.flujo35,pruebas)
}
export function paso72(p,d){
 const q=proxima72(p,d)
 if(!q)return null
 const {nombre,x,criterio,pred,estrategia,alternativas}=q,c=buscar72(d,nombre)
 const analogias=rivales(d,c,x)
 const previa=d.diario.findLast(v=>v.nombre===nombre)
 // Primera lectura de la etiqueta de este experimento, después de predecir.
 const y=revelar72(c.fuente,x)
 const resultado=pred.valor===null?'abstencion':pred.valor===y?'confirmacion':'refutacion'
 c.datos.push([x,y])
 const prometedoras=analogias.filter(u=>u.valor===y&&previa?.tipo==='prueba'&&
  previa.analogias?.some(a=>a.origen===u.origen&&a.valor===previa.y)&&
  (previa.antes!==previa.y||pred.valor!==y))
 if(prometedoras.length===1)c.origen=prometedoras[0].origen
 const despues=modelo72(d,c)
 const e={tipo:'prueba',nombre,fuente:c.fuente.id,x,y,antes:pred.valor,confianza:pred.confianza,
  resultado,criterio,estrategia,alternativas,analogias,adoptada:prometedoras.length===1?c.origen:null,despues:despues.reglas.filter(r=>r.seleccionada).map(r=>r.formula).slice(0,4),
  motivo:resultado==='refutacion'?'La medición contradice la predicción.':pred.motivo}
 registrar72(d,e)
 return e
}
// La iniciativa existente puede tomar una medición mientras su sesión está activa.
export function avanzar72(p){
 if(!p.genesis72?.conceptos.some(c=>c.fuente))return ''
 const d=structuredClone(p.genesis72),e=paso72(p,d)
 if(!e||Buffer.byteLength(JSON.stringify(d))>360000)return ''
 p.genesis72=d
 return ' Estudio 72 · '+e.nombre+'('+e.x+') · '+e.resultado+'.'
}
