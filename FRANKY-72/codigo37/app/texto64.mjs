// Separa lo que se quiere hacer del texto que recibe la operación.
// Los elementos entre comillas nunca son órdenes ni presentaciones.
import {normal59 as norm} from './indice59.mjs'
import {vinculo62} from './encargo62.mjs'
import {sustantivo56} from './numero56.mjs'
const seg=new Intl.Segmenter('es',{granularity:'grapheme'})
const partir=s=>Array.from(seg.segment(s),z=>z.segment)
const palabras=s=>s.match(/[\p{L}\p{M}\p{N}]+/gu)||[]
const minus=s=>s.toLocaleLowerCase('es')
const vocal=s=>/^[aeiouáéíóúü]$/iu.test(s)
const letra=s=>/^\p{L}\p{M}*$/u.test(s)
const partes=s=>s.replace(/^[¿¡\s]+|[.?!,;\s]+$/gu,'').trim()
const literal=s=>'«'+s+'»'
const falta=m=>({operacion:'aclarar el texto',datos:'Falta un dato.',prueba:m,estado:'pendiente',texto:m})
const terminos={vocales:vocal,consonantes:c=>letra(c)&&!vocal(c),letras:letra,espacios:c=>/\s/u.test(c),dígitos:c=>/\p{Nd}/u.test(c),caracteres:()=>true}
const citasRE=/[«“"'‘“]([^«»“”"'‘’\n]{0,400})[»”"'’]/gu
const ruido=/ (?:por favor|porfa|bro|xd|wey)$/iu
function destino(s){
 const re=[
 /(?:\b(?:tiene[n]?|hay en|contiene[n]?|componen|forman|aparecen en|figuran en|suman en|lleva[n]?|integran|incluye|de|en|para)\s+)(?:(?:la|el)\s+)?(?:(?:palabra|cadena|frase|nombre|texto|t[eé]rmino)\s+)?([\p{L}\p{M}\p{N}_-]+)(?:\s+(?:en total|en espa[nñ]ol|sin (?:contar )?espacios|con espacios|contando espacios|al rev[eé]s|por favor|en (?:mi|ma)y?[uú]sculas))?$/iu,
 /(?:pasa|pon|convierte|escribe|escribeme|escr[ií]beme|se escribe|transforma|cambia|dame|devuelve|dime)\s+(?:(?:la )?palabra\s+)?([\p{L}\p{M}\p{N}_-]+)\s+(?:a|en|al|todo en|todo a)\s+(?:min[uú]sculas?|may[uú]sculas?|rev[eé]s|plural|singular)$/iu,
 /(?:min[uú]sculas?|may[uú]sculas?|rev[eé]s|invierte|deletrea|deletrear|voltea|invierte las letras de|escribe de atr[aá]s hacia adelante)\s+(?:(?:la )?palabra\s+)?([\p{L}\p{M}\p{N}_-]+)$/iu,
 /(?:^|\s)([\p{L}\p{M}\p{N}_-]+)[, ]+\s*(?:cu[aá]nt[ao]s?|tiene\s+\d+|lleva\s+\d+|se escribe\b)/iu,
 /(?:letras?|caracteres?|vocales?|consonantes?|espacios?|d[ií]gitos?|palabras?)\s+(?:de |en |del )?(?:la palabra |el texto |el nombre )?([\p{L}\p{M}\p{N}_-]+)$/iu
 ]
 for(const r of re){
  const s1=s.match(r)?.[1]
  if(s1&&!/^(?:y|entonces|oye|tambien|pues|pero|bro|ahora|nomas|dime|que|va|vocales|letras|espacios|caracteres|palabras|consonantes|tiene|hay|en|de|primer[ao]|ultima|misma|esa|esta|ella|el|lo|la|nombre|texto|frase|palabra|cadena|total|es|cuantas|por|como|ahora|mayusculas?|minusculas?)$/.test(norm(s1)))return s1
 }
 return ''
}
export function crearTexto64(){
 let ultimo='',edad=0,reciente=''
 const borrar=()=>{ultimo='';edad=0;reciente=''}
 function turno(q,heredado,referente=''){
  if(++edad>4)borrar()
  const s=partes(q.normalize('NFC')).replace(ruido,'').replace(/, +franky$/iu,'').replace(/[ ,]+$/,'')
  const citas=Array.from(s.matchAll(citasRE),v=>v[1])
  const n=norm(s.replace(citasRE,' literal '))
  if(!citas.length&&(/\b(?:ultima palabra (?:sobre|en|del? |la)|tiene la ultima palabra|quien (?:tiene|dice) la ultima palabra|primera palabra en|palabras por minuto|palabras correctas|juego de palabras|longitud de onda|catetos?|hipotenusa|perimetro)\b/.test(n)||/\blongitud\b/.test(n)&&!/\b(?:texto|cadena|palabra|termino|nombre|frase)\b/.test(n)))return null
  const tomar=t=>{ultimo=t;edad=0;reciente=''}
  const simple=n.replace(/^(?:y |oye |ahora |entonces |pues |dime |por favor |ponlo |pasa a |en |a )+/,'')
  if(citas.length===1&&/^(?:(?:toma|usa|guarda|considera|te doy|trabaja con|la|el|mi) )?(?:(?:la|el|esta|este|mi) )?(?:frase|texto|palabra|termino|cadena)(?: es| sera)? literal$/.test(n)){
   tomar(citas[0]);return {texto:'Tomé '+literal(ultimo)+' como texto de este hilo. ¿Qué hago con él?',operacion:'separar el dato de la petición',datos:literal(ultimo),prueba:'Lo mantengo como texto dentro de este hilo.',estado:'recuperado'}
  }
  if(!citas.length&&referente&&/\b(?:su nombre|ese nombre|el nombre de el)\b/.test(n)&&/\b(?:letras|caracteres|vocales|consonantes|palabras|mayusculas|minusculas|deletrea|invierte|letra|al reves)\b/.test(n)){
   const r=turno(s.replace(/\b(?:su nombre|ese nombre|el nombre de [eé]l)\b/iu,literal(referente)))
   if(r)r.datos='Recuperé el referente del turno anterior · '+r.datos
   return r
  }
  if(!citas.length&&/\b(?:letras|caracteres|vocales|consonantes|palabras|mayusculas|minusculas|deletrea|invierte|letra|al reves)\b/.test(n)){
   const m=s.match(/\b(?:el )?(nombre de tu (?:agente|capit[aá]n|creador)|tu (?:propio )?nombre|nombre de (?:tu agente|tu capit[aá]n|tu creador|franky))\b/iu)
   if(m){
    const campo=/agente/i.test(m[1])?'agente':/(?:creador|capit)/i.test(m[1])?'capitan':'nombre'
    const r=turno(s.replace(m[0],literal(vinculo62[campo])))
    if(r)r.datos='Recuperé de mi identidad el campo '+campo+' · '+r.datos
    return r
   }
  }
  const comparar=/\b(?:cuant[oa]s?|numero de|suma|cuenta|cuentame|contar|cantidad de|conteo|total de|veces|hay|tiene|lleva|comprueba|verifica|longitud|largo|tamaño)\b/.test(n)
  const cuentaLetra=s.match(/(?:veces (?:aparece|se repite|figura|sale|hay)|(?:cuenta|contar|cu[aá]ntas) (?:las? )?letras?|cantidad de|veces est[aá]|cu[aá]ntas)\s+(?:(?:la )?letra\s+|la )?[«“"']?(\p{L})[»”"']?(?:\s+(?:en|hay|tiene|aparec|de)|$)/iu)?.[1]
  const dosOpciones=/\b(?:mayusculas?|minusculas?|reves)\b.*\b(?:y|luego|despues)\b.*\b(?:mayusculas?|minusculas?|reves)\b/.test(n)
  if(!citas.length&&/\b(?:mas de|menos de|en total hay|tiene mas|tiene menos)\b/.test(n))return null
  const lugar=n.match(/\b(primera?|segunda?|tercera?|ultimo|ultima|penultima|primer|segundo|tercer|cuarto|cuarta) (letra|caracter|palabra)\b/)
  const forma=n.match(/\b(plural|singular) (?:de|del|para|la palabra)\b|\b(?:pon|dame|pasa|convierte|cambia|escribe)\b.*\b(?:en|al|a) (plural|singular)$/)
  let op=cuentaLetra&&comparar?'frecuencia':lugar?'posicion':forma?'numero':/\b(?:en|a|todo|con|convertir a|ponlo) (?:letras )?minusculas?\b/.test(n)||/^minusculas?$/.test(simple)?'minusculas':/\b(?:en|a|todo|con|ponlo) (?:letras )?mayusculas?\b/.test(n)||/^mayusculas?$/.test(simple)?'mayusculas':/\b(?:al reves|invierte|invertid[oa]|inviertel[oa]|voltea|de atras (?:para|hacia) adelante|al reves)\b/.test(n)?'inversion':/\b(?:deletrea|deletrear|deletrealo)\b/.test(n)?'deletreo':''
  if(op==='inversion'&&!citas.length&&!ultimo&&/\b(?:matriz|color|orden de|imagen|signo|estados|polaridad|valores|sentido|fraccion|condicion|relacion|papeles|direccion|video|foto|escena|lista)\b/.test(n))return null
  if(comparar||ultimo&&/^(?:solo |sus |las |los )?(?:vocales|letras|caracteres|consonantes|palabras|espacios|digitos)$/.test(simple)){
   const a=n.match(/\b(vocales?|consonantes?|letras?|caracteres|caracter|palabras?|digitos?|espacios?|longitud)\b/)
   const term=a?.[1]
   if(!op&&term&&(!/^(?:palabra|letra)$/.test(term)||/\b(?:cuantas palabras|cuantas letras|longitud|cuenta las letras|cuantas vocales|cuantos caracteres)\b/.test(n))){
    op=term==='longitud'||term==='caracter'?'caracteres':term.startsWith('digito')?'dígitos':term.endsWith('s')?term:term+'s'
   }
  }
  if(heredado&&citas.length===1&&(!op||op==="letras"&&/consonanticas/.test(n)))op=heredado
  if(ultimo&&reciente&&/^(?:y |ahora )?(?:con |sin |contando |sin contar )(?:los )?espacios$/.test(n))op='caracteres'
  if(!op)return null
  if(!citas.length&&['palabras','letras','caracteres','vocales','consonantes','espacios','dígitos'].includes(op)&&!/(?:cuant[oa]s|cuenta|contar|cantidad de|numero de|total de|conteo de|longitud de) (?:las |los |la |el )?(?:palabras|letras|caracteres|vocales|consonantes|espacios|digitos|texto|palabra|cadena|termino|nombre|frase)\b|\b(?:tiene|hay) \d+ (?:letras|palabras|caracteres)\b/.test(n)&&!ultimo)return null
  if(!citas.length&&/\b(?:png|jpg|svg|html|documento|nombre del archivo|ruta del archivo|animacion|formato|archivo)\b/.test(n))return null
  if(/\b(?:cuantos digitos tiene el numero atomico|longitud de onda|cuantas palabras sabes|cuenta una historia|en palabras sencillas|en otras palabras)\b/.test(n))return null
  let t=citas.length?citas.at(-1):destino(s)
  if(op==='frecuencia'&&citas.length===1&&citas[0].length===1&&/\ben\s+\S+$/iu.test(s))t=destino(s)||ultimo
  if(!citas.length&&/\b(?:cuantas? (?:letras|palabras|vocales|consonantes)|cuantos? (?:caracteres|digitos)) (?:tiene|hay|lleva|son)(?: en (?:ella|esa|la misma|el texto))?$/.test(n)&&/^(?:(?:y|ahora|entonces|oye|franky|bro|dime) )*cuant/.test(n))t=''
  if(!t&&ultimo&&!/\bsu nombre\b/.test(n)&&(/\b(?:misma|mismo|esa|ese|esto|esa otra|le|su|sus|ahora|anterior|ponlo|pasalo|inviertelo)\b/.test(n)||/^(?:y |en |a |cuantas? |cuantos? |sin |con )/.test(n)||simple.split(' ').length<=3))t=ultimo
  if(!t&&!citas.length){
   if(/^(?:(?:y|ahora) )?(?:cuant[ao]s (?:caracteres|letras|vocales|palabras) (?:hay|tiene)|en (?:minusculas|mayusculas)|invierte la palabra|deletrea|cuenta las vocales)$/.test(n))return falta('¿Qué texto quieres que use? Escríbelo entre comillas.')
   return null
  }
  if(!t&&citas.length===1&&citas[0]!=='')return falta('¿Qué texto quieres que use?')
  if(dosOpciones)return falta('Veo dos transformaciones. ¿Cuál hago primero?')
  if(op==='numero'&&(!/^\p{L}+$/u.test(t)||t.length>48))return null
  if(citas.length>1&&op!=='frecuencia'&&!/\b(?:son|tiene|coincide|igual|correcto|cierto|verifica|comprobar)\b/.test(n))return falta('Hay varios textos. ¿Cuál uso?')
  const d=literal(t),chars=partir(t),sin=/\b(?:sin (?:los |contar (?:los )?|incluir (?:los )?)?|ignora(?:ndo)? (?:los )?|excluye (?:los )?)espacios\b/.test(n)
  function salida(texto,operacion,prueba,valido,estado='comprobado'){
   if(!valido)return falta('Mis dos comprobaciones no coinciden. Necesito revisar el dato antes de dar el resultado.')
   tomar(t);reciente=op
   return {texto,operacion,datos:d,prueba,estado}
  }
  if(op==='numero'){
   const k=forma[1]||forma[2],r=sustantivo56(minus(t))
   if(!r?.correcto||!r[k])return null
   const v=r[k],otra=sustantivo56(v)
   return salida('El '+k+' de '+d+' es '+literal(v)+'.','cambiar a '+k,'Consulté la flexión del sustantivo. El lema es '+r.lema+'.',!!otra,'deducido')
  }
  if(op==='posicion'){
   const [_,ord,unidad]=lugar
   const l=unidad==='palabra'?palabras(t):unidad==='letra'?chars.filter(letra):chars
   const idx=/^ultim/.test(ord)?l.length-1:ord==='penultima'?l.length-2:/^seg/.test(ord)?1:/^ter/.test(ord)?2:/^cua/.test(ord)?3:0
   if(idx<0||idx>=l.length)return falta('Solo hay '+l.length+' elementos. Esa posición no existe.')
   const v=l[idx]
   return salida(literal(v)+'.','buscar '+ord+' '+unidad,'Conté desde el otro extremo y recuperé '+literal(v)+'.',l.slice().reverse()[l.length-idx-1]===v)
  }
  if(['minusculas','mayusculas','inversion','deletreo'].includes(op)){
   const invertir=op==='inversion',separar=op==='deletreo',alta=op==='mayusculas'
   const v=invertir?chars.slice().reverse().join(''):separar?chars.join(' · '):alta?t.toLocaleUpperCase('es'):minus(t)
   const ok=invertir?partir(v).reverse().join('')===t:separar?v.split(' · ').join('')===t:chars.map(c=>alta?c.toUpperCase():c.toLowerCase()).join('')===v
   return salida(v,invertir?'invertir caracteres':separar?'deletrear':alta?'convertir a mayúsculas':'convertir a minúsculas',invertir||separar?'Al deshacer la operación recuperé el original.':'Contrasté la conversión completa con la de cada carácter.',ok)
  }
  if(!['palabras','frecuencia',...Object.keys(terminos)].includes(op))return null
  const selector=op==='frecuencia'?c=>minus(c)===minus(cuentaLetra):op==='palabras'?()=>true:terminos[op]
  const lista=op==='palabras'?palabras(t):sin?chars.filter(x=>!/\s/u.test(x)):chars
  const elegidos=lista.filter(selector)
  const distintos=/\b(?:distint[oa]s|diferentes|unic[oa]s|sin repetir)\b/.test(n)
  const n1=distintos?new Set(elegidos.map(minus)).size:elegidos.length
  const otra=op==='palabras'?t.split(/[^\p{L}\p{N}\p{M}]+/gu).filter(Boolean):Array.from(seg.segment(t),c=>c.segment)
  let n2=0,excluidas=0
  const vistas=new Set()
  for(const c of otra){
   if((sin&&/\s/u.test(c))||!selector(c)||(distintos&&vistas.has(minus(c)))){excluidas++;continue}
   n2++;vistas.add(minus(c))
  }
  const singular={caracteres:'carácter',palabras:'palabra',vocales:'vocal',consonantes:'consonante',letras:'letra',espacios:'espacio',dígitos:'dígito'}
  const tipo=op==='frecuencia'?(n1===1?'aparición de ':'apariciones de ')+literal(cuentaLetra):(n1===1?singular[op]:op)+(distintos&&n1!==1?' diferentes':'')+(op==='caracteres'&&sin?' sin espacios':'')
  const afirmacion=norm(s.replace(citasRE,' literal ')).match(/\b(?:tiene|contiene|hay|lleva|son|da)\s+(\d+)\s+(?:vocales|palabras|letras|caracteres|digitos|consonantes|espacios|veces)\b/)
  const comp=afirmacion?(+afirmacion[1]===n1?'Sí, coincide. ':'No coincide. '):''
  const detalle=otra.length<=30?' Selección en orden · '+elegidos.map(c=>/\s/u.test(c)?'␣':c).join(' · ')+'.':''
  return salida(comp+n1+' '+tipo+'.','contar '+tipo,'Recuento por descarte, '+otra.length+' − '+excluidas+' = '+n2+'.'+detalle,n1===n2&&n2===otra.length-excluidas)
 }
 return {turno,borrar}
}

