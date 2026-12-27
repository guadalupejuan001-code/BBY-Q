// Vista de solo lectura. Nunca se reenvía una pregunta al chat como si fuera
// una afirmación. Cada pista de un suceso se comprueba contra la misma fila.
import {analizarFrase56,fecha56,limpio,norm,nucleo56} from './lengua56.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'
import {admisible53} from './planes53.mjs'
import {saldo} from './relato56.mjs'

const condicional=/\b(?:si|quizas?|imagina|supon|suponiendo|supongamos|supuesto|tal vez|en caso de|puede que|a lo mejor|ojala|probablemente|creo que|creia que|podria|creyo que|parece que|habria|hubiera|habrian|hubieran)\b/u
const prohibido=q=>!admisible53(q)||q.startsWith('/')||condicional.test(norm(q))
const real=e=>e&&!e.neg&&e.tiempo!=='futuro'&&e.modo!=='intención'&&e.modo!=='en curso'
const numerico=n=>Number.isSafeInteger(n)&&n>=0
const claveObj=o=>norm(o?.baseSingular)
const mismo=(a,b)=>!!a&&!!b&&claveObj(a)===claveObj(b)
const zona=x=>norm(x).replace(/^(?:en |a |al |del |de )/,'').replace(/^(?:el|la|los|las|un|una) /,'')
const fecha=s=>norm(s).replace(/ por la (?:tarde|mañana|noche)$/,'')
const dia=s=>/^(?:hoy|ayer|anteayer|mañana|pasado mañana|el (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)(?: pasado| proximo)?)$/u.test(fecha(s))
const diaCanonico=s=>s.replace(/\bmiercoles\b/gu,'miércoles').replace(/\bsabado\b/gu,'sábado')
const cumpleFecha=(marca,pista)=>!pista||norm(marca)===norm(pista)||fecha(marca)===norm(pista)
const evidencia=e=>[e.actor,e.neg?'no':'',...(e.cliticos??[]),e.forma??e.lema,e.resto??[e.objeto??e.obj?.basePlural,e.lugar].filter(Boolean).join(' '),e.hora,e.marca?'('+e.marca+')':''].filter(Boolean).join(' ')
const unica=xs=>[...new Set(xs)]
function aval(respuesta,clave,filas,criterios,tema){
 return {respuesta,clave,fuentes:unica(filas.map(evidencia)),criterios,tipo:'relato',verificado:true,tema}
}
function destinatario(s){
 if(norm(s)==='yo')return 'Tú'
 if(norm(s)==='tu')return 'Yo'
 return s.replace(/^mi /i,'Tu ').replace(/^mis /i,'Tus ')
}
function referencia(s){
 const a=analizarFrase56(s)
 if(!a||a.error||a.neg||a.desconocido)return null
 const m=a.resto.match(/(?:^| )((?:en|al|a|sobre|bajo|dentro de|junto a) .+)$/iu)
 const objeto=m?a.resto.slice(0,m.index).trim():a.resto
 return {...a,objeto,obj:sustantivo56(objeto),lugar:m?.[1]}
}
function pronombre(e,v){
 if(!e?.obj||e.neg||e.desconocido||e.obj.correcto===false||/\by\b/.test(norm(e.objeto)))return null
 const o=e.obj,plural=v.endsWith('s')
 if((plural?'plural':'singular')!==o.numero||o.genero&&o.genero!==(v.includes('a')?'f':'m'))return null
 if(!/^[\p{L}-]+$/u.test(o.baseSingular)||/^(?:suy[ao]|m[ií][ao]|tuy[ao])$/iu.test(o.baseSingular))return null
 const prefijo=norm(v).startsWith('suy')?'su':norm(v).startsWith('m')?'mi':'tu'
 return prefijo+(plural?'s '+o.basePlural:' '+o.baseSingular)
}
function normalizarParte(s,anterior){
 let t=s
 if(real(anterior)){
  // Se hereda el día, no la hora, y solo si no hay otra fecha explícita.
  if(dia(anterior.marca)&&!fecha56(s).marca){
   const marca=anterior.marca.replace(/ por la (?:tarde|mañana|noche)$/iu,'')
   t=t.replace(/^(?:(?:ese|aquel|el) (?:mismo d[ií]a|d[ií]a mismo)|(?:ese|aquel) d[ií]a)(?=[ ,])/iu,marca)
    .replace(/ (?:ese|aquel|el) mismo d[ií]a(?=[.!;]*$)/iu,' '+marca)
  }
  if(anterior.lugar&&/^(?:en|al|a|sobre|bajo) /iu.test(anterior.lugar)&&!/\by\b/.test(norm(anterior.lugar))){
   const lugar=anterior.lugar.replace(/^al /iu,'en el ').replace(/^a /iu,'en ')
   t=t.replace(/ (?:en el mismo (?:lugar|sitio)|en la misma (?:zona|ubicaci[oó]n)|all[ií]|ah[ií])(?=[.!;]*$)/iu,' '+lugar)
  }
  // En «Ana dejó su taza y Pablo dejó la suya» cambia el poseedor,
  // no se heredan las propiedades, cantidades ni el sitio del primero.
  t=t.replace(/\b(?:el|la|los|las) ((?:suy|m[ií]|tuy)[oa]s?)(?= (?:en|sobre|al|a|bajo|junto|dentro) |[.!;]*$)/iu,
   (m,v)=>pronombre(anterior,v.toLowerCase())??m)
 }
 const queda=t.match(/^((?:ahora |hoy |actualmente |todav[ií]a |a[uú]n )?)(me quedan?|le quedan? a \p{Lu}[\p{L}-]*|a \p{Lu}[\p{L}-]* le quedan?) (.+)$/iu)
 if(queda&&!/\b(?:por|para|antes|despues|que|sin|y|o|menos|mas|de|cada|hasta)\b/u.test(norm(queda[3]))&&!/\d[.,]\d/.test(t)){
  const tema=sustantivo56(limpio(queda[3]).split(/ (?:en|sobre|bajo) /iu)[0])
  const ajeno=queda[2].match(/(?:^| )a (\p{Lu}[\p{L}-]*)(?: |$)/u)||queda[2].match(/^A (\p{Lu}[\p{L}-]*) /u)
  if(tema?.correcto&&numerico(tema.cantidad)&&!/\b(?:pasos?|tareas?|dias?|horas?|minutos?|años?|pendientes?|citas?|semanas?|meses?|segundos?)\b/.test(norm(tema.basePlural))){
   if(/^me /iu.test(queda[2]))t=queda[1]+'Tengo '+queda[3]
   else if(ajeno)t=queda[1]+ajeno[1]+' tiene '+queda[3]
  }
 }
 return t
}
// Reconstruir la segunda cláusula antes de que el lector anterior copie un
// día del primer participante sobre el día explícito del segundo.
function coordinar(s){
 const partes=s.match(/^([^.!;?]{2,180}) y (\p{Lu}[\p{L}-]*) ((?:a |en |al |hasta |hacia |con |para )[^.!;?]{1,100})[.!]?$/u)
 if(!partes)return s
 const [,inicial,otro,cola]=partes,a=analizarFrase56(inicial)
 if(!a||a.error||a.neg||a.desconocido||a.numero!=='singular'||a.persona!==3||a.modo!=='simple'||a.cliticos.length)return s
 if(/^(?:ir|venir|viajar|salir|llegar|caminar|correr|esperar|entrar|volver|regresar|estudiar|trabajar|jugar|ensayar)$/u.test(a.lema)&&
  /^(?:a|al|en|hasta|hacia) /u.test(cola)&&dia(fecha56(cola).marca)&&/^(?:a|al|en|hasta|hacia) /u.test(a.resto)){
  return inicial+'. '+otro+' '+a.forma+' '+cola+'.'
 }
 if(/^(?:llegar|venir|salir|empezar|comenzar)$/u.test(a.lema)&&/^con /.test(a.resto)&&/^con /.test(cola)){
  const o=sustantivo56(a.resto.slice(4)),n=cantidad56(cola.slice(4))
  if(o?.correcto&&numerico(o.cantidad)&&numerico(n))
   return inicial+'. '+otro+' '+a.forma+' '+cola+' '+(n===1?o.baseSingular:o.basePlural)+'.'
 }
 if(/^(?:reservar|agendar|apartar|elegir|escoger|pedir)$/u.test(a.lema)&&/ para$/u.test(a.resto)&&/^para /u.test(cola)&&dia(fecha56(cola).marca))
  return inicial+'. '+otro+' '+a.forma+' '+a.resto.slice(0,-5)+' '+cola+'.'
 return s
}
export function normalizarEpisodio58(q,hechos=[]){
 if(typeof q!=='string'||prohibido(q)||/[?¿]/.test(q)||/^(?:que|quien|cuanto|cuando|donde|como|por que|cuantas|cuantos|no |nunca |olvida |recuerda |guarda |siempre |cuando |cada )\b/u.test(norm(q)))return q
 q=coordinar(q)
 const transferencia=q.match(/^(.+? (?:dio|regal[oó]|vendi[oó]|cedi[oó]|entreg[oó]|prest[oó]|don[oó]) )([\d\p{L}]+) de sus (\p{L}+) a (\p{L}[\p{L}-]*)[.!]?$/iu)
 if(transferencia&&numerico(cantidad56(transferencia[2]))){
  const [,accion,cantidad,objeto,receptor]=transferencia
  const o=sustantivo56(objeto)
  if(o?.numero==='plural')q=accion+cantidad+' '+(cantidad56(cantidad)===1?o.baseSingular:o.basePlural)+' a '+receptor+'.'
 }
 if(!/(?:\b(?:mismo|misma|alli|ahi|quedan?|suy[oa]s?|m[ií][oa]s?|tuy[oa]s?)\b|(?:ese|aquel) dia)/u.test(norm(q)))return q
 const partes=q.split(/([.!;] +|,? y (?=\p{Lu}[\p{L}-]* ))/u)
 if(partes.length>23)return q
 let anterior=hechos.at(-1)
 for(let i=0;i<partes.length;i+=2){
  partes[i]=normalizarParte(partes[i],anterior)
  if(i+2<partes.length)anterior=referencia(partes[i])
 }
 return partes.join('')
}
const sinRelleno=t=>t.replace(/^(?:(?:ahora bien|oye|por cierto|a ver|dime|entonces|y|bueno|volviendo a (?:lo de ahora|la realidad|lo real|lo de antes)) +)+/u,'')
function posesion(k,h){
 const m=k.match(/^(?:de quien (?:es|era|eran|son|fue)|a quien (?:le )?(?:pertenece|pertenecia|pertenecen|pertenecian)|quien (?:es|era) (?:el dueño|la dueña) de) (.+)$/u)
 if(!m)return []
 const {t,marca}=fecha56(diaCanonico(m[1]))
 if(marca&&!dia(marca))return []
 const partes=t.match(/^(.+?)(?:(?: que (?:esta|estaba|quedo|estaban|quedaron))? (del |de la |de los |de las |en |sobre |bajo )(.+))?$/u)
 const obj=sustantivo56(partes?.[1]??'')
 if(!obj)return []
 const lugar=partes[2]&&zona(partes[2]+partes[3])
 const opciones=h.filter(e=>real(e)&&mismo(e.obj,obj)&&(!lugar||e.lugar&&zona(e.lugar)===lugar)&&cumpleFecha(e.marca,marca))
 if(!opciones.length)return []
 const titular=e=>/^mis? /.test(norm(e.objeto))?'yo':/^tus? /.test(norm(e.objeto))?'tú':
  /^sus? /.test(norm(e.objeto))&&!e.desconocido&&e.persona===3&&!e.destino&&!e.pronombre?e.actor:null
 const autores=unica(opciones.map(titular))
 if(autores.length!==1||!autores[0])return [{duda:'No puedo determinar de quién era ese objeto. ¿Qué otra pista tienes?'}]
 const dueño=autores[0]
 return [aval(destinatario(dueño)+'.','actor:'+norm(dueño),opciones,['posesivo explícito','objeto',...(lugar?['lugar']:[]),...(dia(marca)?['día']:[])],obj.baseSingular)]
}
// La marca «de verdad» restringe a la historia real. No sustituye las
// cantidades por las calculadas al ensayar una hipótesis.
function inventario(k,h,ultimo){
 const remanente=k.match(/^con cuant[oa]s ([\p{L}-]+) (?:se quedo|termino|acabo) ([\p{L}-]+)$/u)
 if(remanente)k='cuantas '+remanente[1]+' tiene '+remanente[2]
 const t=sinRelleno(k.replace(/(?:^| )(?:ahora mismo|de verdad|realmente|en realidad|ahora|ahorita|actualmente|en este momento|aun|todavia|exactamente|en total|de veras)(?= |$)/gu,' ').trim().replace(/ +/g,' '))
 const m=t.match(/^cuant[ao]s (?:([\p{L}-]+(?: [\p{L}-]+)?) )?(tengo|me quedan?|me restan?|me sobran?|conservo|tiene|le quedan?)(?: (?:a )?([\p{L}-]+))?$/u)
 if(!m)return []
 const yo=!/^(?:tiene|le )/.test(m[2])
 if(yo&&m[3]||!yo&&!m[3])return []
 const persona=yo?'yo':m[3]
 const filas=h.filter(e=>real(e)&&e.obj&&!e.desconocido&&(norm(e.actor)===persona||norm(e.destino)===persona))
 const objetos=unica(filas.map(e=>e.obj.baseSingular))
 if(!objetos.length)return []
 let obj=m[1]?sustantivo56(m[1]):null
 if(m[1]&&!obj)return []
 if(!obj&&ultimo?.tipo==='relato'&&typeof ultimo.tema==='string'&&objetos.includes(ultimo.tema))obj=sustantivo56(ultimo.tema)
 if(!obj&&objetos.length!==1)return [{duda:'Hay varias clases de objetos. ¿Cuál quieres contar?'}]
 obj??=filas.at(-1).obj
 const conjunto=filas.filter(e=>mismo(e.obj,obj))
 if(!conjunto.length)return []
 if(filas.some(e=>norm(e.obj.lema)===norm(obj.lema)&&!mismo(e.obj,obj)))
  return [{duda:'Veo varias descripciones de ese objeto. ¿Qué grupo quieres contar?'}]
 const nombre=norm(conjunto[0].actor)===persona?conjunto[0].actor:conjunto[0].destino
 // «Llegó con» mide existencias en ese momento. El cambio solo vive
 // en la vista numérica, la evidencia conserva la acción original.
 const vista=conjunto.map(e=>e.acompaña&&numerico(e.cantidad)?{...e,lema:'tener'}:e)
 const n=saldo(vista,nombre,obj,'presente','',true)
 if(!numerico(n))return []
 const respuesta=saldo(vista,nombre,obj,'presente','')
 return [aval(respuesta,'saldo:'+persona+':'+claveObj(obj)+':'+n,conjunto,['persona','objeto','saldo presente sin hipótesis'],obj.baseSingular)]
}
function recuperar(k,h){
 const {marca,t}=fecha56(diaCanonico(k))
 const m=t.match(/^(quien|quienes|que dia|cuando) (.+)$/u)
 if(!m)return []
 const quien=m[1].startsWith('quien'),xs=m[2].split(' ')
 const verbos=nucleo56(xs,0,{persona:3,numero:'ambiguo'})
 if(!verbos.length||verbos.some(v=>v.largo!==1))return []
 const candidatos=[]
 for(const v of verbos){
  if(/^(?:ser|haber|hacer|estar|tener|quedar|saber|decir|creer|pensar|necesitar|querer|poder|deber|gustar|parecer)$/u.test(v.lema))continue
  const persona=quien?null:xs[1]
  if(!quien&&!h.some(e=>norm(e.actor)===persona))continue
  const resto=xs.slice(quien?1:2).join(' ')
  const loc=resto.match(/(?:^| )((?:en|al|a la|sobre|bajo|dentro de) .+)$/u)
  const texto=(loc?resto.slice(0,loc.index):resto).trim()
  const objeto=texto?sustantivo56(texto):null
  if(texto&&(!objeto||objeto.correcto===false))continue
  const filtros=['verbo y tiempo',...(objeto?['objeto']:[]),...(loc?['lugar']:[]),...(dia(marca)?['día']:[]),...(persona?['persona']:[]),...(objeto?.cantidad!=null?['cantidad']:[])]
  // Las consultas sin restricciones se dejan al lector narrativo.
  if(filtros.length<3||marca&&!dia(marca))continue
  const coincidencias=h.filter(e=>!e.desconocido&&!e.neg&&e.lema===v.lema&&e.tiempo===v.tiempo&&
   (!persona||norm(e.actor)===persona)&&(!objeto||mismo(e.obj,objeto))&&
   (objeto?.cantidad==null||objeto.cantidad===e.cantidad)&&(!loc||e.lugar&&zona(e.lugar)===zona(loc[1]))&&
   cumpleFecha(e.marca,marca)&&(quien||dia(e.marca)))
  if(!coincidencias.length)continue
  const respuestas=unica(coincidencias.map(e=>quien?destinatario(e.actor):e.marca))
  if(respuestas.length>1&&m[1]!=='quienes')return [{duda:'Hay varias coincidencias. ¿Puedes precisar la persona, el día o el lugar?'}]
  const clave=quien?'actor:'+norm(respuestas.join(' y ')):'fecha:'+persona+':'+norm(respuestas[0])
  candidatos.push(aval(respuestas.join(' y ')+'.',clave,coincidencias,filtros,objeto?.baseSingular))
 }
 if(unica(candidatos.map(x=>x.clave)).length>1)return [{duda:'El verbo tiene más de una lectura compatible con la historia. ¿A qué momento te refieres?'}]
 return candidatos.slice(0,1)
}
// Expresiones que el lector de verbos no siempre puede anotar como
// movimientos. Las relaciones se reconstruyen solo de enunciados explícitos
// del hilo, con su procedencia. No se escribe en el perfil.
const meses='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')
const diasMes=[31,29,31,30,31,30,31,31,30,31,30,31]
const coleccion=s=>['grupo','equipo','conjunto'].includes(s)?'grupo':s
const entregar=(filas,criterios)=>{
 if(!filas.length)return []
 if(unica(filas.map(x=>x.valor)).length!==1)return [{duda:'Encontré valores distintos para la misma consulta. ¿Qué dato debo usar?',bloquear:true}]
 const {valor,tema}=filas[0]
 return [{tipo:'relato',clave:'relación:'+tema+':'+valor,respuesta:valor+'.',fuentes:unica(filas.flatMap(f=>f.fuentes)),criterios,verificado:true,tema}]
}
function vincular(k,enunciados){
 if(!/^(?:que dia|cuando|de que color|cuanto |cuantos |cuantas )/.test(k))return []
 const calendario=[],asignaciones=[],entidades=[],medidas=[],grupos=[],atributos=[]
 let clase='',ultimaColeccion='',intercambioIncierto=false
 for(const frase of enunciados.slice(-12)){
  if(typeof frase!=='string'||prohibido(frase)||/[¿?]/.test(frase)||/\b(?:no|ni|nunca|quiza|tal vez|antes de|queria|pensaba|deseaba|opino|creia|supuestamente|sin)\b/u.test(norm(frase)))continue
  for(const original of frase.split(/[.;!]\s+/u)){
   const s=norm(original).replace(/^(?:luego|despues|mas tarde|finalmente|al final) /u,'')
   if(s.length>245)continue
   const fuentes=[limpio(original)]
   // El nombre, la fecha y el lugar pertenecen al mismo acontecimiento.
   let m=s.match(/^(?:el|la|una?) (?:(?:primer[ao]?|segund[ao]|tercer[ao]?|cuart[ao]|ultim[ao]) )?(\p{L}+(?: de \p{L}+)?) (?:sera|fue|es|tendra lugar|se celebra|se celebrara|esta prevista|se hara|quedo para) el ([\p{L}\d ]{1,24}) de (\p{L}+) en (.+)$/u)
   if(m){
    const numero=cantidad56(m[2]),max=diasMes[meses.indexOf(m[3])]
    if(max&&numero>0&&numero<=max)calendario.push({tema:m[1],valor:'el '+numero+' de '+m[3],mes:m[3],lugar:zona(m[4]),pasado:/\bfue\b/u.test(s),fuentes})
   }
   // El intercambio solo se aplica si los participantes y el par de
   // valores son inequívocos. La evidencia conserva la asignación previa.
   m=s.match(/^(\p{L}+) (?:reservo|aparto|eligio|agendo|pidio|escogio|tomo|solicito) (?:[\p{L} ]{1,36} )?(?:para )?el (lunes|martes|miercoles|jueves|viernes|sabado|domingo) y (\p{L}+) (?:[\p{L} ]{1,36} )?(?:para )?el (lunes|martes|miercoles|jueves|viernes|sabado|domingo)$/u)
   if(m&&m[1]!==m[3]){
    asignaciones.push({tema:m[1],valor:'el '+diaCanonico(m[2]),fuentes},{tema:m[3],valor:'el '+diaCanonico(m[4]),fuentes})
   }else{
    const turno=s.match(/^(\p{L}+) (?:reservo|aparto|eligio|agendo|pidio|escogio|tomo|solicito) (?:[\p{L} ]{1,36} )?(?:para )?el (lunes|martes|miercoles|jueves|viernes|sabado|domingo)$/u)
    if(turno&&!s.includes(' y '))asignaciones.push({tema:turno[1],valor:'el '+diaCanonico(turno[2]),fuentes})
   }
   const cambio=s.match(/^(?:(\p{L}+) y (\p{L}+) )?(?:se )?(?:intercambiaron|permutaron|cambiaron entre si) (?:sus|los|las) (?:dias|turnos|horarios|fechas|reservas|citas)(?: de \p{L}+)?$/u)
   if(cambio){
    const par=cambio[1]?asignaciones.filter(a=>[cambio[1],cambio[2]].includes(a.tema)):asignaciones
    if(par.length===2&&par[0].tema!==par[1].tema){
     const [a,b]=par,anterior=a.valor
     a.valor=b.valor
     b.valor=anterior
     a.fuentes=b.fuentes=unica([...a.fuentes,...b.fuentes,...fuentes])
    }else intercambioIncierto=true
   }
   // Persona → responsabilidad → medida. El referente de «el de…»
   // conserva el tipo de entidad y se contrasta con la pregunta.
   m=s.match(/^(\p{L}+) (?:se encargo del|se encargo de la|atendio el|atendio la|dirigio el|dirigio la|estuvo a cargo del|se ocupo del|cuidaba el|estaba en el|estaba en la) (\p{L}+) de (\p{L}+)(?: y (\p{L}+) (?:del|de la|el|la) (?:\p{L}+ )?de (\p{L}+))?$/u)
   if(m){
    clase=m[2]
    entidades.push({persona:m[1],tipo:clase,rol:m[3],fuentes})
    if(m[4])entidades.push({persona:m[4],tipo:clase,rol:m[5],fuentes})
   }
   m=s.match(/^(?:el|la) (?:(\p{L}+) )?de (\p{L}+) (recaudo|gano|reunio|vendio|consiguio|obtuvo|termino con|junto) ([\d\p{L} ]{1,40})$/u)
   if(m&&(m[1]||clase)){
    const unidad=sustantivo56(m[4])
    if(unidad?.correcto&&numerico(unidad.cantidad))medidas.push({tipo:m[1]||clase,rol:m[2],unidad,accion:m[3],valor:m[4],fuentes})
   }
   // Persona → grupo → sitio → objeto y atributo. No se intercambian
   // lugares entre grupos, ni atributos entre tipos de objeto.
   m=s.match(/^(?:el|la) (?:(\p{L}+) )?de (\p{L}+) (?:quedo|estuvo|se reunio|se junto|se encontro|espero) en (.+)$/u)
   if(m&&(m[1]||ultimaColeccion)){
    ultimaColeccion=coleccion(m[1]||ultimaColeccion)
    grupos.push({tipo:ultimaColeccion,persona:m[2],lugar:zona(m[3]),fuentes})
   }
   m=s.match(/^(?:el|la) (\p{L}+) que (?:quedo|estuvo|se reunio|se junto|se encontro|espero) en (?:la |el |los |las )?(\p{L}+) (?:llevo|uso|vistio|trajo|recibio|tenia) (?:el |la |las |los )?(\p{L}+) (\p{L}+)(?: y (?:el|la) (?:de la|del) (\p{L}+) (?:el|la|los|las) (\p{L}+))?$/u)
   if(m){
    for(const [lugar,valor] of [[m[2],m[4]],[m[5],m[6]]]){
     if(valor&&/^(?:roj[ao]|amarill[ao]|verd[e]|azul|negr[ao]|blanc[ao]|gris|morad[ao]|violeta|ros[ao]|naranja|cafe|marron|dorad[ao]|platead[ao])(?:s|es)?$/u.test(valor))
      atributos.push({tipo:coleccion(m[1]),lugar,obj:m[3],valor,fuentes})
    }
   }
  }
 }
 let m=k.match(/^(?:que dia|cuando)(?: de (\p{L}+))? (?:es|toca|sera|fue|se celebra|se celebrara|se hara) (?:la|el) (.+?) (?:del|de la|en el|en la|en) (.+)$/u)
 if(m)return entregar(calendario.filter(x=>x.tema===m[2]&&x.lugar===zona(m[3])&&(!m[1]||m[1]===x.mes)&&(!/\bfue\b/.test(k)||x.pasado)&&(!/\b(?:sera|se celebrara|se hara)\b/.test(k)||!x.pasado)),['evento','lugar','fecha declarada'])
 m=k.match(/^que dia (?:le )?(?:toco|corresponde|correspondio|quedo|tiene|le toca|toca) (?:al final |finalmente )?(?:a )?(\p{L}+)(?: al final| finalmente)?$/u)
 if(m&&intercambioIncierto)return [{duda:'¿Qué dos personas intercambiaron sus turnos?',bloquear:true}]
 if(m)return entregar(asignaciones.filter(x=>x.tema===m[1]),['persona','día asignado','orden de los cambios'])
 m=k.match(/^cuant[oa]s? (?:([\p{L}-]+) )?(recaudo|gano|reunio|vendio|consiguio|obtuvo|junto) (?:el|la) (\p{L}+) (?:que (?:atendio|dirigio|llevo|tenia|cuido|gestiono)|de|a cargo de) (\p{L}+)$/u)
 if(m){
  const pares=[]
  for(const a of entidades.filter(x=>x.tipo===m[3]&&x.persona===m[4])){
   for(const b of medidas.filter(x=>x.tipo===a.tipo&&x.rol===a.rol&&x.accion===m[2]&&(!m[1]||mismo(sustantivo56(m[1]),x.unidad))))pares.push({tema:a.rol,valor:b.valor,fuentes:[...a.fuentes,...b.fuentes]})
  }
  return entregar(pares,['responsable','identidad de la entidad','acción y cantidad'])
 }
 m=k.match(/^de que color (?:era|eran|son|es|fueron|fue) (?:el|la|los|las) (\p{L}+) (?:del|de la) (\p{L}+) de (\p{L}+)$/u)
 if(m){
  const pares=[]
  for(const a of grupos.filter(x=>x.persona===m[3]&&x.tipo===coleccion(m[2])))
   for(const b of atributos.filter(x=>x.tipo===a.tipo&&x.lugar===a.lugar&&x.obj===m[1]))pares.push({tema:a.persona,valor:b.valor,fuentes:[...a.fuentes,...b.fuentes]})
  return entregar(pares,['persona','grupo en un mismo lugar','objeto','atributo'])
 }
 return []
}
export function interpretarEpisodios58(q,{hechos=[],ultimo,enunciados=[]}={}){
 if(typeof q!=='string'||(!hechos.length&&!enunciados.length)||prohibido(q)||/[.!;?]\s+\S/u.test(q))return []
 const k=sinRelleno(norm(q))
 if(!/^(?:a quien|de quien|quien|quienes|cuanto|cuantos|cuantas|con cuantos|con cuantas|de que color|que dia|cuando|en realidad|de verdad|ahora|actualmente)\b/u.test(k))return []
 return [...vincular(k,enunciados),...posesion(k,hechos),...inventario(k,hechos,ultimo),...recuperar(k,hechos)]
}
