import {esDuda55, hecho55, pregunta55, narrar55, separar55, resumen55} from './perspectiva55.mjs'
// Hechos narrados por X, retenidos únicamente durante el diálogo.
// Una transferencia sustituye el último lugar conocido. Una rectificación
// reemplaza la última observación del objeto sin fabricar un movimiento.
import {admisible53} from './planes53.mjs'
const n=s=>s.toLowerCase().replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)]).replace(/[,¡¿?:;!.]+/g,' ').replace(/ +/g,' ').trim()
const limpia=s=>s.trim().replace(/^[,¡¿ ]+|[,.!?; ]+$/gu,'')
const clave=s=>n(s).replace(/^(?:el|la|los|las|un|una|unos|unas|mi|mis|tu|tus|su|sus|ese|esa|este|esta) /,'')
const pron=/^(?:lo|la|le|los|las|eso|esto|esa|ese|ella|el|ellos|ellas|se lo|se la|se los|se las|la misma|el mismo)$/
const r=(texto,evento=null)=>({texto,evento})
const duda=(opciones=[])=>opciones.length===2?r('Hay dos posibilidades. ¿A cuál de las dos te refieres, '+opciones[0].nombre+' o '+opciones[1].nombre+'?','duda'):r('No sé a cuál te refieres. ¿Puedes decirme de qué objeto hablas o darme su nombre completo?','duda')
const falta=()=>r('Me falta un dato para saberlo.','faltan')
const propio=s=>!(/^(?:el|la|los|las|un|una|mi|esto|eso|algo|todo|nadie|nada|yo mismo|lo|no|quien|donde|segun|tu|tus|su|si|se|franky|ella|ellas|ellos|cuando|hoy)$/i.test(n(s)))&&/^\p{Lu}[\p{L}-]*(?: \p{Lu}[\p{L}-]*)?$/u.test(s)||/^(?:yo|mi (?:hermana?|hermano|amig[oa]|padre|madre|primo|prima|mam[aá]|pap[aá]))$/iu.test(s)
const loc=s=>s.replace(/^al /iu,'en el ').replace(/^a /iu,'en ')
const articulo=s=>s.replace(/^(?:un|una|unos|unas) /i,m=>({un:'el ',una:'la ',unos:'los ',unas:'las '})[m.trim().toLowerCase()])
const partes=s=>s.split(/ +/)
const traslada='(?:dio|da|di|doy|entrega|entregó|entrego|entregué|pasa|pasó|paso|pasé|presta|prestó|presto|presté|regala|regaló|regalo|regalé|devuelve|devolvió|devolvio|devolví|dejo|dejó|deja|dejé|cede|cedió|lleva|llevó|llevo|manda|mandó|envió|envia|envía|ha dado|ha entregado|ha prestado|ha pasado)'
const situar='(?:pas[aóo]|dej[aóoé]|pon[e]?|pongo|puso|puse|guard[aóeoé]|met[eí]|meti[oó]|coloc[aóo]|coloqu[eé]|llev[aóoé]|muev[eoa]|movi[oó]|mov[ií]|cambi[oóa]|traslad[aóo]|escond[eí]|escondi[oó]|dejaron|ha dejado|ha guardado|ha puesto|ha movido)'
const det='(?:el|la|los|las|un|una|unos|unas|mi|mis|su|sus|este|esta|ese|esa)'
const donde='(?:encima de|encima del|dentro de|dentro del|debajo de|debajo del|junto a|junto al|al lado de|al lado del|detrás de|bajo|en|sobre|al|a|fuera de|frente a)'
const recibe='(?:tiene|tenía|tenia|tengo|recibe|recibió|recibio|recibí|toma|tomó|tomo|coge|cogió|agarra|agarró|recoge|recogió|recogio|recupera|recuperó|encuentra|encontró|lleva|se queda con|se quedó con|se quedo con|se lleva|se llevó|saca|sacó|saco|posee|conserva|compró|compra|ha recibido|ha recogido)'
const re=s=>new RegExp('^'+s+'$','iu')
const entregar=re('(?:(?!(?:lo|la|los|las|se|le) )(.{1,42}?) )?(?:(?:le|les|se) )?(?:(lo|la|los|las) )?'+traslada+'(?: (.+?))? a (.{1,42})')
const ubicar=re('(?:(?!(?:lo|la|los|las|se|le) )(.{1,42}?) )?(?:(lo|la|los|las) )?'+situar+'(?: (.+?))? ('+donde+' .+)')
const adquirir=re('(.{1,42}?) '+recibe+' ('+det+' .+)')
const detras=re('(.+?) (?:est[aá]|estaba|qued[oó]|queda|sigue|se encuentra|termin[oó]|est[aá] guardad[oa]s?|fue colocad[oa]|fue guardad[oa]|est[aá]n|estaban|se qued[oó]) ('+donde+' .+|con .+|en manos de .+)')
const conserva=re('(.{1,42}?) (lo|la|los|las) (?:tiene|recibe|toma|agarra|recoge|recogió|lleva|guarda|conserva|saca|sacó|coge|cogió|recupera|recuperó|ha recogido)(?: de[l]? .+)?')
const dador=re('(.{1,42}?) (?:le )?'+traslada+' a (.{1,42}?) ('+det+' .+)')
const sujetoValido=s=>!s||propio(s)||/^(?:[ée]l|ella|yo|alguien)$/iu.test(s)
const neutro=()=>({objetos:[],negados:[],foco:'',actor:'',destino:'',plural:false})
function referentes(p,ref){
 const s=n(ref),k=clave(ref)
 if(!s||pron.test(s)){
  const forma=s.replace(/^se /,'')
  const gen=/^(?:la|ella|esa|la misma|las|ellas)$/.test(forma)?'f':/^(?:lo|el|ese|el mismo|los|ellos)$/.test(forma)?'m':''
  const xs=p.objetos.filter(o=>!gen||(!o.gen||o.gen===gen)&&o.plural===/s$/.test(forma))
  if(xs.length>1&&!p.plural&&p.foco)return xs.filter(x=>x.k===p.foco)
  return xs
 }
 const ig=p.objetos.filter(o=>o.k===k)
 if(ig.length)return ig
 const words=partes(k)
 return p.objetos.filter(o=>words.every(x=>partes(o.k).includes(x)))
}
function sitio(p,h,vistos=new Set()){
 if(!h||h.tipo==='perdido')return ''
 if(h.tipo==='persona')return 'con '+h.valor
 if(vistos.has(h.valor))return ''
 vistos.add(h.valor)
 const cont=clave(h.valor.replace(/^(?:dentro de[l]?|encima de[l]?|en|sobre|bajo|debajo de[l]?) /i,''))
 const a=p.objetos.find(x=>x.k===cont)
 const extra=a&&!a.persona?sitio(p,a.h.at(-1),vistos):''
 return h.valor+(extra?', '+extra:'')
}
function leer(p,o,anterior=false,inicial=false,quien=false){
 const h=inicial?o.h[0]:o.h.at(anterior?-2:-1)
 if(!h||h.tipo==='perdido'||quien&&h.tipo!=='persona')return falta()
 const tiempo=anterior?'Antes, ':inicial?'Al principio, ':'Según tu relato, '
 if(h.tipo==='persona')return r(tiempo+h.valor+(/^(?:yo|x)$/i.test(h.valor)?' (tú) '+(anterior||inicial?'tenías ':'tienes '):anterior||inicial?' tenía ':' tiene ')+o.nombre+'.')
 return r(tiempo+o.nombre+((anterior||inicial)?o.plural?' estaban ':' estaba ':o.plural?' están ':' está ')+(anterior||inicial?h.valor:sitio(p,h))+'.')
}
// Una negación descarta una pareja concreta sin inferir una alternativa.
function descartar(p,t){
 const posee=t.match(/^(.{1,40}?) (?:ya )?no (?:tiene|lleva|conserva) (.+)$/iu)
 const lugar=t.match(/^(.+?) (?:ya )?no (?:est[aá]n?|sigue[n]?|queda[n]?) ((?:en|sobre|dentro de|con|bajo|junto a) .+)$/iu)
 if(!posee&&!lugar||posee&&!propio(posee[1]))return null
 const obj=posee?posee[2]:lugar[1],valor=posee?posee[1]:lugar[2]
 if(!re(det+' .+').test(obj)||obj.length>80||valor.length>80||/\b(?:idea|problema|motivo|derecho|obligacion|duda|oportunidad|plan|razon|intencion|necesidad)\b/.test(n(obj)))return null
 const xs=referentes(p,obj)
 if(xs.length>1)return duda(xs)
 const o=xs[0],k=o?.k||clave(obj)
 const h=o?.h.at(-1)
 if(h&&n(h.valor)===n(valor)&&h.tipo===(posee?'persona':'lugar')){
  o.h.push({tipo:'perdido',valor:'',de:''})
  hecho55(p,o,'')
  if(o.h.length>16)o.h.shift()
 }
 p.negados.push([k,n(valor)])
 if(p.negados.length>16)p.negados.shift()
 return r('Entendido. '+(posee?valor+' no tiene '+obj:obj+' no está '+valor)+'.','correccion')
}
function consultar(p,q){
 let s=n(q).replace(/^(?:(?:y|entonces|dime|recuerdame|oye|segun (?:mi|el) relato) )+/,'')
 const antes=/\b(?:antes|anteriormente|previamente|justo antes|penultim[oa])\b/.test(s)
 const inicio=/\b(?:al (?:principio|comienzo|inicio)|inicialmente|originalmente|en un principio|primero)\b/.test(s)
 s=s.replace(/\b(?:justo antes de .*|antes de .*|justo antes|ahora mismo|a estas alturas|en este momento|en estos momentos|al (?:principio|inicio|comienzo|final)|en un principio|en la actualidad|ahora|actualmente|finalmente|inicialmente|originalmente|todavia|entonces|ya|por ultimo|anteriormente|previamente|primero|antes|despues|final|hoy)\b/g,' ').replace(/ +/g,' ').trim()
 const niega=(ref,valor)=>p.negados.some(([k,v])=>clave(ref)===k&&v===n(valor))
 const polar=s.match(/^esta[n]? ((?:(?:las?|los?|el|un|una) )?\S+(?: .+?)?) ((?:en|sobre|dentro de|bajo|junto a|con) .+)$/)
 if(polar)s=polar[1]+' esta '+polar[2]
 const obtener=(ref='',quien=false)=>{
  const xs=referentes(p,ref)
  if(!xs.length)return falta()
  if(xs.length>1)return duda(xs)
  const o=xs[0]
  const resp=leer(p,o,antes,inicio,quien)
  if(!resp.evento){p.foco=o.k;p.plural=false}
  return resp
 }
 let m
 if((m=s.match(/^(?:a |con |en manos de |de |para )?quien (?:(?:se |le |lo |la |los |las |quien |que )*)(?:tiene|tenia|lleva|llevo|recibio|posee|conserva|guarda|quedo con|queda con|se quedo con|termino con|se encuentra|esta|estaba|tendra|acabo con|tiene en su poder|es el dueno de|es la duena de)(?: (.+))?$/)))return obtener(m[1]||s.match(/\b(lo|la|los|las) (?:tiene|tenia|lleva)\b/)?.[1],true)
 if((m=s.match(/^quien (?:le |se )?(?:lo |la |las |los )?(?:dio|entrego|paso|presto)(?: (.+?))? a (.+)$/))){
  const xs=referentes(p,m[1]||'')
  if(xs.length!==1)return xs.length?duda():falta()
  const h=xs[0].h.findLast(h=>n(h.valor)===m[2]&&h.de)
  return h?r(h.de+' se lo entregó a '+h.valor+'.'):falta()
 }
 if((m=s.match(/^a quien (?:le |se )?(?:lo |la |las |los )?(?:dio|entrego|paso|presto)(?: (.+))?$/)))return obtener(m[1]?.replace(/^\S+ (?=(?:el|la|los|las) )/,'')||'',true)
 if((m=s.match(/^(?:donde|a donde|en (?:que|cual) (?:sitio|lugar|habitacion|parte|caja)|cual (?:es|era) (?:el lugar|la ubicacion) de)(?: (?:se |lo |la |los |las |quien )*(?:estan?|estaban?|quedo|quedaron|queda|se encuentra|encuentra|encuentran|acabo|termino|fue a parar|puedo encontrar|dejo|puso|metio|guardo|tengo|sigue|hay que buscar))?(?: (.+))?$/))){
  let ref=m[1]||s.match(/\b(lo|la|los|las) (?:dejo|puso|guardo|metio)/)?.[1]||''
  if(/\b(?:dejo|puso|metio|guardo)\b/.test(s))ref=ref.replace(/^\S+ (?=(?:el|la|los|las) )/,'').replace(/ (?:\S+)$/g,a=>p.objetos.some(x=>n(x.h.at(-1).de||'')===a.trim())?'':a)
  if(!ref&&!/^(?:donde (?:esta|estaba|quedo|queda)|donde (?:lo|la) (?:dejo|guardo))/.test(s))return null
  return obtener(ref)
 }
 if((m=s.match(/^(?:que (?:objeto |cosa )?(?:tiene|tenia|lleva|recibio|guarda|conserva|posee|tengo|hay|esta en|quedo en)|con que se quedo) (.+)$/))){
  const v=m[1],xs=p.objetos.filter(x=>{
   const h=inicio?x.h[0]:x.h.at(antes?-2:-1)
   return h&&h.tipo!=='perdido'&&(n(h.valor)===v||n(h.valor)==='en '+v)
  })
  if(!xs.length)return falta()
  if(xs.length===1){p.foco=xs[0].k;p.plural=false}
  return r('Según tu relato, '+xs.map(x=>x.nombre).join(' y ')+'.')
 }
 if((m=s.match(/^(.+?) (?:tiene|conserva|lleva) (.+)$/))||(m=s.match(/^tiene (.+?) ((?:el|la|los|las) .+)$/))){
  if(niega(m[2],m[1]))return r('No. Según tu relato, no lo tiene.')
  const xs=referentes(p,m[2])
  if(xs.length!==1)return xs.length?duda():falta()
  const h=xs[0].h.at(-1)
  return h.tipo==='persona'?r((n(h.valor)===m[1]?'Sí, ':'No, ')+h.valor+' tiene '+xs[0].nombre+'.'):falta()
 }
 if((m=s.match(/^(.+?) (?:esta|sigue|quedo) (en .+|sobre .+|con .+)$/))){
  if(niega(m[1],m[2]))return r('No. Según tu relato, no está ahí.')
  const xs=referentes(p,m[1])
  if(xs.length!==1)return xs.length?duda():falta()
  const sitioActual=sitio(p,xs[0].h.at(-1))
  return sitioActual?r((n(sitioActual)===m[2]?'Sí, ':'No, ')+xs[0].nombre+' está '+sitioActual+'.'):falta()
 }
 return null
}
function afirmar(p,frase){
 const corrige=/^(?:no[, ]|perd[oó]n|corrijo|rectifico|correcci[oó]n|me equivoqu[eé]|en realidad|quise decir|m[aá]s bien)/iu.test(frase)
 let t=limpia(frase.replace(/^(?:(?:no,|perd[oó]n|corrijo|rectifico|correcci[oó]n|me equivoqu[eé]|en realidad|quise decir|m[aá]s bien|al principio|inicialmente|ahora|primero|despu[eé]s|luego|al final|entonces|m[aá]s tarde|m[aá]s adelante|finalmente|a continuaci[oó]n|y|por [uú]ltimo)[,.: ]+)+/iu,''))
 let actor='',obj='',dest='',tipo='',m
 t=t.replace(/^(?=tengo (?:el|la|las|los|un|una) )/iu,'Yo ')
 const foco=p.objetos.find(x=>x.k===p.foco)
 const puntual=t.match(/^(?:quien|qui[eé]n) (?:tiene|lleva|guarda) (.+?) es (.+)$/iu)
 if(puntual)t=puntual[2]+' tiene '+puntual[1]
 if(corrige&&foco&&/^(?:est[aá]n?|estaban?|qued[oó]) (?:en|sobre|dentro|junto|debajo|con) /iu.test(t))t=foco.nombre+' '+t
 const negativo=descartar(p,t)
 if(negativo)return negativo
 t=t.replace(/^(?:ahora )?(.+?) (?:ahora|luego|después) /iu,'$1 ')
 const corregir=t.replace(/\bestaban\b/iu,'estaba').replace(/\bestán\b/iu,'está').match(/^(?:no (?:era|fue|es|estaba|est[aá]) (.+?)[, ]+(?:sino |era |fue |es |estaba |est[aá] )|(?:era|fue|es|estaba|est[aá]) )(.+?)(?:,? no .+)?$/iu)
 if(corregir&&p.plural)return duda()
 if(corregir&&foco&&(corrige||corregir[1])){
  obj=foco.nombre;dest=corregir[2].replace(/^(?:a |sino |sino que )/i,'')
  tipo=propio(dest)?'persona':'lugar'
  if(tipo==='lugar'&&!re(donde+' .+').test(dest))return duda()
 }else if((m=t.match(dador))){
  actor=m[1];dest=m[2];obj=m[3];tipo='persona'
 }else if((m=t.match(entregar))&&sujetoValido(m[1])&&propio(m[4])){
  actor=m[1]||'';obj=m[3]||m[2]||'';dest=m[4];tipo='persona'
 }else if((m=t.match(ubicar))&&sujetoValido(m[1])){
  actor=m[1]||'';obj=m[3]||m[2]||'';dest=loc(m[4]);tipo='lugar'
  // Una orden de reordenar pasos debe llegar al intérprete de planes.
  if(!actor&&/^(?:pasa|pasar|mueve|mover|pon|poner|lleva|llevar) /.test(n(t))&&
     /^(?:al |en el |a la |en la )(?:principio|final|inicio|fin|primer lugar|ultimo lugar|primera posicion|ultima posicion|puesto [0-9]+)$/.test(n(m[4])))return null
  // «Pasó el libro del cajón a la mesa». Mantener «el libro de Ana»
  // si el supuesto origen no coincide con el lugar ya observado.
  const desde=obj.match(/^(.+?) (del |de |desde el |desde )(.+)$/iu)
  if(desde&&/\b(?:mov|muev|pas|traslad|llev|cambi|met)/iu.test(t)){
   const prev=referentes(p,desde[1])
   const lugar=prev.length===1&&prev[0].h.at(-1)
   if(lugar&&clave(lugar.valor.replace(/^(?:en|sobre|bajo|dentro de) /i,''))===clave(desde[3]))obj=desde[1]
  }
 }else if((m=t.match(detras))){
  obj=m[1];dest=m[2]
  tipo=/^(?:con |en manos de )/iu.test(dest)?'persona':'lugar'
  if(tipo==='persona')dest=dest.replace(/^(?:con |en manos de )/iu,'')
 }else if((m=t.match(/^(.+?) (?:lo|la|los|las) (?:tiene|tenía|tenia|lleva|guarda|conserva) (.+)$/iu))){
  obj=m[1];dest=m[2];tipo='persona'
 }else if((m=t.match(/^(?:lo|la|los|las) (?:tiene|tenía|tenia|lleva|guarda|conserva) (.+)$/iu))){
  dest=m[1];tipo='persona';obj=t.split(' ')[0]
 }else if((m=t.match(conserva))){
  actor=dest=m[1];tipo='persona';obj=m[2]
 }else if((m=t.match(adquirir))){
  actor=dest=m[1];tipo='persona';obj=m[2].replace(/ (?:del?|desde|en) .+$/iu,a=>/recib|recog|sac[aóo]|cog|tom[aóo]/i.test(t)?'':a)
 }else if((m=t.match(/^(.+?) (?:perdi[oó]|ya no tiene|no tiene|extravi[oó]|solt[oó]) (.+)$/iu))){
  actor=m[1];obj=m[2];tipo='perdido'
 }else if(corrige&&foco&&propio(t)){dest=t;obj=foco.nombre;tipo='persona'}
 else return null
 if(/^(?:no|nadie|yo mismo|hoy|primero|ayer|siempre|antes|nunca|ya|quien|donde|ella|el)$/i.test(n(dest))||/^(?:me|te|nos|se|no|nunca|ahora|antes|nadie|que|donde|quien|si|cuando|como|ya)$/i.test(n(actor)))return null
 if(!sujetoValido(actor)||tipo==='persona'&&!propio(dest)||/^(?:quiero|mi meta|mi plan|tengo que|solo|ya|no|esto|eso|mi prop[oó]sito|mi objetivo|el problema|lo que|la idea|nadie|franky|primero|si|ahora|mi sue[ñn]o)(?: |$)/iu.test(obj||actor))return null
 if(obj&&!pron.test(n(obj))&&!propio(obj)&&!re(det+' .+').test(obj))return null
 if([obj,dest].some(v=>v.length>100||/\b(?:quiero|debo|puedo|tengo que|si|podria|quizas?|creo|nunca|tampoco|no|pero|antes de|despues de|manana|mañana|porque|para que|y luego)\b/.test(n(v))))return null
 if(obj&&/^(?:la|el|un|una|mi) (?:idea|razon|intencion|meta|plan|problema|objetivo|duda|miedo|conciencia|proposito|pensamiento|sensacion|opinion|sueño|pregunta|respuesta|vez|oportunidad|capacidad|teoria|dificultad|necesidad|impresion|hipotesis)\b/.test(n(obj)))return null
 if(!obj&&!p.objetos.length)return null
 const refs=referentes(p,obj)
 if(refs.length>1||(!obj||pron.test(n(obj)))&&!refs.length)return duda(refs)
 let o=refs[0]
 if(!o){
  if(tipo==='perdido'&&!p.objetos.length)return null
  if(tipo==='perdido'||p.objetos.length>=16)return falta()
  const nombre=articulo(obj).replace(/^(El|La|Los|Las|Un|Una|Unos|Unas) /u,x=>x.toLowerCase()),gen=/^(la|las|una|unas) /i.test(obj)?'f':/^(el|los|un|unos) /i.test(obj)?'m':''
  o={nombre,gen,k:clave(nombre),plural:/^(las|los|unos|unas) /i.test(obj),persona:propio(obj),h:[]}
  p.objetos.push(o)
 }
 if(/^(?:ella|el)$/i.test(n(actor)))actor=p.destino||p.actor
 if(!actor&&tipo==='persona'&&o.h.at(-1)?.tipo==='persona')actor=o.h.at(-1).valor
 const previo=o.h.at(-1)
 if(tipo==='lugar'){
  let h={valor:dest,tipo}
  for(let i=0;i<=p.objetos.length&&h?.tipo==='lugar';i++){
   const k=clave(h.valor.replace(/^(?:dentro de[l]?|encima de[l]?|en|sobre|bajo|debajo de[l]?) /i,''))
   if(k===o.k)return r('Ese lugar acabaría dentro de sí mismo. ¿Puedes precisar dónde quedó?','conflicto')
   h=p.objetos.find(x=>x.k===k)?.h.at(-1)
  }
 }
 if(!corrige&&tipo==='persona'&&actor&&actor!==dest&&previo?.tipo==='persona'&&n(previo.valor)!==n(actor))return r('La entrega no coincide con el último dato. ¿Quién tenía '+o.nombre+' justo antes?','conflicto')
 if(tipo==='perdido'&&(!previo||previo.tipo!=='persona'||n(previo.valor)!==n(actor)))return falta()
 if(!previo&&actor&&tipo==='persona'&&actor!==dest)o.h.push({tipo:'persona',valor:actor,de:''})
 if(corrige&&o.h.length)o.h.pop()
 if(o.h.at(-1)?.valor!==dest||o.h.at(-1)?.tipo!==tipo)o.h.push({tipo,valor:dest,de:actor===dest?'':actor})
 if(o.h.length>16)o.h.shift()
 p.negados=p.negados.filter(([k])=>k!==o.k)
 hecho55(p,o,actor,corrige)
 p.foco=o.k;p.actor=actor;p.destino=tipo==='persona'?dest:'';p.plural=false
 return r(tipo==='perdido'?'Queda por saber dónde está '+o.nombre+'.':leer(p,o).texto,corrige?'correccion':'verificada')
}
export function escena53(){
 let p=neutro()
 function borrar(){p=neutro()}
 function turno(q){
  if(typeof q!=='string'||q.length>900)return null
  if(/^(?:\/nuevo|\/salir|\/pausa|\/contexto45 borrar|\/escena borrar|cambiemos de tema|otra cosa|olvida este tema|hablemos de otra cosa|olvida (?:la|esta) historia)$/.test(n(q))){
   borrar();return q==='/escena borrar'?r('Olvidé los objetos, los lugares y las perspectivas del relato.'):null
  }
  if(q==='/escena')return r(p.objetos.map(o=>leer(p,o).texto).join('\n')||'No tengo objetos ni lugares registrados en este chat.')
  const ver=q.trim().match(/^\/perspectivas(?: +([\p{L}-]{1,37}))?$/iu)
  if(ver)return r(resumen55(p,ver[1]))
  // Las únicas excepciones léxicas son preguntas de punto de vista y
  // testimonios dirigidos. Las barreras de privacidad siguen intactas.
  // «Por teléfono» puede indicar el canal de un aviso, nunca un número.
  // Los demás datos de la frase deben superar la misma validación.
  const entrada=q.replace(/(le (?:dice|cuenta|avisa|dijo|contó|avisó|informó) a [\p{L}-]+) por (?:tel[eé]fono|mensaje|radio|escrito) que /giu,'$1 que ')
  const dirigido=entrada
   .replace(/\bseg[uú]n (?=\p{L}+[, ]+(?:¿?d[oó]nde|en qu[eé])|[\p{L}-]+[.?! ]*$)/giu,'para ')
  if(!admisible53(dirigido))return null
  const t=limpia(entrada.normalize('NFC').replace(/\s+/g,' '))
  if(!t)return null
  const copia=structuredClone(p)
  const series=t.replace(/^(?:al volver|al regresar|cuando vuelva|cuando regrese|al entrar|al despertar),? +¿/iu,'¿').replace(/((?:seg[uú]n|para) [\p{L}-]+),? +¿/giu,'$1 ').replace(/^(?:perd[oó]n,? )?(?:me equivoqu[eé]|perd[oó]n|corrijo|correcci[oó]n|rectifico)[.:] +/iu,'Corrijo, ').split(/(?:[.;] +|,? +(?=¿)|,? +y +(?=(?:luego |despu[eé]s |(?:se )?(?:lo|la|las|los|le) (?:da |dio |deja |pasa |guarda |pone |entrega |presta |devuelve )|\p{Lu}\p{L}* (?:tiene |guarda |recibe |deja |le |se ))))/u)
  const frases=series.flatMap(separar55)
  if(frases.length>12)return null
  const respuestas=[]
  let consulta=false
  for(let i=0;i<frases.length;i++){
   const x=limpia(frases[i])
   if(!esDuda55(x)&&/\b(?:quizas?|tal vez|puede que|podria|si|supon|ojala|probablemente|creo que|supongo|parece que|no se si|imagina|habria|fing[eó]|quiero que)\b/.test(n(x)))return null
   consulta=/[¿?]/u.test(frases[i])||i===frases.length-1&&q.includes('?')||/^(?:a |en |con )?(?:quien|donde|que |dime |recuerdame )/.test(n(x))
   if(/^(?:segun |para \S+ donde |en que lugar |sabe \S+ donde )/.test(n(x)))consulta=true
   let resp=consulta?pregunta55(copia,x):narrar55(copia,x,afirmar)
   if(!resp){
    if(/\b(?:dijo|dice|conto|aviso|informo|segun|cree|piensa|supone|vio que|sabe que)\b/.test(n(x)))return null
    resp=consulta?(copia.objetos.length||copia.negados.length?consultar(copia,x.replace(/\b(?:en realidad|realmente|de verdad|de hecho|ahora mismo|de veras)\b/giu,' ').replace(/ +/g,' ').trim()):null):afirmar(copia,x)
   }
   if(!resp)return null
   if(['faltan','duda','conflicto'].includes(resp.evento)){
    // Una consulta sin respuesta al final de un relato bien formado
    // no debe hacer desaparecer los hechos que la preceden.
    if(consulta&&i===frases.length-1&&i>0&&resp.evento!=='conflicto')p=copia
    return resp
   }
   respuestas.push(resp)
  }
  if(frases.length>1&&!consulta)copia.plural=new Set(respuestas.filter(x=>x.evento==='verificada').map(x=>x.texto)).size>1
  p=copia
  return consulta?respuestas.at(-1):r(respuestas.map(a=>a.texto).join('\n'),respuestas.at(-1).evento)
 }
 return {turno,borrar,estado:()=>({objetos:p.objetos.length,observaciones:p.objetos.reduce((a,o)=>a+o.h.length,0)})}
}

export function ensayo55(){
 const historia=escena53()
 const frases=['Ada guardó la llave en la caja.','Leo la puso en la bolsa.',
  'Ada no vio el cambio.','¿Dónde buscará Ada la llave primero?',
  'Leo le dijo a Ada que la llave está en el cajón.',
  '¿Dónde cree Ada que está la llave?','¿Dónde está la llave ahora?',
  'Ada vio la llave en la bolsa.','¿Dónde buscará Ada la llave primero?']
 return ['FRANKY 70 · Ejemplo en un relato independiente',
  ...frases.map(q=>'X · '+q+'\nFRANKY · '+(historia.turno(q)?.texto||'Me faltan datos.'))].join('\n\n')
}
