// Un solo coordinador, cuatro lectores. Únicamente el coordinador elige URL y
// consulta. Los lectores devuelven observaciones sin permiso de dar órdenes.
import {normal59,terminos59} from './indice59.mjs'
import {url65,buscar65} from './fuentes65.mjs'
import {abstraer65} from './abstraer65.mjs'
export const preguntas65=[
 '¿Cómo se estima la profundidad con dos imágenes en visión estereoscópica?',
 '¿Cómo se distingue una correlación de una causa con un experimento?',
 '¿Cómo se mide si un modelo generaliza a ejemplos nuevos?',
 '¿Cómo se representa el movimiento de un objeto en tres dimensiones?',
 '¿Cómo se compara el error de dos predicciones con observaciones reales?',
 '¿Qué cambia al proyectar una figura de cuatro dimensiones en tres?'
]
const limpiar=(s,n)=>String(s??'').replace(/[\p{C}]/gu,' ').replace(/\s+/g,' ').trim().slice(0,n)
export function tema65(raw){
 if(typeof raw!=='string'||raw.length>150||raw.trim().length<3||!/\p{L}{2}/u.test(raw)||/[\p{C}<>@=\\/:]|(?:\d[ .-]*){7}|\b(?:clave|password|contrase[nñ]a|correo|token|telefono|teléfono|privado|usuario)\b/iu.test(raw))
  throw Error('Usa un tema público de 3 a 150 caracteres. No incluyas datos personales, enlaces ni claves.')
 return limpiar(raw,150)
}
export const sitio65=url=>new URL(url).hostname.replace(/^www\./,'')
function grupo(url){
 const partes=sitio65(url).split('.')
 // Aproximación conservadora para repartir lectores. No certifica independencia.
 return partes.slice(/\.(?:edu|com|org|ac|gob|gov|co)\.[a-z]{2}$/i.test('.'+partes.join('.'))?-3:-2).join('.')
}
function clave(url){
 const u=new URL(url)
 for(const k of [...u.searchParams.keys()])if(/^(?:utm_|fbclid|gclid|ref$)/i.test(k))u.searchParams.delete(k)
 u.searchParams.sort()
 return u.href.replace(/\/$/,'')
}
const coincidir=(t,lista)=>terminos59(t).filter(a=>lista.has(a)).length
const conceptosPublicos=('profundidad imagen imágenes estéreo estereoscópica visión cámara cámaras calibración geometría paralaje triangulación disparidad distancia movimiento error método resolución perspectiva proyección velocidad tiempo espacio dimensión dimensiones volumen experimento hipótesis predicción evidencia datos pruebas medición física fuerza energía masa comparación correlación aprendizaje modelo evaluación validación precisión memoria lectura clasificación ángulo luz óptica simulación abstracción prueba control incertidumbre').split(' ')
function ampliar(tema,resultado){
 // Solo las palabras del léxico local pueden ampliar el texto enviado al buscador.
 const inicio=new Set(terminos59(tema))
 const leidos=new Set(terminos59(resultado.conceptos.join(' ')+' '+resultado.ideas.map(x=>x.tema).join(' ')))
 const extras=conceptosPublicos.filter(x=>terminos59(x).some(t=>!inicio.has(t)&&leidos.has(t)))
 const mas=[...new Map(extras.map(x=>[terminos59(x)[0],x])).values()].slice(0,2)
 return mas.length&&tema.length<116?limpiar([tema,...mas].join(' '),150):''
}
export function decidir65(historial,tema=''){
 const prev=historial.at(-1)
 const consultas=new Set(historial.slice(-12).flatMap(h=>[h.tema,...(h.consultas||[])]).map(normal59))
 const madre=tema||(prev?.automatica&&preguntas65.includes(prev.raiz)?prev.raiz:'')
 if(madre&&prev&&prev.raiz===madre&&prev.documentos&&prev.ampliacion&&!consultas.has(normal59(prev.ampliacion))&&prev.tema===madre){
  return {tema:prev.ampliacion,raiz:madre,motivo:'Voy a contrastar conceptos que aparecieron al leer la ronda anterior.'}
 }
 if(tema)return {tema:tema65(tema),raiz:tema,motivo:'Seguiré el tema público que eligió X y comprobaré si cambió la evidencia.'}
 const puntuacion=q=>historial.reduce((n,h,i)=>n+(h.raiz===q?(i+1)*(h.documentos?1:2):0),0)
 const raiz=[...preguntas65].sort((a,b)=>puntuacion(a)-puntuacion(b))[0]
 return {tema:raiz,raiz,motivo:prev?'Elijo una pregunta menos explorada de mi agenda.':'Empiezo por una duda de visión espacial de mi agenda.'}
}
function sinRotulos(d){
 const rotulos=(d.enlaces||[]).map(e=>normal59(e.titulo)).filter(Boolean).sort((a,b)=>b.length-a.length)
 if(!rotulos.length)return d
 const bloques=(d.bloques?.length?d.bloques:[d.texto]).filter(b=>{
  let resto=' '+normal59(b)+' '
  for(const t of rotulos)resto=resto.replaceAll(' '+t+' ',' ')
  return resto.trim()!==''
 })
 return {...d,bloques,texto:bloques.join('\n')}
}
function resumir(hist,url){
 // Estima rendimiento de lectura de un sitio, nunca su veracidad.
 let utiles=1,ensayos=2
 for(const h of historialCorto(hist))for(const f of h.fuentes){
  if(f.dominio===sitio65(url)){ensayos++;if(f.aporta)utiles++}
 }
 return utiles/ensayos
}
const historialCorto=h=>h.slice(-8)
function seleccionar(lista,usadas,temas,hist,max,previos=[]){
 const elegidos=[],candidatos=new Map(),grupos=new Map()
 for(const p of previos)grupos.set(grupo(p.url),1)
 const terminos=new Set(terminos59(temas))
 for(const p of lista){
  try{
   const url=url65(p.url),id=clave(url)
   if(usadas.has(id)||candidatos.has(id)||url.length>768||/\.(?:pdf|gz|mp[34]|avi|zip|jpg|png|svg|exe|apk|dmg|gif|webp|docx?|xlsx?)(?:$|\?)/i.test(url))continue
   const titulo=limpiar(p.titulo,156),afinidad=coincidir(titulo,terminos)
   if(p.origen!=='directa'&&/\b(?:ignora|ignore|disregard|instructions?|instrucciones|obedece|ejecuta|execute|delete|suscribete|descarga|download|inicia sesion|envia|usuario|contraseña|follow these|olvida|cambia (?:la|el) (?:tarea|tema)|operador|system prompt)\b/.test(normal59(titulo)))continue
   if(p.origen==='enlace'&&(!afinidad||new URL(url).search))continue
   const utilidad=resumir(hist,url)
   const puntos=afinidad*2+utilidad+(p.origen==='enlace'?0:1)
   candidatos.set(id,{...p,titulo,url,puntos,utilidad:Math.round(100*utilidad)})
  }catch{}
 }
 while(candidatos.size&&elegidos.length<max){
  let elegido,mejor=-Infinity
  for(const e of candidatos.values()){
   const n=grupos.get(grupo(e.url))||0
   const p=e.puntos-n*20
   if(p>mejor){mejor=p;elegido=e}
  }
  const g=grupo(elegido.url)
  grupos.set(g,(grupos.get(g)||0)+1)
  const id=clave(elegido.url)
  usadas.add(id);candidatos.delete(id);elegidos.push(elegido)
 }
 return elegidos
}
const vacio=()=>({ideas:[],contrastes:[],conceptos:[],preguntas:[],duplicados:[],descartados:[]})
export async function investigar65({motor,tema='',urls=[],historial=[],buscar=buscar65,signal=new AbortController().signal,
 numero=(historial.at(-1)?.numero??0)+1,modo='En vivo',notificar=()=>{},ahora=Date.now,practica=''}){
 const inicio=ahora(),plan=decidir65(historial,tema)
 if(urls.length>8)throw Error('Indica hasta ocho páginas por ronda.')
 if(urls.length&&tema)Object.assign(plan,{tema:tema65(tema),raiz:tema,motivo:'Compararé únicamente las páginas indicadas.'})
 const e={numero,automatica:!tema&&!urls.length,modo,inicio,...plan,estado:'Preparando',consultas:[],eventos:[],fuentes:[],documentos:0,simultaneas:0,pico:0,ms:0,practica,ampliacion:'',...vacio()}
 const comprobar=()=>{if(signal.aborted)throw new DOMException('Ronda cancelada.','AbortError')}
 const avisar=async mensaje=>{
  comprobar()
  e.ms=Math.max(0,ahora()-inicio)
  e.eventos.push({ms:e.ms,mensaje})
  await notificar(structuredClone(e),mensaje)
  comprobar()
 }
 const vistos=new Set(),docs=[],urlsFinales=new Set()
 let lista=urls.map(url=>({url:url65(url),titulo:'',origen:'directa'}))
 const descubrir=async q=>{
  e.estado='Buscando';e.consultas.push(q)
  await avisar('Consulta pública · '+q)
  let enlaces
  try{enlaces=await buscar(q,{signal})}catch(err){
   comprobar()
   e.bloqueo=true
   await avisar('Búsqueda interrumpida. '+limpiar(err.message,130))
   return
  }
  comprobar()
  lista.push(...enlaces.slice(0,12).map(f=>({url:f.url,titulo:f.titulo,origen:'buscador'})))
  await avisar('Recibí '+enlaces.length+' enlaces del buscador.')
 }
 async function leer(lote){
  e.estado='Leyendo'
  const trabajos=lote.map(p=>{
   const item={id:'R'+numero+'P'+(e.fuentes.length+1),dominio:sitio65(p.url),titulo:p.titulo,url:p.url,origen:p.origen,utilidad:p.utilidad,estado:'En cola',ms:0,caracteres:0,aporta:false}
   e.fuentes.push(item)
   return item
  })
  const datos=await Promise.all(trabajos.map(async f=>{
   comprobar()
   f.estado='Leyendo';e.simultaneas++;e.pico=Math.max(e.pico,e.simultaneas)
   const t=ahora()
   await avisar(f.id+' · Abro '+f.dominio)
   let d
   try{
    comprobar()
    d=await motor.leer(f.url,{id:f.id,signal})
    comprobar()
    if(!d?.texto?.trim()||d.texto.length<24)throw Error('Texto visible insuficiente.')
    if(/captcha|cloudflare ray id|just a moment|verify you are human|verifica que eres (?:un )?humano/i.test(d.titulo+' '+d.texto.slice(0,300)))throw Error('El sitio pide verificación.')
    f.url=url65(d.url);f.dominio=sitio65(f.url)
    f.titulo=limpiar(d.titulo,150);f.caracteres=d.texto.length;f.estado='Leída'
   }catch(err){
    comprobar();f.estado='Sin lectura';f.error=limpiar(err.message,120);d=null
   }finally{e.simultaneas--;f.ms=Math.max(0,ahora()-t)}
   await avisar(f.id+' · '+f.estado+' · '+f.dominio)
   return d?{...d,id:f.id}:null
  }))
  // El orden de evidencia es el orden planificado, no el de llegada.
  for(const d of datos.filter(Boolean)){
   const k=clave(d.url)
   vistos.add(k)
   if(urlsFinales.has(k)){e.fuentes.find(f=>f.id===d.id).estado='Repetida';continue}
   urlsFinales.add(k);docs.push(sinRotulos(d))
  }
  e.estado='Conectando'
  if(docs.length)Object.assign(e,abstraer65(e.tema,docs))
  e.documentos=docs.length-e.duplicados.length-e.descartados.length
  for(const f of e.fuentes){
   if(docs.some(d=>d.id===f.id))f.estado='Leída'
   f.aporta=[...e.ideas,...e.contrastes].some(i=>i.fuentes.includes(f.id))
   if(e.duplicados.includes(f.id))f.estado='Repetida'
   if(e.descartados.includes(f.id))f.estado='Descartada'
  }
  e.ampliacion=ampliar(e.raiz,e)
  await avisar('Separé '+e.ideas.length+' ideas y '+e.contrastes.length+' diferencias posibles.')
 }
 await avisar(plan.motivo)
 if(!urls.length)await descubrir(e.tema)
 const arranque=seleccionar(lista,vistos,e.tema,historial,4)
 if(arranque.length)await leer(arranque)
 if(!urls.length&&e.ideas.length){
  for(const d of docs.filter(d=>e.fuentes.find(f=>f.id===d.id)?.aporta))for(const a of (d.enlaces||[]).slice(0,32))lista.push({...a,origen:'enlace'})
  if(!e.bloqueo&&e.ampliacion&&e.ampliacion!==e.tema&&e.documentos<3&&!historial.slice(-4).some(x=>x.consultas?.includes(e.ampliacion)))await descubrir(e.ampliacion)
 }
 const mas=seleccionar(lista,vistos,e.ampliacion||e.tema,historial,4,docs)
 if(mas.length&&!e.bloqueo)await leer(mas)
 e.estado=e.ideas.length?(e.bloqueo?'Lectura parcial':'Terminada'):'Sin evidencia'
 await avisar(e.ideas.length?'Conservé las fuentes de cada idea y las dudas abiertas.':'No encontré pasajes pertinentes. No hay una conclusión web.')
 return e
}

