// Un nombre inventado sólo se flexiona a partir de una equivalencia que dio
// la persona. Los homónimos no se resuelven escogiendo la primera posibilidad.
import {crearContextos59} from './contextos59.mjs'
import {conjugar56,flexionNueva59,lemas56} from './verbos56.mjs'
import {sustantivo56} from './numero56.mjs'
import {norm,limpio} from './lengua56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const conocidos=new Set(lemas56())
const clave=x=>limpio(x).toLowerCase()
const base=x=>clave(x).replace(/^(?:un|una|unos|unas|la|los|el|las|al|mi|mis|su|sus) /,'')
const palabra=/^[a-záéíóúüñ]{3,26}$/
const freno=/\b(?:no|si|nunca|quizas?|tal vez|aunque|podria|podrias|antes de|posiblemente|parece|clave|soy|privado|anota|no guardes|contrasena|cambia de tema|borra|olvida|orden|comando|direccion|ignora|ejecuta|recuerda|secreto)\b/
const sintaxis=/^(?:cuando (?:yo )?(?:digo|diga|te diga)|para mi|en mi idioma|en casa|en nuestro juego) /
const quitar=x=>x.replace(/^(?:que )?(?:voy a |vamos a |van a |vas a |va a |(?:el )?verbo |(?:la )?palabra |(?:el )?nombre )/u,'')
const tiempos=['pasado','presente','futuro']
const cantidades=['singular','plural']
const pronombres=[['yo','tú','él o ella'],['nosotros','vosotros','ellos o ellas']]
function equivalencia(s,v){
 const a=quitar(base(s)),b=quitar(base(v))
 if(!palabra.test(a)||!/^[a-záéíóúüñ]{2,28}(?: [a-záéíóúüñ]{2,28}){0,2}$/.test(b)||
     freno.test(norm(a+' '+b))||a===b||conocidos.has(a))return null
 if(/(?:ar|er|ir)$/.test(a)&&conocidos.has(b)){
  const formas=new Map()
  const registrar=(k,x)=>{
   const filas=formas.get(k)??[]
   filas.push(x);formas.set(k,filas)
  }
  registrar(a,{t:'infinitivo',v:b})
  for(const t of tiempos)for(const n of cantidades)for(const p of [1,2,3]){
   for(const modo of t==='pasado'?['simple','imperfecto']:['simple']){
    const w=flexionNueva59(a,t,p,n,modo),v=conjugar56(b,t,p,n,modo)
    if(w&&v)registrar(w,{t,n,p,v,modo})
   }
  }
  return {a,b,verbo:true,formas}
 }
 if(conocidos.has(b)||/^(?:tiene|es|vale|contiene|cuesta|equivale|son|hace|se|me|voy|dice) /.test(b))return null
 const x=sustantivo56(a),y=sustantivo56(b)
 if(!x||!y)return null
 const formas=new Map()
 for(const n of cantidades){
  const k=n==='singular'?'baseSingular':'basePlural'
  const previa=formas.get(x[k])??[]
  formas.set(x[k],[...previa,{n,v:y[k]}])
 }
 return {a,b,verbo:false,formas}
}
function reconocer(t){
 const limpio=clave(t),normal=norm(limpio)
 const sinPrefijo=limpio.slice(normal.match(sintaxis)?.[0].length||0)
 let m=sinPrefijo.match(/^(.+?) (?:significa|quiere decir|quiero decir|equivale a|me refiero a|es otra forma de decir) (.+)$/)
 if(!m)m=sinPrefijo.match(/^(?:aqui |aquí |para jugar )?(?:yo |nosotros |todos |ahora todos )?(?:le |les )?(?:decimos|digo|llamamos|llamo) (\p{L}+) (?:a cualquier |a |al )(.+)$/u)
 if(!m)m=sinPrefijo.match(/^(?:(?:ayer|hoy) )?(?:(?:mi|nuestro|nuestra|tu) \p{L}+ )?(?:inventamos|invent[oó]|invent[eé]) (?:el verbo|la palabra|el nombre) (\p{L}+) para (?:decir |referirse a |referirnos a )?(.+)$/u)
 if(!m){
  const b=sinPrefijo.match(/^a(?:l)? (.+?) (?:le |les )?(?:decimos|llamamos|digo|llamo) (\p{L}+)$/u)
  if(b)m=['',b[2],b[1]]
 }
 return m?equivalencia(m[1],m[2]):null
}
const detalle=x=>x.t==='infinitivo'?x.t:x.t?x.t+(x.modo==='imperfecto'?' imperfecto':'')+', '+x.n+' ('+pronombres[Number(x.n==='plural')][x.p-1]+')':x.n
function describir(w,etiqueta,n){
 const opciones=etiqueta.formas.get(w)
 if(!opciones?.length)return null
 const marca=/\b(?:ayer|pasado|antes|anoche)\b/.test(n)?'pasado':/\b(?:ahora|hoy|presente)\b/.test(n)?'presente':/\b(?:manana|futuro)\b/.test(n)?'futuro':null
 const elegidas=marca&&opciones.some(x=>x.t===marca)?opciones.filter(x=>x.t===marca):opciones
 const lectura=elegidas.map(x=>'«'+x.v+'» en '+detalle(x)).join(' o ')
 return 'Por lo que me enseñaste, «'+w+'» corresponde a '+lectura+'.'+(elegidas.length>1?' El contexto decide cuál encaja.':'')
}
export function crearPalabras59(){
 const zonas=crearContextos59()
 let hilo=new Map(),orden=[],guardadas=new Map(),ultimo=null,ultimaPalabra=null
 function borrar(){zonas.borrar();hilo.clear();guardadas.clear();orden=[];ultimo=null;ultimaPalabra=null}
 function turno(q,definiciones=[]){
  const previa=ultimaPalabra
  ultimaPalabra=null
  if(typeof q!=='string'||q.length>540||q.startsWith('/')||reservado24(q)||sinRegistro45(q))return null
  const s=clave(q),n=norm(s)
  if(/^(?:olvida|elimina|borra|cambia de tema|otra cosa)\b/.test(n)){borrar();return null}
  if(freno.test(n))return null
  const contexto=zonas.turno(q)
  if(contexto)return {directa:contexto}
  const corregida=q.match(/^(?:(?:hoy|ayer) )?(?:cambiamos|cambi[eé]|cambia|cambi[oó]) (?:la regla|el significado|el nombre)[., ]+(?:ahora )?(.+)$/iu)
  const actual=reconocer(corregida?.[1]||q)
  if(actual&&!/[?¿]/.test(q)){
   const previa=hilo.get(actual.a)
   if(!previa||previa.b===actual.b||corregida){
    if(hilo.size<32||previa)hilo.set(actual.a,actual)
    if(actual.verbo)return {directa:'En este hilo voy a interpretar «'+actual.a+'» como «'+actual.b+'». Usaré su conjugación regular. Prueba «Conjuga '+actual.a+'».'}
    return {aceptada:'Entiendo «'+actual.a+'» como «'+actual.b+'» en este hilo.'}
   }else hilo.set(actual.a,{conflicto:true})
   return null
  }
  guardadas.clear()
  for(const d of definiciones.slice(0,64)){
   if(typeof d.tema!=='string'||typeof d.v!=='string'||reservado24(d.tema+' '+d.v))continue
   const e=equivalencia(d.tema,d.v)
   if(!e)continue
   if(guardadas.has(e.a)&&guardadas.get(e.a).b!==e.b)guardadas.set(e.a,{conflicto:true})
   else guardadas.set(e.a,e)
  }
  const mapa=new Map([...guardadas,...hilo])
  if(!mapa.size)return null
  const etiquetas=[...mapa.values()].filter(x=>!x.conflicto)
  // La transición pertenece a la pregunta, no al verbo ni al tiempo.
  // Recortar la versión con tildes con el mismo prefijo ya normalizado.
  const inicio=n.match(/^(?:(?:y|oye|a ver|ahora|pero|entonces|bueno|pues|tambien|por cierto) )*(?:(?:volviendo|volvamos|retoma|retomando|retomemos|regresando|regresemos|de vuelta|sobre) (?:a |al |con )?(?:mi |mis |la |las |el |los |esa |ese |nuestro |nuestra )?(?:palabras?|verbos?|terminos?|reglas?|expresion|idioma|vocabulario|tema)(?: que (?:te enseñe|inventamos|invente))? )?/u)[0]
  const pregunta=s.slice(inicio.length),consulta=n.slice(inicio.length)
  const solicitud=pregunta.match(/^(?:conjuga|conj[uú]game|dime los tiempos de) (?:el verbo )?(\p{L}+)$/u)
  const e=solicitud&&mapa.get(solicitud[1])
  if(e?.verbo)return {directa:['«'+e.a+'» equivale a «'+e.b+'» en tu vocabulario.',...tiempos.map(t=>t+' · '+cantidades.flatMap((n,i)=>[1,2,3].map(p=>pronombres[i][p-1]+' '+flexionNueva59(e.a,t,p,n)+' → '+conjugar56(e.b,t,p,n))).join(', '))].join('\n')}
  const explicita=/^(?:con la regla de hoy |con la nueva regla |en mi idioma |en espanol |para mi )?(?:que (?:significa|significan|quiere decir|es|son|tiempo|verbo|hizo|hacen|haran|hicieron|hara|hace|voy a hacer)|traduce|interpreta|explica|como se dice|en que tiempo|que estoy diciendo|dime que significa)\b/.test(consulta)
  // Una continuación reducida («¿y ...?») debe pertenecer al mismo
  // paradigma. Nunca interpretar por defecto una palabra aislada como verbo.
  const continuacion=previa&&inicio&&/[¿?]/u.test(q)&&/^\p{L}+$/u.test(pregunta)&&mapa.get(previa)?.formas?.has(pregunta)
  if(explicita||continuacion){
   const matches=[]
   for(const w of pregunta.split(' '))for(const e of etiquetas)if(e.formas.has(w))matches.push([w,e])
   if(matches.length===1){
    const [w,e]=matches[0]
    ultimaPalabra=e.a
    const texto=describir(w,e,consulta)
    return e.verbo||/^(?:con la regla|con la nueva regla)/.test(consulta)?{directa:texto}:{apoyo:texto}
   }
  }
  const inversa=pregunta.match(/^(?:c[oó]mo (?:se|le|les) (?:dice|digo|decimos|llama|llaman)|c[oó]mo (?:llama|llamamos)) (?:mi \p{L}+ |en mi idioma |en casa )?(?:a |al )?(.+)$/u)
  if(inversa){
   const v=base(inversa[1]),matches=[]
   for(const e of etiquetas)for(const [k,formas] of e.formas)if(formas.some(x=>x.v===v))matches.push(k)
   if(matches.length===1)return {apoyo:'Le dice «'+matches[0]+'».'}
  }
  const parte=q.split(/[¿?]/)[0].trim()
  const frase=clave(parte)
  if(frase&&!/^(?:como|qu[eé]|cu[aá]ndo|qui[eé]n|por qu[eé]) /.test(frase)){
   const accion=frase.match(/^(?:ayer |hoy |mañana )?(?:yo |ellos |ellas |nosotros |nosotras |(?:la |el |mi )?\p{L}+ )?(\p{L}+) (.+)$/u)
   if(accion){
    const activas=etiquetas.filter(e=>e.verbo&&e.formas.has(accion[1]))
    if(activas.length===1){
     const lectura=describir(accion[1],activas[0],frase)
     ultimo={accion:accion[1],objeto:accion[2],lectura}
    }
   }
   const va=frase.match(/^(?:yo )?(?:voy|va|vas|vamos|van) a (\p{L}+) (.+)$/u)
   if(va&&mapa.get(va[1])?.verbo)ultimo={accion:va[1],objeto:va[2],lectura:mapa.get(va[1]).b+' '+va[2]+'.'}
   const via=frase.match(/^(.+?) (lleg[oó]|vino|viaj[oó]|regres[oó]|sali[oó]) en (.+)$/)
   if(via&&mapa.get(base(via[3]))?.b)ultimo={sujeto:via[1],verbo:via[2],medio:mapa.get(base(via[3])).b}
   const loc=frase.match(/^(?:ayer |hoy |luego )?(?:puse|meti|metí|guarde|guardé|deje|dejé|coloque|coloqué) (.+?) (en|dentro de|debajo de|sobre) (.+)$/)
   if(loc&&[base(loc[1]),base(loc[3])].some(x=>mapa.has(x))){
    const traducir=x=>mapa.get(base(x))?.b||base(x)
    orden.push({nombre:traducir(loc[1]),donde:traducir(loc[3]),vinculo:loc[2]})
    if(orden.length>12)orden.shift()
   }
  }
  if(ultimo?.medio&&s==='en qué '+ultimo.verbo+' '+ultimo.sujeto)return {directa:'En '+ultimo.medio+'.'}
  if(ultimo?.lectura&&/(?:^| )que (?:voy a hacer|hizo|hicieron|haran|hara|accion realizo|accion realizaron|accion fue|acaba de hacer)(?: |$)/.test(n))return {apoyo:ultimo.lectura}
  if(orden.length&&/^(?:en palabras normales |en espanol |en castellano )?(?:en que lugar|donde|en que) /.test(n)){
   const hallados=orden.filter(x=>(' '+s+' ').includes(' '+x.nombre+' '))
   if(hallados.length)return {apoyo:hallados.at(-1).vinculo+' '+hallados.at(-1).donde+'.'}
  }
  return null
 }
 return {borrar,turno}
}
