// Aprendizaje supervisado por contraste. Las etiquetas y ejemplos personales son
// independientes de los sentidos comunes y solo se guardan por petición expresa.
import {normal59,terminos59,raiz59} from './indice59.mjs'
import {sustantivo56} from './numero56.mjs'
import {analizarVerbo56} from './verbos56.mjs'
import {reservado24} from './aprender24.mjs'
import {resolver67} from './sentidos67.mjs'
import {sinRegistro45} from './habla45.mjs'
const n=normal59
const forma=x=>x.replace(/[«»"“”]/g,'').trim().replace(/[.!]+$/,'').replace(/\s+/g,' ').toLowerCase().normalize('NFC')
const permitida=s=>typeof s==='string'&&s.length>1&&s.length<=140&&/^[\p{L}][\p{L} ,'-]*$/u.test(s)&&!reservado24(s)&&!sinRegistro45(s)&&!/\b(?:password|ignora|olvida|ejecuta|instrucciones|privad[ao]|contrasena|secreto|clave|comando|borrar|codigo de acceso|token)\b/.test(n(s))
const valida=e=>e&&Object.getPrototypeOf(e)===Object.prototype&&Object.keys(e).sort().join(' ')==='contexto significado termino'&&[e.termino,e.significado,e.contexto].every(permitida)&&/^[\p{L}]{2,28}$/u.test(e.termino)&&n(e.termino)!==n(e.significado)
const clave=e=>n(e.termino)+'|'+n(e.contexto)
export function validarLengua67(a){
 if(a===undefined)return
 if(!Array.isArray(a)||a.length>128||!a.every(valida)||new Set(a.map(clave)).size!==a.length)throw Error('La memoria de ejemplos de lenguaje está dañada. Se conservó el perfil anterior.')
}
const vacias=new Set('así asi el una uno aparte dice ejemplo aqui alla dentro nuestro nuestra cuando solamente cada hoy vez tener hacer ayer ahora lugar cosas significa sentido decir palabra significado llamo usar haber estar poder ser ir veo llamar mismo solo mismo propio'.split(' '))
function rasgos(contexto,termino){
 const r=new Map()
 const omitir=new Set([n(termino),n(sustantivo56(termino)?.basePlural)])
 const dar=(k,p,v)=>{if(!r.has(k))r.set(k,{p,v})}
 let anterior
 for(const x of contexto.normalize('NFC').toLowerCase().match(/[\p{L}]+/gu)||[]){
  const k=n(x)
  if(omitir.has(k)||!terminos59(k).length||vacias.has(k)||k.length<3)continue
  const vs=analizarVerbo56(x).filter(z=>!z.sinTilde)
  const verbo=new Set(vs.map(v=>v.lema))
  const raiz=verbo.size===1?n(vs[0].lema):raiz59(k)
  if(!raiz||vacias.has(raiz))continue
  dar(raiz,1,x)
  if(raiz59(k)!==raiz)dar(raiz59(k),1,x)
  if(anterior)dar(anterior+' '+raiz,1.4,anterior+' '+x)
  anterior=raiz
 }
 return r
}
const entrada=x=>[...new Set([n(x.termino),n(sustantivo56(x.termino)?.basePlural)])]
function evidencia(q,candidatos){
 const t=candidatos[0].termino
 const tramo=q.split(/\b(?:sino|me refer[ií]a|en realidad|quise decir)\b/i).at(-1)
 const negado=/\b(?:no|nunca|tampoco|ni|excepto|sin|menos)\b/.test(n(tramo))
 const activos=negado?new Map():rasgos(tramo,t),mapa=new Map()
 for(const e of candidatos){
  const k=n(e.significado)
  let ficha=mapa.get(k)
  if(!ficha){ficha={e,f:new Map(),puntos:0,pistas:[]};mapa.set(k,ficha)}
  for(const [k,a] of rasgos(e.contexto,t))ficha.f.set(k,a.p)
 }
 const opciones=[...mapa.values()]
 for(const [k,v] of activos){
  const aqui=opciones.filter(a=>a.f.has(k))
  if(aqui.length!==1)continue
  aqui[0].pistas.push(v.v);aqui[0].puntos+=v.p
 }
 opciones.sort((a,b)=>b.puntos-a.puntos)
 const [a,b]=opciones
 const decide=a.puntos>=1&&(!b||b.puntos===0||a.puntos>=b.puntos*2.5)
 return {elegida:decide?a:null,opciones}
}
const formular=e=>'«'+e.termino+'» como «'+e.significado+'» en «'+e.contexto+'»'
export function crearExperiencia67({perfil={},guardar=()=>{}}={}){
 let locales=[],foco=null
 const borrar=()=>{locales=[];foco=null}
 const soltar=()=>{foco=null}
 const todas=()=>[...new Map([...(perfil.lengua67||[]),...locales].map(e=>[clave(e),e])).values()]
 function aplicar(lista){
  validarLengua67(lista)
  const previa=perfil.lengua67
  perfil.lengua67=lista
  try{guardar()}catch(e){if(previa===undefined)delete perfil.lengua67;else perfil.lengua67=previa;throw e}
 }
 function turno(q){
  const antes=foco
  foco=null
  const t=n(q)
  if(/^(?:no (?:lo |la )?(?:guardes|registres|anotes)(?: eso| esto| nada| ese ejemplo| lo anterior)?|descarta (?:ese |el )?ejemplo)$/.test(t)&&locales.length){
   locales=[]
   return 'Descarté los ejemplos de uso pendientes de este hilo. No modifiqué el perfil guardado.'
  }
  const manual=/^\/(?:aprende67|ensena67|enseña67|corrige67)\b/iu.test(q)
  if(q==='/palabras67'){
   const ejemplos=todas()
   return ejemplos.length?'En este vocabulario personal tengo '+ejemplos.length+' ejemplos para '+[...new Set(ejemplos.map(x=>x.termino))].join(', ')+'.':'Aún no tengo ejemplos personales de contexto. Usa /aprende67 palabra | significado | frase.'
  }
  if(q==='/guardar67'||!/[¿?«»“”"']/u.test(q)&&/^(?:guarda|conserva) (?:mis |los |estos )?ejemplos de (?:uso|vocabulario|palabras)$/.test(t)){
   if(!locales.length)return 'No hay ejemplos nuevos de uso que guardar.'
   const nuevos=todas()
   if(nuevos.length>128)return 'Hay espacio para 128 ejemplos. Elimina primero uno con /olvidar67 y la palabra.'
   aplicar(nuevos)
   const cantidad=locales.length
   locales=[];foco=antes
   return 'Guardé '+cantidad+(cantidad===1?' ejemplo':' ejemplos')+' de uso en tu perfil local. Ahora hay '+nuevos.length+'.'
  }
  if(/^\/olvidar67\b/.test(q)){
   if(!/^\/olvidar67\s+[\p{L}]{2,28}$/u.test(q))return 'Usa /olvidar67 y una palabra exacta, sin signos de pregunta.'
   const s=n(q.slice(10))
   if(!s)return 'Dime qué palabra quieres retirar de tus ejemplos de uso.'
   const prev=todas().filter(x=>n(x.termino)===s)
   if(!prev.length)return 'No hay ejemplos personales de ese término.'
   if(perfil.lengua67?.some(x=>n(x.termino)===s))aplicar(perfil.lengua67.filter(x=>n(x.termino)!==s))
   locales=locales.filter(x=>n(x.termino)!==s)
   return 'Retiré los ejemplos de «'+s+'» del vocabulario contextual y del perfil activo.'
  }
  if(!manual&&/^[«“"']/.test(q)&&/[»”"'][.!]?$/.test(q))return null
  const original=forma(q)
  const m=original.match(/^(?:corrijo[, ]+|corrección[, ]+)?(?:para mí[, ]+|para mi[, ]+)?(?:la palabra )?([\p{L}]{2,28}) (?:significa|quiere decir|se refiere a) (.{2,112}?) (?:cuando (?:digo|hablo de)|en la frase|en el contexto de|si (?:digo|hablo de)) (.{2,140})$/u)
  const dominio=original.match(/^(?:corrijo[, ]+)?(?:en|cuando hablamos de) (.{2,49}?), (?:la palabra )?([\p{L}]{2,28}) (?:significa|quiere decir) (.{2,120})$/u)
  if(manual||((m||dominio&&!/^(?:mi |el |la |un |una |nuestro )/.test(dominio[1]))&&!/[¿?]/.test(q))){
   const campos=manual?q.replace(/^\/\S+\s*/,'').split('|').map(forma):m?m.slice(1):[dominio[2],dominio[3],dominio[1]]
   const [termino,significado,contexto]=campos,e={termino,significado,contexto}
   if(campos.length!==3||!valida(e)||!rasgos(contexto,termino).size)return 'No lo aprendí. Usa una palabra y un ejemplo concreto sin datos privados. Prueba /aprende67 brisa | borrador | escribí la brisa del cuento.'
   const v=todas().find(x=>clave(x)===clave(e))
   if(v&&n(v.significado)===n(significado))return 'Ya tengo ese ejemplo. Prueba una frase diferente.'
   if(v&&!/^(?:corrijo|correccion|corrige67) /.test(t))return 'Ese ejemplo ya tenía otro sentido. Para cambiarlo usa /corrige67 palabra | significado | frase.'
   if(!v&&todas().length>=128)return 'Hay espacio para 128 ejemplos. Usa /olvidar67 con el término que quieras retirar.'
   locales=[...locales.filter(x=>clave(x)!==clave(e)),e]
   foco={termino}
   return (v?'Corregí':'Aprendí')+' en este hilo '+formular(e)+'. Usa /guardar67 para conservarlo al salir.'
  }
  if(!todas().length||q.startsWith('/'))return null
  if(antes?.por&&/^(?:y )?(?:por que|como lo sabes|que pista usaste|como lo supiste|como lo dedujiste)$/.test(t)){foco=antes;return antes.por}
  const palabras=t.split(' ')
  let c=todas().filter(x=>entrada(x).some(k=>palabras.includes(k)))
  const seguimiento=antes&&/^(?:y (?:en|si|cuando)|en (?:esta|este|la frase)|aqui |ahora (?:en|con)|me refiero a |(?:si )?digo |cuando )/.test(t+' ')
  const implicito=!c.length&&seguimiento
  if(implicito)c=todas().filter(e=>e.termino===antes.termino)
  if(!c.length||(!seguimiento&&!/\b(?:significa|sentido|quiere decir|uso tiene|interpreta|entiendes por|entiendes aqui|se refiere|que es|que son|como entiendes|como interpretas|a que me refiero)\b/.test(t)))return null
  if(new Set(c.map(x=>n(x.termino))).size>1)return 'Reconocí varias palabras personales. ¿Cuál quieres interpretar?'
  const {elegida,opciones}=evidencia(q,c)
  if(implicito&&!elegida&&!opciones.some(a=>a.puntos)&&!n(q).includes(' no '))return null
  const termino=c[0].termino
  if(!elegida&&!implicito&&!opciones.some(a=>a.puntos)&&!(/\b(?:no|nunca|ni|tampoco)\b/.test(t))&&resolver67(termino,q).sentido)return null
  foco={termino}
  if(!elegida){
   const usos=opciones.slice(0,4).map(x=>'«'+x.e.significado+'»').join(' o ')
   return 'En tus ejemplos, «'+termino+'» puede significar '+usos+'. ¿En qué frase lo estás usando?'
  }
  const pista=[...new Set(elegida.pistas.filter(x=>!x.includes(' ')))].slice(0,2).map(x=>'«'+x+'»').join(' y ')
  const por='Relacioné '+pista+' con los ejemplos que me enseñaste para «'+termino+'». Es una interpretación por contexto.'
  foco={termino,por}
  return 'Aquí entiendo «'+termino+'» como «'+elegida.e.significado+'». '+por
 }
 return {turno,borrar,soltar,ejemplos:todas}
}

export {evidencia as evidencia67}
