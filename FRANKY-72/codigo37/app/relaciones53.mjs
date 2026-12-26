// El grafo conserva acciones por id. «Hace falta» incorpora una dependencia.
// Una posición en una lista ordinaria no implica esa obligación.
import {accion53,indice53} from './lexico53.mjs'

const normal=s=>s.toLocaleLowerCase('es').replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)])
const limpiar=s=>s.trim().replace(/^[¿, ]+|[.?!, ]+$/gu,'')
const clave=s=>normal(limpiar(s)).replace(/^(?:el|la|las|los|unos?|unas?) /,'')
const cita=s=>'«'+s+'»'
const respuesta=(texto,evento=null)=>({texto,evento})
const duda=()=>respuesta('¿A qué paso te refieres? Indica la acción completa o su número.','duda')
const limite=()=>respuesta('Puedo seguir hasta ocho pasos. ¿Qué parte trabajamos primero?','faltan')
const referencia=/^(?:eso|ello|esto|aquello|hacerlo|hacer eso|lo anterior|es[ea](?: paso| tarea| accion| punto)?|(?:(?:lo|el|la|mi) )?(?:primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|ultim[oa]|\d+)(?: paso| tarea| accion)?|(?:el )?paso \d+)$/
const infinitivo=/^\p{L}*(?:ar|er|ir)(?:me|se|les?|nos)?(?:las?|los?)?(?: |$)/u
const exige='(?:tengo que|tenemos que|hay que|debo|debemos|deberia|necesito|necesitamos|(?:me |nos )?(?:piden|exigen|solicitan|requieren)|se requieren?|se necesitan?|requiere|(?:me |nos )?hac(?:e|en) falta|es (?:imprescindible|indispensable|obligatorio|necesario|fundamental))'
const modal='(?:'+exige+'|me toca|nos toca|quiero|vamos a|voy a|me gustaria|pienso|planeo|tendre que)'
const cuando='(?:antes (?:de|que)|despues (?:de|que)|luego de|tras)'
const enunciado=new RegExp('^(?:para|a fin de) (.+?)[, ]+'+exige+' (?:que )?(.+)$','d')
const finalidad=new RegExp('^'+exige+' (.+?)(?:,)? para (.+)$','d')
const tiempoInicio=new RegExp('^('+cuando+') (.+?)[, ]+'+modal+' (?:que )?(.+)$','d')
const tiempoComa=new RegExp('^('+cuando+') (.+?), (.+)$','d')
const tiempoVerbo=new RegExp('^('+cuando+') (.+)$','d')
const tiempoMedio=new RegExp('^(.+?)(?:,)? (?:justo |inmediatamente )?('+cuando+') (.+)$','d')
const prefijo=new RegExp('^(?:yo )?(?:'+modal+' (?:que )?|primero |previamente |poder |antes )')
const ajeno=/^(?:si|supongamos|imagina|quizas?|en realidad|tal vez|mejor|prefiero|pon|ponme|coloca|mueve|inserta|agreg[ao]|a[ñn]ad[eo]|incorpora|suma|apunta|cambia|cambio|intercambia|pasa|mete|quita|sustituye|reemplaza|ordena|invierte|dime|recuerdame|que|cual|cuando|como|puedo acaso|por que|ya|en vez de|en lugar de)(?: |,|$)/
// Las capturas se proyectan sobre el original para conservar nombres y tildes.
function leer(t,re){
 const r=normal(t).match(re)
 return r?.indices.map(par=>par&&limpiar(t.slice(...par)))
}
function nombre(t){
 if(referencia.test(normal(t)))return limpiar(t)
 let s=limpiar(t).replace(/ (?:antes|primero|previamente|de antemano|s[ií] o s[ií])$/iu,'')
 for(let i=0;i<3;i++){
  const inicio=normal(s).match(prefijo)
  if(!inicio)break
  s=s.slice(inicio[0].length)
 }
 return limpiar(s.replace(/^a (?=\p{L}+(?:ar|er|ir)\b)/iu,''))
}
const sentido=(a,b,m)=>normal(m).startsWith('antes')?[a,b]:[b,a]
// En ausencia de coma, «tras cerrar la caja guardo la llave» requiere
// localizar el verbo conjugado. Una segunda lectura posible pide precisión.
function presente(t){
 const m=leer(t,tiempoVerbo)
 if(!m)return
 const palabras=m[2].split(' ')
 if(!infinitivo.test(normal(m[2])))return
 const cortes=[]
 for(let i=1;i<palabras.length;i++){
  if(!/^[\p{L}]+(?:o|oy|eo|go|mos)$/iu.test(palabras[i])||/^(?:el|la|los|las|un|una|otro|otra)$/iu.test(palabras[i-1]))continue
  const frase=palabras.slice(i).join(' ')
  if(accion53(frase).verbo)cortes.push([m[1],palabras.slice(0,i).join(' '),frase])
 }
 return cortes.length===1?[t,...cortes[0]]:null
}
function relacion(t,p){
 t=t.replace(/\b(antes|despu[eé]s|luego|depende) del /giu,'$1 de el ')
  .replace(/^primero,? (?=(?:tengo que|debo|necesito|tenemos que|hay que) .+ para (?:poder )?\p{L}*(?:ar|er|ir))/iu,'')
 const n=normal(t)
 if(ajeno.test(n))return null
 let m
 // Una obligación de empezar/terminar con una acción restringe a todas
 // las otras acciones ya declaradas. «Pon X primero» es un cambio libre.
 if((m=leer(t,/^(.+?) (?:tiene que|ha de|debe) (?:ir|ser|hacerse|venir) (?:el |la )?(primero|primera|ultimo|ultima|al final)(?:,? si o si)?$/d)))
  return {extremo:nombre(m[1]),inicio:normal(m[2]).startsWith('primer')}
 if((m=leer(t,/^(?:quiero|voy a|vamos a|pretendo|necesito|mi (?:objetivo|meta) es) (.+?),? (?:pero|y) (?:eso|esto|ello|hacerlo) depende de (?:que )?(.+)$/d)))
  return {a:m[2],b:m[1],meta:true}
 if((m=leer(t,/^([a-zñ]+(?: [a-zñ]+)?) no (?:puede|podra|pueden|podran) (.+?) (?:sin|si no|hasta que(?: no)?) (.+)$/d)))
  return {a:m[3],b:m[2],sujeto:m[1],meta:true}
 if((m=leer(t,/^(?:yo )?(?:no (?:puedo|podemos|podre|se puede|consigo|logro)|es imposible) (.+?) (?:sin|si no|hasta que(?: no)?) (.+)$/d)))return {a:m[2],b:m[1],meta:true}
 if((m=leer(t,/^sin (.+?)[, ]+(?:no (?:puedo|podemos|podre|se puede|consigo|logro)|es imposible) (.+)$/d)))return {a:m[1],b:m[2],meta:true}
 if((m=leer(t,/^(?:solo|solamente|unicamente) (?:puedo|podemos|podre|se puede|es posible) (.+?),? (?:si|cuando|en cuanto|una vez que|despues de que) (.+)$/d)))return {a:m[2],b:m[1],meta:true}
 if((m=leer(t,/^(?:(?:puedo|podemos|podre|se puede|es posible) )?(.+?),? (?:solo|solamente|unicamente) si (.+)$/d)))return {a:m[2],b:m[1],meta:true}
 if((m=leer(t,/^(?:solo|solamente|unicamente) (?:si|cuando|despues de que|una vez que) (.+?)[, ]+(?:puedo|podemos|podre|podremos|se puede|es posible) (.+)$/d)))return {a:m[1],b:m[2],meta:true}
 if((m=leer(t,enunciado)))return {a:m[2],b:m[1],meta:true}
 if((m=leer(t,finalidad)))return {a:m[1],b:m[2],meta:true}
 if((m=leer(t,/^(.+?) (?:depende de|requiere|exige|necesita) (?:que )?(.+)$/d))){
  // Los vínculos entre componentes pertenecen al mapa de conceptos.
  // Sin plan previo, debe aparecer una acción o un propósito explícito.
  if(!p.pasos.length&&!p.meta&&!infinitivo.test(normal(m[1]))&&!infinitivo.test(normal(m[2]))&&
     !/^(?:(?:mi|el|la|nuestro|nuestra) )?(?:meta|proposito|plan|objetivo|tarea|paso) /.test(n))return null
  return {a:m[2],b:m[1],meta:true}
 }
 if((m=leer(t,/^(.+?) es (?:un )?(?:requisito(?: previo)?|imprescindible|indispensable|obligatorio|necesario) para (.+)$/d)))return {a:m[1],b:m[2],meta:true}
 if((m=leer(t,/^(?:el |un )?requisito(?: previo)? (?:para|de) (.+?) es (.+)$/d)))return {a:m[2],b:m[1],meta:true}
 if((m=leer(t,tiempoInicio)??leer(t,tiempoComa)??presente(t))){
  const [a,b]=sentido(m[3],m[2],m[1])
  return {a,b}
 }
 if((m=leer(t,tiempoMedio))){
  const izq=m[1].replace(/ (?:tiene que|debe|ha de) (?:ir|venir|hacerse|ser)$| (?:va|viene)$/iu,'')
  if(!p.pasos.length&&izq===m[1]&&!prefijo.test(n)&&!infinitivo.test(n)&&!accion53(izq).verbo)return null
  const [a,b]=sentido(izq,m[3],m[2])
  return {a,b}
 }
 return null
}
function desglosar(t,p){
 // El sujeto de «X antes de Y y después de Z» sigue siendo X.
 const doble=leer(t,/^(.+?) (antes de|despues de) (.+?),? y (antes de|despues de) (.+)$/d)
 if(doble&&!ajeno.test(normal(t))){
  return [relacion(doble[1]+' '+doble[2]+' '+doble[3],p),relacion(doble[1]+' '+doble[4]+' '+doble[5],p)]
 }
 // Una oración de relativo retoma el requisito recién mencionado.
 const partes=t.split(/,? (?:que |lo cual )(?:a su vez )?(?:depende de|requiere|exige|necesita) /iu)
 const base=relacion(partes[0],p)
 if(base?.b&&!base.sujeto&&!base.meta&&partes.length===1){
  const posteriores=base.b.split(serie)
  if(posteriores.length>1)return posteriores.map((b,j)=>({a:j?posteriores[j-1]:base.a,b}))
 }
 if(!base||partes.length===1)return [base]
 return [base,...partes.slice(1).map((a,i)=>({a,b:i?partes[i]:base.a}))]
}
const ambiguo=Symbol('ambiguo')
function buscar(p,s,api){
 const n=normal(s)
 if(referencia.test(n))return api.resolver(p,s)??ambiguo
 const literal=p.pasos.find(x=>clave(x.texto)===clave(s))
 if(literal)return literal
 const estado=n.match(/^(?:ya )?(?:este|esten|quede|queden|se haya|se hayan) (\p{L}+)$/u)
 if(estado&&accion53(estado[1]).verbo){
  const candidatos=p.pasos.filter(x=>indice53(estado[1],[x.texto])===0)
  if(candidatos.length)return candidatos.length===1?candidatos[0]:ambiguo
 }
 const idx=indice53(s,p.pasos.map(x=>x.texto))
 if(idx>=0)return p.pasos[idx]
 // Una acción con objeto omitido no crea otro paso si puede aludir a dos.
 const posibles=p.pasos.filter(x=>indice53(s,[x.texto])===0)
 if(posibles.length>1)return ambiguo
 return api.resolver(p,s)
}
// El sujeto se mantiene al cotejar «que lo apruebe Ana» con «Ana no
// puede aprobarlo». Un tercero con el mismo verbo es otro paso.
function sujetoExplicito(p,s,actor){
 const actorClave=normal(actor),frase=s+' '+actor
 const candidatos=p.pasos.filter(x=>{
  const palabras=normal(x.texto).split(' ')
  const quien=actorClave.split(' ')
  if(![palabras.slice(0,quien.length),palabras.slice(-quien.length)].some(xs=>xs.join(' ')===actorClave))return false
  const sinActor=palabras[0]===quien[0]?palabras.slice(quien.length).join(' '):palabras.slice(0,-quien.length).join(' ')
  return indice53(frase,[x.texto])===0||indice53(s,[sinActor])===0
 })
 if(candidatos.length>1)return ambiguo
 return candidatos[0]
}
function incorrecto(s){
 return !s||s.length>160||/[;?!¿¡]|\. /u.test(s)||
 /^(?:no|nunca|si|o|y|despues|antes|sin|pero|quizas?|tal vez|uno de|una de)(?: |$)| (?:o|pero|en lugar de|en vez de|y no|aunque|salvo|excepto|si puedo|si quieres) /u.test(normal(s))
}
// Insertar cada requisito justo antes de su primer uso conserva el orden
// relativo de los pasos ajenos al cambio. La pila contiene el ciclo exacto.
function ordenar(p){
 const pila=[],listos=new Set(),orden=[]
 function incluir(x){
  if(listos.has(x.id))return
  const i=pila.indexOf(x)
  if(i>=0)return pila.slice(i).reverse().concat(pila.at(-1))
  pila.push(x)
  for(const y of p.pasos){
   if(!p.enlaces.some(([a,b])=>a===y.id&&b===x.id))continue
   const ciclo=incluir(y)
   if(ciclo)return ciclo
  }
  pila.pop()
  listos.add(x.id)
  orden.push(x)
 }
 for(const x of p.pasos){
  const ciclo=incluir(x)
  if(ciclo)return ciclo
 }
 p.pasos=orden
}
const serie=/[,;]? (?:y )?(?:luego|despu[eé]s|a continuaci[oó]n|por [uú]ltimo|finalmente|enseguida)(?! de )[, ]+/iu
function conjunto(s){
 // «Papel y tinta» nombra dos recursos. «Comprar papel y tinta» comparte
 // un verbo y constituye una sola acción, salvo que se declare otra.
 const xs=s.split(/, (?:y |e )?| (?:y|e) /iu),grupo=[]
 const accion=t=>infinitivo.test(normal(t))||!/^(?:el|la|los|las|unos?|unas?) /iu.test(t)&&accion53(t).verbo
 for(const x of xs){
  if(grupo.length&&accion(grupo.at(-1))&&!accion(x))grupo[grupo.length-1]+=' y '+x
  else grupo.push(x)
 }
 return grupo
}
function proponer(q,r,api){
 const originales=q.pasos.slice()
 const anotar=(texto,objetivo=false)=>{
  const s=nombre(texto)
  if(incorrecto(s))return ambiguo
  const antecedente=q.meta||q.provisional
  if(objetivo&&antecedente&&q.foco==null&&(!originales.length||originales.some(x=>x.texto===antecedente))&&
   (/^(?:eso|esto|ello|hacerlo|hacer eso)$/.test(normal(s))||!originales.length&&indice53(s,[antecedente])===0)){
   q.meta=antecedente
   return anotar(antecedente)
  }
  if(referencia.test(normal(s)))return buscar({...q,pasos:originales},s,api)
  const actual=buscar(q,s,api)
  if(actual)return actual
  const paso={id:1+Math.max(0,...q.pasos.map(x=>x.id)),texto:s,hecho:false}
  q.pasos.push(paso)
  return paso
 }
 const unir=(x,y)=>{
  if(!q.enlaces.some(([a,b])=>a===x.id&&b===y.id))q.enlaces.push([x.id,y.id])
 }
 if(r.extremo){
  const x=buscar(q,r.extremo,api)
  if(!x||x===ambiguo||originales.length<2)return duda()
  for(const y of originales)if(x!==y)r.inicio?unir(x,y):unir(y,x)
  return
 }
 const bloques=r.a.split(serie)
 let previos=[],todos=[]
 for(const bloque of bloques){
  const grupo=conjunto(bloque)
  if(grupo.length>8)return limite()
  const xs=grupo.map(s=>anotar(s))
  if(xs.includes(ambiguo))return duda()
  for(const previo of previos)for(const x of xs)unir(previo,x)
  previos=xs
  todos.push(...xs)
  if(q.pasos.length>8)return limite()
 }
 const y=r.sujeto?sujetoExplicito(q,r.b,r.sujeto)??anotar(r.sujeto+' debe '+r.b):anotar(r.b,true)
 if(y===ambiguo)return duda()
 if(q.pasos.length>8)return limite()
 if(originales.length&&![y,...todos].some(x=>originales.includes(x)))
  return respuesta('No reconozco esos pasos en el plan. ¿Se trata de otro plan?','duda')
 for(const x of todos)unir(x,y)
 if(r.meta&&!q.meta)q.meta=y.texto
}

