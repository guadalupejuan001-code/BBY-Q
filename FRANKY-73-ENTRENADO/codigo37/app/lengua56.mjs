// El núcleo verbal, el sujeto y el objeto tienen rasgos independientes.
// Se conserva la forma acentuada hasta haber resuelto persona y tiempo.
import {analizarVerbo56,conjugar56,gerundio56,participio56,lemas56} from './verbos56.mjs'
import {sustantivo56} from './numero56.mjs'
export const norm=s=>(s??'').normalize('NFC').toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).replace(/[¿?¡!.,;:«»"“”']/gu,' ').replace(/\s+/gu,' ').trim()
export const limpio=s=>s.normalize('NFC').replace(/[¿?¡!.,;:«»"“”']/gu,' ').replace(/\s+/gu,' ').trim()
const pronombres=['yo','tú','él','nosotros','vosotros','ellos']
const sujetos=new Map(['yo','tú tu','él ella usted','nosotros nosotras','vosotros vosotras','ellos ellas ustedes'].flatMap((l,i)=>l.split(' ').map(k=>[k,i])))
const determinante=/^(?:el|la|los|las|un|una|unos|unas|mis?|nuestr[oa]s?|tus?|sus?|est[oa]s?|este|es[oa]s?|ese|amb[oa]s?|dos|tres|cuatro|cinco|seis|\d+) /iu
const nombres=/^\p{Lu}[\p{L}-]*(?: (?:de la )?\p{Lu}[\p{L}-]*)?$/u
export function sujeto56(actor){
 const t=actor.trim(),k=t.toLowerCase()
 if(!t||t.length>70)return null
 if(sujetos.has(k)){
  const i=sujetos.get(k)
  return {actor:t,persona:i%3+1,numero:i<3?'singular':'plural',pronombre:true}
 }
 if(/^(?:por|para|en|de|mi|no|se|le|si|el|a|los|la|las|una?|las?|entonces|ya|al|y|pero|cuando|segun|tambien|hay|despues|como|que|quien|donde|solo|hoy|ayer|mañana|eso|esto|franky|luego|as[ií])$/.test(norm(t)))return null
 if(/ (?:y|e) /iu.test(t)){
  const piezas=t.split(/ (?:y|e) /iu).map(sujeto56)
  if(piezas.every(Boolean))return {actor:t,persona:piezas.some(x=>x.persona===1)?1:3,numero:'plural'}
  return null
 }
 if(determinante.test(t)){
  const nom=sustantivo56(t)
  return nom?{actor:t,persona:3,numero:nom.numero,nom}:null
 }
 if(nombres.test(t))return {actor:t,persona:3,numero:'singular'}
 return null
}
const reloj=/(?:^| )((?:el (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)(?: pasado| próximo)?|pasado mañ[ae]na|anteayer|anoche|ayer|esta mañana|esta tarde|esta noche|mañana|hoy)(?: por la (?:mañana|tarde|noche))?|ahora(?: mismo)?|actualmente|en este momento|antes|después|luego|más tarde|primero|entonces|al final|finalmente|el año pasado|la semana pasada|el próximo año|la próxima semana|cada día|todos los días|en el (?:pasado|presente|futuro))(?= |$)/giu
export function fecha56(t){
 let marca='',pista=null
 t=t.replace(reloj,(m,x,i)=>{
  // «La mañana» es un grupo nominal. No basta con que el nombre
  // anterior termine en «la» o «una» para bloquear una fecha.
  if(/(?:^| )(?:la|una|cada)$/i.test(t.slice(0,i)))return m
  const k=norm(x)
  const r=/^(?:anteayer|ayer|anoche|antes|el año pasado|la semana pasada|en el pasado)/.test(k)?'pasado':
   /^(?:mañana|pasado mañana|el proximo año|la proxima semana|en el futuro)/.test(k)?'futuro':
   /^(?:hoy|ahora|actualmente|en este momento|cada dia|todos los dias|en el presente)/.test(k)?'presente':null
  if(r||!marca)marca=x.toLowerCase()
  pista=r||pista
  return ' '
 }).replace(/\s+/gu,' ').trim()
 return {t,marca,pista}
}
let tablas
function noFinitas(){
 if(!tablas){
  tablas={lem:new Set(lemas56()),ger:new Map(),part:new Map()}
  for(const l of tablas.lem){
   tablas.ger.set(gerundio56(l),l)
   tablas.part.set(participio56(l),l)
  }
 }
 return tablas
}
export function nucleo56(xs,i,suj=null,pista=null){
 const w=xs[i]?.toLowerCase()
 if(!w)return []
 let aa=analizarVerbo56(w)
 if(!aa.length)return []
 const D=noFinitas(),b=xs[i+1]?.toLowerCase(),c=xs[i+2]?.toLowerCase()
 aa=aa.map(a=>{
  let lema,tiempo=a.tiempo,largo=1,modo=a.modo
  if(a.lema==='estar'&&D.ger.has(b)){lema=D.ger.get(b);largo=2;modo='en curso'}
  if(a.lema==='haber'&&D.part.has(b)){lema=D.part.get(b);largo=2;modo='compuesto';if(tiempo==='presente')tiempo='pasado'}
  if(a.lema==='ir'&&a.tiempo!=='pasado'&&b==='a'&&D.lem.has(c)){lema=c;largo=3;modo='intención';if(tiempo==='presente')tiempo='futuro'}
  return {...a,lema:lema||a.lema,tiempo,largo,modo,forma:[a.forma,...xs.slice(i+1,i+largo)].join(' ')}
 })
 if(suj)aa=aa.filter(a=>a.persona===suj.persona&&(suj.numero==='ambiguo'||a.numero===suj.numero))
 if(aa.some(a=>!a.sinTilde))aa=aa.filter(a=>!a.sinTilde)
 if(aa.some(a=>a.largo>1))aa=aa.filter(a=>a.largo>1)
 if(aa.length>1&&pista&&aa.some(a=>a.tiempo===pista))aa=aa.filter(a=>a.tiempo===pista)
 // «Mañana abrimos» expresa un plan con presente gramatical. Sin una
 // referencia futura, conservar la ambigüedad de «abrimos».
 if(pista==='futuro'&&aa.length>1&&aa.every(a=>a.lema===aa[0].lema&&a.persona===1&&a.numero==='plural')&&
    aa.some(a=>a.tiempo==='presente')&&aa.some(a=>a.tiempo==='pasado'))
  aa=aa.filter(a=>a.tiempo==='presente')
 if(aa.length>1&&aa.some(a=>a.lema==='ir')&&aa.some(a=>a.lema==='ser')){
  if(/^(?:a|al|hacia|hasta|por|de|para)$/.test(b))aa=aa.filter(a=>a.lema==='ir')
  else if(b)aa=aa.filter(a=>a.lema==='ser')
 }
 return aa
}
const enclitico=/^(?:lo|las?|los|le|les|se|me|te|nos|os)$/iu
function prefijo(xs,i){
 let j=i,cliticos=[]
 while(j>0&&enclitico.test(xs[j-1])&&cliticos.length<3)cliticos.unshift(xs[--j].toLowerCase())
 let neg=false
 if(j&&/^(?:no|nunca|tampoco|jamás)$/iu.test(xs[j-1])){j--;neg=true}
 if(j&&/^(?:ya|también|todavía|aún)$/iu.test(xs[j-1]))j--
 return {expreso:xs.slice(0,j).join(' '),cliticos,neg}
}
export function analizarFrase56(frase,prev=null,forzar=false){
 const {marca,pista,t}=fecha56(limpio(frase))
 const xs=t.split(' ')
 let desacuerdo=null
 for(let i=0;i<Math.min(10,xs.length);i++){
  if(/^(?:se|no|me|te|nos|les?|las?|lo|los|a|y|en|si|mi|que|el)$/iu.test(xs[i]))continue
  if(i===0&&/^estas?$/iu.test(xs[i])&&xs.length>2&&!noFinitas().ger.has(xs[1].toLowerCase())){
   // «Estas alumnas leen» tiene un sujeto plural y un verbo. En «estas
   // en casa» sigue siendo posible que falte la tilde de «estás».
   const plural=/s$/iu.test(xs[i])
   if(!plural||xs.slice(2,10).some((_,j)=>{
    const s=sujeto56(prefijo(xs,j+2).expreso)
    return s?.nom?.correcto&&s.numero==='plural'&&analizarVerbo56(xs[j+2]).some(v=>v.persona===3)
   }))continue
  }
  const {expreso,cliticos,neg}=prefijo(xs,i)
  let suj=sujeto56(expreso)
  if(expreso&&!suj)continue
  if(!suj&&!prev&&!forzar&&!marca&&!cliticos.length&&!neg){
   const formas=nucleo56(xs,i)
   if(!formas.length||formas[0].persona!==1||xs.length<2)continue
  }
  // Un nombre también puede ser una forma verbal, como «Leo». Se busca el
  // núcleo después de la negación y los pronombres antes de decidir.
  if(!suj&&i===0&&/^\p{Lu}/u.test(xs[0])&&xs[1]){
   let j=1
   if(/^(?:no|nunca|tampoco)$/iu.test(xs[j]))j++
   while(j<xs.length&&enclitico.test(xs[j]))j++
   if(nucleo56(xs,j,{numero:'singular',persona:3},pista).length)continue
  }
  if(suj&&suj.nom?.correcto===false)continue
  const aa=nucleo56(xs,i,suj,pista)
  if(!aa.length){
   const vb=suj&&nucleo56(xs,i,null,pista)
   if(vb?.length&&vb[0].numero!==suj.numero)desacuerdo={error:'concordancia',suj,v:vb[0]}
   continue
  }
  let v=aa[0]
  if(!suj&&prev&&aa.length===1&&v.persona===3&&v.numero!==prev.numero&&v.sinTilde)continue
  if(!suj&&prev&&aa.length>1)v=aa.find(x=>x.persona===prev.persona&&x.numero===prev.numero)??v
  if(!suj&&prev&&v.persona===prev.persona&&v.numero===prev.numero)suj={actor:prev.actor,persona:v.persona,numero:v.numero,omitido:true}
  if(!suj&&v.persona===3&&!forzar&&!marca&&!prev)continue
  if(!suj)suj={actor:pronombres[v.persona-1+(v.numero==='plural'?3:0)],numero:v.numero,persona:v.persona,omitido:true,desconocido:v.persona===3}
  const candidatos=aa.filter(a=>a.persona===suj.persona&&a.numero===suj.numero)
  if(candidatos.length>1&&new Set(candidatos.map(a=>a.lema+a.tiempo)).size>1)return {error:'ambiguo',aa:candidatos}
  let resto=xs.slice(i+v.largo).join(' ')
  if(!expreso&&cliticos.some(c=>/^(?:la|lo|las|los)$/.test(c))&&nombres.test(resto)){
   const pospuesto=sujeto56(resto)
   if(pospuesto?.numero===v.numero&&pospuesto.persona===v.persona){suj=pospuesto;resto=''}
  }
  const tiempo=v.tiempo==='presente'&&pista==='futuro'?'futuro':v.tiempo
  if((pista==='futuro'&&tiempo==='pasado')||(pista==='pasado'&&tiempo==='futuro'))return {error:'fecha'}
  return {...v,...suj,numero:v.numero,marca,tiempo,gramatical:v.tiempo,resto,cliticos,neg,frase}
 }
 return desacuerdo
}
const unica=aa=>[...new Set(aa)]
function ficha(a){
 return '«'+a.forma+'» viene de «'+a.lema+'», '+a.tiempo+(a.modo==='imperfecto'?' imperfecto':'')+', '+['','primera','segunda','tercera'][a.persona]+' persona del '+a.numero+'.'
}
function serie(lema,p=3,n){
 return (n?[n]:['singular','plural']).map(num=>{
  const fila=['pasado','presente','futuro'].map(t=>t+' «'+conjugar56(lema,t,p,num)+'»')
  return num+' · '+fila.join(', ')
 }).join('\n')
}
function verForma(w,pista=null){
 if(noFinitas().lem.has(w))return 'Infinitivo «'+w+'».\n'+serie(w)
 const aa=nucleo56(w.split(' '),0,null,pista)
 if(!aa.length)return null
 return (aa.length>1?'Es ambiguo. ':'')+unica(aa.map(ficha)).join(' ')+(aa.length>1?' Necesito contexto para distinguirlas.':'')
}
function cambiar(v,t,n){
 const f=conjugar56(v.lema,t||v.tiempo,v.persona,n||v.numero,t==null&&v.modo==='imperfecto'?'imperfecto':undefined)
 return f?'«'+f+'» · '+(t||v.tiempo)+', '+(n||v.numero)+' de «'+v.lema+'».':null
}
export function diagnostico56(e){
 if(e.error==='ambiguo')return 'Es ambiguo. '+unica(e.aa.map(ficha)).join(' ')+' ¿Puedes precisar el contexto?'
 if(e.error==='fecha')return 'La fecha y el tiempo del verbo no coinciden. ¿Cuándo ocurrió?'
 if(e.error==='concordancia'){
  const f=conjugar56(e.v.lema,e.v.tiempo,e.suj.persona,e.suj.numero,e.v.modo)
  return 'El sujeto «'+e.suj.actor+'» está en '+e.suj.numero+' y «'+e.v.forma+'» en '+e.v.numero+'.'+(f?' La forma que concuerda es «'+f+'».':'')
 }
 return (e.sinTilde?'Por la concordancia interpreto una tilde omitida. ':'')+ficha({...e,tiempo:e.gramatical||e.tiempo})+(e.gramatical&&e.tiempo!==e.gramatical?' Aquí expresa un hecho previsto para el futuro.':'')
}
// Cambia solo el sujeto y el núcleo verbal. El número del objeto es independiente.
function transformar(s,objetivo){
 const e=analizarFrase56(s,null,true)
 const num=/^(?:singular|plural)$/.test(objetivo)
 return flexionarFrase56(e,num?{numero:objetivo}:{tiempo:objetivo},true)
}
// Los ejercicios de varios turnos pueden cambiar el tiempo y el número a
// la vez. La consulta de una sola forma permite devolver solo el verbo.
export function flexionarFrase56(e,{numero,tiempo,objeto},soloVerbo=false){
 if(!e||e.error)return null
 // Si cambia solo el número del sujeto, conservar el auxiliar y la forma
 // no personal de «ha leído», «está leyendo» y «va a leer».
 let auxiliar=null,cola=''
 if(e.largo!==1){
  const modelo={'en curso':'estar',compuesto:'haber','intención':'ir'}[e.modo]
  if(!modelo||tiempo||!e.forma)return null
  const [primero,...resto]=e.forma.split(' ')
  auxiliar=analizarVerbo56(primero).find(v=>v.lema===modelo&&v.numero===e.numero&&v.persona===e.persona&&!v.sinTilde)
  if(!auxiliar||!resto.length)return null
  cola=' '+resto.join(' ')
 }
 let sujeto=e.omitido?'':e.actor,n=numero||e.numero
 if(n!==e.numero&&sujeto){
  if(e.nom&&(e.nom.cantidad===null||/^un[a]? /iu.test(sujeto)))sujeto=e.nom[n]
  else if(e.pronombre){
   const fem=/^(?:ella|ellas|nosotras|vosotras)$/iu.test(e.actor)
   const i=e.persona-1+(n==='plural'?3:0)
   sujeto=/^usted(?:es)?$/iu.test(e.actor)?
    (n==='plural'?'ustedes':'usted'):(fem?['yo','tú','ella','nosotras','vosotras','ellas'][i]:pronombres[i])
  }else return soloVerbo?cambiar(e,null,n):null
 }
 const verbo=auxiliar?conjugar56(auxiliar.lema,auxiliar.tiempo,e.persona,n,auxiliar.modo):
  conjugar56(e.lema,tiempo||e.gramatical,e.persona,n,!tiempo&&e.modo==='imperfecto'?'imperfecto':'simple')
 if(!verbo)return null
 let resto=e.resto
 if(objeto){
  const o=sustantivo56(resto)
  if(!o?.correcto||o.cantidad!==null&&o.numero!==objeto&&!/^un[a]? /iu.test(resto))return null
  if(o.numero!==objeto)resto=o[objeto]
 }
 // Solo modificar reflexivos concordantes. Un pronombre referido a un
 // tercero, como «él me ayuda», sigue nombrando al mismo destinatario.
 const reflexivo=e.persona===1?['me','nos']:e.persona===2?['te','os']:null
 const cliticos=reflexivo&&e.numero!==n&&e.pronombre?
  e.cliticos.map(c=>c===reflexivo[Number(e.numero==='plural')]?reflexivo[Number(n==='plural')]:c):e.cliticos
 const frase=[sujeto,e.neg?'no':'',...cliticos,verbo+cola,resto].filter(Boolean).join(' ')
 return frase[0].toUpperCase()+frase.slice(1)+'.'
}
function nomTexto(s){
 const x=sustantivo56(s)
 if(!x)return null
 return '«'+s+'» · '+x.numero+'. Singular «'+x.singular+'», plural «'+x.plural+'».'+(x.correcto?'':' Revisa la concordancia.')
}
export function consulta56(q,ultimo,pendiente=null){
 const t=limpio(q),k=norm(t).replace(/ o en /g,' o ')
 let m
 const cambio=t.match(/^(?:pasa|pon|cambia|convierte|conjuga|c[oó]mo se dice|c[oó]mo (?:es|ser[ií]a)) (.+? .+?) (?:a|al|en) (singular|plural|pasado|presente|futuro)$/iu)
 if(cambio){
  const salida=transformar(cambio[1],cambio[2].toLowerCase())
  if(salida)return salida
 }
 const par=t.match(/^(?:(?:son|es|qu[eé] relaci[oó]n (?:hay entre|tienen)|qu[eé] diferencia hay entre|compara) )?(\p{L}+) (?:y|e|con) (\p{L}+)(?: (?:son|es) (?:lo mismo|la misma (?:cosa|palabra)|iguales))?$/iu)
 if(par&&(/[¿?]/u.test(q)||/^compara /iu.test(q))){
  const a=sustantivo56(par[1]),b=sustantivo56(par[2])
  if(a&&b&&a.lema===b.lema&&a.numero!==b.numero)return 'Comparten el sustantivo «'+a.lema+'». «'+par[1]+'» está en '+a.numero+' y «'+par[2]+'» en '+b.numero+'.'
  const xs=nucleo56([par[1]],0),ys=nucleo56([par[2]],0)
  if(xs.some(x=>ys.some(y=>x.lema===y.lema)))return verForma(par[1])+' '+verForma(par[2])
 }
 if(k==='/tiempos'||k==='/verbo'||k==='/numero'||k==='/analizar')return ayuda56
 if((m=t.match(/^\/(?:analizar|verbo) (.+)$/iu))){
  const r=m[1].toLowerCase(),a=verForma(r)
  if(a&&!r.includes(' '))return a
  const e=analizarFrase56(m[1],null,true)
  return e?diagnostico56(e):a||'No identifico el verbo con suficiente seguridad.'
 }
 if((m=t.match(/^\/n[uú]mero (.+)$/iu)))return nomTexto(m[1])||'Necesito un sustantivo o grupo nominal breve.'
 if((m=t.match(/^(?:(?:cu[aá]l|c[oó]mo) (?:es|ser[ií]a)|dime|dame|forma)? *(?:el )?(singular|plural|pasado|presente|futuro) (?:de|del verbo|de la palabra) (.+)$/iu))||
    (m=t.match(/^(.+?) (?:en|al) (singular|plural|pasado|presente|futuro)$/iu))&&(m=[m[0],m[2],m[1].replace(/^(?:cambia|pasa|conjuga|c[oó]mo se dice) /iu,'')])){
  const w=m[2].toLowerCase(),f=m[1].toLowerCase(),num=/^(?:singular|plural)$/.test(f)
  const a=nucleo56([w],0)
  if(num&&!a.length&&nomTexto(w))return nomTexto(w)
  if(noFinitas().lem.has(w))return serie(w)
  if(a.length>1)return verForma(w)
  if(a.length)return cambiar(a[0],num?null:f,num?f:null)
 }
 if((m=t.match(/^(?:conjuga|conj[uú]game|dime los tiempos de) (?:el verbo )?(\p{L}+)(?: en .+)?$/iu)))return verForma(m[1].toLowerCase())||'No tengo esa conjugación.'
 const funcion=k.match(/\b(sujeto|objeto directo|complemento directo|verbo|nucleo verbal|predicado)\b/u)?.[1]
 const sinCita=!/[«"“']/u.test(q)&&(!funcion||!new RegExp(funcion+' (?!es |esta |va |de |en |aparece |tiene |se |del |que |corresponde |usado |anterior|$)').test(k))
 if(sinCita&&pendiente&&/(?:tiempo|pasado|presente|futuro|verbo|persona|numero|singular|plural)/u.test(k))return diagnostico56(pendiente)
 if(sinCita&&funcion&&ultimo){
  if(/(?:singular|plural|en que numero|que numero)/.test(k)){
   if(funcion.endsWith('directo')){
    const o=ultimo.obj
    if(!o||ultimo.sitio&&ultimo.nom&&ultimo.lema==='estar')return 'No he identificado un objeto directo con seguridad.'
    return '«'+(ultimo.objeto||(o.numero==='plural'?o.basePlural:o.baseSingular))+'» está en '+o.numero+'.'
   }
   if(funcion==='sujeto')return 'El sujeto «'+ultimo.actor+'» está en '+ultimo.numero+'.'
   return 'El verbo «'+ultimo.forma+'» está en '+ultimo.numero+'.'
  }
  if(/(?:tiempo|infinitivo|que persona|que verbo|cual es el verbo)/.test(k))return diagnostico56(ultimo)
  if(/^(?:cual es|que es|dime) (?:el )?(?:sujeto|objeto directo|complemento directo)/.test(k))return funcion==='sujeto'?ultimo.actor+'.':ultimo.objeto?ultimo.objeto+'.':'No identifico el objeto directo.'
 }
 const citado=q.match(/[«'“"]([^»'”"]+)[»'”"]/u)?.[1]||
  t.match(/(?:el verbo|el sustantivo|la palabra|el nombre|la forma verbal) (\p{L}+)(?: [ei]s| est[aá]| va| en |$)/iu)?.[1]
 if(/(?:singular o plural|plural o singular|que numero|en que numero|esta en (?:singular|plural)|que persona|tiempo verbal|en que tiempo|que tiempo|infinitivo|es pasado|verbo de)/u.test(k)&&citado){
  const w=citado.toLowerCase()
  const nominal=/\b(?:sustantivo|nombre)\b/u.test(k)
  const contexto=ultimo&&norm(ultimo.forma)===norm(w)&&(!/[áéíóú]/u.test(w)||ultimo.forma.toLowerCase()===w)
  if(contexto&&!nominal)return diagnostico56(ultimo)
  if(!nominal){
   const forma=verForma(w)
   if(forma)return forma
  }
  const obj=sustantivo56(w)
  if(obj)return '«'+citado+'» está en '+obj.numero+'.'
  return 'No puedo determinarlo a partir de esa forma.'
 }
 if((m=t.match(/^(.+?) (?:est[aá]|es|va) en (?:singular o plural|plural o singular|pasado presente o futuro|pasado o presente|presente o futuro)$/iu))||
    (m=t.match(/^(?:est[aá] en |es )?(?:singular o plural|plural o singular) (.+)$/iu))||
    (m=t.match(/^(.+?) es (?:singular o plural|plural o singular)$/iu))){
  const palabra=m[1].toLowerCase(),v=verForma(palabra),o=sustantivo56(palabra)
  return v||(o?'«'+palabra+'» está en '+o.numero+'.':null)
 }
 if(/(?:tiempo verbal|en que tiempo|que tiempo|infinitivo|que verbo|que persona|que numero|singular o plural|plural o singular|verbo de|forma verbal|es pasado presente o futuro)/u.test(k)){
  const cita=q.match(/[«'“"]([^»'”"]+)[»'”"]/u)?.[1]
  let texto=cita||t.replace(/^(?:en )?(?:cu[aá]l es el |dime el )?(?:qu[eé] (?:tiempo(?: verbal)?|persona|n[uú]mero|verbo)|infinitivo|tiempo verbal|verbo)(?: (?:est[aá]n?|tiene|es|hay|aparece|se usa|se us[oó]|de|en|corresponde a))?(?: (?:la (?:palabra|frase)|el verbo|la forma|en))? /iu,'')
  if(cita||texto!==t){
   if(texto.split(' ').length===1){
    const v=verForma(texto.toLowerCase())
    if(v)return v
   }else {
    const e=analizarFrase56(texto,null,true)
    if(e)return diagnostico56(e)
   }
  }
  if(ultimo&&/(?:esa frase|ultima (?:frase|oracion)|ese verbo|el verbo|^en que tiempo esta$)/.test(k))return diagnostico56(ultimo)
 }
 return null
}
export const ayuda56=[
 'FRANKY 70 · Verbos, número e historias',
 '/verbo guardar · /verbo tuvieron · /analizar Ayer ellas leyeron dos cuentos.',
 '«Pasa las niñas compran una paleta al futuro» · «¿Paleta y paletas son lo mismo?»',
 '/numero paletas · /numero una luz roja · /tiempos muestra el relato de esta sesión.',
 'Prueba «Ayer Noa compró dos libretas. Hoy compra una libreta. Mañana comprará tres libretas». Luego pregunta «¿Cuántas compró ayer?» o «¿Qué hará mañana?».',
 'Conservo hasta 96 acciones en este chat. Lo previsto queda separado de lo ocurrido. /escena borrar limpia el relato. /ensayo56 ejecuta un ejemplo aislado.'
].join('\n')
