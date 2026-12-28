// Vista efímera de la conversación. Una oración puede afirmar un hecho
// aunque otra del mismo turno describa un plan o una condición.
import {analizarFrase56,fecha56,limpio,norm} from './lengua56.mjs'
import {analizarVerbo56,lemas56,participio56} from './verbos56.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'

const supuesto=/\b(?:si|imagina(?:mos)?|supongamos|supuesto|imaginari[oa]|hubie(?:ra|se)(?:n|mos|s)?|habria(?:n|mos)?|podria(?:n|mos)?)\b/
const propuesta=/\b(?:pens\w*|propuest[oa]|propus\w*|propon\w*|suger\w*|quizas?|tal vez|ojala|parece|creo|podri\w*|querri\w*|plane\w*|seria)\b/
const negar=/\b(?:no|nunca|jamas|tampoco)\b/
const tiene=(t,x)=>!!x&&(' '+t+' ').includes(' '+norm(x)+' ')
const sinArticulo=s=>norm(s).replace(/^(?:el|la|los|las|un|una|mis?) /,'')
const unico=xs=>[...new Set(xs)]
const duda=(d='Me falta una pista para distinguir qué ocurrió y qué se propuso. ¿Puedes aclararlo?')=>[{duda:d}]
function aval(respuesta,filas,...criterios){
 return [{tipo:'escenario',clave:norm(respuesta),respuesta,fuentes:unico(filas.map(x=>x.s)),criterios,verificado:true}]
}
function oraciones(historial){
 const filas=[]
 for(const texto of historial.slice(-12)){
  for(const parte of texto.split(/[.!;]+/u)){
   if(!parte.trim()||/[¿?]/.test(parte))continue
   const s=parte.trim(),t=norm(s)
   if(/^(?:donde|que|cuando|como|quien|cuant[ao]s?|por que|en que)\b/.test(t))continue
   const tipo=supuesto.test(t)?'supuesto':propuesta.test(t)?'propuesta':negar.test(t)?'negado':'real'
   filas.push({s,t,tipo})
  }
 }
 return filas
}
const participios=new Map(lemas56().map(l=>[norm(participio56(l)),l]))
function raiz(verbo){
 const v=norm(verbo)
 return participios.get(v)||analizarVerbo56(verbo)[0]?.lema||v.replace(/([aei]r)ia(?:n|mos|s)?$/,'$1')
}
function condicion(frase){
 const xs=norm(fecha56(frase).t).replace(/\bhubie(?:ra|se)(?:n|mos|s)? /,'').split(' ')
 return xs.map(raiz).join(' ')
}

// «Si ocurría X, haríamos Y» da un resultado solo al preguntar por X.
// Verificar el verbo de la consecuencia además del de la condición.
function acuerdo(q,filas){
 const m=limpio(q).match(/\bd[oó]nde (?:habr[ií]a(?:n|mos|s)? )?(\p{L}+) si (.+)$/iu)
 if(!m)return []
 const destinos=[]
 for(const f of filas){
  if(f.tipo!=='supuesto'||/\b(?:no|nunca|quizas?)\b/.test(f.t))continue
  const r=f.s.match(/\bsi ([^,]+),\s*(?:entonces )?(\p{L}+) ((?:en|a|al|sobre|bajo) [^,]+)$/iu)
  if(!r||raiz(r[2])!==raiz(m[1])||condicion(r[1])!==condicion(m[2]))continue
  destinos.push({f,lugar:r[3]})
 }
 if(destinos.length>1)return duda()
 if(!destinos.length)return []
 return aval('En ese caso, '+destinos[0].lugar+'.',[destinos[0].f],'condición del acuerdo','misma acción en condicional y participio')
}
function color(t,filas){
 if(!/\b(?:que color|de que tono)\b/.test(t))return []
 const estados=[]
 for(const f of filas){
  if(f.tipo!=='real')continue
  const a=limpio(f.s).match(/^(?:ahora )?((?:mi|el|la) .+?) (?:es|sigue siendo|es de color) (\p{L}+)$/iu)
  if(a&&tiene(t,sinArticulo(a[1])))estados.push({f,valor:a[2]})
 }
 if(estados.length!==1)return estados.length?duda():[]
 const {f,valor}=estados[0]
 const cambios=filas.slice(filas.indexOf(f)+1).filter(x=>/\b(?:pint\w*|cambi\w* de color|teñ\w*)\b/.test(x.t))
 if(!cambios.length)return []
 const previstos=cambios.filter(x=>x.tipo==='supuesto'||x.tipo==='propuesta')
 const reales=cambios.filter(x=>x.tipo==='real')
 const hipotetico=supuesto.test(t)||/\bseria\b/.test(t)
 const elegidos=hipotetico?previstos:reales
 if(!elegidos.length&&!hipotetico)return aval('Sigue siendo '+valor+'.',[f,...cambios],'color inicial','sin cambio confirmado')
 if(elegidos.length!==1)return duda()
 const nuevo=limpio(elegidos[0].s).match(/\b(?:la|lo) (?:he )?(?:pint\p{L}*|teñ\p{L}*) (?:de )?(\p{L}+)/iu)
 if(!nuevo)return duda()
 return aval((hipotetico?'En ese caso sería ':'Ahora es ')+nuevo[1]+'.',[f,elegidos[0]],hipotetico?'cambio imaginado':'cambio realizado')
}