export function relaciones53(t,p,api){
 if(typeof t!=='string'||t.length>900||/[?¿]/u.test(t))return null
 let s=limpiar(t).replace(/^(?:(?:y|tambi[eé]n|adem[aá]s|ahora|hoy|ma[ñn]ana|para (?:hoy|ma[ñn]ana|esta (?:tarde|noche|ma[ñn]ana)))[, ]+)+/iu,'')
 s=s.replace(/[.;] (?:hay que|debo|tengo que|tenemos que|es obligatorio) (?:respetar|cumplir|mantener) (?:amb[oa]s|tod[oa]s|l[oa]s (?:dos|tres|cuatro))(?: (?:reglas|condiciones|requisitos|restricciones))?$/iu,'')
 if(ajeno.test(normal(s)))return null
 const q={...p,pasos:p.pasos.slice(),enlaces:p.enlaces.slice()}
 const meta=leer(s,/^(?:quiero|voy a|mi (?:objetivo|meta) es) (.+?)[.:] (.+)$/d)
 if(meta&&!incorrecto(meta[1])){s=meta[2];q.meta=meta[1]}
 const partes=s.split(/(?:[.;] |,? (?:y )?(?=(?:para|antes de|despu[eé]s de|sin) .+? (?:tengo que|necesito|debo|hay que|no puedo|es obligatorio|es imprescindible) ))/iu)
 const pares=partes.flatMap(x=>desglosar(x.replace(/^(?:y |tambi[eé]n )/iu,''),q))
 if(!pares[0])return null
 if(!pares.every(Boolean))return duda()
 for(const r of pares){
  const fallo=proponer(q,r,api)
  if(fallo)return fallo
 }
 const conflicto=texto=>{p.conflicto=texto;return respuesta(texto,'conflicto')}
 const ciclo=ordenar(q)
 if(ciclo){
  const inicio=cita(ciclo[0].texto)
  const causa=ciclo.length===2?inicio+' tendría que hacerse antes de sí mismo':
   'para empezar con '+inicio+' tendrías que completar primero '+cita(ciclo.at(-2).texto)+', pero el orden exigido es '+ciclo.slice(0,-1).map(x=>cita(x.texto)).join(' → ')
  return conflicto('Hay un ciclo de requisitos. '+causa[0].toUpperCase()+causa.slice(1)+'. ¿Qué requisito quieres cambiar?')
 }
 for(const [a,b] of q.enlaces){
  const x=q.pasos.find(x=>x.id===a),y=q.pasos.find(x=>x.id===b)
  if(y.hecho&&!x.hecho)return conflicto('Hay una contradicción. Ya completaste '+cita(y.texto)+' y su nuevo requisito '+cita(x.texto)+' sigue pendiente. ¿Qué dato corregimos?')
 }
 if(meta)q.meta=meta[1]
 if('provisional' in q)q.provisional=''
 Object.assign(p,q,{foco:null,sinOrden:false,conflicto:''})
 return respuesta(api.describir(p),'verificada')
}

