import {diagnosticar41} from './error41.mjs'
// Seguimiento secuencial. Una propuesta nueva empieza a competir en el
// bloque posterior. Nunca se vuelve a entrenar en su propio bloque de fallo.
import {createHash} from 'node:crypto'
import {descubrir41} from './descubrir41.mjs'
import {medir41,matriz41,validar41,forma41} from './instrumento41.mjs'
export const sello41=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const clave=t=>t.modo+'-'+t.objetivo
const etiqueta=t=>t.modo+' C'+(t.objetivo+1)
export const sintesis41=t=>etiqueta(t)+' con '+t.ancho+' fila(s) · '+forma41(t.a)+' · '+t.aciertos+'/'+t.controles
export function compactar41({modo,objetivo,a,ancho,media,aciertos,controles}){
 return {modo,objetivo,a,ancho,media,aciertos,controles}
}
const en=(x,m,n)=>Number.isSafeInteger(x)&&x>=m&&x<=n
const serie=/^[A-Za-z][A-Za-z0-9_-]{0,23}$/
export function validarVigia41(v){
 if(!v||!serie.test(v.nombre)||!en(v.columnas,2,12)||!en(v.bloques,1,1e9)||!en(v.retiros,0,24*v.bloques)||
 !Array.isArray(v.vistos)||v.vistos.length>128||!v.vistos.every(k=>/^[a-f0-9]{64}$/.test(k))||
 !Array.isArray(v.activas)||v.activas.length>24||new Set(v.activas.map(clave)).size!==v.activas.length)throw Error('Registro de vigilancia inconsistente.')
 for(const t of v.activas){
  if(!['predecir','reconstruir'].includes(t.modo)||!en(t.objetivo,0,v.columnas-1)||!en(t.ancho,1,64)||!en(t.media,-1e6,1e6)||
  !en(t.controles,1,4096)||!en(t.aciertos,0,t.controles))throw Error('Medición de la serie inconsistente.')
  validar41(t.a)
 }
}
function probar41(t,x){
 const d=+(t.modo==='predecir'),comienzo=Math.max(1,t.ancho-1+d),controles=x.length-comienzo
 let aciertos=0,fallosSeguidos=0,persistencia=0,media=0,invalidas=0,recientes=0,moda=0
 const valores=new Map()
 for(let k=comienzo;k<x.length;k++){
  const fin=k+1-d,real=x[k][t.objetivo]
  persistencia+=+(real===x[k-1][t.objetivo]);media+=+(real===t.media)
  const n=(valores.get(real)??0)+1;valores.set(real,n);moda=Math.max(moda,n)
  fallosSeguidos++
  try{
   if(medir41(t.a,x.slice(fin-t.ancho,fin))===real){
    aciertos++;fallosSeguidos=0
    if(k-comienzo>=Math.floor(controles/2))recientes++
   }
  }catch{invalidas++}
 }
 const precision=aciertos/controles
 const razon=invalidas?'dominio':precision<.8||t.aciertos/t.controles-precision>.15||recientes/Math.ceil(controles/2)<.65||
  (t.aciertos===t.controles&&fallosSeguidos>=3)?'ruptura':aciertos<=moda||aciertos-Math.max(persistencia,media)<Math.ceil(.1*controles)?'sin ventaja':null
 return {aciertos,controles,razon}
}
export function vigilar41(nombre,filas,anterior=null,{flow=true}={}){
 if(typeof nombre!=='string'||!serie.test(nombre))throw Error('Identifica tu fuente con una letra inicial y hasta 23 letras, cifras, guiones o guiones bajos.')
 const x=matriz41(filas),columnas=x[0].length
 if(x.length<80||columnas<2||columnas>12)throw Error('Usa 80 a 256 filas y 2 a 12 canales por bloque.')
 if(anterior)validarVigia41(anterior)
 const v=anterior??{nombre,columnas,bloques:0,retiros:0,activas:[],vistos:[]}
 if(nombre!==v.nombre||columnas!==v.columnas)throw Error('Cambió la fuente o el número de columnas. Usa otro nombre.')
 const sello=sello41(x)
 if(v.vistos.includes(sello))return {registro:v,repetido:true,mensaje:nombre+' · bloque ya examinado. Sin cambios.'}
 const avisos=[],activas=[],ocupadas=new Set(),bajas=[],altas=[],confirmadas=[]
 for(const t of v.activas){
  ocupadas.add(clave(t))
  const {aciertos,controles,razon}=probar41(t,x),actual={...t,aciertos,controles}
  if(aciertos<controles){
   const alerta=diagnosticar41(x,t)
   if(alerta)avisos.push(etiqueta(t)+' · '+alerta.regla+' anticipó '+alerta.aciertos+'/'+alerta.fallos+' fallos en el contraste, '+(alerta.avisos-alerta.aciertos)+' falsas alarmas.')
  }
  if(razon)bajas.push(sintesis41(actual)+' · '+razon)
  else{activas.push(actual);confirmadas.push(sintesis41(actual))}
 }
 // Si faltan objetivos, explorar de nuevo. El bloqueo incluye los recién retirados.
 if(ocupadas.size<columnas*2){
  const est=descubrir41(x,{flow})
  for(const t of est.aceptadas)if(!ocupadas.has(clave(t))){
   activas.push(compactar41(t));altas.push(sintesis41(t))
  }
 }
 const registro={...v,bloques:v.bloques+1,retiros:v.retiros+bajas.length,activas,vistos:[...v.vistos,sello].slice(-128)}
 validarVigia41(registro)
 const mensaje=[nombre+' · bloque '+registro.bloques+' · '+x.length+' filas · '+activas.length+' relaciones activas',
  ...avisos.map(s=>'Advertencia · '+s),...bajas.map(s=>'Retiro · '+s),...confirmadas.map(s=>'Sigue · '+s),...altas.map(s=>'Nueva · '+s)].join('\n')
 return {registro,avisos,altas,bajas,confirmadas,mensaje,repetido:false}
}