const mismoEvento=(a,b)=>!!a&&!!b&&!a.neg&&!b.neg&&a.lema===b.lema&&norm(a.actor)===norm(b.actor)
function consultaAccion(q,filas){
 const m=limpio(q).match(/^(?:a qu[eé] (?:actividad|clase|sitio|lugar)|d[oó]nde|a d[oó]nde) (.+)$/iu)
 if(!m||supuesto.test(norm(q)))return []
 const pedido=analizarFrase56(m[1])
 if(!pedido||pedido.neg||pedido.error)return []
 const hallazgos=[]
 for(const f of filas){
  if(f.tipo!=='real')continue
  const frecuencia=limpio(f.s).match(/^(?:los|cada|todos los) (lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bados?|domingos?) (.+)$/iu)
  const fecha=fecha56(f.s).marca
  for(const parte of (frecuencia?.[2]||f.s).split(/\s+(?:y|pero|luego)\s+/iu)){
   const a=analizarFrase56(parte)
   if(!mismoEvento(a,pedido)||a.error||a.tiempo==='futuro'||a.modo==='intención')continue
   const prefijo=norm(pedido.resto)
   if(prefijo&&!norm(a.resto).startsWith(prefijo+' '))continue
   const sitio=a.resto.split(/\s+/).slice(prefijo?prefijo.split(' ').length:0).join(' ')
   if(!/^(?:a|al|en|sobre|bajo|dentro de) .+/i.test(sitio))continue
   if(frecuencia){
    const dia=norm(frecuencia[1]).replace(/(sabado|domingo)s$/,'$1')
    const confirma=filas.filter(x=>x.tipo==='real'&&tiene(x.t,dia)&&/\b(?:plan|rutina|programa|horario) (?:habitual|normal|de siempre)\b/.test(x.t)&&/\b(?:segui\w*|mantuv\w*|cumpli\w*|hici\w*|respet\w*)\b/.test(x.t))
    if(confirma.length!==1||pedido.marca&&!tiene(confirma[0].t,pedido.marca))continue
    hallazgos.push({sitio,fuentes:[f,...confirma],criterio:'día de la rutina y confirmación de que se siguió'})
   }else if(pedido.marca&&norm(pedido.marca)===norm(a.marca||fecha)&&a.tiempo===pedido.tiempo){
    hallazgos.push({sitio,fuentes:[f],criterio:'acción, persona, objeto y momento coincidentes'})
   }
  }
 }
 if(hallazgos.length!==1)return hallazgos.length?duda():[]
 const {sitio,fuentes,criterio}=hallazgos[0]
 return aval(sitio.charAt(0).toUpperCase()+sitio.slice(1)+'.',fuentes,criterio,'separé lo hecho de lo propuesto')
}

