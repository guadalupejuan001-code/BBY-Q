// Lector de texto para Node, también en Termux. La obtención de páginas
// corresponde a fuentes65. Este servidor solo muestra copias ya extraídas.
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {pagina61} from './red61.mjs'
import {descargar65} from './fuentes65.mjs'
import {escritorio65} from './navegador65.mjs'
import {panel65} from './panel65.mjs'

const codigos={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
const escapar=s=>s.replace(/[&<>"']/g,c=>codigos[c])
const cabeceras={
 'Content-Type':'text/html; charset=utf-8',
 'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
 'Referrer-Policy':'no-referrer','Cache-Control':'no-store',
 'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
 'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Resource-Policy':'same-origin',
 'X-DNS-Prefetch-Control':'off','Connection':'close'
}
const inicio='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
const espera=inicio+'<meta http-equiv="refresh" content="2"><title>FRANKY · Lector</title><p>Esperando la primera lectura de FRANKY…</p></html>'

function copia(id,p){
 // Ni el HTML ni los recursos de la página original se envían al navegador.
 return inicio+'<title>'+escapar(p.titulo)+'</title>'+
  '<style>body{font:18px/1.65 system-ui,sans-serif;color:#162c35;background:#f9faf6;margin:0 auto;padding:28px 6vw 80px;max-width:68ch;overflow-wrap:anywhere}nav{display:flex;justify-content:space-between;border-bottom:1px solid #c6d9d2;padding-bottom:12px}nav,a,small{color:#11635b;font-weight:600;font-size:.87rem}h1{font-size:clamp(1.6rem,5vw,2.7rem);line-height:1.16;margin-bottom:.4em}aside{font-size:.9rem;color:#425967;margin:1em 0 2em}</style>'+
  '<nav><a href="../">← Volver al panel</a><span>FRANKY · '+escapar(id)+'</span></nav>'+
  '<main><h1>'+escapar(p.titulo)+'</h1><small>'+escapar(p.url)+'</small>'+
  '<aside>Extracto de texto de una fuente externa. Puede estar incompleto. FRANKY no ha verificado todas sus afirmaciones.</aside>'+
  (p.bloques.map(b=>'<p>'+escapar(b)+'</p>').join('')||'<p>Sin texto estático legible.</p>')+
  '</main></html>'
}

function mostrar(direccion){
 // El único argumento proviene del servidor local, nunca de una fuente.
 // En un entorno sin escritorio sigue siendo posible copiar la dirección.
 const app=process.platform==='android'||process.env.TERMUX_VERSION||process.env.PREFIX?.includes('com.termux')?
  'termux-open-url':process.platform==='darwin'?'open':'xdg-open'
 try{
  const proceso=spawn(app,[direccion],{stdio:'ignore',shell:false})
  proceso.on('error',()=>{})
  proceso.unref()
 }catch{}
}

async function servidor(vistas,avisar){
 const ruta='/'+randomBytes(24).toString('hex')+'/'
 let host='',panel=espera,cerrado=false
 const http=createServer({maxHeaderSize:8192,requestTimeout:7000,headersTimeout:5000},(req,res)=>{
  const enviar=(estado,html='')=>{
   res.writeHead(estado,cabeceras)
   res.end(req.method==='HEAD'?undefined:html)
  }
  // Comparar valores exactos. No aceptar rutas normalizadas, consulta,
  // cabeceras Host ambiguas ni peticiones desde otra página.
  if(cerrado||req.headers.host!==host||req.headersDistinct?.host?.length>1||
     ['cross-site','same-site'].includes(req.headers['sec-fetch-site']))return enviar(404)
  if(!['HEAD','GET'].includes(req.method)||req.headers['transfer-encoding']||Number(req.headers['content-length']||0)!==0)
   return enviar(405)
  if(req.url===ruta)return enviar(200,panel)
  if(req.url.startsWith(ruta+'pagina/')){
   const vista=vistas.get(req.url.slice(ruta.length+7))
   if(vista)return enviar(200,vista)
  }
  enviar(404)
 })
 http.maxConnections=16
 http.setTimeout(8000)
 await new Promise((ok,fallo)=>{
  http.once('error',fallo)
  http.listen(0,'127.0.0.1',()=>{http.removeListener('error',fallo);ok()})
 })
 host='127.0.0.1:'+http.address().port
 http.on('error',()=>{if(!cerrado)avisar()})
 http.on('close',()=>{if(!cerrado)avisar()})
 return {
  direccion:'http://'+host+ruta,
  actualizar(html){if(!cerrado)panel=html},
  async cerrar(){
   cerrado=true
   panel=''
   if(http.listening){
    const fin=once(http,'close')
    http.close()
    http.closeAllConnections?.()
    await fin
   }
  }
 }
}

export async function navegador65({visible=true,descargar=descargar65,alCerrar,panel=panel65,abrir=true}={}){
 const vistas=new Map()
 let local=null,numero=0,cerrado=false,ronda=''
 function cambiarRonda(n){
  if(n&&n!==ronda){
   vistas.clear()
   ronda=n
  }
 }
 // El lector local no necesita DISPLAY. La cola de cuatro descargas y las
 // cancelaciones son las mismas que en los otros motores de lectura.
 const generar=estado=>visible?panel(estado,{enVivo:true}):''
 const motor=await escritorio65({visible:false,descargar,alCerrar,panel:generar},async avisar=>{
  if(visible)local=await servidor(vistas,avisar)
  return {
   panel:'panel65',
   leer(_i,{html,url,tipo}){
    const datos=pagina61(html,url,tipo,'',true)
    if(datos.aviso.startsWith('Google pidió'))throw new Error(datos.aviso)
    return {titulo:datos.titulo||datos.encabezados[0],bloques:datos.bloques,
     enlaces:datos.enlaces.map(e=>({url:e.url,titulo:e.texto}))}
   },
   actualizar:html=>local?.actualizar(html),
   async cerrar(){cerrado=true;vistas.clear();await local?.cerrar()}
  }
 })
 const direccion=local?.direccion||''
 if(direccion&&abrir)mostrar(direccion)
 async function leer(url,{signal,id}={}){
  const clave=String(id??'P'+(++numero))
  if(!/^[A-Za-z0-9_-]{1,64}$/.test(clave))throw new Error('Identificador de lectura no válido.')
  const lote=/^R(\d+)P\d+$/.exec(clave)?.[1]
  if(!signal?.aborted)cambiarRonda(lote)
  const p=await motor.leer(url,{signal,id:clave})
  if(cerrado||signal?.aborted)throw new DOMException('La lectura fue cancelada.','AbortError')
  // Se conservan dos lotes de cuatro de esta ronda. Una respuesta tardía
  // de una ronda anterior no puede introducirse en el panel actual.
  if(local&&(!lote||lote===ronda)){
   vistas.delete(clave)
   vistas.set(clave,copia(clave,p))
   if(vistas.size>8)vistas.delete(vistas.keys().next().value)
  }
  return p
 }
 async function actualizar(estado){
  if(Number.isSafeInteger(estado?.numero))cambiarRonda(String(estado.numero))
  await motor.actualizar({...estado,vistasLocales:[...vistas.keys()]})
 }
 return {direccion,leer,actualizar,cerrar:motor.cerrar}
}
