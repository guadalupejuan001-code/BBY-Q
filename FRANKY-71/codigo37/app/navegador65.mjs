// Cuatro documentos de consulta y un panel local. La red pertenece a fuentes65.
// En una copia instalada, Playwright se puede instalar bajo $HOME/REVERSE.
import {createRequire} from 'node:module'
import {setMaxListeners} from 'node:events'
import {writeFile} from 'node:fs/promises'
import {url65} from './fuentes65.mjs'

const limpiar=s=>String(s??'').replace(/[\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/gu,' ').trim()
const cancelada=()=>new DOMException('La lectura fue cancelada.','AbortError')
const comprobar=signal=>{if(signal.aborted)throw signal.reason??cancelada()}

function pagina(url,datos){
 const bloques=[],enlaces=[],vistos=new Set([url])
 let n=0
 for(const s of datos.bloques??[]){
  const b=limpiar(s).slice(0,32768-n)
  if(!b)continue
  bloques.push(b); n+=b.length
  if(n>=32768||bloques.length>=512)break
 }
 for(const e of datos.enlaces??[]){
  try{
   const titulo=limpiar(e.titulo).slice(0,180)
   if(!titulo||!e.url||/[\s\\\p{Cc}\p{Cf}]/u.test(e.url))continue
   const destino=url65(new URL(e.url,url).href)
   if(vistos.has(destino))continue
   vistos.add(destino)
   enlaces.push({url:destino,titulo})
   if(enlaces.length===48)break
  }catch{} // Destino ajeno al conjunto de lectura permitido.
 }
 return {url,titulo:limpiar(datos.titulo).slice(0,220)||bloques[0]?.slice(0,160)||url,
  texto:bloques.join('\n'),bloques,enlaces}
}

function carrera(p,signal){
 if(signal.aborted){Promise.resolve(p).catch(()=>{});return Promise.reject(signal.reason??cancelada())}
 return new Promise((resolve,reject)=>{
  const abortar=()=>reject(signal.reason??cancelada())
  signal.addEventListener('abort',abortar,{once:true})
  Promise.resolve(p).then(resolve,reject).finally(()=>signal.removeEventListener('abort',abortar))
 })
}

// El mismo reparto de pestañas para Chromium y el lector Qt. Los cuatro turnos
// incluyen el tiempo de descarga. Una operación cancelada no libera su pestaña
// hasta que termine el render ya iniciado.
export async function escritorio65(opciones,iniciar){
 const {descargar,alCerrar,visible=true}=opciones
 if(typeof descargar!=='function')throw new Error('Falta el transporte de lectura de FRANKY.')
 if(visible&&process.platform==='linux'&&!process.env.DISPLAY&&!process.env.WAYLAND_DISPLAY)
  throw new Error('No hay pantalla gráfica. Abre el escritorio o selecciona explícitamente el modo sin ventana.')
 const libres=[0,1,2,3],cola=[],cierre=new AbortController()
 setMaxListeners(0,cierre.signal)
 let motor=null,fin,actualizacion=Promise.resolve()
 const avisar=()=>{
  if(!cierre.signal.aborted){
   cerrar().catch(()=>{})
   Promise.resolve().then(()=>alCerrar?.()).catch(()=>{})
  }
 }
 motor=await iniciar(avisar)
 if(cierre.signal.aborted){await motor.cerrar();throw new Error('Se cerró la ventana al iniciar.')}
 function cerrar(){
  if(!fin){
   cierre.abort(cancelada())
   fin=Promise.resolve().then(()=>motor?.cerrar())
  }
  return fin
 }
 function liberar(i){
  const proximo=cola.shift()
  if(proximo)proximo(i)
  else libres.push(i)
 }
 async function reservar(signal){
  comprobar(signal)
  if(libres.length)return libres.shift()
  return new Promise((resolve,reject)=>{
   const cancelar=()=>{
    const i=cola.indexOf(recibir)
    if(i>=0)cola.splice(i,1)
    reject(signal.reason??cancelada())
   }
   const recibir=i=>{signal.removeEventListener('abort',cancelar);resolve(i)}
   signal.addEventListener('abort',cancelar,{once:true})
   cola.push(recibir)
  })
 }
 async function leer(url,{signal,id}={}){
  comprobar(cierre.signal)
  const t=new AbortController()
  const cortar=()=>t.abort(cancelada())
  if(signal?.aborted)cortar()
  else signal?.addEventListener('abort',cortar,{once:true})
  cierre.signal.addEventListener('abort',cortar,{once:true})
  let i,trabajo
  try{
   const inicial=url65(url)
   i=await reservar(t.signal)
   comprobar(t.signal)
   const d=await carrera(descargar(inicial,{signal:t.signal}),t.signal)
   comprobar(t.signal)
   const final=url65(d.url),tipo=String(d.tipo??'text/html').toLowerCase().split(';')[0].trim()
   if(!['text/html','application/xhtml+xml','text/plain','text/markdown'].includes(tipo)||
     typeof d.html!=='string'||Buffer.byteLength(d.html)>5*1024*1024)
    throw new Error('La fuente no contiene un documento de lectura admitido.')
   trabajo=motor.leer(i,{html:d.html,url:final,tipo,id},t.signal)
   const datos=await carrera(trabajo,t.signal)
   comprobar(t.signal)
   return pagina(final,datos)
  }finally{
   signal?.removeEventListener('abort',cortar)
   cierre.signal.removeEventListener('abort',cortar)
   if(i!==undefined){
    if(trabajo)Promise.resolve(trabajo).then(()=>liberar(i),()=>liberar(i))
    else liberar(i)
   }
  }
 }
 function actualizar(estado){
  const tarea=actualizacion.then(async()=>{
   comprobar(cierre.signal)
   const generador=opciones.panel??(await import('./panel65.mjs'))[motor.panel]
   const html=generador(estado)
   comprobar(cierre.signal)
   await carrera(motor.actualizar(html),cierre.signal)
  })
  actualizacion=tarea.catch(()=>{})
  return tarea
 }
 async function captura(ruta){
  await actualizacion
  comprobar(cierre.signal)
  const png=await carrera(motor.captura(),cierre.signal)
  if(ruta)await writeFile(ruta,png,{mode:0o600,flag:'wx'})
  return png
 }
 return {leer,cerrar,actualizar,captura}
}

// Se ejecuta desde la automatización sobre el documento representado. El sitio
// no puede ejecutar scripts, abrir otras páginas ni resolver sus propios enlaces.
function leerDOM(){
 const excluir='head,script,style,noscript,template,nav,aside,footer,form,button,select,dialog,iframe,object,svg,canvas,[hidden],[inert],[aria-hidden="true" i],[role="navigation"],[role="contentinfo"],[role="menu"],[role="banner"]'
 const procesados=new WeakMap()
 const visible=el=>{
  if(!el)return true
  if(procesados.has(el))return procesados.get(el)
  const s=getComputedStyle(el)
  const ok=!el.matches(excluir)&&s.display!=='none'&&s.visibility==='visible'&&
   s.contentVisibility!=='hidden'&&Number(s.opacity)>0&&visible(el.parentElement)
  procesados.set(el,ok)
  return ok
 }
 const principales=selector=>Array.from(document.querySelectorAll(selector)).filter(visible)
 let raices=principales('main,[role="main"]')
 if(!raices.length)raices=principales('article')
 if(!raices.length&&document.body)raices=[document.body]
 const bloques=[],enlaces=[],vistos=new Set()
 let partes=[],largo=0,nodos=0
 function fin(){
  if(partes.length){
   const texto=partes.join('').replace(/\s+/g,' ').trim()
   if(texto)bloques.push(texto)
   partes=[]
  }
 }
 for(const raiz of raices){
  const w=document.createTreeWalker(raiz,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT)
  let bloque=null
  for(let el=w.nextNode();el&&largo<75000&&++nodos<=65000;el=w.nextNode()){
   if(vistos.has(el))continue
   vistos.add(el)
   if(el.nodeType===Node.ELEMENT_NODE){
    if(!visible(el))continue
    if(el.tagName==='BR')fin()
    if(enlaces.length<200&&el.matches('a[href]:not([download])')){
     const titulo=el.innerText.trim()
     if(titulo)enlaces.push({url:el.getAttribute('href').trim().slice(0,2049),titulo:titulo.slice(0,180)})
    }
    continue
   }
   const p=el.parentElement
   if(!p||!visible(p)||getComputedStyle(p).fontSize==='0px')continue
   const b=p.closest('p,div,li,dd,dt,th,td,pre,blockquote,h1,h2,h3,h4,h5,h6,figcaption,main,article,section')
   if(b!==bloque){fin();bloque=b}
   const s=el.textContent.slice(0,75000-largo)
   largo+=s.length
   if(b?.tagName==='PRE'){
    for(const linea of s.split(/\r?\n/)){partes.push(linea);fin()}
   }else partes.push(s)
  }
  fin()
 }
 return {titulo:document.title,bloques,enlaces}
}

const CSP="sandbox; default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
const panelURL='https://panel-franky.invalid/'
function opcionesChromium(){
 try{return createRequire(import.meta.url)('playwright').chromium}
 catch{throw new Error('Falta Playwright para Node. Instálalo en la carpeta de FRANKY o elige otro lector.')}
}

export async function navegador65(opciones={}){
 return escritorio65(opciones,async avisar=>{
  const {visible=true,chromium=opcionesChromium(),ejecutable=process.env.FRANKY_CHROMIUM}=opciones
  let browser
  try{
   browser=await chromium.launch({headless:!visible,chromiumSandbox:true,timeout:18000,
    ...(ejecutable?{executablePath:ejecutable}:{}),
    args:['--disable-background-networking','--disable-sync','--disable-component-update','--host-resolver-rules=MAP * ~NOTFOUND']})
  }catch{throw new Error('No pude iniciar Chromium aislado. Comprueba el binario de Playwright, la pantalla elegida y la compatibilidad del sandbox de Chromium.')}
  try{
   const contexto=await browser.newContext({acceptDownloads:false,serviceWorkers:'block',
    offline:true,javaScriptEnabled:false,viewport:{width:1360,height:920},locale:'es-MX'})
   const autorizadas=new WeakMap(),fuentes=[]
   contexto.setDefaultTimeout(9000)
   // Una copia inyectada por cada navegación de nivel superior. Las rutas
   // secundarias se abortan aun cuando el recurso sea del mismo dominio.
   await contexto.route('**/*',async route=>{
    try{
     const r=route.request(),f=r.frame(),p=f.page(),c=autorizadas.get(p)
     if(!c||r.method()!=='GET'||!r.isNavigationRequest()||r.resourceType()!=='document'||
        f!==p.mainFrame()||r.url()!==c.url)return await route.abort()
     autorizadas.delete(p)
     await route.fulfill({status:200,contentType:(c.plano?'text/plain':'text/html')+'; charset=utf-8',
      headers:{'content-security-policy':CSP,'cache-control':'no-store','referrer-policy':'no-referrer',
       'x-content-type-options':'nosniff','x-dns-prefetch-control':'off'},body:c.html})
    }catch{await route.abort().catch(()=>{})}
   })
   const panel=await contexto.newPage()
   async function abrir(p,c){
    autorizadas.set(p,c)
    try{
     const r=await p.goto(c.url,{waitUntil:'domcontentloaded',timeout:9000})
     if(!r||!r.ok()||p.url()!==c.url||autorizadas.has(p))throw new Error('No pude abrir la copia local de la fuente.')
    }finally{autorizadas.delete(p)}
   }
   const actualizar=html=>abrir(panel,{url:panelURL,html})
   await actualizar('<!doctype html><meta charset="utf-8"><title>FRANKY 70</title><h1>Preparando lecturas…</h1>')
   panel.once('close',avisar)
   browser.once('disconnected',avisar)
   async function leer(i,{url,html,tipo},signal){
    const previa=fuentes[i]
    if(previa&&!previa.isClosed())await previa.close()
    comprobar(signal)
    const p=fuentes[i]=await contexto.newPage()
    const detener=()=>p.close().catch(()=>{})
    signal.addEventListener('abort',detener,{once:true})
    let reloj
    try{
     comprobar(signal)
     await panel.bringToFront()
     await abrir(p,{url,html,plano:tipo.startsWith('text/')&&tipo!=='text/html'})
     const limite=new Promise((_,reject)=>{
      reloj=setTimeout(()=>reject(new Error('Se agotó el tiempo de representación de la fuente.')),9000)
     })
     return await Promise.race([p.evaluate(leerDOM),limite])
    }catch(err){detener();throw err}
    finally{clearTimeout(reloj);signal.removeEventListener('abort',detener)}
   }
   return {leer,actualizar,panel:'panel65',cerrar:()=>browser.close(),
    captura:()=>panel.screenshot({type:'png',fullPage:true,animations:'disabled'})}
  }catch(err){await browser.close().catch(()=>{});throw err}
 })
}