// Basta una ruta para explicar por qué no puede omitirse el requisito,
// incluso si otros pasos del plan se intercalan en la lista.
function camino(p,desde,hasta){
 const cola=[[desde]],vistos=new Set([desde.id])
 for(const ruta of cola){
  if(ruta.at(-1)===hasta)return ruta
  for(const [a,b] of p.enlaces){
   if(a!==ruta.at(-1).id||vistos.has(b))continue
   vistos.add(b)
   cola.push([...ruta,p.pasos.find(x=>x.id===b)])
  }
 }
}

export function consultaRelacion53(t,p,api){
 if(typeof t!=='string'||t.length>900)return null
 const n=normal(limpiar(t)).replace(/[,¿?]/g,' ').replace(/\s+/gu,' ').trim().replace(/^(?:(?:ahora(?= que )|y|entonces|dime|recuerdame|con todo esto|franky|pues|oye|por favor) )+/,'')
 if(!p.enlaces.length&&!p.conflicto)return null
 const compatibilidad=/^(?:son compatibles|se contradicen|hay (?:algun |alguna |un |una )?(?:conflicto|contradiccion|ciclo)|es posible hacerlo|se puede cumplir todo)$/.test(n)||
  /\b(?:condiciones|requisitos|reglas|orden|plan|todo|ambos|ambas|las dos|los dos)\b/.test(n)&&
  /\b(?:(?:in)?compatibles|contradicen|contradiccion|chocan?|cumplir|respetar|cumplirlos|cumplirlas|cumplirse|incompatible|conflicto|ciclo|orden posible)\b/.test(n)
 const empezar=/^(?:(?:por donde|con que|como|por que paso|con que paso) (?:empiezo|empezamos|comienzo|arranco|empezar|puedo empezar|podemos empezar)|que (?:sigue|hago primero|va primero|toca|hago ahora|paso va primero)|por que (?:no|es imposible)|cual es (?:el conflicto|la contradiccion|el problema|el primer paso)|se puede(?: (?:organizar|hacer|ordenar|cumplir)(?:lo| todo)?(?: asi)?)?|ahora que)(?: sin saltarme nada| entonces| ahora| si (?:mantengo|respeto|cumplo) (?:esos|los|ambos|todos los|esas|las|ambas) (?:requisitos|condiciones|reglas))?$/.test(n)
 if(p.conflicto&&(compatibilidad||empezar))
  return respuesta(p.conflicto,'conflicto')
 if(compatibilidad)
  return respuesta('Los requisitos del plan son compatibles. Un orden posible es\n'+api.describir(p))
 const recorrido=recorrerRequisitos(n,p,api)
 if(recorrido)return recorrido
 const propuesta=n.match(/^(?:puedo|podria|se puede|es posible) (.+?) (sin|antes de|despues de) (.+)$/)
 if(propuesta){
  const [a,b]=sentido(propuesta[1],propuesta[3],propuesta[2]==='sin'?'antes':propuesta[2]).map(s=>buscar(p,s,api))
  if(a===ambiguo||b===ambiguo||a&&a===b)return duda()
  if(!a||!b)return null
  const ruta=camino(p,b,a)
  if(ruta)return respuesta('No según tu plan. El orden necesario es '+ruta.map(x=>cita(x.texto)).join(' → ')+'.')
  if(propuesta[2]!=='sin'&&b.hecho&&!a.hecho)return respuesta('Ya marcaste '+cita(b.texto)+' como hecho y '+cita(a.texto)+' sigue pendiente.')
  return respuesta('Los requisitos que mencionaste permiten esa opción.')
 }
 // Responder por el estado de los requisitos y no por la posición
 // superficial. Se puede consultar también una condición indirecta.
 const global=n.match(/^(?:que (?:me falta|necesito|me hace falta|requisitos? (?:hay|faltan|necesito))|cual(?:es)? (?:son|eran|es) (?:mis |nuestros |nuestras |los |las |el |la )?(?:(?:dos|tres|cuatro|todos los|todas las|\d+) )?(?:requisitos?|condiciones|pasos previos))(?: (?:todavia|aun|para eso|para hacerlo|que me piden))?$/)
 const antes=n.match(/^(?:(?:que (?:tiene que pasar|debe ocurrir|debe suceder|necesito(?: hacer)?|se necesita|me hace falta|me falta|debo hacer|tengo que hacer|necesitaba|requiero|(?:paso )?es (?:necesario|imprescindible|obligatorio)|requisitos? (?:hay|necesito))|cual(?:es)? (?:es|son) (?:el |los )?(?:requisitos?|pasos? previos?|condicion(?:es)?)) (?:justo |inmediatamente )?(?:para|antes de|de)|de que depende|que requiere) (?:poder )?(.+)$/)
 const despues=n.match(/^(?:para que (?:sirve|me sirve|es|necesitaba|necesito|quiero|tengo que|debo)|que depende de|por que (?:necesito|tengo que|debo)) (.+)$/)
 if(!antes&&!despues&&!global)return null
 const finales=p.pasos.filter(x=>!p.enlaces.some(([a])=>a===x.id))
 if(global&&finales.length!==1)return duda()
 const ref=global?finales[0].texto:(antes??despues)[1]
 let x=global?finales[0]:buscar(p,ref,api)
 let condicional=''
 if(antes&&!x){
  // No cambiar un paso al resolver una paráfrasis. Exigir el mismo
  // complemento para los sinónimos. Una referencia pronominal queda
  // explícitamente condicionada a que sea el objeto al que se aludía.
  const accion=accion53(ref)
  const pares=[['reservar','apartar'],['enviar','mandar'],['comenzar','empezar'],['finalizar','terminar']]
  const grupo=pares.find(g=>g.includes(accion.verbo))
  const genero={el:'lo',la:'la',los:'los',las:'las',un:'lo',una:'la',unos:'los',unas:'las'}
  const clave=normal(ref).split(' ')[1]
  const pron=Object.hasOwn(genero,clave)&&genero[clave]
  const candidatos=p.pasos.filter(y=>{
   const a=accion53(y.texto)
   if(!accion.objetos.length||!a.verbo)return false
   if(grupo?.includes(a.verbo)&&a.objetos.join(' ')===accion.objetos.join(' '))return true
   return pron&&a.verbo===accion.verbo&&normal(y.texto)===a.verbo+pron
  })
  if(candidatos.length>1)return duda()
  if(candidatos.length===1){x=candidatos[0];condicional='Si te refieres a '+cita(x.texto)+', '}
 }
 if(x===ambiguo&&!referencia.test(ref))return duda()
 if(!x||x===ambiguo)return null
 let ys=p.pasos.filter(y=>p.enlaces.some(([a,b])=>antes||global?a===y.id&&b===x.id:a===x.id&&b===y.id))
 if((antes||global)&&/\b(?:me falta|requisitos? faltan|me hace falta|todavia|aun|que pasos me faltan)\b/.test(n)&&ys.length){
  const faltan=p.pasos.filter(y=>!y.hecho&&y!==x&&camino(p,y,x))
  if(!faltan.length)return respuesta('Todos los requisitos que mencionaste para ese paso ya se cumplieron.')
  p.foco=faltan.length===1?faltan[0].id:null
  return respuesta(condicional+(condicional?'te':'Te')+(faltan.length===1?' falta ':' faltan ')+faltan.map(y=>cita(y.texto)).join(' y ')+'.')
 }
 if(global&&ys.length)return respuesta('Los requisitos que mencionaste son '+ys.map(y=>cita(y.texto)+(y.hecho?' (hecho)':'')).join(' y ')+'.')
 const inmediato=antes&&/\b(?:justo|inmediatamente) antes\b/.test(n)
 if(inmediato)
  ys=ys.filter(y=>!ys.some(z=>z!==y&&camino(p,y,z)))
 if(!ys.length)return respuesta('No mencionaste '+(antes?'requisitos para ':'qué depende de ')+cita(x.texto)+'.','faltan')
 p.foco=ys.length===1?ys[0].id:null
 const lista=ys.map(y=>cita(y.texto)+(y.hecho?' (hecho)':'')).join(' y ')
 if(inmediato)return respuesta(ys.length===1?'Justo antes va '+lista+'.':'Los requisitos previos son '+lista+'.')
 if(antes&&/\bantes de\b/.test(n))return respuesta(condicional+(condicional?'la':'La')+' condición previa es '+lista+'.')
 return respuesta(antes?cita(x.texto)+' depende de '+lista+'.':cita(x.texto)+' es requisito para '+lista+'.')
}

