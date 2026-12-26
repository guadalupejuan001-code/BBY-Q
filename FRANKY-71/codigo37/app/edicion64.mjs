// Solo se interpretan instrucciones fuera de las citas. Una edición vive en
// el hilo actual y su resultado puede servir como texto del turno siguiente.
import {normal59 as normal} from './indice59.mjs'
import {analizarFrase56,flexionarFrase56} from './lengua56.mjs'
import {sustantivo56} from './numero56.mjs'
import {crearTexto64} from './texto64.mjs'

const orden=new Intl.Collator('es',{sensitivity:'base',numeric:true})
const comillas=/«([^»]*)»|“([^”]*)”|"([^"]*)"|‘([^’]*)’|'([^']*)'/gu
const token=/[\p{L}\p{M}\p{N}]+(?:[-’'][\p{L}\p{M}\p{N}]+)*/gu
const ordinales=['primera','segunda','tercera','cuarta','quinta','sexta','septima','octava','novena','decima']
const posicion=/\b(primera|segunda|tercera|cuarta|quinta|sexta|septima|octava|novena|decima|ultima|penultima|\d+)(?: a)?\b/
function indice(o,n){
 if(o==='ultima')return n-1
 if(o==='penultima')return n-2
 return /^\d+$/.test(o)?Number(o)-1:ordinales.indexOf(o)
}
const cita=t=>'«'+t+'»'
const pedir=texto=>({texto,operacion:'aclarar la edición',datos:'Falta precisar el texto o la operación.',prueba:'No he hecho cambios.',estado:'pendiente'})
const copiar=t=>({texto:t,operacion:'copiar literalmente',datos:cita(t),prueba:'Conservé el contenido de la cita, con sus signos y su escritura.',estado:'comprobado'})
const ficheros=/\b(?:archivo[s]?|documentos?|ficheros?|carpetas?|ruta|pdf|png|jpg|html|csv|txt|json|codigo|editor|descarga|portapapeles|url|imagen|web|pagina)\b/
const textoRE=/\b(?:texto|frase|oracion|cadena|palabras?|lista|fragmento|parrafo|cita)\b/
const prefijo=/^(?:(?:franky|oye|por favor|porfa|ahora|y|puedes|podrias|quiero que|necesito que|entonces) )+/
const esCopia=/^(?:copia|copiar|copia(?:r)?l[ao]|copies|repite|repite(?:me|l[ao])|repetir|reproduce|reproducir|transcribe|transcribir|devuelve (?:exactamente|literalmente|sin cambios))\b/
const esCambio=/\b(?:sustituye|sustituir|reemplaza|reemplazar|cambia|cambiar|remplaza)\b/
const separa=(t,p)=>[t.slice(0,p.index),t.slice(p.index+p[0].length)]

export function crearEdicion64(){
 let actual='',origen='',edad=0,espera='',opciones=[]
 const lector=crearTexto64()
 function borrar(){actual='';origen='';edad=0;espera='';opciones=[];lector.borrar()}
 function turno(q){
  if(++edad>3)borrar()
  if(typeof q!=='string'||q.startsWith('/')||q.length>6000)return null
  const citas=[]
  const exterior=q.replace(comillas,(_,a,b,c,d,e)=>{citas.push(a??b??c??d??e);return ' literal '})
  const n=normal(exterior).replace(prefijo,'')
  const previa=espera
  espera=''
  if(ficheros.test(n)||/\b(?:a|en|desde|hacia) literal$/.test(n)&&citas.some(v=>/^(?:[A-Za-z]:[\\/]|[./]|.*\.[a-zA-Z0-9]{2,5}$)/.test(v))){borrar();return null}
  const solo=citas.length===1&&n==='literal'
  function usar(t,v=t){origen=t;actual=v;edad=0;opciones=[]}
  function editar(t,texto,operacion,prueba,estado='comprobado'){
   if(!texto.trim())return pedir('La edición dejaría el texto vacío. ¿Quieres quitarlo todo?')
   usar(t,texto)
   return {texto,operacion,datos:cita(t),prueba,estado}
  }
  function recibir(t){
   if(!t.trim())return pedir('¿Qué texto quieres usar? Escríbelo entre comillas.')
   usar(t)
   return {texto:'Tomé '+cita(t)+' para esta conversación. ¿Qué hago con el texto?',operacion:'tomar texto',datos:cita(t),prueba:'Lo mantengo en este hilo.',estado:'recuperado'}
  }
  if(previa==='copia'&&solo){usar(citas[0]);return citas[0]?copiar(citas[0]):pedir('¿Qué quieres copiar? La cita está vacía.')}
  if(/\b(?:dos|varios|ambos|estos) (?:textos|parrafos|mensajes|avisos|fragmentos)\b/.test(n)&&/\b(?:corr[ie]|corregir|editar|elegir|tengo|traigo|te doy|te paso|te envio)\w*\b/.test(n)){
   borrar();opciones=citas;espera='seleccion'
   return pedir('¿Cuál de los textos quieres que corrija? Indica su posición o pásame solo ese texto.')
  }
  if(previa==='seleccion'){
   if(/\b(?:uno de los dos|uno de ellos|cualquiera|uno de esos|alguno)\b/.test(n)){
    espera=previa;return pedir('¿Cuál de los dos textos quieres corregir, el primero o el segundo?')
   }
   const i=/^(?:el )?primero$/.test(n)?0:/^(?:el )?segundo$/.test(n)?1:-1
   if(i>=0)return opciones[i]?recibir(opciones[i]):pedir('¿Puedes pasarme el texto que elegiste?')
   if(solo)return recibir(citas[0])
  }
  if(!citas.length&&/\b(?:dictar\w*|voy a (?:dar|pasar|enviar|escribir)\w*|siguiente|a continuacion)\b/.test(n)&&/\b(?:copi\w*|repit\w*|transcri\w*|reprodu\w*)\b/.test(n)&&textoRE.test(n)){
   borrar();espera='copia';return pedir('Pásame el texto entre comillas y lo copiaré literalmente.')
  }
  if(citas.length===1&&/^(?:te paso|te doy|te dejo|te dicto|te envio|lee|toma|considera|usa|guarda|anota|trabaja con|aqui tienes)? ?(?:(?:la|el|esta|este|mi|una|un) )?(?:(?:frase|texto|oracion|cadena|fragmento|palabra|parrafo)(?: es| sera| siguiente)? )?literal$/.test(n)&&!solo){
   usar(citas[0])
   // Las presentaciones de texto que entiende texto64 siguen por su ruta.
   if(/^(?:(?:toma|usa|guarda|considera|te doy|trabaja con|la|el|mi) )?(?:(?:la|el|esta|este|mi) )?(?:frase|texto|palabra|termino|cadena)(?: es| sera)? literal$/.test(n))return null
   return recibir(citas[0])
  }
  const t=citas[0]??(/\boriginal\b/.test(n)?origen:actual)
  if(esCopia.test(n)&&!citas.length&&/^(?:copia|repite|transcribe|reproduce) (?:literalmente|exactamente|tal cual)\b/.test(n)&&q.includes(':')){
   const v=q.slice(q.indexOf(':')+1).trim()
   if(v){usar(v);return copiar(v)}
  }
  if(esCopia.test(n)&&!/(?:en |a )(?:mayusculas|minusculas)|al reves|invierte|traduce|sin (?:espacios|vocales)|cambia|[0-9]+ veces/.test(n)&&(citas.length||t&&/\b(?:mism[oa]|anterior|original|copial[ao]|tal cual|texto|frase|oracion|literalmente|repitel[ao])\b/.test(n))){
   if(citas.length>1)return pedir('¿Cuál de las citas quieres que copie?')
   if(!t.trim())return pedir('¿Qué texto quieres copiar?')
   usar(t);return copiar(t)
  }
  if(!citas.length&&actual&&/^(?:(?:dime|muestra|muestrame|dame|escribe|devuelve|lee|como queda(?:ria|ron|n)?|cual es|como quedo) )?(?:(?:el|la|esa|ese|las) )?(?:texto|frase|oracion|lista|resultado|palabras|fragmento)(?: ya)?(?: final| corregid[oa]s?| modificad[oa]s?| original| resultante| editad[oa]s?| complet[oa]s?| anterior)?(?: por favor)?$/.test(n)){
   edad=0;return {...copiar(t),estado:'recuperado',operacion:'recuperar el texto del hilo'}
  }
  if(t&&/\b(?:cual es|que es|que|identifica|dime|señala|busca|encuentra) (?:el |su )?verbo\b/.test(n)&&(textoRE.test(n)||citas.length||/^(?:cual es|dime) (?:el|su) verbo$/.test(n))){
   const e=analizarFrase56(t)
   if(!e?.forma||e.error)return pedir('No puedo identificar un verbo inequívoco. ¿Puedes precisar la oración?')
   usar(t)
   return {texto:'El verbo es '+cita(e.forma)+', de '+cita(e.lema)+'.',operacion:'identificar el verbo',datos:cita(t),prueba:'La forma corresponde a '+e.tiempo+' del '+e.numero+'.',estado:'deducido'}
  }
  const numero=n.match(/\b(?:en|al|a) (plural|singular)\b|\b(plural|singular) de\b/)
  if(numero&&!/\b(?:sujeto|predicado|solo el verbo|solo el objeto)\b/.test(n)&&citas.length<=1&&/\s/u.test(t)&&/\b(?:pon|pasa|cambia|convierte|escribe|dame|transforma|ponla|ponlo|pasala|pasalo|plural de|singular de)\b/.test(n)&&!/(?:solo|solamente|unicamente) (?:el|la)/.test(n)){
   const k=numero[1]||numero[2],e=analizarFrase56(t),s=sustantivo56(t)
   const v=e&&!e.error?flexionarFrase56(e,{numero:k}):s?.correcto&&(!s.cantidad||/^un[a]? /iu.test(t))?s[k]:null
   if(v)return editar(t,/^\p{Lu}/u.test(t)?v[0].toUpperCase()+v.slice(1):v,'cambiar a '+k,'Usé la concordancia de número de la frase.','deducido')
  }
  if(!citas.length&&t&&/\b(?:pon|pasa|cambia|convierte|pasala|pasalo|ponla|ponlo)\b/.test(n)&&/\b(?:verbo|oracion|frase|pasala|pasalo|ponla|ponlo)\b/.test(n)){
   const tiempo=n.match(/\b(pasado|presente|futuro)\b/)?.[1]
   if(tiempo){
    const v=flexionarFrase56(analizarFrase56(t),{tiempo})
    if(v)return editar(t,v,'cambiar el tiempo del verbo','Conservé la persona y el número.','deducido')
   }
  }
  // Las posiciones son de izquierda a derecha y no se vuelven a explorar
  // los caracteres introducidos por el reemplazo.
  if(esCambio.test(n)&&citas.length>=2&&/\b(?:por|con|a) literal\b/.test(n)&&!/\b(?:pasado|presente|futuro|plural|singular|verbo)\b/.test(n)){
   if(citas.length>3)return pedir('¿Qué texto debo cambiar y qué fragmento debo reemplazar?')
   const alFinal=/literal (?:por|con|a) literal (?:en|de|dentro de) (?:\w+ )*literal/.test(n)
   const [s,a,b]=citas.length===2?[actual,...citas]:alFinal?[citas[2],citas[0],citas[1]]:citas
   if(!s||!a)return pedir('Necesito el texto y el fragmento que quieres sustituir.')
   const puntos=[]
   for(let i=s.indexOf(a);i!==-1;i=s.indexOf(a,i+a.length)){
    if(/\bpalabra\b/.test(n)&&(/[\p{L}\p{M}\d]/u.test(s[i-1]||'')||/[\p{L}\p{M}\d]/u.test(s[i+a.length]||'')))continue
    puntos.push(i)
   }
   if(!puntos.length)return pedir('No encuentro '+cita(a)+' en el texto. ¿Puedes revisar la escritura?')
   const o=n.match(posicion)?.[1],k=o?indice(o,puntos.length):null
   if(k!==null&&(k<0||k>=puntos.length))return pedir('Hay '+puntos.length+' coincidencias. ¿Cuál quieres reemplazar?')
   if(!o&&puntos.length>1&&/\b(?:solo una|una sola|una aparicion)\b/.test(n))return pedir('Hay varias coincidencias. ¿Cuál debo cambiar?')
   const elegidos=k===null?puntos:[puntos[k]]
   let inicio=0,v=''
   for(const i of elegidos){v+=s.slice(inicio,i)+b;inicio=i+a.length}
   v+=s.slice(inicio)
   return editar(s,v,'sustituir un fragmento','Localicé '+puntos.length+' coincidencias de '+cita(a)+' y reemplacé '+elegidos.length+' por '+cita(b)+'.')
  }
  const lista=/\b(?:lista|palabras|terminos)\b/.test(n)
  const ordenar=/\b(?:ordena|ordenalas|ordenalos|ordenar|ordename|ordene|orden alfabetico|alfabeticamente|de a a z|de z a a)\b/.test(n)
  const invertir=/\b(?:invierte|invertir|voltea|al reves|orden inverso|de atras hacia adelante)\b/.test(n)&&lista&&!/\b(?:caracteres|letras)\b/.test(n)
  const quitar=/\b(?:quita|quitar|borra|elimina|eliminar|suprime|retira|omite|saca)\b/.test(n)&&/\bpalabra\b/.test(n)&&n.match(posicion)
  const tomarLista=/\b(?:lista|palabras)\b/.test(n)&&/^(?:anota|te paso|recuerda|toma|guarda|considera|usa|apunta|te doy)\b/.test(n)
  if(tomarLista||quitar||invertir||ordenar&&(lista||citas.length||actual&&/alfabet|ordenal/.test(n))){
   let s=citas.length>1?citas.join(', '):t
   if(!citas.length){
    const cola=q.match(/(?:[:\n]|\.\s+)\s*([^.:\n?!]+)[.?!]?\s*$/u)?.[1]?.trim()
    if(cola)s=cola
    else if(tomarLista)s=''
   }
   if(!s)return pedir('¿Qué palabras quieres que use? Pásame la lista entre comillas.')
   if(tomarLista&&!quitar&&!invertir&&!ordenar)return recibir(s)
   const partes=[...s.matchAll(token)],xs=partes.map(m=>m[0])
   if(!xs.length)return pedir('No encontré palabras. ¿Qué texto debo usar?')
   if(quitar){
    const k=indice(quitar[1],xs.length)
    if(!partes[k])return pedir('Solo hay '+xs.length+' palabras. ¿Qué posición debo quitar?')
    const [izq,der]=separa(s,partes[k])
    const v=k===0?der.replace(/^[,;:\s]+/u,''):izq.replace(/[,;\s]+$/u,'')+der
    return editar(s,v,'quitar una palabra','Retiré '+cita(xs[k])+' de la posición '+(k+1)+'.')
   }
   const rev=/\b(?:de z a a|descendente|inverso)\b/.test(n)
   const ys=invertir?xs.slice().reverse():xs.slice().sort((a,b)=>(rev?-1:1)*orden.compare(a,b))
   const sin=/\b(?:sin (?:repetir|repetidas|duplicados|duplicadas)|elimina las repetidas|quita las repetidas)\b/.test(n)
   const vistas=new Set()
   const arr=sin?ys.filter(v=>{
    const k=normal(v)
    if(vistas.has(k))return false
    vistas.add(k);return true
   }):ys
   let j=0
   const v=sin?arr.join(s.includes(',')?', ':' '):s.replace(token,()=>ys[j++])
   return editar(s,v,invertir?'invertir el orden de las palabras':'ordenar palabras','Separé '+xs.length+' palabras y devolví '+arr.length+' sin alterar la escritura de cada una.')
  }
  // Reutilizar la lectura de texto en las referencias al resultado editado.
  if(actual&&!citas.length&&/\b(?:mayusculas|minusculas|letras|palabras|caracteres|vocales|consonantes|deletrea|espacios)\b/.test(n)&&/^(?:cuantas? (?:letras|palabras|vocales|consonantes)|cuantos? (?:caracteres|espacios)|ponl[ao] en (?:mayusculas|minusculas)|en (?:mayusculas|minusculas)|deletrea)(?: (?:tiene|hay|la|el|esa|ese|frase|texto|resultado|oracion|final|anterior|en|sin|con|espacios|ahora))*$/.test(n)){
   const r=lector.turno(q+' '+cita(actual))
   if(r&&/convertir a/.test(r.operacion))usar(actual,r.texto)
   return r
  }
  if(citas.length||/\b(?:cambiando de tema|otra cosa|olvida|borra todo)\b/.test(n))borrar()
  return null
 }
 return {turno,borrar}
}
