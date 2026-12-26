// Reconstruir los operandos a partir de lo que dijo el usuario. Una digresión
// solo se atraviesa si el usuario pide volver y hay un antecedente compatible.
import {patrones60} from './patrones60.mjs'
import {resolverMatematica59} from './matematica59.mjs'
import {cantidad56} from './numero56.mjs'

const normal=s=>s.toLowerCase().normalize('NFC').replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0])
 .replace(/[−–]/g,'-').replace(/\s+/g,' ').trim()
const n=s=>Number(s.replace(',','.'))
const fmt=x=>String(Number(x.toPrecision(12))).replace('.',',')
const numero=String.raw`-?\d{1,10}(?:[.,]\d{1,6})?`
const unidad='milimetros?|centimetros?|decimetros?|metros?|kilometros?|mm|cm|dm|km|m'
const unidades={milimetro:'mm',centimetro:'cm',decimetro:'dm',metro:'m',kilometro:'km'}
const escala={mm:1,cm:10,dm:100,m:1000,km:1000000}
const abreviar=s=>unidades[s.replace(/s$/,'')]||s
const convertir=(x,u,v)=>x*escala[u]/escala[v]
const objetivo=t=>/\b(?:area|superficie)\b/.test(t)?'area':/\b(?:perimetro|borde|orilla|contorno|circunferencia)\b/.test(t)?'perimetro':null
const pedida=t=>t.match(new RegExp('\\ben ('+unidad+')\\b'))?.[1]
function rectangulo(t,base){
 if(t===base||!objetivo(t)||!/\brectangul(?:o|ar)\b/.test(base))return null
 const lados=base.match(new RegExp('('+numero+') *(?:('+unidad+') *)?(?:por|x|×) *('+numero+') *('+unidad+')\\b'))
 if(!lados)return null
 const u=abreviar(lados[2]||lados[4])
 const v=abreviar(pedida(t)||u)
 let a=convertir(n(lados[1]),u,v),b=convertir(n(lados[3]),abreviar(lados[4]),v)
 if(a<=0||b<=0)return null
 const cambio=t.match(new RegExp('\\b(recort[oa]|reduzco|quito|resto|acorto|aumento|alargo|agrego|sumo) (?:en )?('+numero+') *('+unidad+')\\b'))
 const lado=t.match(/\b(?:lado )?(?:mas )?(largo|corto|mayor|menor)\b/)
 if(!cambio||!lado||[...t.matchAll(/\d+(?:[.,]\d+)?/g)].length!==1||/\b(?:ambos|cada|todos|no)\b/.test(t))return null
 const d=convertir(n(cambio[2]),abreviar(cambio[3]),v)
 if(!(d>0))return null
 const mayor=/largo|mayor/.test(lado[1])
 if((a<b)===mayor)[a,b]=[b,a]
 const sumar=/aumento|alargo|agrego|sumo/.test(cambio[1])
 const nuevo=sumar?a+d:a-d
 if(nuevo<=0)return 'Esa reducción deja el lado sin longitud positiva. ¿Qué medida se debe recortar?'
 const paso='El lado '+(mayor?'mayor':'menor')+' queda en '+fmt(a)+(sumar?' + ':' − ')+fmt(d)+' = '+fmt(nuevo)+' '+v+'. '
 a=nuevo
 return paso+(objetivo(t)==='area'?'El área es '+fmt(a)+' × '+fmt(b)+' = '+fmt(a*b)+' '+v+'².':
  'El perímetro es 2 × ('+fmt(a)+' + '+fmt(b)+') = '+fmt(2*(a+b))+' '+v+'.')
}
function circulo(t,base){
 if(!objetivo(t)||/\b(?:centro|diametro|esfera|volumen|sector|semicirculo)\b/.test(t)||!/\b(?:circular|circulo|circunferencia|disco)\b/.test(base))return null
 const objeto=t.match(/\b(?:borde|contorno|circunferencia|orilla|area|perimetro) (?:del|de la|de mi|de un|de una) ([a-z]+)/)?.[1]
 if(objeto&&!base.split(/\W+/).includes(objeto))return null
 if(/\b(?:que es|define|que significa|de otro|de otra)\b/.test(t)||base.match(/\bradio\b/g)?.length!==1)return null
 const r=base.match(new RegExp('\\bradio (?:de |igual a |es |[=:] *)?('+numero+') *('+unidad+')\\b'))
 if(!r||n(r[1])<=0||(base!==t&&/\d|\b(?:cambi|doble|mitad|aument|reduc|recort)/.test(t)))return null
 const u=abreviar(r[2]),v=abreviar(pedida(t)||u),x=convertir(n(r[1]),u,v)
 const area=objetivo(t)==='area'
 return 'Con radio '+fmt(x)+' '+v+', '+(area?'el área es π × '+fmt(x)+'² = '+fmt(x*x)+'π '+v+'².':
  'la longitud de la circunferencia es 2 × π × '+fmt(x)+' = '+fmt(2*x)+'π '+v+'.')
}

