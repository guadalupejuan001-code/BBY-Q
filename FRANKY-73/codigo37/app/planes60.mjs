// Extensiones temporales del plan de 52 y 53. El estado entra por argumento.
// Solo se consultan los datos del hilo. Ninguna de estas funciones escribe al perfil.
import {accion53,indice53} from './lexico53.mjs'
import {gerundio56,participio56} from './verbos56.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'

const norm=s=>String(s??'').toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).trim()
const acotar=s=>s.trim().replace(/^[ ,¡¿]+|[.!?,; …]+$/gu,'')
const cita=x=>'«'+x+'»'
const texto=(texto,evento=null)=>({texto,evento})
const aclarar=s=>texto(s,'duda')
const confirmar=s=>texto(s,'verificada')
const lugar=s=>norm(s).replace(/^(?:el|la|los|las|mi|mis|un|una) /,'')
const ordinal=/^(?:primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|ultim[oa]|penultim[oa])$/
const prenombre=/^(?:el|la|un|una|los|las|unos|unas|mi|mis|su|sus) /
const abreviar=s=>norm(s).replace(prenombre,'')

// «Para qué estoy ...» exige que el gerundio sea del verbo de la meta.
export function consultaPlan60(n,p,api){
 const xs=p.pasos
 const objetivo=n.match(/^(?:para que|con que (?:fin|objetivo|proposito)) (?:estoy |estaba |queria |quiero |voy a )?(\p{L}+)(?: (?:ahora|hoy))?$/u)
 if(objetivo&&p.meta){
  const v=accion53(p.meta).verbo
  const fin=p.meta.match(/ (?:para|a fin de|con el objetivo de) (.+)$/iu)?.[1]
  if(v&&fin&&[v,norm(gerundio56(v))].includes(objetivo[1]))return texto('Para '+fin+'.')
 }
 if(p.freno&&/^(?:que|cual) (?:es lo que )?(?:me |nos )?(?:esta |estaba |sigue )?(?:estorba\w*|dificulta\w*|obstaculiza\w*|interfiriendo|impidiendo|frenando|bloqueando|deteniendo)\b/.test(n))return texto('Señalaste como obstáculo '+cita(p.freno)+'.')
 if(!xs.length)return null
 if(p.dudaAbierta&&/\b(?:a quien|a cual|cual|dije|elegi|esco[gji]\w*|solo una?|una? de|que (?:me |nos )?(?:falta|queda)|que (?:tarea|paso|pendiente)|de los dos|de las dos)\b/.test(n)){
  return aclarar('No me dijiste cuál de las opciones. ¿Qué paso querías señalar?')
 }
 const disponibles=xs.filter(x=>!x.hecho)
 const pos=n.match(/\b((?:primer|tercer)[ao]?|(?:segund|cuart|quint|sext|septim|octav|ultim|penultim)[ao]) (pendiente|lugar|posicion|puesto|tarea pendiente|paso pendiente)(?: (?:ahora|del plan|de la lista|del dia|hoy))?$/)
 if(pos&&ordinal.test(pos[1])&&!/\b(?:antes|despues|entre|conflicto|contradiccion)\b/.test(n)){
  const candidatos=pos[2].includes('pendiente')?disponibles:xs
  if(p.sinOrden&&candidatos.length>1)return aclarar('No me dijiste el orden. ¿Qué paso quieres hacer primero?')
  const x=api.resolver({...p,pasos:candidatos},pos[1])
  if(!x)return aclarar('Esa posición no está en la lista que tengo. ¿Qué paso buscas?')
  p.foco=x.id
  return texto('En esa posición está '+cita(x.texto)+(x.hecho?' (hecho)':'')+'.')
 }
 if(/^(?:con que|como|en que) (?:termino|acab[oé]|finalizo|termina el plan|terminamos|acabamos|cierro)(?: (?:el plan|el dia|la lista|hoy|entonces))?$/.test(n)){
  if(p.sinOrden&&xs.length>1)return aclarar('No me dijiste el orden. ¿Qué paso irá al final?')
  p.foco=xs.at(-1).id
  return texto('Al final va '+cita(xs.at(-1).texto)+'.')
 }
 const verbo=n.match(/^(?:a quien|donde|que(?: (?:documento|cosa|objeto|material|articulo|archivo|recurso|persona|producto|lugar|libro|herramienta|papel))?) (?:tengo que|debo|deberia|voy a|iba a|necesito|me toca|queria|habia que) (\p{L}+(?:ar|er|ir))(?: (?:ahora|esta vez|hoy|mañana|al final))?$/u)
 const objeto=n.match(/^(?:que|cual es lo que) (?:tengo que |debo |voy a |iba a |me toca |necesito |queria )?(?:hacer|hago|hare|iba a hacer) (?:ahora )?(?:con |respecto a |sobre |en cuanto a )(.+?)(?: (?:ahora|entonces|hoy))?$/)
 if(verbo?.[1]==='hacer')return null
 if(verbo||objeto){
  const ref=verbo?.[1]??objeto[1]
  const elegibles=xs.filter(x=>indice53(ref,[x.texto])===0||objeto&&x.referente&&abreviar(x.referente)===abreviar(ref))
  if(elegibles.length>1)return aclarar('Hay varias acciones que coinciden. ¿Cuál de ellas tienes en mente?')
  if(elegibles.length===1){
   const x=elegibles[0];p.foco=x.id
   return texto('El paso que anotaste es '+cita(x.texto)+(x.hecho?' (hecho)':'')+'.')
  }
 }
 return null
}