// Las relaciones espaciales mantienen un origen verificable en cada salto.
// Un destino abreviado puede omitir la clase ya mencionada en la pregunta.
function traslado(t,filas){
 const m=t.match(/(debajo de|encima de|dentro de|en|bajo|sobre) que (\p{L}+) (?:terminaria|quedaria|estaria|esta|queda) (.+?)(?: en realidad| realmente| ahora)?$/u)
 if(!m)return []
 const [,rel,clase,objeto]=m,clave=sinArticulo(objeto)
 const sitio=s=>sinArticulo(s).replace(new RegExp('^'+clase+' '),'')
 const posiciones=[]
 for(const f of filas){
  const p=f.t.match(/^(.+?) esta (debajo de|encima de|dentro de|en|sobre|bajo)(?:l)? (.+)$/)
  if(f.tipo==='real'&&p&&p[2]===rel&&sinArticulo(p[1])===clave)posiciones.push({f,sitio:sitio(p[3])})
 }
 if(posiciones.length!==1)return []
 const origen=posiciones[0]
 const posteriores=filas.slice(filas.indexOf(origen.f)+1)
 if(posteriores.some(f=>f.tipo==='real'&&tiene(f.t,clave)))return []
 const h=posteriores.filter(f=>f.tipo==='supuesto'&&!negar.test(f.t)&&tiene(f.t,clave)&&/\b(?:paso|muevo|traslado|llevo|cambio)\b/.test(f.t))
 if(!h.length)return []
 if(h.length!==1)return duda()
 let actual=origen.sitio
 const imaginado=supuesto.test(t)||/terminaria|quedaria|estaria/.test(t)
 const pasos=h[0].t.split(/ (?:y (?:luego |despues )?|luego |despues )(?=de(?:l)? )/)
 if(imaginado)for(const paso of pasos){
  const a=paso.match(/\bdel? (.+?) al? (.+)$/)
  if(!a||sitio(a[1])!==actual||/\b(?:y|luego|despues|pero|o)\b/.test(a[2]))return duda('¿Desde dónde parte cada traslado? No puedo enlazar los movimientos.')
  actual=sitio(a[2])
 }
 const articulo=sustantivo56(clase)?.genero==='f'?'la':'el'
 const lugar=(rel+' '+articulo).replace(/de el$/,'del')+' '+clase+' '+actual
 return aval((imaginado?'En ese caso, ':'Según tu relato, ')+lugar+'.',[origen.f,...(imaginado?h:[])],imaginado?'cada traslado comienza donde terminó el anterior':'posición observada')
}

function reloj(t,filas){
 if(!t.includes('a que hora')||!supuesto.test(t))return []
 const horas=[],cambios=[]
 for(const f of filas){
  const a=f.t.match(/^(?:el|la|mi) (\p{L}+)(?: que .+?)? (sale|llega|empieza|comienza|parte) a las? (\p{L}+|\d{1,2})(?: de la (mañana|tarde|noche))?$/u)
  if(a&&f.tipo==='real'&&tiene(t,a[1]))horas.push({f,h:cantidad56(a[3]),periodo:a[4],accion:a[2]})
  const b=f.t.match(/\b(retrasar|adelantar|posponer|demorar|anticipar) (?:.+? )?(\p{L}+|\d+) (horas?|minutos?)\b/u)
  if(b&&f.tipo==='propuesta'&&!negar.test(f.t))cambios.push({f,n:b[2]==='media'&&b[3]==='hora'?30:cantidad56(b[2]),minutos:b[3].startsWith('minuto')||b[2]==='media',signo:/adelantar|anticipar/.test(b[1])?-1:1})
 }
 if(!horas.length||!cambios.length)return []
 if(horas.length!==1||cambios.length!==1)return duda()
 const {h,periodo,f,accion}=horas[0],c=cambios[0]
 const tipo={sale:'salida',parte:'salida',llega:'llegada',empieza:'inicio',comienza:'inicio'}[accion]
 const evento=c.f.t.match(/\b(salida|llegada|inicio)\b/)
 if(evento&&evento[1]!==tipo||/\d[.,]\d|[-+−]/.test(c.f.s))return duda()
 if(periodo&&h===12)return duda('¿Te refieres a mediodía o a medianoche?')
 if(h===null||h>23||c.n===null||c.n>1440||periodo&&h>12)return duda()
 const hora=periodo&&periodo!=='mañana'&&h<12?h+12:h
 const total=hora*60+c.signo*c.n*(c.minutos?1:60)
 if(total<0||total>=1440)return duda('El cambio cruza de día. ¿A qué fecha te refieres?')
 const resultado=Math.floor(total/60)
 return aval('Con el cambio, a '+(resultado===1?'la ':'las ')+resultado+':'+String(total%60).padStart(2,'0')+'.',[f,c.f],'hora habitual','apliqué el desplazamiento propuesto en minutos')
}