const lista=new RegExp('(?:^|[\\s:,])('+numero+'(?:(?:, +|; +| y )'+numero+'){2,})(?![\\d,])','g')
function datos(s){
 const matches=[...s.matchAll(lista)]
 return matches.length===1?matches[0][1].split(/, +|; +| y /).map(n):null
}
function progresion(t,base){
 const explicita=base.match(/\b(?:sucesion|progresion|serie) (geometrica|aritmetica)\b/)
 if(explicita&&/\b(?:suma|suman|sumar|razon|diferencia|termino|posicion)\b/.test(t)){
  const xs=datos(base)
  if(!xs)return null
  const [tabla]=base.matchAll(lista)
  const peticion=t===base?t.slice(tabla.index+tabla[0].length):t
  if(t!==base&&datos(t))return null
  return patrones60('sucesion '+explicita[1]+' '+xs.join(', ')+'. '+peticion)?.texto??null
 }
 if(!/\b(?:puesto|posicion|termino|lugar)\b/.test(t))return null
 const salto=base.match(/\b(?:avanzan?|suben?|aumentan?|crecen?|van|va|bajan?|disminuyen?) de (\d{1,8}|[a-z]+) en (\d{1,8}|[a-z]+)\b/)
 const origen=base.match(/\b(?:primer[oa]?|primer \w+|inicial) (?:es el|es|vale|era) (\d{1,8}|[a-z]+)\b/)
 if(!salto||!origen)return null
 const a=cantidad56(origen[1]),paso=cantidad56(salto[1])
 if(a===null||!paso||paso!==cantidad56(salto[2]))return null
 const d=/^(baja|disminuye)/.test(salto[0])?-paso:paso
 const pedido=t===base?t.split(/[.¿]/).at(-1):t
 if(!/\b(?:puesto|posicion|termino|lugar)\b/.test(pedido))return null
 const texto=patrones60('sucesion aritmetica '+[a,a+d,a+2*d].join(', ')+'. '+pedido)?.texto
 return texto?.includes('posición')?texto:null
}
function media(t,base){
 if(!/\b(?:promedio|media)\b/.test(t)||!/\b(?:promedio|media)\b/.test(base))return null
 const xs=datos(base)
 if(!xs||/\b(?:geometrica|ponderad[ao]|armonica|movil)\b/.test(t+' '+base))return null
 let paso=''
 const magnitud=base.match(/\b(?:los|las|mis) ([a-z]+) (?:de|del|en|fueron|son)\b/)?.[1]
 // Las preguntas directas de media con unidad tras la lista ya tienen motor.
 if(t===base&&(!magnitud||!/\b(?:fueron|son|eran)\b/.test(t)))return null
 if(t!==base){
  const correccion=t.match(new RegExp('('+numero+')(?: [a-z]+)? (?:en (?:vez|lugar) de|y no) ('+numero+')'))
  const cambio=correccion?.slice(1)||t.match(new RegExp('(?:cambio|reemplazo|sustituyo) (?:el )?('+numero+') por ('+numero+')'))?.slice(1).reverse()
  if(!cambio)return null
  const nuevo=n(cambio[0]),viejo=n(cambio[1])
  const puesto=t.match(/\b(primer|segund|tercer|cuart|quint|sext|septim|octav|noven|decim)[oa]?\b/)?.[1]
  const ordinal=['primer','segund','tercer','cuart','quint','sext','septim','octav','noven','decim'].indexOf(puesto)
  const indice=/\bultim[oa]\b/.test(t)?xs.length-1:ordinal>=0?ordinal:xs.indexOf(viejo)
  if(xs[indice]!==viejo)return 'Ese valor anterior no coincide con el registro. ¿Qué dato corrijo?'
  xs[indice]=nuevo
  paso='Sustituyo '+fmt(viejo)+' por '+fmt(nuevo)+' y conservo los '+xs.length+' datos. '
 }
 const suma=xs.reduce((s,x)=>s+x,0)
 const r=suma/xs.length
 return 'La media es '+(Number(fmt(r).replace(',','.'))===r?'':'aproximadamente ')+fmt(r)+(magnitud?' '+magnitud:'')+'. '+
  paso+'Sumo '+xs.map(fmt).join(' + ')+' = '+fmt(suma)+' y divido entre '+xs.length+'.'
}
function funcion(t,base){
 const f=base.match(/\b([a-z])\(([a-z])\)\s*=\s*([0-9x²³⁴⁵⁶⁷⁸⁹a-z^()+*/×., -]+?)(?=[.](?: |$)|[,;]? ¿|;|$)/)
 if(!f)return null
 const punto=new RegExp('\\b'+f[2]+' *= *('+numero+')\\b')
 const x=t.match(punto)?.[1]||base.match(punto)?.[1]
 if(!x)return null
 let comando='evalua'
 if(t!==base){
  const solicitada=t.match(/\b([a-z])\(([a-z])\)/)
  if(solicitada&&(solicitada[1]!==f[1]||solicitada[2]!==f[2]))return null
  if(!/\bderivada\b/.test(t)||!/\b(?:mismo punto|ese punto|ahi|alli|en ese valor)\b/.test(t)&&!punto.test(t))return null
  if(/\b(?:tercera|cuarta|parcial|direccional)\b/.test(t))return null
  comando=/\bsegunda\b/.test(t)?'segunda derivada de':'derivada de'
 }else if(!/\b(?:cuanto vale|evalua|valor|calcula)\b/.test(t)||/\b(?:derivada|integral|limite)\b/.test(t))return null
 const r=resolverMatematica59(comando+' '+f[3]+' en '+f[2]+'='+x)
 return Number.isFinite(r?.valor)?r.respuesta:null
}
function porcentajes(t,base){
 if(!/\b(?:porcentaje|puntos porcentuales|por ciento|cambio relativo)\b/.test(t))return null
 if(/\b(?:luego|despues|sucesivos|sucesivas|descuentos|acumulado)\b/.test(base)&&!/\bde cada\b/.test(base))return null
 const tasas=[...base.matchAll(new RegExp('('+numero+') *(?:de cada (\\d+)|%|por ciento)','g'))]
 if(tasas.length!==2||t!==base&&/\d/.test(t))return null
 const [a,b]=tasas.map(m=>n(m[1])*100/Number(m[2]??100))
 if(![a,b].every(z=>z>=0&&z<=100))return null
 const cambio=b-a
 if(/\bpuntos porcentuales\b/.test(t))return 'El cambio es '+fmt(b)+' − '+fmt(a)+' = '+fmt(cambio)+' puntos porcentuales.'
 if(!/\b(?:respecto|relativo|crecio|aumento|disminuyo|bajo)\b/.test(t))return null
 const referencia=t.match(/respecto (?:de|a|al) (?:la |el )?([a-z]+)/)?.[1]
 if(referencia&&!/^(?:inicial|primero|primera|inicio|original|valor|dato|principio)$/.test(referencia)&&
  !base.slice(0,tasas[0].index).split(/\W+/).includes(referencia))return null
 if(!a)return 'El valor inicial es cero. El cambio porcentual relativo requeriría dividir entre cero.'
 return 'El cambio relativo usa la tasa inicial como base. ('+fmt(b)+' − '+fmt(a)+') / '+fmt(a)+' × 100 = '+fmt(100*cambio/a)+' %.'
}

export function continuarMat60(q,historia=[]){
 if(typeof q!=='string'||q.length>700||q.startsWith('/')||!Array.isArray(historia))return null
 const t=normal(q)
 const vuelve=/\b(?:regresemos|volvamos|retomemos|volviendo|retoma|regresa|vuelve|regresando)\b/.test(t)
 const tema=t.match(/\b(?:regresemos|volvamos|retomemos|volviendo|retoma|regresa|vuelve|regresando) (?:a la |al |a |el |la )?([a-z]+)/)?.[1]
 const previos=historia.slice(-8).reverse().filter(h=>typeof h==='string'&&h.length<=700).map(normal)
 const bases=[t,...previos.slice(0,vuelve?8:1)]
 for(const base of bases){
  if(base!==t&&vuelve&&(!tema||!base.split(/[^a-z]+/).includes(tema)))continue
  for(const resolver of [funcion,rectangulo,circulo,progresion,media,porcentajes]){
   const texto=resolver(t,base)
   if(texto){
    // Si el análisis habitual ya reconoce la pregunta inicial, dejarle crear
    // el estado que otras disciplinas usan para transferir la cantidad.
    if(base===t&&patrones60(q)?.estado)return null
    return texto
   }
  }
 }
 return null
}
