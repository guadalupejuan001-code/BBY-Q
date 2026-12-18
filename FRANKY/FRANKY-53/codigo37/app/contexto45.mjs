import {fuente46,analizar45,comparar45,responder45} from './significado45.mjs'
import {habilitado37} from './investigacion37.mjs'
import {aprender45,compararCriterios45} from './criterio45.mjs'
export const ayuda45=[
 'FRANKY 53 · Significado y metacognición de segundo orden',
 '/sentido45 Ana le entregó el mapa a Luis · Inicia un relato temporal. Prueba después «¿Quién recibió el mapa?».',
 '«Luego Luis se lo entregó a Sara» · «¿Quién fue la última en recibirlo?» · «Corrijo, Luis le entregó el mapa a Leo».',
 '/preguntar45 ¿Qué recibió Luis? · /contexto45 · /contexto45 borrar · /corregir45 frase',
 '/comparar45 Ana le entregó el mapa a Luis | Luis recibió el mapa de Ana · Compara dos frases sin guardarlas.',
 '/criterio45 · Muestra la calibración. Las rondas usan la política mixta por defecto.',
 '/criterio45 activar · Adopta en esta práctica la política validada en simulaciones con cambios tempranos.',
 '/criterio45 estable · Recalibra con series estables. /criterio45 tardio · Ensaya cambios tardíos. /criterio45 volver · Restablece el primer control.',
 'Fija el método antes de medir. /loto rondas ms 2 flow caché · /loto balance tras 96 rondas · /loto cerrar para descartar la práctica.',
 '/ensayo45 · Demostración sin puntos. /ayuda44 · Cómo anotar rondas y usar el Loto.',
 'En la terminal puedes usar --ensayo45, --criterio45 y --ayuda45.'
].join('\n')
const etiquetas={equivalente:'Equivalentes',contradiccion:'Contradicción',diferente:'Diferentes',incierto:'Incierto'}
const simple=s=>s.toLowerCase().normalize('NFC').replace(/[áéíóú]/g,c=>c.normalize('NFD')[0]).replace(/[¿?!.]/gu,'').replace(/\s+/g,' ').trim()
const visible=r=>[r.agente&&'Agente · '+r.agente,'Acción · '+r.accion,r.objeto&&'Objeto · '+r.objeto,
 r.destino&&'Destino · '+r.destino,'Tiempo · '+r.tiempo+(r.cuando?' ('+r.cuando+')':''),
 (r.negado?'Negación':'Sin negación')+' · '+r.modalidad+(r.fuente?' según '+r.fuente:'')].filter(Boolean).join('  /  ')
