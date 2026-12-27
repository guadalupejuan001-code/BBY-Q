// Reconstrucción acotada desde intervenciones de la persona. No se toca el
// perfil ni se aprende de las propias respuestas. Un supuesto no cierra pasos.
import {planes53,admisible53} from './planes53.mjs'
import {accion53,indice53} from './lexico53.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'
const normal=s=>s.toLowerCase().normalize('NFC').replace(/[áéíóúü]/gu,x=>x.normalize('NFD')[0]).replace(/[¿?¡!,;.]+/gu,' ').replace(/\s+/gu,' ').trim()
const limpio=s=>normal(s).replace(/^(?:los|las|el|la|mis|mi|una|un|unas|unos|sus|su) /,'')
const lista=a=>a.map(t=>'«'+t+'»').join(' y ')
const esConsulta=s=>/[?¿]/u.test(s)||/^(?:que|como|quien|cuando|cuant[ao]s?|cual(?:es)?|me explicas|define|explicame)\b/.test(normal(s))
const mensajes=h=>h.filter(s=>!esConsulta(s))
const pasos=p=>p.turno('/plan53').texto.split('\n').filter(x=>/^\d+\. /.test(x)).map(x=>x.replace(/^\d+\. /,'').replace(/ \(hecho\)$/,''))
const instancia=s=>/^(?:para |antes de |primero |mi plan |tengo que |no puedo |solo puedo |voy a |mi objetivo |mi meta |necesito |debo |quiero )/.test(normal(s))
function plan(h){
 const p=planes53()
 let inicio=false
 for(const t of mensajes(h)){
  const n=normal(t)
  if(!inicio&&!instancia(n))continue
  if(/\b(?:no se si|quizas|si pudiera|pensaba que|supongo|posiblemente|pero no|no recuerdo)\b/.test(n))return null
  const evidencia=n.match(/^(.+?) ya (?:l[oa]s? )?(?:tengo|traigo|llevo|consegui|guarde|recibi)(?: (?:conmigo|guardad[oa]s?|list[oa]s?|en la mano))?$/)||
   n.match(/^ya (?:tengo|traigo|llevo|consegui|recibi) (.+?)(?: (?:conmigo|guardad[oa]s?|list[oa]s?))?$/)
  let instruccion=t
  if(evidencia&&p.estado().restricciones){
   const corresponde=pasos(p).filter(x=>limpio(normal(x).replace(/^tener /,''))===limpio(evidencia[1]))
   if(corresponde.length===1)instruccion='Ya completé '+corresponde[0]
  }
  const r=p.turno(instruccion)
  if(r?.evento==='conflicto'||r?.evento==='duda')return null
  if(!r&&inicio)return null
  inicio||=!!r
 }
 return inicio?p:null
}
const verbos={meto:'meter',mete:'meter',pongo:'poner',guardo:'guardar',coloco:'colocar'}
function referencia(s,xs){
 const i=indice53(s,xs)
 if(i>=0)return i
 const ref=accion53(s)
 if(!ref.verbo)return -1
 const posibles=[]
 for(const [j,x] of xs.entries()){
  const inicio=normal(x).match(/^(lo|la|los|las) (\p{L}+)(?: |$)/u)
  if(!inicio||!j)continue
  const v=accion53(x).verbo||verbos[inicio[2]]
  const guardar=['guardar','meter','colocar','poner']
  if(v!==ref.verbo&&!(guardar.includes(v)&&guardar.includes(ref.verbo)))continue
  const previos=xs.slice(0,j).map(accion53).filter(a=>a.objetos.length)
  if(ref.objetos.length&&!previos.some(a=>a.objetos.join(' ')===ref.objetos.join(' ')))continue
  posibles.push(j)
 }
 return posibles.length===1?posibles[0]:-1
}
function recordar(n,h){
 const entre=n.match(/^(?:(?:volvamos|regresemos|volviendo|regresando) (?:a mi|al|a nuestro) (?:plan|itinerario|orden|lista de tareas|lista de pendientes) |retomemos (?:el|mi) plan )?(?:que|cual|que paso|que tarea) (?:iba|va|quedo|estaba|sigue|hac[ií]a|habia) (?:justo )?entre (.+?) y (.+)$/)
 const libres=/\b(?:sin esperar|sin depender|en paralelo|independientes|a la vez|al mismo tiempo|sin haber hecho|en simultaneo)\b/.test(n)&&/\b(?:tareas?|acciones?|actividades|pasos?|pendientes?|empezar|iniciar|comenzar|adelantar)\b/.test(n)
 const faltas=/\b(?:requisitos?|condiciones|documentos?|material(?:es)?|cosas?)\b/.test(n)&&/\b(?:falta|faltan|pendiente|pendientes|queda|quedan)\b/.test(n)
 if(!entre&&(!libres&&!faltas||!/^(?:(?:y|entonces|ahora) )?(?:que|cual|cuales|cuantos|cuantas)\b/.test(n)||/\b(?:si|para|en caso|ejemplo|nunca|otro|otra vez|no)\b/.test(n)))return null
 const p=plan(h)
 if(!p)return null
 if(entre){
  if(!mensajes(h).some(t=>/\b(?:primero|luego|despues|en ese orden|por ultimo|al final)\b/.test(normal(t))))return null
  const xs=pasos(p)
  const a=referencia(entre[1],xs),b=referencia(entre[2],xs)
  if(a<0||b<0||a===b)return null
  const centro=xs.slice(Math.min(a,b)+1,Math.max(a,b))
  if(!centro.length)return 'En el orden que diste esos pasos van seguidos.'
  return 'En medio '+(centro.length===1?'iba ':'iban ')+lista(centro)+'.'
 }
 if(!p.estado().restricciones)return null
 if(libres)return p.turno('¿Qué puedo hacer en paralelo?')?.texto||null
 if(faltas&&p.estado().hechos)return p.turno('¿Qué me falta?')?.texto||null
 return null
}
function indecision(n,h){
 if(!/^(?:y |entonces )?(?:cual|que|cual de (?:los|las) (?:dos|tres|cuatro|opciones|alternativas)|que opcion) (?:decidi|elegi|escogi|seleccione|habia decidido|habia elegido)(?: \p{L}+(?:ar|er|ir))?$/u.test(n))return null
 const xs=mensajes(h).map(normal)
 if(!xs.length)return null
 const ultimo=xs.at(-1)
 if(!/\b(?:no (?:he )?(?:decido|decidi|decidido|elegi|elegido|elijo|escojo|escogi)|sigo sin (?:elegir|decidir)|sin decidir)\b/.test(ultimo))return null
 if(/\b(?:pero|al final|finalmente|ya me decidi|ahora si|despues elegi)\b/.test(ultimo))return null
 if(!xs.slice(-3).some(x=>/\b(?:dos|tres|varias|opciones|alternativas|y|o|e)\b/.test(x)))return null
 const v=n.match(/ (\p{L}+(?:ar|er|ir))$/u)?.[1]
 if(v&&!xs.slice(-3).some(x=>x.includes(v)))return null
 return 'Todavía no decides cuál elegir. ¿Cuál eliges?'
}