// La fecha se conserva en el calendario que usa la persona. No se infiere
// la semana, zona horaria ni la duración de una cita a partir del lugar.
const dias=/\b(pasado mañana|hoy|mañana|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/
export const nombreDia60=n=>n==='sabado'?'sábado':n==='miercoles'?'miércoles':n
const diaEn=s=>s.replace(/\bmanana\b/g,'mañana').replace(/\b(?:de|por) la mañana\b/g,'').match(dias)?.[1]
const marcas=/\b(?:citas?|reunion(?:es)?|compromisos?|consultas?|conferencias?|entrevistas?|turnos?|examen|presentacion|clases?|evento|ensayo|sesion|presencial|debo estar|tengo que estar|(?:debo|tengo que|necesito) (?:ir|asistir|acudir) al?)\b/
const limite=/\b(?:antes de(?:l)?|a mas tardar|como maximo|fecha limite|plazo (?:vence|termina)|hora limite)\b/
const minimo=/\b(?:lo mas (?:pronto|temprano)|la primera hora|a partir de|no (?:puedo|podre|podria) .+ (?:hasta|antes de)|solo (?:puedo|podre))\b/
const puesto=/\b(?:primer[oa]?|ultim[oa]) (?:parada|destino|tarea|actividad|paso|escala|visita|punto)\b/
export function puedeSerAgenda60(n){
 return !!(marcas.test(n)&&diaEn(n)||limite.test(n)&&/\b(?:debe|debo|hay que|hora|vence|plazo|limite|tengo que)\b/.test(n)||puesto.test(n)&&/\b(?:quiero|debe|sea|tiene que)\b/.test(n))
}
function hora(s){
 if(/\bmediodia\b/.test(s))return {min:720,exacta:true}
 if(/\bmedianoche\b/.test(s))return {min:0,exacta:true}
 const m=s.match(/\b(?:a las? |a (?=\d)|(?:de|hasta|desde|son) (?:las? |(?=\d)|(?=\p{L}+ a (?:las? )?(?:una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|\d+)\b)))(\d{1,2}|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?::(\d{2})| y (media|cuarto))?(?: (?:de la )?(mañana|madrugada|tarde|noche|am|pm|horas|h))?(?![\p{L}\d:])/u)
 if(!m)return null
 let h=cantidad56(m[1]),min=Number(m[2]??(m[3]==='media'?30:m[3]==='cuarto'?15:0))
 if(h==null||h>23||min>59||h>12&&m[4]&&!/^(?:horas|h)$/.test(m[4]))return null
 if(h===12&&m[4]==='noche')h=0
 else if(/^(?:tarde|noche|pm)$/.test(m[4]))h=h%12+12
 if(/^(?:mañana|madrugada|am)$/.test(m[4]))h%=12
 return {min:h*60+min,exacta:!!m[4]||m[1].startsWith('0')||h>12||m[2]!==undefined}
}
const reloj=t=>String(Math.floor(t.min/60)).padStart(2,'0')+':'+String(t.min%60).padStart(2,'0')
const conflicto=(p,s)=>{p.conflicto=s;return texto(s,'conflicto')}
function establecer(p,campo,datos,t){
 if(p.pasos.length||p.meta)return null
 if(!Array.isArray(datos))datos.texto=t
 p[campo]=datos
 p.pasos=[{id:1,texto:t,hecho:false}]
 return confirmar('Lo tendré en cuenta en este plan. '+cita(t)+'.')
}
function extremo(t,p){
 if(!puesto.test(norm(t)))return null
 const a=t.match(/^(?:(?:tambi[eé]n|adem[aá]s|mejor|ahora|corrijo)[ ,]+)?(?:quiero que |necesito que |prefiero que )?(?:mi |el |la |nuestro |nuestra )?(primer[ao]?|[uú]ltim[oa]) (\p{L}+) (?:sea|ser[aá]|debe ser|tiene que ser) ([^.;]+)(?:[.;].+)?$/iu)
 const b=t.match(/^(?:(?:tambi[eé]n|adem[aá]s|mejor|ahora|corrijo)[ ,]+)?(?:quiero que |necesito que |prefiero que )?(.+?) (?:sea|ser[aá]|debe ser|tiene que ser) (?:mi |el |la |nuestro |nuestra )?(primer[ao]?|[uú]ltim[oa]) (\p{L}+)(?:[.;].+)?$/iu)
 if(!a&&!b)return null
 const [orden,clase,nombre]=a?a.slice(1):[b[2],b[3],b[1]]
 if(!puesto.test(norm(orden+' '+clase))||/\b(?:no|si|quizas|tal vez|puede|o)\b/.test(norm(nombre)))return null
 const extremo={orden:norm(orden),clase:norm(clase),nombre}
 const antes=p.extremo
 if(!antes)return establecer(p,'extremo',extremo,t)
 if(antes.clase!==extremo.clase||antes.orden!==extremo.orden)return null
 if(lugar(antes.nombre)===lugar(nombre))return texto('Esa posición ya está asignada a '+cita(antes.nombre)+'.')
 if(/^(?:mejor|ahora|corrijo)[ ,]/.test(norm(t))){
  const paso=p.pasos.find(x=>x.texto===antes.texto)
  if(!paso||paso.hecho)return aclarar('¿Quieres abrir un plan nuevo para ese cambio?')
  paso.texto=t;p.extremo={...extremo,texto:t};p.conflicto=''
  return texto('Actualicé la posición. Ahora es '+cita(nombre)+'.','correccion')
 }
 return conflicto(p,'Hay una contradicción si son destinos distintos. '+cita(antes.nombre)+' y '+cita(nombre)+' ocuparían la misma posición, '+orden+' '+clase+'. ¿Cuál eliges?')
}
function plazo(t,p){
 const s=norm(t),h=hora(s)
 if(!h)return null
 const dia=diaEn(s)
 if(p.plazo&&minimo.test(s)){
  const previo=p.plazo
  if(dia&&previo.dia&&dia!==previo.dia)return aclarar('Los días son distintos. ¿Se trata de la misma entrega y qué fechas tienen?')
  if(previo.accion&&!s.split(' ').some(w=>accion53(w).verbo===previo.accion)&&!/\b(?:hacerlo|hacerla|esa tarea|ese paso|ese mismo dia)\b/.test(s))return null
  if(!previo.h.exacta||!h.exacta)return aclarar('Para comparar las dos horas necesito que indiques si son de la mañana o de la tarde.')
  const cumple=h.min<previo.h.min||!previo.estricto&&h.min===previo.h.min
  const razon='La primera hora posible es '+reloj(h)+' y el plazo exige acabar '+(previo.estricto?'antes de las ':'a más tardar a las ')+reloj(previo.h)+'.'
  if(!cumple)return conflicto(p,'No alcanzas a tiempo con ese horario. '+razon)
  p.conflicto='';p.plazo.resultado='El horario permite cumplir el plazo si terminas a las '+reloj(h)+'. '+razon
  return confirmar(p.plazo.resultado)
 }
 if(!limite.test(s)||!/\b(?:debo|debe|tengo que|hay que|plazo|limite|vence|necesito|entregar|terminar)\b/.test(s))return null
 const formas=s.split(' ').map(w=>accion53(w).verbo).filter(v=>v&&!/^(?:tener|deber|necesitar|ir|quedar|estar|poder|hacer)$/.test(v))
 const verbo=formas.find(v=>{const part=participio56(v);return part&&s.includes(norm(part).slice(0,-1))})||formas.at(-1)
 return establecer(p,'plazo',{dia,h,accion:verbo,estricto:/\bantes de(?:l)?\b/.test(s)},t)
}
function lugarCita(t){
 const partes=t
  .replace(/ (?:a|desde|hasta) (?:las? )?(?:\d{1,2}(?::\d{2})?|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?: y (?:cuarto|media))?(?: (?:de la )?(?:mañana|madrugada|tarde|noche|am|pm|horas|h))?\b/giu,'')
  .replace(/ (?:hoy|mañana|(?:el|este) (?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo))$/iu,'')
  .split(/ (?:en|al?|hasta) /iu)
 const sitio=partes.at(-1)
 if(partes.length<2||!/^\p{L}+(?: \p{L}+){0,4}$/u.test(sitio)||marcas.test(norm(sitio))||/^(?:persona|linea|vivo|casa de)\b/.test(norm(sitio)))return null
 return sitio
}
// Al corregir un paso, sus antiguos límites dejan de ser evidencia.
export function cotejarAgenda60(p){
 let retirada=false
 for(const k of ['plazo','extremo']){
  if(p[k]&&!p.pasos.some(x=>x.texto===p[k].texto)){delete p[k];retirada=true}
 }
 if(p.agenda){
  const vigentes=p.agenda.filter(c=>p.pasos.some(x=>x.id===c.id&&x.texto===c.texto))
  if(vigentes.length!==p.agenda.length){
   retirada=true
   if(vigentes.length)p.agenda=vigentes
   else delete p.agenda
  }
 }
 if(retirada)p.conflicto=''
}
function citas(t,p){
 const s=norm(t),dia=diaEn(s)
 if(!dia||!marcas.test(s)||/\b(?:si|no|quizas|pensaba|podria|cambia|pospon|mueve|supongo|parece)\b/.test(s))return null
 const par=t.match(/\b(?:tengo|tendr[eé]|tenemos) (?:una |dos )?((?:cita|consulta|entrevista|clase)s?|reuni[oó]n(?:es)?) con (.+?) y (?:tambi[eé]n |otra |otra (?:cita|consulta|reuni[oó]n|entrevista|clase) )?con (.+)$/iu)
 if(par&&!p.pasos.length&&!p.meta){
  const tipo=sustantivo56(par[1])?.baseSingular||par[1]
  p.pasos=par.slice(2).map((v,j)=>({id:j+1,texto:tipo+' con '+v+' ('+nombreDia60(dia)+')',hecho:false}))
  p.sinOrden=true
  return confirmar('Anoté dos compromisos sin orden fijado. '+p.pasos.map(v=>cita(v.texto)).join(' y ')+'.')
 }
 if(!/\b(?:tengo|tenemos|tendre|asistire|voy a|debo|me toca|necesito|acudire)\b/.test(s))return null
 const h=hora(s)
 if(!h)return null
 const lugarTexto=lugarCita(t)
 const local=!!lugarTexto&&!/\b(?:en linea|virtual|remot[ao]|videollamada)\b/.test(s)&&/\b(?:presencial|en persona|fisicamente|estar en|ir al?|asistir a)\b/.test(s)
 const ficha={dia,h,lugar:lugarTexto,local,id:Math.max(0,...p.pasos.map(x=>x.id))+1,texto:t}
 if(!p.agenda)return establecer(p,'agenda',[ficha],t)
 const repetida=p.pasos.some(x=>norm(x.texto)===s)
 if(repetida)return texto('Esa cita ya está en el plan.')
 if(p.agenda.some(x=>x.dia===dia&&(!x.h.exacta||!h.exacta)&&x.h.min%720===h.min%720)){
  return aclarar('Para comparar las citas necesito distinguir mañana y tarde. ¿Puedes indicar las dos horas en formato de 24 horas?')
 }
 const choque=p.agenda.find(x=>x.dia===dia&&x.h.min===h.min)
 if(choque){
  if(local&&choque.local&&lugar(lugarTexto)!==lugar(choque.lugar)){
   return conflicto(p,'Hay un conflicto de horario si las horas usan el mismo reloj. Las dos citas presenciales coinciden a las '+reloj(h)+' en '+cita(choque.lugar)+' y '+cita(lugarTexto)+'. ¿Cuál quieres mover?')
  }
  return aclarar('Coinciden el día y la hora. ¿Son la misma cita o dos compromisos distintos?')
 }
 if(p.agenda.length>=8||p.pasos.length>=8)return aclarar('Ya tengo ocho compromisos en el plan. ¿Cuál revisamos?')
 p.agenda.push(ficha);p.pasos.push({id:Math.max(...p.pasos.map(x=>x.id))+1,texto:t,hecho:false})
 p.sinOrden=true
 return confirmar('Anoté el otro compromiso. Los horarios de inicio son distintos. Para saber si se traslapan faltan las duraciones.')
}
export function agenda60(t,p){
 if(/[¿?]/u.test(t)||t.length>450||/^(?:si |quizas? |no se si |tal vez |supongo |me dijo |(?:el|ella) (?:dice|cree) )/.test(norm(t)))return null
 return extremo(t,p)??plazo(t,p)??citas(t,p)
}
export function consultarAgenda60(n,p){
 if(p.plazo&&/\b(?:a tiempo|alcanzo|alcanza|llego|plazo|cumplir|tarde|entregarl[oa]|a que hora)\b/.test(n)){
  if(p.conflicto)return texto(p.conflicto,'conflicto')
  if(p.plazo.resultado)return texto(p.plazo.resultado)
  return aclarar('El límite es '+reloj(p.plazo.h)+'. ¿A qué hora podrías terminar?')
 }
 if((p.agenda||p.extremo)&&/\b(?:choque|empalman|incompatibles|se contradicen|conflicto|contradiccion|solapan|traslapan|a la vez|son compatibles)\b/.test(n)){
  if(p.conflicto)return texto(p.conflicto,'conflicto')
  if(p.agenda?.length===1)return aclarar('Solo tengo una cita con hora. ¿A qué hora es la otra y cuánto dura cada una?')
  if(p.agenda)return aclarar('¿Cuánto dura cada compromiso y a qué hora comienza?')
 }
 return null
}