const valida=r=>r&&!r.negado&&!r.dependiente&&r.modalidad==='afirmada'&&['pasado','presente'].includes(r.tiempo)
const entrega=r=>valida(r)&&r.accion==='entregar'&&r.destino&&r.objeto
const ambigua='Necesito que precises a quién o a qué te refieres. Conservo el relato anterior.'
const falta='No puedo deducirlo de las frases registradas. Falta una referencia clara.'
const nombre=/^\p{Lu}[\p{L}’-]*(?: +\p{Lu}[\p{L}’-]*)?$/u
function retomar(frase,previo){
 let s=frase.replace(/^(?:luego|despu[eé]s|entonces|m[aá]s tarde)[, ]+/iu,'')
 if(!valida(previo))return s
 // Solo se sustituye un papel explícito del último suceso compatible.
 if(entrega(previo)){
  const m=s.match(/^quien (recibi[oó]|entreg[oó]) (.+)$/iu)
  if(m){
   const parte=m[2].slice(0,previo.objeto.length)
   const persona=simple(m[1])==='recibio'?previo.destino:previo.agente
   if(!nombre.test(persona)||simple(parte)!==simple(previo.objeto)||m[2][parte.length]!==' ')return ''
   s=persona+m[2].slice(parte.length)
  }
 }
 const persona=s.match(/^(él|ella) (.+)$/iu)
 if(persona){
  if(previo.destino||!nombre.test(previo.agente)||nombre.test(previo.objeto))return ''
  s=previo.agente+' '+persona[2]
 }
 const referencia=s.match(/^(.+?) (se )?(lo|la|los|las) (\p{L}+)( a .+)?$/iu)
 if(referencia&&nombre.test(referencia[1])){
  const [,actor,se,pronombre,verbo,fin]=referencia
  if(!previo.objeto||!!se!==!!fin)return ''
  const det=simple(previo.objeto).split(' ')[0]
  if(!({lo:['un','el'],la:['una','la'],los:['los','unos'],las:['las','unas']}[pronombre.toLowerCase()]||[]).includes(det))return ''
  s=actor+' '+verbo+' '+previo.objeto+(fin||'')
 }
 return s
}
function respuesta(hist,q){
 // «Lo» y «eso» se vinculan con la premisa reciente. Las consultas
 // con proposición o fuente explícita sí pueden recuperar otra anterior.
 const indirecta=/^(?:quien (?:lo |te lo |me lo )?(?:afirma|dice|dijo|cree|asegura|conto|sostiene|declaro|informo)|segun quien|de donde sale eso|(?:eso )?(?:es|esta|fue) (?:seguro|cierto|verdad|confirmado|comprobado|verdadero)|lo (?:dijo|dice|afirma|afirmo|sostiene) .+)$/.test(simple(q))
 const consultar=indirecta?hist.slice(-1):hist.slice().reverse()
 const fuentes=consultar.map(r=>fuente46(r,q)).filter(Boolean)
 if(fuentes.length){
  if(new Set(fuentes.map(simple)).size>1)return 'Figuran varias fuentes o versiones. Precisa a cuál te refieres.'
  const dato=fuentes[0]
  return dato+(/[.!?]$/.test(dato)?'':'.')
 }
 if(indirecta)return 'La última frase no identifica una fuente que respalde esa afirmación.'
 const orden=simple(q).match(/^quien fue (?:el|la) (primer[oa]|ultim[oa]) en recibir(?:(?:lo|la|los|las)| (.+))$/)
 if(orden){
  if(!orden[2]&&hist.some(r=>r.accion==='entregar'&&!entrega(r)))return falta
  const eventos=hist.filter(entrega).filter(r=>!orden[2]||simple(r.objeto)===orden[2])
  if(!eventos.length||new Set(eventos.map(r=>simple(r.objeto))).size>1)return falta
  for(let i=1;i<eventos.length;i++){
   if(!eventos[i].agente||simple(eventos[i].agente)!==simple(eventos[i-1].destino))return falta
  }
  if(eventos.some(x=>x.tiempo!=='pasado'||x.cuando))return falta
  return 'En el orden de tu relato, '+eventos.at(orden[1].startsWith('primer')?0:-1).destino+'.'
 }
 const cortas=/^(?:(?:a|de|por) )?(?:quien|que|cuando|donde)$/.test(simple(q))
 const respuestas=(cortas?hist.slice(-1):hist).map(r=>responder45(r,q)).filter(Boolean)
 if(!respuestas.length)return falta
 if(new Set(respuestas.map(simple)).size>1)return 'Hay varias respuestas posibles. Indica a qué entrega o suceso te refieres.'
 const valor=respuestas[0]
 return 'Según tu relato, '+valor+(/[.!?]$/.test(valor)?'':'.')
}
export function crearContexto45(){
 let hist=[]
 const borrar=()=>{hist=[]}
 function turno(q,p={topics:{}},s={},loto=false){
  const n=simple(q)
  if(['/nuevo','/salir','/pausa','/reiniciar-temas confirmar','pausa el aprendizaje','/loto cerrar','cierra el loto','cerremos el loto','/contexto45 borrar'].includes(n)||p.topics?.paused)borrar()
  if(n==='/contexto45 borrar')return 'Borré el relato temporal.'
  if(n==='/ayuda45')return ayuda45
  const orden=q.match(/^\/(sentido45|preguntar45|comparar45|contexto45|corregir45|ensayo45)(?:\s+(.+))?$/i)
  if(!orden&&q.startsWith('/'))return null
  const cmd=orden?.[1].toLowerCase(),arg=(orden?.[2]||'').trim()
  if(!orden&&loto)return null
  if(s.hilo23?.escucha||s.sesion24?.escucha||!habilitado37(p))return orden?'El análisis está en pausa.':null
  if(q.length>1200||/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/u.test(q))return orden?'Usa una línea de hasta 1200 caracteres.':null
  if(cmd==='ensayo45')return ensayo45()
  if(cmd==='contexto45')return hist.length?hist.map((r,i)=>(i+1)+'. '+visible(r)).join('\n'):'Sin relato temporal.'
  if(cmd==='comparar45'){
   const partes=arg.split('|').map(x=>x.trim())
   if(partes.length!==2||partes.some(x=>!x))return 'Usa /comparar45 frase | otra frase.'
   const r=comparar45(...partes)
   return etiquetas[r.estado]+' · '+r.motivo
  }
  const relativo=/^quien (?:recibi[oó]|entreg[oó]) /iu.test(q)&&!/[¿?]/.test(q)&&!!analizar45(retomar(q.replace(/[.]+$/u,''),hist.at(-1)))
  if(!relativo&&(cmd==='preguntar45'||(!cmd&&hist.length&&(/[¿?]/.test(q)||/^(?:(?:a|de|por) )?(?:quien|que|cuando|cuanto|donde)\b/.test(n))))){
   const resp=respuesta(hist,cmd?arg:q)
   if(!cmd&&resp===falta&&!/^(?:(?:a|de|por) )?(?:quien|que recibio|que entrego|que hizo|cuando|cuanto|donde)\b/.test(n)&&!hist.some(r=>n.includes(simple(r.verbo))))return null
   return resp
  }
  if(cmd&&!arg)return 'Escribe una frase después de la orden. Ejemplos en /ayuda45.'
  const corregir=cmd==='corregir45'||(!cmd&&hist.length&&/^(?:corrijo|rectifico)[ ,:]/i.test(q))
  if(corregir&&!hist.length)return 'Falta una frase que corregir.'
  const texto=cmd?arg:corregir?q.replace(/^(?:corrijo|rectifico)[ ,:]+/i,''):q
  const nuevas=texto.split(/\.\s+(?=\p{L})/u)
  const copia=corregir?hist.slice(0,-1):hist.slice()
  const inicio=copia.length
  if(!cmd&&!corregir&&!/^(?:\p{Lu}|[Ll]uego |[Dd]espu[eé]s |[Qq]uien )/u.test(texto))return null
  if(!cmd&&/^(?:yo|te|tu|tú|me|quiero|creo|siento|observ[eé]|vi|pienso|ayuda|abre el loto|solo escucha|franky|prueba|dime|haz|explica|revisa)\b/i.test(texto))return null
  for(const linea of nuevas){
   const desarrollo=retomar(linea.replace(/[.]+$/u,''),copia.at(-1))
   const r=analizar45(desarrollo)
   if(!r){
    if(!cmd&&!corregir&&!hist.length&&copia.length===0)return null
    if(!cmd&&!corregir&&desarrollo===linea.replace(/[.]+$/u,'')&&copia.length===inicio)return null
    return !desarrollo?ambigua:'No pude interpretar la frase completa. Conservo el relato anterior.'
   }
   if(r.dependiente)return ambigua
   if(!cmd&&!hist.length&&!nombre.test(r.agente)&&!nombre.test(r.destino))return null
   if(copia.some(x=>comparar45(x,r).estado==='contradiccion'))return 'Hay una contradicción. Conservé el relato anterior. Usa /corregir45 para sustituir la última frase o precisa el momento.'
   if(copia.length>=8)return 'Ya hay ocho frases. Usa /contexto45 borrar para empezar otro relato.'
   copia.push(r)
  }
  hist=copia
  return (corregir?'Corregí la última frase. ':'')+'Según tu relato · memoria temporal\n'+hist.slice(inicio).map(visible).join('\n')
 }
 return {turno,borrar}
}
export function ensayo45(){
 const c=crearContexto45()
 const ejemplo=['/sentido45 Ana le entregó el mapa a Luis','¿Quién recibió el mapa?','Luego Luis se lo entregó a Sara','¿Quién fue la última en recibirlo?',
 '/comparar45 Ana entregó el mapa a Luis | Luis recibió el mapa de Ana','/comparar45 Ana entregó el mapa a Luis | Ana no entregó el mapa a Luis']
 return ['Demostración local. Relato ficticio y simulaciones sin puntos.',...ejemplo.map(f=>'X · '+f+'\nFRANKY · '+c.turno(f)),compararCriterios45(aprender45())].join('\n\n')
}
