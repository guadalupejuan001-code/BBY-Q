// Intervalos de validez de una tasa declarada. Un máximo del intervalo
// de observación no implica un máximo de la salida.
import {cantidad56} from './numero56.mjs'
import {normal59 as n} from './indice59.mjs'
import {dominio70,equivale70} from './enlace70.mjs'
const multiplicador=/\bcada ([a-zñ]+) (?:da|genera|produce|añade|anade|suma|aporta|rinde|vale|concede|entrega|representa) ([a-zñ]+|\d{1,5}) ([a-zñ]+)\b/u
const cantidadMaxima=/\b(?:solo|solamente|unicamente) (?:cuentan|suman|puntuan|se contabilizan|se consideran|se toman en cuenta) (?:las|los) primer[oa]s ([a-zñ]+|\d{1,5}) ([a-zñ]+)\b/u
const rango=/\b(hasta|con menos de|para menos de|por debajo de|como maximo|a lo sumo|no mas de) ([a-zñ]+|\d{1,5}) ([a-zñ]+)(?: (inclusive|incluid[ao]s?|exclusive|excluid[ao]s?|sin incluir\w*))?\b/u
const traslado=/\b(?:(?:esa|la misma) (?:forma|manera) de (?:contar|puntuar|sumar)|misma idea|esa idea|misma regla|misma tasa|esa regla|esa tasa|misma relacion|mismo patron|mismo (?:limite|rango|tope|intervalo)|traslada|transfiere|como antes)\b/
const distinto=/\b(?:se pierde\w*|descuento|excep\w+|salvo|cambi\w+|distint\w*|otra tasa|fij[ao]|no se cumple|nunca|duplic\w+|comision|fals[oa]s?|menos las|no (?:tengo|hay|son|apliques|sigas|uses|mantengas|conserves)|algunas?|varia\w*)\b/
const conocido=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000
const contexto=/\b(?:(?:forma|manera) de (?:contar|puntuar|sumar)|limite|tope|rango|intervalo|hasta donde|dentro del margen)\b/
// Una tasa con tope de salida limita el resultado, no la entrada.
function topeSalida(t){
 const u=multiplicador.exec(t)
 if(!u||distinto.test(t)||/\b(?:no|tal vez|aproximadamente|otros|tambien|adicionales|por cada|antes de|luego|ademas)\b/.test(t))return
 const m=t.match(/\b(?:como maximo|un maximo de|hasta|a lo sumo|un tope de|un limite de) ([a-zñ]+|\d{1,5}) ([a-zñ]+)$/)
 if(!m||!equivale70(m[2],u[3])||equivale70(u[1],u[3])||(t.match(/\bcada\b/g)||[]).length!==1)return
 const k=cantidad56(u[2]),tope=cantidad56(m[1])
 if(!conocido(k)||!conocido(tope))return
 return {k,tope,unidad:u[1],salida:u[3],clase:'techo',prueba:'Cada '+u[1]+' aporta '+k+' '+u[3]+'.',patron:'Salida = mínimo('+k+' × entrada, '+tope+').',limite:'El total concedido tiene un máximo de '+tope+' '+u[3]+'.'}
}
function conversion(t){
 if(distinto.test(t.replace('duplica ',' '))||/\b(?:no|tal vez|quizas|aproximadamente|excepto|doble de|despues de|menos de|mas de|antes de|primero se suma)\b/.test(t))return
 const r=dominio70(t)
 if(!r||r.error)return
 const puente=t.match(/\b(?:convertir|transformar|traducir|pasar) (?:una |un |la |el )?([a-zñ]+) (?:en|a) ([a-zñ]+) /)
 if(!puente)return
 const m=t.match(/\b(?:se )?(duplica|dobla|triplica|cuadruplica|multiplica) (?:el |la )?([a-zñ]+)(?: por ([a-zñ]+|\d{1,5}))?(?: (?:y |y luego |luego |despues )(?:se |se le )?(suma|resta|añade|agrega|quita) ([a-zñ]+|\d{1,5}))?(?:$| (?:la regla|el intervalo|desde|entre|de |solo|para|si |el rango))/)
 if(!m||!equivale70(m[2],puente[1])||Boolean(m[3])!==(m[1]==='multiplica'))return
 const k=m[3]?cantidad56(m[3]):m[1]==='triplica'?3:m[1]==='cuadruplica'?4:2
 const ajuste=m[5]?cantidad56(m[5]):0
 if(!conocido(k)||!conocido(ajuste))return
 const b=/resta|quita/.test(m[4])?-ajuste:ajuste
 const patron='Salida = '+k+' × entrada'+(b?' '+(b>0?'+':'−')+' '+Math.abs(b):'')+'.'
 return {k,b,unidad:puente[1],salida:puente[2],clase:'lineal',dominio:r,patron,prueba:patron,limite:r.nota}
}
function destinoEspecial(t){
 const salida=t.match(/\bcuant[oa]s ([a-zñ]+)\b/u)?.[1]
 if(!salida||/^(?:letras|palabras|caracteres|silabas|veces)$/.test(salida)||/\b(?:faltan|pierde|quita|perdio|cambio|no|algun[oa]s?|varios|otra|varias|excepto|falla|adicionales|doble|mitad)\b/.test(t))return
 const m=t.match(/\b([a-zñ]+) (?:marca|indica|es de|vale|muestra|da una lectura de) (\d{1,5}|[a-zñ]+) /u)
 const z=t.match(/\bsin ([a-zñ]+) y (?:hace|logra|suma|realiza|consigue|completa|termina|acumula|registra|reune) ([a-zñ]+|\d{1,5}) ([a-zñ]+) /u)
 if(!m&&!z)return
 const x=cantidad56((m||z)[2])
 if(!conocido(x)||t.split(' ').filter(w=>!/^un[ao]?$/.test(w)&&cantidad56(w)!==null).length!==1)return
 if(m&&/\b(?:regla|conversion|relacion|transformacion|patron)\b/.test(t))return {x,entrada:m[1],salida,modo:'lineal'}
 if(z&&equivale70(z[1],salida))return {x,entrada:z[3],salida,modo:'techo'}
}
function aplicarEspecial(h,d){
 const {x,entrada,salida}=d
 if(!equivale70(h.unidad,entrada)||!equivale70(h.salida,salida)){
  const texto='La regla y el caso usan unidades diferentes. ¿Se mantiene la misma correspondencia entre entrada y salida?'
  return {...h,duda:true,texto,prueba:texto}
 }
 if(h.clase==='techo'){
  const bruto=h.k*x,total=Math.min(bruto,h.tope)
  const texto='Obtiene '+total+' '+salida+'. '+x+' × '+h.k+' = '+bruto+'. '+h.limite
  return {...h,texto,prueba:h.prueba+' Comparé '+bruto+' con '+h.tope+' y tomé el menor. '+texto}
 }
 const {min,max}=h.dominio
 if(x<min||x>max){
  const texto=x+' está fuera del intervalo de '+min+' a '+max+'. La regla no permite deducir cuántas unidades de salida corresponden. Necesito otra medición o una regla válida para '+x+'.'
  return {...h,duda:true,texto,prueba:texto}
 }
 const y=x*h.k+h.b
 const texto='Para '+x+' obtengo '+y+' '+salida+'. '+h.patron.slice(9,-1).replace('entrada',String(x))+' = '+y+'.'
 return {...h,texto,prueba:h.limite+' '+texto}
}

