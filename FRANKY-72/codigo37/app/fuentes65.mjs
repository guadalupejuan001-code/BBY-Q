// Las páginas públicas son datos sin autoridad. Este módulo no abre pestañas,
// ejecuta JavaScript, envía formularios ni comparte una sesión del navegador.
// El consumidor de html debe aislar también la representación de la página.
import {abrirDirecto61,pagina61,validarURL61} from './red61.mjs'

const MAX=2*1024*1024, PLAZO=12000
const saltos=new Set([301,302,303,307,308])
const tipos=new Set(['text/html','application/xhtml+xml','text/plain','text/markdown'])
const controles=/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const restringida=/(?:^|[\/_.-])(?:oauth2?|oauth2callback|login|logout|sign[-_]?(?:in|out|up)|register|password|reset|unsubscribe|subscribe|delete|remove|confirm|activate|checkout|purchase|follow|unfollow|share|postreply|reply|send|submit|upload|like|retweet|repost|vote|admin|wp-admin|wp-login|accounts?|profile-edit|forms?|session|tokens?|auth|authorize|signin|consent|captcha|intent|compose|formularios?|enviar|suscribir|publicar|borrar|eliminar|iniciar-sesion|cerrar-sesion)(?:$|[\/_.;=-])/i
const clavePrivada=/^(?:accesskey|auth|authorization|oauth|oauth2|password|passwd|pwd|pass|key|apikey|api|secret|credential|token|refreshtoken|accesstoken|idtoken|authtoken|jwt|csrf|xsrf|nonce|state|code|cookie|session(?:id)?|sid|jsessionid|phpsessid|signature|sig|clientsecret|action|do|cmd|method|form|submit|send|delete|logout|unsubscribe|install|post|comment|reply|like|vote|follow|redirect|redirecturi|redirecturl|returnurl|callback|destination|email|phone|user|username|authuser|passwordreset|authkey|ticket|authcode)$/
const secreto=/(?:\b(?:access[ _-]?)?token|\bclave|\bpass(?:word)?|\bsecret|\bapi[ _-]?key|\bbearer|\bsession(?:id)?)\s*[:=]/i
const opaca=/(?:^|[\s/&=])(?:bearer\s|eyJ[\w-]{8,}\.[\w-]{6,}\.|(?:sk[-_]|gh[pousr]_|xox[baprs]-)[\w-]{10,}|[a-f\d]{32,})(?:[\w.-]*)(?:$|[\s/&])/i
class Lectura extends Error {}
function fallo(texto){throw new Lectura(texto)}
const rechazo='Necesito una URL pública HTTPS de lectura, sin credenciales, claves ni acciones.'
function validar(raw,base){
 try{
  if(typeof raw!=='string'||!raw||raw.length>2048||/\s/u.test(raw)||(!base&&!/^https:\/\/[^/]/i.test(raw))||/^(?:https:)?\/\/[^/;?#]*@/i.test(raw))fallo(rechazo)
  const u=validarURL61(raw,base)
  if(u.protocol!=='https:'||u.href.length>2048||/^(?:accounts?|oauth|auth|login|signin|forms?|consent|captcha)\./i.test(u.hostname))fallo(rechazo)
  // No aceptar separadores o controles disfrazados en segmentos de ruta.
  const ruta=decodeURIComponent(u.pathname)
  if(/%(?:25|2f|5c|3f|23)/i.test(u.pathname)||controles.test(ruta)||restringida.test(ruta)||secreto.test(ruta)||opaca.test(ruta)||/[;=\\]/.test(ruta))fallo(rechazo)
  if(u.search.length>1024)fallo(rechazo)
  let n=0
  for(const [k,v] of u.searchParams){
   const clave=k.toLowerCase().replace(/[^a-z0-9]/g,'')
   if(++n>20||!clave||clave.length>64||clavePrivada.test(clave)||/^(?:xamz|xgoog|xms|oauth|csrf|xsrf)/.test(clave)||/(?:password|secret|signature|token|apikey)$/.test(clave)||
      controles.test(k+v)||secreto.test(v)||opaca.test(v)||/[%;=\\]/.test(k)||
      /[;\\]|:\/\/|^\s*\/\/|&[^&]*=|%[\da-f]{2}/i.test(v))fallo(rechazo)
  }
  return u
 }catch{fallo(rechazo)}
}
export const url65=url=>validar(url).href

// Un plazo global cubre DNS, cada salto y lectura del cuerpo. Si el resolver
// responde tarde, abrirDirecto61 comprueba la cancelación antes del envío.
async function conPlazo(signal,tiempo,operar){
 const control=new AbortController()
 const ms=Number.isSafeInteger(tiempo)&&tiempo>0?Math.min(tiempo,PLAZO):PLAZO
 let reloj,detener
 if(signal?.aborted)fallo('Consulta cancelada.')
 const cancelacion=new Promise((_,reject)=>{
  detener=()=>{
   reject(new Lectura(signal?.aborted?'Consulta cancelada.':'Se agotó el tiempo de lectura.'))
   control.abort()
  }
  reloj=setTimeout(detener,ms)
  signal?.addEventListener('abort',detener,{once:true})
 })
 try{
  return await Promise.race([operar(control.signal),cancelacion])
 }catch(e){
  if(e instanceof Lectura)throw e
  fallo('No pude completar la lectura pública por HTTPS.')
 }finally{
  clearTimeout(reloj)
  signal?.removeEventListener('abort',detener)
 }
}
function decodificar(datos,cabecera){
 if(!datos.length||datos.includes(0))fallo('El documento está vacío o contiene datos binarios.')
 const cod=(cabecera.match(/\bcharset\s*=\s*["']?([\w.-]+)/i)?.[1]||'utf-8').toLowerCase()
 if(!/^(?:utf-?8|us-ascii|ascii|iso-8859-1|windows-1252|latin1)$/.test(cod))fallo('Codificación no admitida.')
 try{return new TextDecoder(cod,{fatal:true}).decode(datos)}
 catch{fallo('No pude decodificar el texto de la fuente.')}
}
async function cuerpo(res,signal){
 const h=res.headers
 if(h['content-encoding']&&h['content-encoding'].trim().toLowerCase()!=='identity')fallo('El servidor no entregó una copia sin compresión.')
 const cabecera=h['content-type']||'',tipo=cabecera.split(';',1)[0].trim().toLowerCase()
 if(!tipos.has(tipo))fallo('Solo leo HTML, texto o Markdown.')
 const declarado=h['content-length']
 if(declarado!=null&&(!/^\d+$/.test(declarado)||Number(declarado)>MAX))fallo('El documento excede el límite de 2 MiB o su longitud es inválida.')
 const datos=Buffer.alloc(declarado==null?MAX:Number(declarado))
 let bytes=0
 const parar=()=>res.destroy?.()
 signal.addEventListener('abort',parar,{once:true})
 try{
  for await(const dato of res){
   if(signal.aborted)fallo('Consulta cancelada.')
   const bloque=Buffer.isBuffer(dato)?dato:Buffer.from(dato)
   if(bytes+bloque.length>datos.length)fallo('El documento excede el límite de 2 MiB o el tamaño declarado.')
   bloque.copy(datos,bytes)
   bytes+=bloque.length
  }
 }finally{signal.removeEventListener('abort',parar)}
 if(signal.aborted)fallo('Consulta cancelada.')
 if(res.complete===false||declarado!=null&&bytes!==Number(declarado))fallo('La descarga quedó incompleta.')
 return {html:decodificar(datos.subarray(0,bytes),cabecera),tipo}
}

// Inyección de un transporte en memoria para pruebas. En uso normal la IP
// pública se comprueba y fija de nuevo para cada salto. No se envían cookies.
export async function descargar65(url,{signal,abrir=abrirDirecto61,tiempo}={}){
 let u=validar(url)
 return conPlazo(signal,tiempo,async senal=>{
  const visitadas=new Set()
  // Una consulta escrita por X debe permanecer en el dominio de su buscador.
  const motor=motores.find(([host])=>delSitio(u.hostname,host))?.[0]
  for(;;){
   if(senal.aborted)fallo('Consulta cancelada.')
   if(visitadas.size>=4||visitadas.has(u.href))fallo('Redirección repetida o excesiva.')
   visitadas.add(u.href)
   const res=await abrir(u,senal)
   try{
    if(senal.aborted)fallo('Consulta cancelada.')
    if(saltos.has(res.statusCode)){
     u=validar(res.headers.location,u)
     if(motor&&!delSitio(u.hostname,motor))fallo('El buscador intentó salir de su dominio durante la consulta.')
     continue
    }
    if(res.statusCode!==200){
     const codigo=Number.isInteger(res.statusCode)&&res.statusCode>=100&&res.statusCode<=599?res.statusCode:0
     fallo('La fuente no entregó un documento completo (HTTP '+codigo+').')
    }
    return {url:u.href,...await cuerpo(res,senal)}
   }finally{res.destroy?.()}
  }
 })
}

const motores=[
 ['duckduckgo.com','https://html.duckduckgo.com/html/'],
 ['bing.com','https://www.bing.com/search']
]
function delSitio(host,dominio){return host===dominio||host.endsWith('.'+dominio)}
function destino(raw,dominio){
 const u=new URL(raw)
 let direccion=raw
 if(delSitio(u.hostname,dominio)){
  if(dominio==='duckduckgo.com'&&u.pathname==='/l/'){
   direccion=u.searchParams.get('uddg')
  }else if(dominio==='bing.com'&&u.pathname==='/ck/a'){
   const v=u.searchParams.get('u')
   if(!/^a1[A-Za-z0-9_-]{8,2800}={0,2}$/.test(v??''))return null
   direccion=new TextDecoder('utf-8',{fatal:true}).decode(Buffer.from(v.slice(2),'base64url'))
  }else return null
 }
 const d=validar(direccion)
 if(motores.some(([host])=>delSitio(d.hostname,host)))return null
 return d.href
}
function enlaces(p,dominio){
 const origen=validar(p.url)
 if(!delSitio(origen.hostname,dominio)||!['text/html','application/xhtml+xml'].includes(p.tipo))fallo('El buscador no entregó su página de resultados.')
 const pagina=pagina61(p.html,origen.href,p.tipo)
 if(/captcha|unusual traffic|verifica que eres|robot check|just a moment|challenge/i.test(pagina.titulo)||
    /(?:anomaly-modal|challenge-form|challenge-running|g-recaptcha|h-captcha|cf-chl-|b_captcha)/i.test(p.html)||
    /(?:verify (?:that )?you are human|confirm this search was made by a human|comprueba que eres humano)/i.test(pagina.texto.slice(0,800)))
  fallo('El buscador solicitó una verificación. Detuve la búsqueda.')
 // Sólo títulos visibles de resultados. No seguir enlaces de navegación,
 // botones de anuncios, scripts ni los servicios de seguimiento del buscador.
 const titulos=new Set(pagina.encabezados)
 const salida=[],vistos=new Set()
 for(const link of pagina.enlaces){
  if(!link.texto||link.texto===link.url||!titulos.has(link.texto))continue
  let url
  try{url=destino(link.url,dominio)}catch{continue}
  if(!url||vistos.has(url))continue
  vistos.add(url)
  salida.push({url,titulo:link.texto.slice(0,180)})
  if(salida.length===12)break
 }
 return salida
}

// El único dato enviado al buscador es el tema seleccionado por el operador.
// Un resultado vacío admite una segunda fuente. Un bloqueo o desafío detiene
// la ronda. No se resuelven desafíos ni se reintenta con otra identidad.
export async function buscar65(tema,{signal,abrir,tiempo,descargar=descargar65}={}){
 if(typeof tema!=='string'||!tema.trim()||tema.length>180||controles.test(tema)||opaca.test(tema)||
   /(?:https?:|www\.|\S+@\S+)/i.test(tema)||secreto.test(tema))
  fallo('Usa un tema público breve, sin enlaces, cuentas ni claves.')
 return conPlazo(signal,tiempo,async senal=>{
  for(const [dominio,base] of motores){
   if(senal.aborted)fallo('Consulta cancelada.')
   const u=new URL(base)
   u.searchParams.set('q',tema.trim())
   const pagina=await descargar(url65(u.href),{signal:senal,abrir,tiempo})
   if(senal.aborted)fallo('Consulta cancelada.')
   const lista=enlaces(pagina,dominio)
   if(lista.length)return lista
  }
  return []
 })
}