// Horarios del mismo día. Resolver el meridiano compartido solo cuando la
// frase declara un intervalo y hay exactamente una lectura cercana.
const patronHora=/\b(\d{1,2}|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?::(\d{2})| y (media|cuarto)| en punto)?(?: (?:de la )?(mañana|madrugada|tarde|noche|am|pm|horas))?(?![\p{L}\d:])/gu
function horas(t){
 const resultado=[]
 for(const m of t.matchAll(patronHora)){
  const pref=t.slice(0,m.index)
  if(!/(?:^| )(?:a|desde|hasta|de|entre|y|son) (?:las? )?$/.test(pref))continue
  if(m[1]==='una'&&/ (?:cita|reunion|clase|practica|sesion|entrevista|actividad|hora)\b/.test(t.slice(m.index+m[0].length).slice(0,15)))continue
  const h=cantidad56(m[1]),min=Number(m[2]??(m[3]==='media'?30:m[3]==='cuarto'?15:0))
  if(h==null||h>23||min>59||h>12&&m[4]&&m[4]!=='horas')return []
  let v=h
  if(m[4]==='noche'&&h===12)v=0
  else if(/^(?:tarde|noche|pm)$/.test(m[4]))v=h%12+12
  else if(/^(?:mañana|madrugada|am)$/.test(m[4]))v=h%12
  const exacta=!!m[4]||h>12||!!m[2]||m[1].startsWith('0')
  resultado.push({v:v*60+min,exacta,numero:h})
 }
 return resultado
}
const dia=s=>s.replace(/de la mañana/g,'').match(/\b(?:ayer|hoy|mañana|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/)?.[0]
function rango(s){
 const hs=horas(s)
 if(hs.length!==2||!/\b(?:termina|acaba|dura hasta|finaliza|hasta|de \S+ a|de las|desde|entre|concluye)\b/.test(s))return null
 const [a,b]=hs
 if(!a.exacta&&!b.exacta)return null
 const candidatos=h=>h.exacta?[h.v]:[h.v%720,h.v%720+720]
 const lista=[]
 for(const ini of candidatos(a))for(const fin of candidatos(b))if(fin>ini&&((a.exacta&&b.exacta)||fin-ini<=360))lista.push([ini,fin])
 return lista.length===1?lista[0]:null
}
function tiempo(n,h){
 const cruce=/\b(?:empalman|empalme|conflicto|solapan|solapamiento|traslapan|cruzan|coinciden|superponen|chocan|traslape|incompatibles)\b/.test(n)
 const plazo=/^(?:y |entonces )?(?:me (?:alcanza|da tiempo)|alcanzo|llego|cumplo|estoy a tiempo|es tarde|se cumple)(?: (?:el tiempo|a tiempo|tarde|con (?:el|ese) (?:limite|horario|plazo)|el plazo|el limite)(?: que te dije)?)?$/.test(n)
 if(cruce&&n.split(' ').some(t=>!/^(?:y|entonces|mis|los|ambos|estos|dos|compromisos|horarios|eventos|se|hay|son|las|citas|actividades|clases|un|de|horario|entre|ellos|ellas|empalman|empalme|conflicto|solapan|solapamiento|traslapan|cruzan|coinciden|superponen|chocan|traslape|incompatibles)$/.test(t)))return null
 if(!cruce&&!plazo)return null
 const [a,b]=mensajes(h).slice(-2).map(normal)
 if(!a||!b||/\b(?:si|tal vez|posiblemente|quiza|nunca|no necesito|no debo|no tengo que|no es|no hay)\b/.test(a+' '+b)||dia(a)&&dia(b)&&dia(a)!==dia(b)||/\b(?:otro dia|otro horario|cancele|cancelaron|cancelada|cancelado|corrijo|en cambio|no tengo|no voy|tal vez|quizas|madrugada siguiente)\b/.test(a+' '+b))return null
 if(cruce){
  const indica=/\b(?:cita|clase|sesion|reunion|actividad|presencial|evento|compromiso|practica|ensayo|curso|taller|conferencia|turno|consulta|partido|entrenamiento)\b/
  if(/\b(?:si|no|tal vez|quiza|cancelan|cambiaron)\b/.test(a+' '+b)||!indica.test(a)||!indica.test(b)||!(/mismo dia|ese dia/.test(b)||dia(a)&&dia(b)&&dia(a)===dia(b)))return null
  const x=rango(a),y=rango(b)
  if(!x||!y)return null
  const minutos=Math.min(x[1],y[1])-Math.max(x[0],y[0])
  return minutos>0?'Sí, se empalman '+minutos+(minutos===1?' minuto.':' minutos.'):'No se empalman con esos horarios.'+(minutos===0?' Uno termina justo cuando empieza el otro.':'')+' Habría que contar también el traslado.'
 }
 if(!/\b(?:antes de las?|a mas tardar|como maximo)\b/.test(a)||!/\b(?:lo mas temprano|lo mas pronto|la primera hora|solo puedo|no puedo.*hasta)\b/.test(b))return null
 const v=a.match(/\b(?:necesito|debo|tengo que|tendre que|necesitamos) (\p{L}+(?:ar|er|ir))\b/u)?.[1]
 if(!v||!b.split(' ').includes(v))return null
 const x=horas(a),y=horas(b)
 if(x.length!==1||y.length!==1)return null
 const l=x[0],p=y[0]
 const misma=!l.exacta&&!p.exacta&&l.v===p.v
 if((!l.exacta||!p.exacta)&&!misma)return null
 const exige=/\bantes de las?\b/.test(a)
 const coincide=l.v===p.v
 const marco=misma?'Si hablas del mismo momento del día, ':''
 if(p.v>l.v||exige&&coincide)return marco+(marco?'no':'No')+' te alcanza. '+(coincide?'La primera hora posible coincide con el límite y pediste '+v+' antes.':'La primera hora posible ya es posterior al límite.')
 return marco+(marco?'sí':'Sí')+' se cumple la condición de hora. '+(coincide?'El límite es inclusivo.':'La primera hora posible es anterior al límite.')
}

function saldo(n,h){
 const pedido=n.match(/^(?:y |entonces )?cuant[ao]s?(?: (\p{L}+))? me (?:queda|quedan|quedaron|quedo)(?: ahora)?$/u)
 if(!pedido)return null
 const [a,b]=mensajes(h).slice(-2).map(normal)
 if(!a||!b||/\b(?:no|si|tal vez|quizas|menos|mas|casi|aproximadamente)\b/.test(a+' '+b))return null
 const misma=(x,y)=>!x||x===y||!!sustantivo56(x)?.baseSingular&&sustantivo56(x).baseSingular===sustantivo56(y)?.baseSingular
 const grupo=a.match(/^(?:lleve|traje|compre|tenia|tengo|prepare|recibi|guarde)(?: (?:a|al|en) [\p{L} ]+?)? ([\p{L}\d]+) (\p{L}+) (?:con|de) ([\p{L}\d]+) (\p{L}+) (?:en |por )?cada (\p{L}+)$/u)
 if(grupo){
  const [,cajas,envase,unidades,nombre,referencia]=grupo
  if(!/^(?:una|uno)$/.test(referencia)&&!misma(referencia,envase))return null
  if(!misma(pedido[1],nombre))return null
  const total=cantidad56(cajas)*cantidad56(unidades)
  if(!Number.isSafeInteger(total)||total<=0)return null
  let quedan=total
  const salidas=[]
  for(const t of b.split(' y ')){
   const m=t.match(/^(?:luego |despues )?(?:vendi|regale|use|consumi|perdi|entregue|reparti|saque|done|comi) ([\p{L}\d]+)(?: (\p{L}+))?$/u)
   if(!m||!misma(m[2],nombre)||cantidad56(m[1])===null)return null
   salidas.push(cantidad56(m[1]))
   quedan-=salidas.at(-1)
  }
  if(quedan<0)return null
  const unidadesFinales=quedan===1?sustantivo56(nombre)?.baseSingular:nombre
  return 'Empezaste con '+cantidad56(cajas)+' × '+cantidad56(unidades)+' = '+total+'. Te '+(quedan===1?'quedó ':'quedaron ')+quedan+' '+(unidadesFinales||nombre)+' ('+[total,...salidas].join(' − ')+').'
 }
 const base=a.match(/^(?:guarde|reserve|aparte|tenia|ahorre) (\d+) (pesos?|euros?|dolares?)(?: para [\p{L} ]+?)? y (?:gaste|pague|use) (\d+)(?: (pesos?|euros?|dolares?))?(?: en [\p{L} ]+)?$/u)
 const parte=b.match(/^(?:luego |despues |ahora )?(?:gaste|pague|use) (?:la )?(mitad|tercera parte|cuarta parte) (?:de lo que me quedaba|del resto|del saldo restante)(?: en [\p{L} ]+)?$/u)
 if(!base||!parte||!misma(base[4],base[2])||pedido[1]&&pedido[1]!=='dinero'&&!misma(pedido[1],base[2]))return null
 const inicial=cantidad56(base[1]),gasto=cantidad56(base[3])
 if(inicial===null||gasto===null||gasto>inicial)return null
 const resto=inicial-gasto,fraccion=resto/({mitad:2,'tercera parte':3,'cuarta parte':4}[parte[1]])
 if(!Number.isSafeInteger(fraccion*100)||!Number.isSafeInteger(resto*100))return null
 const unidad=n=>n===1?base[2].replace(/s$/,''):base[2].replace(/s$/,'')+'s'
 return (resto===1?'Quedaba ':'Quedaban ')+resto+' '+unidad(resto)+'. Gastaste '+fraccion+' de ese saldo y te '+(resto-fraccion===1?'queda ':'quedan ')+(resto-fraccion)+' '+unidad(resto-fraccion)+'.'
}

export function continuarPlan60(q,historia){
 if(!Array.isArray(historia)||!historia.length)return null
 const h=historia.slice(-8)
 if(![...h,q].every(s=>admisible53(s)&&s.trim()))return null
 const n=normal(q)
 if(!n||/\b(?:imagina|supongamos|hipoteticamente|quizas|no respondas|olvida)\b/.test(n))return null
 return recordar(n,h)??indecision(n,h)??tiempo(n,h)??saldo(n,h)
}