function obtener(t){
 t=t.replace(/\b(?:despues|luego|a partir de ahi|mas alla) (?:ya )?no hay (?:datos|ejemplos|mediciones)$/,'')
 const u=multiplicador.exec(t),r=rango.exec(t),cap=cantidadMaxima.exec(t)
 if(u&&cap&&!r&&!distinto.test(t)&&equivale70(u[1],cap[2])&&!/\b(?:no|tal vez|quizas|a veces|luego|otra|otros|ademas|tambien|mas de)\b/.test(t)&&(t.match(/\bcada\b/g)||[]).length===1&&[...t.matchAll(new RegExp(cantidadMaxima,'gu'))].length===1){
  const k=cantidad56(u[2]),tope=cantidad56(cap[1])
  if(!conocido(k)||!conocido(tope))return
  const prueba='Cada '+u[1]+' aporta '+k+' '+u[3]+'.'
  const patron='Salida = '+k+' × mínimo(entrada, '+tope+').'
  const limite='Solo cuentan las primeras '+tope+' unidades. Las demás aportan cero según esa regla.'
  return {k,tope,cap:true,unidad:u[1],salida:u[3],prueba,patron,limite}
 }
 if(!u||!r||!equivale70(u[1],r[3])||distinto.test(t)||/\b(?:no (?:da|tengo|son|genera|produce)|ni|quizas|aproximadamente|a veces|siempre que|tal vez|entre)\b/.test(t))return
 if((t.match(/\bcada\b/g)||[]).length!==1||[...t.matchAll(new RegExp(rango,'gu'))].length!==1)return
 const k=cantidad56(u[2]),tope=cantidad56(r[2])
 if(!conocido(k)||!conocido(tope))return
 const estricto=/menos de|debajo/.test(r[1])&&!r[1].startsWith('no ')||/^ex|sin/.test(r[4]||'')
 const prueba='Cada '+u[1]+' aporta '+k+' '+u[3]+'.'
 const patron='Salida = '+k+' × entrada, con 0 ≤ entrada '+(estricto?'<':'≤')+' '+tope+'.'
 const limite='Solo conozco la regla para cantidades '+(estricto?'menores que ':'menores o iguales a ')+tope+'. Fuera de ese intervalo necesito otra observación o una regla nueva.'
 return {k,tope,estricto,unidad:u[1],salida:u[3],prueba,patron,limite}
}
function objetivo(t,q){
 const salida=t.match(/\bcuant[oa]s ([a-zñ]+)\b/u)?.[1]
 if(!salida||/^(?:de|se|hay|son|da|mas|menos|puedo|letras|caracteres|silabas)$/.test(salida))return
 const s=t.replace(/\b(?:parto|empiezo|partimos|comienzo|empezamos) (?:de|en) (?:cero|0)\b/g,'')
 const tokens=s.split(' ')
 const indices=tokens.flatMap((w,i)=>!/^un[ao]?$/.test(w)&&cantidad56(w)!==null?[i]:[])
 if(indices.length!==1)return
 const i=indices[0],x=cantidad56(tokens[i]),entrada=tokens[i+1]
 if(!conocido(x)||!entrada||!/^([a-zñ]+)$/.test(entrada)||/^(?:de|por|y|o|mas|menos)$/.test(entrada))return
 const palabras=q.toLowerCase().normalize('NFC').match(/[\p{L}]+/gu)||[]
 const tilde=w=>palabras.find(k=>n(k)===w)||w
 return {x,entrada:tilde(entrada),salida:tilde(salida)}
}
function aplicar(h,d){
 const {x,entrada,salida}=d
 if(h.clase)return aplicarEspecial(h,d)
 if(h.cap){
  const cuentan=Math.min(x,h.tope),total=cuentan*h.k
  const paso='De '+x+' '+entrada+' cuentan '+cuentan+'. '+h.k+' × '+cuentan+' = '+total+' '+salida+'.'
  return {...h,texto:paso+' '+h.limite,prueba:h.prueba+' Tomo el menor entre '+x+' y '+h.tope+'. '+paso}
 }
 const dentro=h.estricto?x<h.tope:x<=h.tope
 const paso=x+(x<h.tope?' < ':x>h.tope?' > ':' = ')+h.tope
 const prueba=h.prueba+' Comparé la entrada con el límite. '+paso+'. '+(h.estricto?'El extremo está excluido.':'El extremo está incluido.')
 if(!dentro)return {...h,duda:true,prueba,texto:'Con '+x+' '+entrada+' quedas fuera del intervalo comprobado. '+prueba+' No sé cuántos '+salida+' se obtienen en total. El límite no dice qué pasa después.'}
 const calculo=h.k+' × '+x+' = '+(h.k*x)
 return {...h,prueba:prueba+' '+calculo+'.',texto:'Con '+x+' '+entrada+' sí se cumple el límite. '+paso+'. En total obtengo '+(h.k*x)+' '+salida+'. '+calculo+'.'}
}
export function crearVigencia70(){
 let actual=null
 function borrar(){actual=null}
 function turno(q){
  const previo=actual
  borrar()
  const t=n(q)
  if(!t||/\d[.,]\d|[+−\-×*/=%]/.test(q)||/\b(?:no aprendas|no registres|borra|olvida|traduce|repite|otro tema|privado)\b/.test(t))return null
  if(previo&&/^(?:ok|gracias|vale|de acuerdo|entendido|bien|si|aj[aá])$/.test(t)&&previo.edad<2){actual={...previo,edad:previo.edad+1};return null}
  const dato=!/[¿?]/.test(q)&&(conversion(t)||topeSalida(t)||obtener(t))
  if(dato){
   const h={...dato,fuente:q}
   actual={h,edad:0}
   if(previo?.d){
    actual.d=previo.d
    return aplicar(h,previo.d)
   }
   return {...h,texto:'Entendido. '+h.prueba+' '+h.limite}
  }
  const especial=destinoEspecial(t)
  if(!previo?.h&&!especial&&!(traslado.test(t)&&contexto.test(t)))return null
  if(distinto.test(t)||/\b(?:no hay|nunca|sin aplicar|no quiero|no sabemos si)\b/.test(t))return null
  const continuacion=t.match(/^(?:y |ahora )?(?:para|si (?:son|tengo|completo|entran)|con) (\d{1,5})(?: ([a-zñ]+))?$/u)
  let d=especial||objetivo(t,q)
  if(!d&&previo?.h&&previo.d&&continuacion&&(!continuacion[2]||equivale70(continuacion[2],previo.d.entrada)))d={...previo.d,x:Number(continuacion[1])}
  if(!d)return null
  if(!previo?.h){
   const texto=especial?.modo==='lineal'?'¿Qué regla de conversión vincula '+d.entrada+' con '+d.salida+' y entre qué valores se cumple?':especial?.modo==='techo'?'Falta la regla que relaciona '+d.entrada+' con '+d.salida+'. ¿Cuántos '+d.salida+' se conceden por unidad y hay un máximo?':/\b(?:forma|manera) de (?:contar|puntuar|sumar)\b/.test(t)?'Me falta la regla de conteo. ¿Cuántos '+d.salida+' aporta cada unidad y cuántos de los '+d.x+' '+d.entrada+' se cuentan como máximo?':'Me falta la regla y su límite. ¿Cuántos '+d.salida+' aporta cada unidad y hasta qué cantidad de '+d.entrada+' se ha comprobado? ¿Se incluye el último valor?'
   actual={d,edad:0}
   return {texto,prueba:texto,patron:'Pendiente',limite:'Necesito el intervalo de validez.',duda:true}
  }
  if(!traslado.test(t)&&!equivale70(d.entrada,previo.d?.entrada||previo.h.unidad))return null
  actual={h:previo.h,d,edad:0}
  return aplicar(actual.h,d)
 }
 return {turno,borrar,activa:()=>!!actual}
}
