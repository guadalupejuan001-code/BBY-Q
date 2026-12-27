// Cada acepción tiene su propio conjunto de términos y ejemplos.
// El índice local añade las asociaciones que descubre en esos ejemplos.
// Se descartan evidencias compartidas y se comparan sentidos, no consultas completas.
import {readFileSync} from 'node:fs'
import {analizarVerbo56} from './verbos56.mjs'
import {normal59} from './indice59.mjs'
const datos=JSON.parse(readFileSync(new URL('./datos/sentidos67.json',import.meta.url),'utf8'))
const formas=new Map(),indices=new Map(),todos=Object.values(datos).flat()
const plural=p=>({raíz:'raíces',ratón:'ratones',corazón:'corazones',operación:'operaciones',patrón:'patrones',orden:'órdenes',luz:'luces'}[p]||p+(/[aeiou]$/.test(p)?'s':'es'))
for(const [p,lista] of Object.entries(datos)){
 for(const x of [p,plural(p)])formas.set(normal59(x),p)
 for(const e of lista){
  Object.freeze(e.asociaciones);Object.freeze(e.ejemplos);Object.freeze(e)
 }
 Object.freeze(lista)
}
const lema=q=>formas.get(normal59(q).replace(/^(?:la|el|las|los|una?|unos|unas) /,''))
export const acepciones67=q=>datos[lema(q)]||[]
export const resumen67=()=>({palabras:Object.keys(datos).length,sentidos:todos.length,ejemplos:todos.reduce((a,s)=>a+s.ejemplos.length,0),asociaciones:todos.reduce((a,s)=>a+s.asociaciones.length,0),formas:formas.size})
const vacias=new Set(('este esto estas estos esta ese esa esos esas unas unos una por con del para habia sobre sus aqui aqui soy era ella ello ellos pero hay tiene dejo tengo estoy estaba estan cuando ayer donde mas muy otra otro ahora dice digo decia que cual quien solo son fueron hacer sera fue usar uso vez palabra frase ejemplo texto caso historia oracion contexto durante hacia bajo sin despues antes junto frente mismo misma dos tres como algo hice pusieron aqui luego sigue cosa cada nueva nuevo significado significa sentido quiere quiero nosotros puede puedo como voy hay habia cual tuyo mia nuestra primera una misma busque despues entre dicen poner pude ser siempre por eso tus aquel tan mis muy tambien ante nuestros mostraron hasta quien habia esa tener fuera cualquier varias varios refiere queria quiere decir escribo parece decimos veo dio muchas muchos otros otras algunos las los les nos una mis eso hoy tal ayer mañana esta sitio terminan termino vez vez mira miro esta hizo dice dicen arriba iba estar').split(' '))
function utiles(t,p){
 return normal59(t).split(' ').filter(w=>w.length>=3&&!vacias.has(w)&&formas.get(w)!==p&&!/^\d+$/.test(w))
}
function variantes(w){
 const r=[w]
 if(w.length>=5&&w.endsWith('ces'))r.push(w.slice(0,-3)+'z')
 if(w.length>=5&&w.endsWith('es'))r.push(w.slice(0,-2))
 if(w.length>=4&&w.endsWith('s'))r.push(w.slice(0,-1))
 for(const k of [...r]){
  if(k.length>=5&&/[oa]$/.test(k))r.push(k.slice(0,-1)+(k.endsWith('a')?'o':'a'))
  if(k.length>=5&&/(?:ito|ita)$/.test(k))r.push(k.slice(0,-3)+'o',k.slice(0,-3)+'a')
 }
 return [...new Set(r)]
}
function lexema(w){
 const r=w.replace(/(?:andose|iendose|arme|erse|arse|aron|ieron|arse|aban|ando|iendo|aba|aran|ado|ada|ida|ido|amos|an|en|ar|er|ir|as|a|e|o)$/,'')
 return r.length>=4?r:null
}
function indice(p){
 if(indices.has(p))return indices.get(p)
 const idx=datos[p].map(s=>{
  const base=new Map(),verbos=new Set()
  function anotar(w,v){
   for(const x of variantes(w))base.set(x,Math.max(base.get(x)||0,v))
   if(/(?:ar|er|ir)$/.test(w)&&lexema(w))verbos.add(lexema(w))
  }
  for(const a of s.asociaciones)if(lema(a)!==p)anotar(normal59(a),4)
  for(const e of s.ejemplos)for(const w of utiles(e,p))anotar(w,3)
  return {s,base,verbos}
 })
 indices.set(p,idx)
 return idx
}
const sin=()=>({sentido:null,pistas:[]})
function puntuaciones(palabra,contexto=''){
 const p=lema(palabra)
 if(!p||typeof contexto!=='string'||contexto.length>3000)return []
 const idx=indice(p),r=idx.map(({s})=>({sentido:s,pistas:[],total:0}))
 // Una corrección explícita tras «sino» o «en realidad» sustituye el contexto descartado.
 const cadena=normal59(contexto).split(/\b(?:sino|en realidad|quise decir|me referia a)\b/).at(-1).split(/\b(?:y|pero) (?:no|ni|tampoco|nunca|jamas)\b/)[0]
 if(/\b(?:no (?:se|era|es|fue|hablo|dije|quiero|estoy|digo|en|me refiero|de|del|hay)|ni|tampoco|excepto|nunca|jamas)\b/.test(cadena))return []
 const vistos=new Set()
 for(const w of utiles(cadena,p)){
  const vars=variantes(w)
  // Si el léxico gramatical reconoce una conjugación sin ambigüedad, se
  // recuperan también las asociaciones registradas bajo su infinitivo.
  const verbos=new Set(analizarVerbo56(w).map(v=>normal59(v.lema)))
  if(verbos.size===1)vars.push(...verbos)
  if(vars.some(x=>vistos.has(x)))continue
  vistos.add(w)
  const pesos=idx.map(({base,verbos})=>Math.max(...vars.map(x=>base.get(x)||0),verbos.has(lexema(w))?3:0))
  const n=pesos.filter(Boolean).length
  if(!n||n===idx.length)continue
  for(let i=0;i<idx.length;i++)if(pesos[i]){
   r[i].total+=pesos[i]/n
   r[i].pistas.push(w)
  }
 }
 r.sort((a,b)=>b.total-a.total)
 return r
}
export function resolver67(palabra,contexto=''){
 const p=lema(palabra)
 const [a,b]=puntuaciones(palabra,contexto)
 if(!a)return sin()
 if(p==='puerto'&&a.pistas.length===1&&a.pistas[0]==='paso')return sin()
 if(a.total<3||a.total-b.total<2||b.total>=3&&b.total*1.9>a.total)return sin()
 return {sentido:a.sentido,pistas:a.pistas.slice(0,4)}
}
const citar=t=>'«'+t+'»'
const lista=(v,y='y')=>v.length<2?v.join(''):v.slice(0,-1).join(', ')+' '+y+' '+v.at(-1)
const porQue=/^(?:y )?(?:por que|como) (?:cambio|cambia|cambiaria|cambiaste|lo sabes|lo supiste|lo distingues|lo sabes|elegiste|escogiste|dedujiste|lo dedujiste|lo reconociste|te diste cuenta|llegaste|lo notaste|distinguiste|sabes|lo asociaste)\b|^(?:y )?(?:por que|que pistas? (?:viste|usaste|te dio|te ayudo)|cual fue la pista|que te hizo pensar eso|por que ese sentido|que cambio|que diferencia hay)$/
const pEj=/^(?:y )?(?:(?:puedes )?(?:(?:dame|dime|ponme|pon|haz|escribe|quiero|inventa|muestrame|di|otro|un) )?(?:una? |otra? |dos |mas )?(?:ejemplos?|frases?|oraciones?)(?: mas| diferente| distint[oa]| nuev[oa]| de uso| con esa palabra| con ella)?|(?:usa(?:la|lo|las|los)|emplea(?:la|lo)|como (?:se )?us(?:a|o|aria|as)(?:la|lo)?)(?: en (?:una? |otra? )?(?:frase|oracion|ejemplo)(?: nuev[ao]| distint[ao])?)?)$/
const consulta=/\b(?:que (?:significa[n]?|quiere[n]? decir|quiso decir|querria decir|significado (?:tiene[n]?|le das a)|sentido (?:tiene[n]?|le das a)|acepcion tiene|es lo que significa|se entiende por|entiendes por)|(?:cual es |dime |explicame |dame )?(?:el )?(?:significado|definicion|sentido|uso) de|(?:a que|a quien) se refiere(?:n)?(?: con)?|como (?:interpretas|entiendes|definirias|defin(?:es|ir)|usarias|us(?:o|as|ar)|se usa[n]?|asocias)|(?:dime |dame |explica(?:me)? )?(?:(?:los |las |varios |varias |dos |otros |otras |distintos |distintas |diferentes |posibles )+)?(?:significados|sentidos|acepciones|usos|ejemplos|frases|oraciones|asociaciones) (?:distintos |diferentes )?(?:de|con|para)|en que sentido (?:se usa|usaste|usas|aparece)|con que (?:se )?(?:asocia(?:s|rias)?|relacionas)|define(?:me)?|que es|que son)\s+(?:(?:aqui|ahi|aca|en esta frase|en este contexto|en este caso|en esta oracion|la palabra|el termino|el vocablo|la expresion|la|el|las|los|un|una|unos|unas|para ti) )*([a-zñ]+)\b/g
const asociar=/\b(?:asocia\w*|relacionas|con que conectas)\b/
const varios=/\b(?:distint[oa]s|varios|varias|dos|otros|diferentes|usos|acepciones|significados|sentidos|ejemplos|frases|oraciones)\b/
const contexto=/^(?:y |pero |ahora |pues |o |entonces )?(?:en|si|al|cuando|con|donde|como|esta vez|aqui|ahi|ahora|la que|el que|la de|el de|es|me refiero|hablo|dije|digo|de|era|seria|por|se trata|para|quise decir|por ejemplo|no era|no es)\b/
function solicitud(t){
 const candidatos=[...t.matchAll(consulta)]
 for(const m of candidatos.reverse()){
  const palabra=m[1],p=lema(palabra)
  if(!p)continue
  const fin=t.slice(m.index+m[0].length).trim(),inicio=t.slice(0,m.index).trim()
  // Se reserva «qué es la corriente eléctrica» al explicador de ciencias.
  const explicito=/\b(?:aqui|ahi|aca|en est[ea] (?:frase|oracion|contexto|caso|historia|texto)|la palabra|el termino|la expresion)\b/.test(m[0]+' '+fin)
  if(/^que (?:es|son) /.test(m[0])&&!explicito&&(fin||inicio||['tiempo','energia','fuerza','peso','celula','luz','onda','memoria','lenguaje','campo','raiz','base','medio','orden','modelo','corriente','red','patron'].includes(normal59(p))))return null
  if(fin&&!/^(?:aqui|ahi|aca|alli|cuando|si|en|dentro|de|del|para|al|aplicad[oa]|como|usad[oa]|segun|por ejemplo|y|o|con|encontrad[oa]|esta vez|se refiere|que|literal|figurad[oa])\b/.test(fin)&&!/\b(?:aqui|frase|texto|oracion|contexto)\b/.test(m[0])&&!fin.split(' ').includes(palabra))continue
  if((/^(?:al|de|del) /.test(fin)||/^\d/.test(fin))&&['raíz','fuerza','peso','tiempo','energía','campo','sentido','base','orden','medio','luz','modelo','punto'].includes(p)&&!/palabra|termino/.test(m[0]))continue
  if(/\b(?:que es|que son|a que se refiere|como (?:usas|uso|usar|se usa))\b/.test(m[0])&&/^en (?:fisica|quimica|biologia|matematicas)\b/.test(fin))continue
  return {p,palabra,co:[inicio,fin].join(' ').trim(),varios:varios.test(m[0])||/\b(?:distintos|diferentes|varios|otros) (?:significados|usos|sentidos|contextos)\b/.test(t),asociar:asociar.test(m[0]),ejemplo:/ejemplos?|frases|oraciones|como (?:se )?us/.test(m[0])}
 }
 return null
}
function pedir(p,conflicto=false){
 const campos=lista(datos[p].map(s=>s.etiqueta),'o')
 return (conflicto?'No veo una pista clara para escoger. ':'')+'Con '+citar(p)+' puedo pensar en '+campos+'. ¿En qué frase aparece?'
}

