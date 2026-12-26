// Completar huecos del habla. Las personas, los tiempos y la ortografía
// parten de las formas de la edición 56 y de modelos declarados en el hilo.
import {limpio,norm} from './lengua56.mjs'
import {analizarVerbo56,conjugar56,flexionNueva59,participio56} from './verbos56.mjs'
import {normal59} from './indice59.mjs'
import {sustantivo56} from './numero56.mjs'
const cs=s=>limpio(s).toLowerCase()
const pronombre=/(?<!\p{L})(yo|tú|él|ella|usted|nosotr[oa]s|vosotr[oa]s|ell[ao]s|ustedes)(?!\p{L})/giu
function identificar(texto){
 if(!texto.includes('___'))return null
 const [a,b]=texto.split(/_{2,}/)
 const antes=a.split(/[,;«»]/).at(-1).replace(/[¿?¡!]/g,'').trim()
 const despues=b.replace(/^[\s,;«»]+/,'')
 const p=[...antes.matchAll(pronombre)].at(-1)?.[0].toLowerCase()||despues.match(/^(yo|tú|él|ella|usted|nosotr[oa]s|vosotr[oa]s|ell[ao]s|ustedes)(?!\p{L})/iu)?.[1].toLowerCase()
 const junta=/\b(?:y|e) (?:yo|tú|[A-ZÁÉÍÓÚÑ][\p{L}-]+)\b/u.test(antes)
 if(p==='yo')return [1,junta?'plural':'singular']
 if(p==='tú')return [2,junta?'plural':'singular']
 if(p==='nosotros'||p==='nosotras')return [1,'plural']
 if(p==='vosotros'||p==='vosotras')return [2,'plural']
 if(/^(?:ellos|ellas|ustedes)$/.test(p)||junta||/\b(?:los|las|unos|unas|sus|mis) \p{L}+$/iu.test(antes))return [3,'plural']
 return antes||p?[3,'singular']:null
}
function conjugacion(v,t,p,n,nuevo=false){
 const f=nuevo?flexionNueva59:conjugar56
 const j=p-1+(n==='plural'?3:0)
 if(t==='imperfecto')return conjugar56(v,'pasado',p,n,'imperfecto')
 if(t==='pluscuamperfecto'){
  const participio=participio56(v)
  return participio?['había','habías','había','habíamos','habíais','habían'][j]+' '+participio:null
 }
 if(t==='condicional'){
  const fut=conjugar56(v,'futuro',1,'singular')
  return fut?fut.slice(0,-1)+['ía','ías','ía','íamos','íais','ían'][j]:null
 }
 if(t==='subjuntivo'){
  const irregular={dar:'dé des dé demos deis den',ir:'vaya vayas vaya vayamos vayáis vayan',ser:'sea seas sea seamos seáis sean',saber:'sepa sepas sepa sepamos sepáis sepan',estar:'esté estés esté estemos estéis estén',haber:'haya hayas haya hayamos hayáis hayan'}
  if(Object.hasOwn(irregular,v))return irregular[v].split(' ')[j]
  const yo=f(v,'presente',1,'singular')
  if(!yo||!yo.endsWith('o'))return null
  const ar=v.endsWith('ar')
  let raiz=yo.slice(0,-1)
  if([3,4].includes(j)){
   if(v.endsWith('ir'))return null
   if(raiz.includes('ie')||raiz.includes('ue'))raiz=v.slice(0,-2)
  }
  if(ar)raiz=raiz.replace(/c$/,'qu').replace(/g$/,'gu').replace(/z$/,'c')
  return raiz+(ar?['e','es','e','emos','éis','en']:['a','as','a','amos','áis','an'])[j]
 }
 return f(v,t,p,n)
}
const simple=s=>s.replace(/\b(?:el|la|los|las|un|una|unos|unas) /u,'')
export function crearEjercicios59(){
 const verbos=new Map(),nombres=new Map(),acciones=[]
 let seleccionado=null
 function borrar(){verbos.clear();nombres.clear();acciones.length=0;seleccionado=null}
 function turno(q){
  if(q.length>750)return null
  const n=normal59(q),b=cs(q)
  if(/^(?:olvida|borra|deja de|no |nunca |en secreto|hipoteticamente |imagina )/.test(n))return null
  if(q.includes('___')){
   const cita=q.match(/[«“"]([^»”"]*?_{2,}[^»”"]*)[»”"]/u)?.[1]||q
   if(/\b(?:nombre|palabra|sustantivo)\b/.test(n)&&/\b(?:singular|plural)\b/.test(n)&&nombres.size){
    const posibles=[...nombres.values()].filter(x=>nombres.size===1||n.includes(normal59(x.objeto).split(' ')[0]))
    if(posibles.length!==1)return null
    return /singular/.test(n)?posibles[0].s:posibles[0].p
   }
   const pers=identificar(cita)
   if(!pers)return null
   const [p,c]=pers
   let tiempo=/pluscuamperfecto/.test(n)?'pluscuamperfecto':/subjuntivo/.test(n)?'subjuntivo':/condicional/.test(n)?'condicional':/imperfecto|copreterito/.test(n)?'imperfecto':/pasado|preterito/.test(n)?'pasado':/futuro/.test(n)?'futuro':/presente/.test(n)?'presente':null
   let v=b.match(/\b(?:con (?:el verbo )?|verbo |futuro simple de |pretérito simple de |infinitivo )(ir|\p{L}+(?:ar|er|ir))\b/u)?.[1]
   if(/(?:mismo|sin cambiar).*tiempo/.test(n)){
    const original=q.match(/[«“"]([^»”"]{1,145})[»”"]/u)?.[1]
    const fs=original&&cs(original).split(' ').flatMap(x=>analizarVerbo56(x)).filter(x=>x.modo==='simple')
    if(fs?.length===1){v=fs[0].lema;tiempo=fs[0].tiempo}
   }
   if(!v&&verbos.size===1)v=[...verbos.keys()][0]
   if(!v||!tiempo)return null
   return conjugacion(v,tiempo,p,c,verbos.has(v))||null
  }
  if(!q.includes('?')){
   const grupos=[...b.matchAll(/(?:el verbo |llamamos |decimos |^| )([a-zñáéíóú]{2,20}(?:ar|ir|er)) (?:significa|es|a|quiere decir) ([a-zñáéíóú]{2,20}(?:ar|ir|er)(?:la|lo|las|los)?)\b/gu)]
   if(verbos.size<16)for(const [,v,x] of grupos){
    if(conjugar56(v,'presente',1,'singular'))continue
    const destino=x.replace(/(ar|er|ir)(la|lo|las|los)$/,'$1')
    const datos={destino,material:b.match(/\b(?:en|con|de) (?:el |una? )?(?:papel|tela|cartón|madera) (\p{L}+(?: de \p{L}+)?)\b/u)?.[1]}
    verbos.set(v,datos)
   }
   const nombre=b.match(/(?:^| )(?:les? dice|les? dicen|llaman|llamamos|se venden|se venden los|se llaman|se llama|un|una) (\p{L}+)(?: (?:a (?:l[oa]s? |un(?:as?|os?) )?|es (?:el |la |una? )?)([\p{L} ]+)|$)/u)
   function registrar(alias,def){
    if(nombres.size>=16)return
    const x=sustantivo56(alias)
    if(!x)return
    const s=alias.endsWith('ones')?alias.slice(0,-4)+'ón':x.baseSingular
    const objeto=simple(def||'')
    const contenido=objeto.match(/(?:de|con) (\p{L}+)/u)?.[1]
    nombres.set(s,{s,p:x.basePlural,objeto,contenido})
   }
   if(nombre&&/dice|llama|significa|invent|casa|juego/.test(n))registrar(nombre[1],nombre[2])
   for(const m of b.matchAll(/(?:les? dice|llamo|llamamos|y) (\p{L}+) a (?:l[oa]s? |un(?:as?|os?) )?([\p{L} ]+?)(?= y \p{L}+ a |$)/gu))registrar(m[1],m[2])
   for(const {s,p,contenido} of nombres.values())if(contenido&&new RegExp('(?:dio|entrego|regalo|compro|vendio|llevo) (?:un |una |dos |tres )?(?:'+s+'|'+p+')\\b').test(n))seleccionado=contenido
   if(verbos.size&&acciones.length<24){
    for(const frase of q.split(/[.!?]/).filter(Boolean)){
     const xs=cs(frase).split(' ')
     for(const [verbo,datos] of verbos)for(const tiempo of ['pasado','presente','futuro'])for(const c of ['singular','plural'])for(const p of [1,2,3]){
      const f=flexionNueva59(verbo,tiempo,p,c)
      if(xs.includes(f))acciones.push({...datos,cuando:norm(frase.match(/\b(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|ayer|hoy|ma[ñn]ana)\b/iu)?.[0]||'')})
     }
    }
   }
   return null
  }
  const caso=acciones.filter(a=>a.cuando&&n.includes(a.cuando))
  if(caso.length===1&&/infinitivo|que (?:le |les )?(?:haremos|hicieron|haran)/.test(n))return caso[0].destino
  if(verbos.size===1&&/que (?:tipo de )?(?:papel|tela|madera|carton)/.test(n)){
   const [v,datos]=[...verbos][0]
   if(datos.material&&(acciones.length||n.includes(normal59(v.slice(0,-2)))))return datos.material
  }
  if(seleccionado&&/dentro|contenido|contenia|habia en/.test(n))return seleccionado
  if(/hech[oa]s?|material|contienen/.test(n)){
   const k=[...nombres.values()].filter(x=>x.contenido&&(n.includes(x.p)||n.includes(x.s)))
   if(k.length===1)return k[0].contenido
  }
  return null
 }
 return {turno,borrar}
}
