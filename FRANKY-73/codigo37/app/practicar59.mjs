import {area59,areas59,normal59} from './indice59.mjs'
import {etiquetaSegura59} from './estudio59.mjs'

// Sólo se conserva temporalmente el sustantivo consultado y el enunciado
// físico que contiene sus unidades, nunca una pregunta privada ni una orden.
export function magnitudDesconocida59(q,indice){
 if(q.length>180||!/\d/.test(q)||!/(?:\d[.,]?\d*\s*)(?:[mkc]?g|[ckm]?m(?:\/s[²2]?)?|km\/h|[snvjwaΩ]|volti[o]s?|ohmios?|moles?|kg|km|m[²³]|ml|litros?|metros?|segundos?|kilogramos?)(?!\p{L})/iu.test(q))return null
 if(/\b(?:antes|despues|nunca|ayer|hoy|no|si|mi|mis|yo|ella|ellos|tu|suyo|persona|usuario|contraseña|nombre|clave|prueba|historia|cuento|pague|tengo|cuestan?|compre|cuesta|venia|llegaron|vendio|habia|tiene que)\b/.test(normal59(q)))return null
 const m=q.match(/^[¿¡ ]*(?:cu[aá]nt[oa]|calcula|halla|dime|determina|cu[aá]l es) (?:el |la |su )?([\p{L}]+(?: [\p{L}]+){0,2}?) (?:(?:se )?(?:tiene|lleva|produce|genera|adquiere|hace falta|necesita|necesito|resulta)|de |con |en |para |al |si )/iu)
 if(!m||!etiquetaSegura59(m[1])||indice.detectar(m[1]).length||/\b(?:cantidad|valor|costo|resultado|equivalente|mide|dura|cuesta|de|del|en|por|cada|dato|veces|hay|son|es|tardo|queda|tiene|pesa|cuanto|cuanta|magnitud|fuerza|velocidad|masa|presion|aceleracion|corriente|potencia|resistencia|temperatura|energia|distancia|tiempo|peso|trabajo|calor|longitud|altura|densidad|capacidad|volumen|carga|rapidez|area|total|promedio|talla|taman[o]|objeto|cuerpo|dinero|vale|tarda|pasa|recorre|falta|necesitan|ocupa)\b/.test(normal59(m[1])))return null
 return m[1]
}

export function crearPractica59(){
 let reto=null,errores=[],vistos=[],aciertos=0,intentos=0,pendientes=[]
 function borrar(){reto=null;errores=[];vistos=[];intentos=0;aciertos=0;pendientes=[]}
 function hueco(tema,razon){
  if(!tema||!razon||pendientes.some(x=>x.tema===tema&&x.razon===razon))return
  pendientes.push({tema,razon});if(pendientes.length>12)pendientes.shift()
 }
 function atendido(tema){pendientes=pendientes.filter(x=>normal59(x.tema)!==normal59(tema))}
 function resumen(){
  const txt=pendientes.map(x=>'• '+x.tema+' · '+x.razon)
  const balance='Repaso del hilo · '+aciertos+' respuestas correctas de '+intentos+' intentos. Los ejercicios evalúan tus respuestas, no el dominio de FRANKY.'
  return ['Pendientes de esta sesión',...(txt.length?txt:['No hay consultas de ciencias pendientes que haya podido clasificar.']),balance,errores.length?'Por repasar · '+errores.map(x=>x.nombre).join(', '):'','El registro es temporal. /nuevo lo vacía.'].filter(Boolean).join('\n')
 }
 function preparar(q,indice){
  const area=area59(q.slice(7))
  const lista=[...indice.porId.values()].filter(f=>!f.legado&&(!area||f.area===area))
  if(q.slice(7).trim()&&!area)return 'Elige una materia con /ciencias. También puedes pedir /reto59 sin especificarla.'
  if(reto&&(!area||reto.area===area))return pregunta()
  const volver=errores.find(x=>(!area||x.area===area)&&!vistos.slice(-2).includes(x.id))
  const posibles=lista.filter(x=>!vistos.includes(x.id))
  const banco=posibles.length?posibles:lista
  reto=volver||banco[Math.floor(Math.random()*banco.length)]
  return pregunta()
 }
 function pregunta(){
  return areas59[reto.area]+' · ¿Qué concepto describe esta pista?\n'+reto.explicacion+'\nResponde con /respuesta59 seguido del concepto. Con /respuesta59 paso te muestro la solución.'
 }
 function evaluar(q,indice){
  if(!reto)return 'Primero pide /reto59 y una materia.'
  const t=normal59(q.slice(12)).replace(/^(?:es |son |el |la |los |las |una? )+/,'')
  if(!t)return pregunta()
  const f=reto;reto=null
  const acierto=t!=='paso'&&indice.exactos(t).some(x=>x.id===f.id)
  vistos.push(f.id);if(vistos.length>500)vistos.shift()
  intentos++;if(acierto)aciertos++
  errores=errores.filter(x=>x.id!==f.id)
  if(!acierto)errores.push(f)
  return [(acierto?'Coincide. ':t==='paso'?'La solución que buscaba es ':'No encuentro esa formulación entre las respuestas de la ficha. Buscaba ')+f.nombre+'.',f.ejemplo,f.limite,f.fuente,'Para continuar usa /reto59.'].join('\n')
 }
 return {borrar,hueco,atendido,resumen,preparar,evaluar}
}