function reparto(t,filas){
 const personal=/\b(?:tarea|turno|trabajo|me (?:habria )?toca\w*)\b/.test(t)
 const teatro=/\b(?:personaje|papel|rol)\b/.test(t)
 if(!personal&&!teatro)return []
 const puestos=new Map(),fuentes=[]
 for(const f of filas){
  if(f.tipo!=='real')continue
  if(teatro&&!/\b(?:hace|hacia|actua) de\b/.test(f.t))continue
  const partes=teatro?f.s.replace(/^.*?,\s*(?=\p{Lu}\p{L}+ (?:hace|hacía|actúa) de )/u,'').split(/,\s*| y /):f.s.split(/, | y (?=a |me |le )/i)
  for(const parte of partes){
   const a=teatro?limpio(parte).match(/^(\p{Lu}\p{L}*) (?:(?:hace|hacía|actúa) )?de (.+)$/u):limpio(parte).match(/^(?:[Aa] (\p{L}+) )?(me|le) toca(?:ba)? (.+)$/iu)
   if(!a)continue
   const actor=personal&&norm(a[2])==='me'?'yo':norm(a[1])||'otra persona'
   if(puestos.has(actor))return duda()
   puestos.set(actor,a.at(-1));fuentes.push(f)
  }
 }
 if(puestos.size<2)return []
 const cambios=filas.filter(f=>/\b(?:intercambi\w*|cambi\w* (?:el|la) suy[oa])\b/.test(f.t))
 if(!cambios.length)return []
 const hipotetico=supuesto.test(t)||/\b(?:tocaria|interpretaria|haria)\b/.test(t)
 const quien=personal&&/\b(?:me|a mi)\b/.test(t)?'yo':[...puestos.keys()].find(x=>tiene(t,x))
 if(!puestos.has(quien))return []
 if(!personal&&[...puestos.keys()].filter(x=>tiene(t,x)).length!==1)return duda()
 if(hipotetico){
  if(personal&&puestos.size===2){
   if(cambios.length!==1)return duda()
   const [a,b]=puestos.keys()
   const primero=puestos.get(a)
   puestos.set(a,puestos.get(b));puestos.set(b,primero)
  }else{
   for(const f of cambios){
    const pasos=f.t.split(/ y (?:luego|despues) /)
    for(const paso of pasos){
     const ids=[...puestos.keys()].filter(x=>tiene(paso,x))
     if(ids.length!==2||!/(?:intercambi|cambi)/.test(paso))return duda()
     const [a,b]=ids,primero=puestos.get(a)
     puestos.set(a,puestos.get(b));puestos.set(b,primero)
    }
   }
  }
  fuentes.push(...cambios)
 }else{
  const confirma=filas.filter(f=>/\b(?:descart\w*|rechaz\w*|reparto original|como estaba|sin cambios)\b/.test(f.t))
  if(!confirma.length)return []
  fuentes.push(...confirma)
 }
 const prefijo=personal&&quien==='yo'?(hipotetico?'Con el intercambio te tocaría ':'Te toca '):(hipotetico?'Con el intercambio, ':'Según el reparto original, ')
 return aval(prefijo+puestos.get(quien)+'.',fuentes,hipotetico?'intercambio en una copia':'reparto confirmado')
}
export function interpretarAlternativas58(q,{intercambios=[]}={}){
 if(typeof q!=='string'||!intercambios.length||q.length>560)return []
 const t=norm(q)
 if(negar.test(t)||!intercambios.some(s=>supuesto.test(norm(s))||propuesta.test(norm(s))))return []
 const filas=oraciones(intercambios)
 for(const leer of [acuerdo,color,consultaAccion,traslado,reloj,reparto]){
  const r=leer(leer===acuerdo||leer===consultaAccion?q:t,filas)
  if(r.length)return r
 }
 return []
}