// Separamos las hipótesis de la narración. El hecho de que alguien pregunte
// «¿una herramienta o un animal?» no aporta evidencia ni en un sentido ni en otro.
const conocidas=t=>[...new Set(normal59(t).split(' ').map(k=>formas.get(k)).filter(Boolean))]
const vocab=s=>new Set([...s.asociaciones.map(normal59),...utiles(s.definicion+' '+s.etiqueta,s.palabra)])
function opcion(p,frase){
 const r=resolver67(p,frase).sentido
 if(r)return r
 const claves=utiles(frase,p)
 const votos=datos[p].map(s=>{const v=vocab(s);return {s,n:claves.filter(x=>variantes(x).some(a=>v.has(a))).length}}).sort((a,b)=>b.n-a.n)
 return votos[0].n>votos[1].n?votos[0].s:null
}
const mostrar=(pistas,q)=>{
 const dic=new Map((q.toLocaleLowerCase('es').match(/[\p{L}]+/gu)||[]).map(x=>[normal59(x),x]))
 return pistas.map(k=>dic.get(k)||k)
}
function alternativas(t,q,foco){
 if(!t.includes(' o ')||!/[¿?]/.test(q))return
 const m=t.match(/^(.*)\b(?:era|eras|era un|es|fue|son|eran|serian?|se refiere a|se referia a|significa|habla de|hablaba de|quiere decir|queria decir|se trata de|se trataba de) (.{1,88}?) o (.{1,92})$/)
 if(!m)return
 const hechos=m[1].replace(/\b(?:sin mas (?:pistas|datos|contexto|informacion)|solo con (?:eso|esto)|en ese caso|tu que crees|por el contexto)\b/g,' ')
 const candidatos=conocidas(hechos)
 if(!candidatos.length&&foco)candidatos.push(foco.p)
 for(const p of candidatos){
  const a=opcion(p,m[2]),b=opcion(p,m[3])
  if(!a||!b||a===b)continue
  const {sentido:s,pistas}=resolver67(p,hechos)
  if(!s||![a,b].includes(s))return {p,opciones:[a,b]}
  return {p,s,pistas:mostrar(pistas,q)}
 }
}
// Se buscan dos apariciones en proposiciones que tengan sus propias pistas.
// Una sola palabra repetida dos veces nunca basta para inferir dos significados.
function compararUsos(q,t,h){
 if(!/\b(?:significa\w*|mismo sentido|mismos? usos?|distintos? usos?|que usos?|misma cosa|dos cosas|mismo significado|es lo mismo que|diferencia entre|dos sentidos|que sentido|que quiere decir|misma palabra|en ambos casos|en cada (?:frase|caso|oracion)|polisemia|son iguales|diferentes sentidos|juego de palabras|doble sentido|dos significados|doble significado|cambia de sentido|cambia el sentido|ambiguedad)\b/.test(t))return
 const tramos=q.split(/[,;:.!?¿¡\n]+|\s+(?:pero|y|mientras(?: que)?|aunque|despu[eé]s|luego|en cambio|en tanto que|es lo mismo que|est[aá] en|estaba en|junto a|encima de|debajo de)\s+/iu).map(v=>v.trim()).filter(Boolean)
 const vistos=new Map()
 for(const z of tramos){
  if(/^(?:(?:a ver|ahora|dime|entonces) )?(?:por que|que significa|significan|que quiere decir|que sentido|como se usa|se refiere|es la misma|como explicas)\b/.test(normal59(z))&&!/[«"“]/.test(z))continue
  for(const p of conocidas(z)){
   if(h&&h.p!==p)continue
   const {sentido:s,pistas}=resolver67(p,z)
   if(!s)continue
   const lectura={p,s,pistas:mostrar(pistas,z)}
   if(vistos.has(p)){
    const a=vistos.get(p)
    if(a.s!==s||/\b(?:mismo sentido|misma cosa|mismo significado|es lo mismo que|son iguales|significa lo mismo)\b/.test(t))return [a,lectura]
   }else vistos.set(p,lectura)
  }
 }
}
function dudar(p,opciones){
 const [a,b]=opciones
 const pistas=(x,y)=>{
  const otro=vocab(y),ya=new Set()
  const unicas=x.asociaciones.filter(k=>{
   const raiz=normal59(k).slice(0,3)
   if(otro.has(normal59(k))||ya.has(raiz))return false
   ya.add(raiz)
   return true
  })
  return unicas.slice(0,2).map(citar)
 }
 return 'Con esa frase no puedo decidir si '+citar(p)+' se refiere a '+citar(a.etiqueta)+' o a '+citar(b.etiqueta)+'. ¿Hay alguna pista como '+lista(pistas(a,b),'o')+' en el primer caso, o '+lista(pistas(b,a),'o')+' en el segundo?'
}
// Se guardan solo las pistas y los sentidos candidatos del turno inmediato.
// Si dos ámbitos tienen evidencias independientes se mantiene la duda.
function observar(q){
 const m=new Map()
 if(/[¿?]/.test(q)||q.length>620||/\b(?:privado|contrasena|secreto|ficticio|no guardes|no recuerdes|direccion|no registres)\b/.test(normal59(q)))return m
 for(const p of conocidas(q).slice(0,5)){
  const candidatos=puntuaciones(p,q).filter(v=>v.total>=3).slice(0,3)
  const unico=resolver67(p,q)
  if(unico.sentido&&candidatos.length<2)m.set(p,{p,s:unico.sentido,pistas:mostrar(unico.pistas,q)})
  else if(candidatos.length>=2)m.set(p,{p,opciones:candidatos.map(x=>x.sentido),pruebas:candidatos.map(x=>mostrar(x.pistas,q))})
  else m.set(p,{p})
 }
 return m
}
// Identificar el tema por su papel en la pregunta, el término destacado
// y las pistas del relato. Un interrogativo por sí solo no es una petición léxica.
function temaDeUso(t,q,antes){
 const marcadores=/(?:^| )(?:palabras?|vocablos?|expresion|termino|frase|sentidos?|acepciones?|significados?|contexto|usos?|polisemia|metafora|significa\w*|interpret\w*|entender|quiere decir|quiso decir|a que (?:me |se |te )?(?:refiero|refieres|refiere|referia)|por que se (?:dice|usa|llama)|por que decimos(?! que\b)|forma de decir|se refiere|cual de l[oa]s (?:dos|[a-zñ]+ (?:se refiere|habla|dice|menciona|piensa))|que (?:te |me )?(?:pide|pido|estan pidiendo|esta pidiendo|estoy pidiendo|quieren decir)|de que (?:habla|hablo|hablamos|estoy hablando)|como (?:lo |la )?(?:entenderias|interpretarias|entender|entiendo|entiendes)|estoy hablando de)\b/
 if(!marcadores.test(t))return
 const pregunta=/(?:^| )(?:por que|que (?:me|te|pido|pide|esta|significa|quiere|quiso|uso|acepcion|sentido|valor|quieren)|a que|para que|como|cual|que estan|es correcto|se puede|explicame|aclara|aclarame|interpret\w*|entender\w*|ayudame|de que)\b/.test(t)
 if(!pregunta&&!/[¿?]/.test(q))return
 if(/\b(?:cuenta las|mismo numero|mas larga|mas corta|letras|antonom|antonimo|sinonimo|conjuga|en plural|en singular|verbo|pronombre|gramatica|traduc\w*|ingles|escribe|invierte|ordena|rima|deletrea|pasado|futuro|capitan|agente|creador)\b/.test(t))return
 const k=t.split(' ')
 const nombres=conocidas(t).filter(p=>!['sentido','patrón','orden','tiempo','punto','medio'].includes(p)||antes.has(p)||k.filter(x=>formas.get(x)===p).length>1)
 const citado=t.match(/\b(?:la palabra|el termino|el vocablo|la expresion|decir|significa|encontrar|buscar|descubrir|averiguar|hallar) (?:el |la |las |los |un |una )?([a-zñ]+)\b/)
 const explícito=citado&&lema(citado[1])
 const nombrado=nombres.filter(p=>antes.has(p))
 const foco=explícito||(nombrado.length===1?nombrado[0]:null)
 const candidatos=foco?[foco]:nombres
 if(!candidatos.length&&antes.size===1&&/\b(?:cual de l[oa]s (?:dos|[a-zñ]+ (?:se refiere|habla|dice|menciona|piensa))|a que se refiere|que significa (?:eso|aqui|ahi)|esa palabra|esa expresion|ese termino|a que se referia)\b/.test(t))candidatos.push(...antes.keys())
 const r=candidatos.map(p=>({p,datos:resolver67(p,t),previo:antes.get(p)}))
 const claras=r.filter(x=>x.datos.sentido)
 const x=claras.length===1?claras[0]:r.length===1?r[0]:null
 if(!x||!x.datos.sentido&&!x.previo&&!explícito)return
 return {p:x.p,co:t,explicacion:true}
}
export function crearSentidos67(){
 let foco=null,observado=new Map()
 function borrar(){foco=null;observado.clear()}
 function turno(q){
  if(typeof q!=='string'||q.length>1600||q.trim().startsWith('/')){borrar();return null}
  const t=normal59(q).replace(/^(?:(?:oye|franky|bro|pz|porfa|por favor|pues|va|ok|bueno|ahora|a ver|dime) )+/,'')
  if(!t||/\b(?:cuantos?|cuantas?|calcula|resuelve|traduce|invierte|deletrea|conjuga|silabas|caracteres|numero de letras|cuenta las|cuenta los|programa una|no me digas|no me expliques|no quiero)\b/.test(t)){borrar();return null}
  const antes=observado
  observado=new Map()
  const s=foco?.s
  let h=solicitud(t)
  const par=compararUsos(q,t,h)
  if(par){
   const [a,b]=par
   foco={...b,antes:a,i:0}
   const pista=x=>lista(x.pistas.map(citar))
   if(a.s===b.s)return 'En ambos casos interpreto '+citar(a.p)+' como '+citar(a.s.etiqueta)+'. '+a.s.definicion+' Lo sugieren '+pista(a)+' en la primera frase y '+pista(b)+' en la segunda.'
   return 'La palabra '+citar(a.p)+' tiene varios sentidos. En el primer caso, '+pista(a)+' sugiere'+(a.pistas.length>1?'n':'')+' '+citar(a.s.etiqueta)+'. '+a.s.definicion+' En el segundo, '+pista(b)+' sugiere'+(b.pistas.length>1?'n':'')+' '+citar(b.s.etiqueta)+'. '+b.s.definicion
  }
  const disyuntiva=alternativas(t,q,foco)
  if(disyuntiva){
   const {p,s:acepcion,opciones,pistas}=disyuntiva
   foco={...disyuntiva,i:0}
   if(opciones)return dudar(p,opciones)
   return 'Me inclino por '+citar(acepcion.etiqueta)+' para '+citar(p)+' por '+lista(pistas.map(citar))+'. '+acepcion.definicion
  }
  if(!h&&!/\b(?:como se dice|en ingles|en frances|traduce)\b/.test(t)&&/\b(?:que quiere decir|que significa|como interpretas) (?:eso de |esta frase |la frase )?/.test(t)){
   const textos=[...q.matchAll(/[«“"]([^»”"]+)[»”"]/gu)]
   if(textos.length===1){
    const co=textos[0][1],c=conocidas(co).map(p=>({p,co,s:resolver67(p,co).sentido})).filter(x=>x.s)
    if(c.length===1)h=c[0]
   }
  }
  if(!h)h=temaDeUso(t,q,antes)
  if(h&&antes.has(h.p)&&!h.varios&&!h.ejemplo&&!h.asociar&&!resolver67(h.p,h.co).sentido&&!/\b(?:no|nunca|ni|excepto|en cambio)\b/.test(h.co)){
   const x=antes.get(h.p)
   if(x.opciones){
    foco={...x,i:0}
    return 'No se puede decidir solo con esos datos. '+x.opciones.map((s,i)=>lista(x.pruebas[i].slice(0,2).map(citar))+(x.pruebas[i].length>1?' sugieren ':' sugiere ')+citar(s.etiqueta)+'.').join(' ')+' ¿Cuál de esas actividades se relaciona directamente con '+citar(x.p)+' en ese momento?'
   }
   if(x.s){
    foco={...x,i:0}
    return 'Por '+lista(x.pistas.map(citar))+' en tu frase anterior, interpreto '+citar(x.p)+' como '+citar(x.s.etiqueta)+'. '+x.s.definicion
   }
  }
  if(foco&&!h){
   if(/^(?:y )?(?:usa|utiliza|pon|mezcla|combina|junta|incluye|puedes usar|dame una frase con) (?:ambos|ambas|los dos|las dos)(?: (?:usos|significados|sentidos|acepciones))?(?: en (?:una (?:sola )?|la misma )(?:oracion|frase|historia))?$/.test(t)){
    const a=foco.antes?.s||datos[foco.p].find(x=>x!==s),b=s&&s!==a?s:datos[foco.p].find(x=>x!==a)
    const x=a.ejemplos[0].replace(/[.!?]+$/,'')
    const y=b.ejemplos[0]
    return '«'+x+' y, en otra escena, '+y[0].toLowerCase()+y.slice(1).replace(/[.!?]+$/,'')+'». Primero uso «'+foco.p+'» como '+a.etiqueta+' y después como '+b.etiqueta+'.'
   }
   if(/^(?:y )?(?:en que se (?:parecen|diferencian)|que tienen en comun|que comparten|cual es la diferencia entre)(?: (?:ambos|los dos|esas dos|esos dos|los|las))?(?: (?:usos|significados|sentidos|acepciones))?$/.test(t)){
    const a=foco.antes?.s||datos[foco.p].find(x=>x!==s),b=s&&s!==a?s:datos[foco.p].find(x=>x!==a)
    const comunes=a.asociaciones.filter(z=>b.asociaciones.includes(z))
    return 'Comparten la palabra «'+foco.p+'». '+(comunes.length?'Las pistas «'+comunes.join('», «')+'» pueden aparecer en ambos usos. ':'Eso no implica que tengan la misma función. ')+'En un caso, «'+a.etiqueta+'». '+a.definicion+' En el otro, «'+b.etiqueta+'». '+b.definicion
   }
   if(/^(?:y )?(?:como (?:se dice|se escribe|seria|queda|es) |ponla |pasala |dime |cual es )?(?:(?:el|su|en|al) )?(?:plural|singular)(?: de esa palabra)?$/.test(t)){
    const p=foco.p
    return 'En singular, '+citar(p)+'. En plural, '+citar(plural(p))+'.'
   }
   if(/^(?:y )?(?:otro|otros|otros usos|otra acepcion|otro (?:sentido|uso|significado)|que mas puede significar|que otros usos tiene|que otros significados tiene|significa otra cosa)$/.test(t)){
    const a=datos[foco.p],sig=a[(a.indexOf(s)+1)%a.length]
    foco={p:foco.p,s:sig,i:1}
    return 'Otro uso de '+citar(foco.p)+' es '+citar(sig.etiqueta)+'. '+sig.definicion+' '+sig.ejemplos[0]
   }
   if(pEj.test(t)){
    if(!s)return datos[foco.p].slice(0,3).map(x=>x.ejemplos[0]).join(' ')
    const e=s.ejemplos[foco.i++%s.ejemplos.length]
    return e
   }
   if(/^(?:y )?(?:con que (?:la |lo |se )?(?:asocias|asocia|relacionas|conectas)|que palabras (?:se asocian|asocias|se relacionan)(?: con ella)?)$/.test(t)){
    if(!s)return pedir(foco.p)
    return 'En ese sentido relaciono '+citar(foco.p)+' con '+lista(s.asociaciones.slice(0,5))+'.'
   }
   if(porQue.test(t)){
    if(!s)return foco.opciones?dudar(foco.p,foco.opciones):'Falta contexto. '+pedir(foco.p)
    const f=foco.antes
    const actual=foco.pistas?.length?(foco.pistas.length===1?'La pista para '+citar(s.etiqueta)+' fue ':'Las pistas para '+citar(s.etiqueta)+' fueron ')+lista(foco.pistas.map(citar))+'.':'Ese es uno de los usos de '+citar(foco.p)+'.'
    return (f&&f.s!==s?'Cambió el contexto de '+citar(foco.p)+'. Antes '+lista(f.pistas.map(citar))+(f.pistas.length===1?' apuntaba a ':' apuntaban a ')+citar(f.s.etiqueta)+'. ':'')+actual
   }
  }
  if(!h&&foco&&!s&&/^(?:y )?(?:como (?:lo )?(?:sabria|sabrias|distinguirias|distingo|decidirias)|que (?:pista|dato|informacion) (?:te )?(?:falta|necesitas|serviria)|que (?:preguntarias|pregunta harias))$/.test(t))return dudar(foco.p,foco.opciones||datos[foco.p])
  if(!h&&!foco){observado=observar(q);return null}
  const p=h?.p||foco.p
  const co=(h?h.co:t).replace(/^(?:aqui|ahi|en esta frase|en este caso|en este contexto|en esa frase)$/,'')
  const previo=foco?.p===p&&s&&foco.pistas?.length?{s,pistas:foco.pistas}:null
  if(!h&&(!contexto.test(t)&&(s||t.split(' ').length>9)||/^(?:y )?(?:que|como|cual|donde|por que|quien|cuando (?:es|fue|sera))\b/.test(t)||/\d/.test(t))){borrar();return null}
  if(h?.varios&&(!co||!resolver67(p,co).sentido)){
   const n=t.match(/\b(dos|tres|cuatro|2|3|4)\b/)?.[1],limite=({dos:2,tres:3,cuatro:4})[n]||Number(n)||datos[p].length
   foco={p,i:0}
   return datos[p].slice(0,limite).map(v=>v.etiqueta.charAt(0).toUpperCase()+v.etiqueta.slice(1)+' · '+(h.ejemplo?'':v.definicion+' ')+v.ejemplos[0]).join('\n')
  }
  const r=resolver67(p,co),sentido=r.sentido
  const originales=new Map((q.toLocaleLowerCase('es').match(/[\p{L}]+/gu)||[]).map(a=>[normal59(a),a]))
  const pistas=r.pistas.map(v=>originales.get(v)||v)
  if(!sentido){
   if(!h&&!(contexto.test(t)&&t.split(' ').some(w=>lema(w)===p))){borrar();return null}
   foco={p,i:0}
   if(h?.asociar)return datos[p].map(x=>x.etiqueta+' · '+lista(x.asociaciones.slice(0,3))).join('\n')
   if(h?.ejemplo||h?.varios)return datos[p].slice(0,4).map(x=>x.etiqueta+' · '+x.ejemplos[0]).join('\n')
   return pedir(p,!!co)
  }
  foco={p,s:sentido,pistas,antes:previo,i:0}
  if(h?.explicacion)return 'Por '+lista(pistas.map(citar))+', aquí entiendo '+citar(p)+' en el sentido de '+citar(sentido.etiqueta)+'. '+sentido.definicion
  if(h?.asociar)return 'Para '+citar(sentido.etiqueta)+' relaciono '+citar(p)+' con '+lista(sentido.asociaciones.slice(0,5))+'.'
  if(h?.ejemplo){foco.i=1;return sentido.ejemplos[0]}
  return 'Aquí '+citar(h?.palabra&&normal59(plural(p))===h.palabra?plural(p):p)+' se usa en el sentido de '+citar(sentido.etiqueta)+'. '+sentido.definicion+' '+(pistas.length===1?'La pista es ':'Las pistas son ')+lista(pistas.map(citar))+'.'
 }
 return {turno,borrar}
}