// Se evalúa el grafo activo, no el orden de mención. Un supuesto se
// contrasta sobre una copia de los IDs cumplidos, sin marcar el paso como hecho.
function recorrerRequisitos(n,p,api){
 if(!p.enlaces.length||p.conflicto)return null
 const puede=n.match(/^(?:ya |ahora )?(?:puedo|podemos|podria) (?:ya )?(.+?)(?: ahora| ya)?$/)
 if(puede&&!/\b(?:antes|despues|sin|si|para|hacer|adelantar|iniciar|empezar|cumplir)\b/.test(puede[1])){
  const x=buscar(p,puede[1],api)
  if(x&&x!==ambiguo&&p.enlaces.some(([,b])=>b===x.id)){
   const previas=p.pasos.filter(y=>!y.hecho&&y!==x&&camino(p,y,x))
   if(previas.length)return respuesta('Según tu plan, antes necesitas '+previas.map(y=>cita(y.texto)).join(' y ')+'.')
   return respuesta(x.hecho?'Ese paso ya figura como hecho.':'Ya cumpliste las condiciones que indicaste para '+cita(x.texto)+'.')
  }
 }
 const depende=n.match(/^(?:para )?(.+?) (?:depende de|requiere|necesita) (.+)$/)
 const invertir=n.match(/^depende (.+?) de (.+)$/)
 if(depende||invertir){
  const [,meta,previo]=depende||invertir
  const x=buscar(p,meta,api),y=buscar(p,previo,api)
  if(x===ambiguo||y===ambiguo)return duda()
  if(!x||!y||x===y)return null
  const ruta=camino(p,y,x)
  if(!ruta)return respuesta('En este plan no declaraste que '+cita(x.texto)+' exija '+cita(y.texto)+'.')
  return respuesta('Sí. El orden necesario es '+ruta.map(t=>cita(t.texto)).join(' → ')+'.')
 }
 const hacer=n.match(/^(?:que|cuales) (?:(?:otros? |otras? )?(?:pasos? |tareas? ))?(?:puedo|podemos|podria|podriamos) (?:hacer|adelantar|iniciar|empezar|comenzar|avanzar)(?: ahora| ya| en paralelo| a la vez| primero| sin esperar)?(?: si (?:hago|acabo|termino|completo|hubiera terminado|ya hice|terminara|completara) (.+))?$/)
 const bloquea=n.match(/^(?:que (?:me (?:impide|bloquea)|impide que pueda)|por que (?:todavia )?no puedo) (.+?)(?: todavia| ahora| aun)?$/)
 if(!hacer&&!bloquea)return null
 const hechos=new Set(p.pasos.filter(x=>x.hecho).map(x=>x.id))
 const lista=xs=>xs.map(t=>cita(t.texto)).join(' y ')
 const pendientes=x=>p.pasos.filter(y=>!hechos.has(y.id)&&y!==x&&camino(p,y,x))
 let marco=''
 if(bloquea){
  const x=buscar(p,bloquea[1],api)
  if(!x||x===ambiguo)return null
  const deben=pendientes(x)
  if(!deben.length)return null
  return respuesta((deben.length===1?'Te falta completar ':'Te faltan ')+lista(deben)+' para '+cita(x.texto)+'.')
 }
 if(hacer[1]){
  const x=buscar(p,hacer[1],api)
  if(x===ambiguo)return duda()
  if(!x)return null
  const previos=pendientes(x)
  if(previos.length)return respuesta('Antes de '+cita(x.texto)+' necesitas '+lista(previos)+'.')
  hechos.add(x.id)
  marco='Si completas '+cita(x.texto)+', '
 }
 const habilitados=p.pasos.filter(x=>!hechos.has(x.id)&&!pendientes(x).length)
 if(!habilitados.length)return respuesta(marco+(marco?'no':'No')+' quedan pasos pendientes.')
 return respuesta(marco+(marco?'puedes':'Puedes')+' hacer '+lista(habilitados)+'.'+(habilitados.length>1?' Según tus requisitos, puedes empezar por cualquiera de esos pasos.':''))
}
