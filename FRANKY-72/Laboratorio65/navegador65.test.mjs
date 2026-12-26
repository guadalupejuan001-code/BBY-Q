import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {setTimeout as pausa} from 'node:timers/promises'
import {navegador65 as qt} from '../codigo37/app/qt65.mjs'
import {navegador65 as chromium,escritorio65} from '../codigo37/app/navegador65.mjs'

const pagina=i=>'https://example.org/articulo/'+i
const documento=i=>({url:pagina(i),tipo:'text/html',html:'<!doctype html><html lang="es"><head><title>Tema '+i+
 '</title><base href="https://example.com/"><meta name="author" content="omitido"></head>'+
 '<body><nav><a href="/navegacion">Ir a portada</a></nav><main><h1>Visión y tiempo</h1>'+
 '<p hidden>Oculto A</p><p aria-hidden="true">Oculto B</p><p style="display: none">Oculto C</p>'+
 '<script>document.title="incorrecto"</script><p>Fragmento '+i+' con <strong>puntuación</strong>.</p>'+
 '<p><a href="../siguiente#uno">Otro documento</a> <a href="/siguiente#dos">repetido</a></p>'+
 '<aside>Texto lateral</aside><a href="javascript:void(0)">No ejecutar</a><a href="http://example.org/otro">HTTP</a>'+
 '<a href="https://127.0.0.1/">Local</a><a href="https://example.org/login">Acción</a>'+
 '<form action="/ejemplo">Formulario</form><img src="/ignorar.png"></main><footer>Pie</footer></body></html>'})
const panel=x=>'<html><body><h1>Investigación número '+x+'</h1></body></html>'
const abortado={name:'AbortError'}

test('una reserva cancelada no pierde una pestaña, se liberan cuatro turnos',async()=>{
 let activas=0,pico=0,avisos=0,cerrarVentana,paradas=0
 const liberar=[],huecos=[]
 const descargar=url=>new Promise(res=>{
  if(++activas>pico)pico=activas
  liberar.push(()=>{activas--;res(documento(url.split('/').at(-1)))})
 })
 const b=await escritorio65({visible:false,descargar,alCerrar:()=>avisos++},async avisar=>{
  cerrarVentana=avisar
  return {leer(i,{url}){huecos.push(i);return {titulo:url,bloques:['Texto del artículo']}},cerrar(){paradas++}}
 })
 const a=Array.from({length:9},()=>new AbortController())
 const pendientes=a.map((c,i)=>b.leer(pagina(i),{signal:c.signal}))
 await pausa(0)
 assert.equal(liberar.length,4)
 const fallo=assert.rejects(pendientes[4],abortado)
 a[4].abort()
 liberar.splice(0).forEach(f=>f())
 await fallo
 await pausa(0)
 assert.equal(liberar.length,4)
 liberar.splice(0).forEach(f=>f())
 assert.equal((await Promise.allSettled(pendientes)).filter(r=>r.status==='fulfilled').length,8)
 assert.equal(pico,4)
 assert.deepEqual([...new Set(huecos)].sort(),[0,1,2,3])
 const ultimas=[10,11,12,13,14].map(i=>assert.rejects(b.leer(pagina(i)),abortado))
 await pausa(0)
 cerrarVentana();cerrarVentana()
 await Promise.all(ultimas)
 await b.cerrar()
 assert.deepEqual([avisos,paradas],[1,1])
 await assert.rejects(b.leer(pagina(15)),abortado)
})

test('un documento ajeno al transporte nunca llega a la vista',async()=>{
 let llegaron=0,consultas=0
 const b=await escritorio65({visible:false,descargar:async url=>{
  consultas++
  return url.endsWith('1')?{...documento(1),url:'http://example.org/'}:
    url.endsWith('2')?{...documento(2),tipo:'image/jpeg'}:
    {...documento(3),html:Buffer.alloc(1)}
 }},()=>({leer(){llegaron++},cerrar(){}}))
 for(const u of ['https://localhost/',pagina(1),pagina(2),pagina(3)])await assert.rejects(b.leer(u))
 assert.equal(llegaron,0);assert.equal(consultas,3)
 await b.cerrar()
})

test('el modo visible no se transforma silenciosamente en modo sin ventana',
 {skip:process.platform!=='linux'||!!process.env.DISPLAY||!!process.env.WAYLAND_DISPLAY},async()=>{
 await assert.rejects(chromium({descargar:async()=>documento(1)}),/pantalla/)
 await assert.rejects(qt({descargar:async()=>documento(1)}),/pantalla/)
})

async function ensayar(b,t){
 t.after(()=>b.cerrar())
 const dir=await mkdtemp(join(tmpdir(),'lector65-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 await b.actualizar(1)
 const leidos=await Promise.all(Array.from({length:8},(_,i)=>b.leer(pagina(i))))
 for(const [i,r] of leidos.entries()){
  assert.equal(r.url,pagina(i))
  assert.equal(r.titulo,'Tema '+i)
  assert.match(r.texto,new RegExp('Fragmento '+i+' con puntuación\\.'))
  assert.ok(r.bloques.includes('Visión y tiempo'))
  assert.doesNotMatch(r.texto,/portada|Oculto|incorrecto|lateral|Pie|Formulario/)
  assert.deepEqual(r.enlaces,[{url:'https://example.org/siguiente',titulo:'Otro documento'}])
 }
 const p=await b.leer(pagina('texto'))
 assert.match(p.texto,/literal <p>ejemplo<\/p>/)
 const f=join(dir,'captura.png')
 await b.actualizar(2)
 const foto=await b.captura(f)
 assert.equal(foto.toString('hex',0,8),'89504e470d0a1a0a')
 assert.deepEqual(await readFile(f),foto)
 await assert.rejects(b.captura(f),{code:'EEXIST'})
 await b.cerrar()
 await assert.rejects(b.actualizar(3),abortado)
}
const descargar=async url=>{
 const i=url.split('/').at(-1)
 return i==='texto'?{url,tipo:'text/plain',html:'literal <p>ejemplo</p>'}:documento(i)
}
const opciones={visible:false,descargar,panel}
test('Qt real en memoria, fuentes inyectadas, lectura de pestañas y captura PNG',{timeout:25000},async t=>{
 const prueba=spawnSync(process.env.FRANKY_PYTHON_QT||'/usr/bin/python3',['-I','-B','-c','import PyQt5.QtWidgets'],{timeout:4000})
 if(prueba.status!==0)return t.skip('No se encuentra PyQt5.')
 await ensayar(await qt(opciones),t)
})
test('Chromium real y descargador inyectado, sin acceso a fuentes externas',{timeout:45000},async t=>{
 let b
 try{b=await chromium(opciones)}catch(e){
  if(!process.env.FRANKY_CHROMIUM&&/No pude iniciar Chromium aislado|Falta Playwright/.test(e.message))return t.skip(e.message)
  throw e
 }
 await ensayar(b,t)
})

test('doble de Playwright comprueba autorizaciones de un solo uso y aislamiento de documentos',async()=>{
 const vistas=new Set(),lecturas=[]
 let maximo=0,ruta,config,inicio,cierres=0
 const browser=new EventEmitter()
 class P extends EventEmitter{
  constructor(){super();vistas.add(this);maximo=Math.max(maximo,vistas.size)}
  isClosed(){return !vistas.has(this)}
  async close(){vistas.delete(this);this.emit('close')}
  async bringToFront(){}
  mainFrame(){return this}
  page(){return this}
  url(){return this.urlActual}
  async goto(url){
   this.urlActual=url
   const leidas=[]
   const simular=async (metodo,u,tipo)=>ruta({
    request:()=>({frame:()=>this,method:()=>metodo,isNavigationRequest:()=>tipo==='document',resourceType:()=>tipo,url:()=>u}),
    abort:async()=>leidas.push('denegada'),fulfill:async d=>leidas.push(d)
   })
   await simular('POST',url,'document')
   await simular('GET',url+'/otra','document')
   await simular('GET',url,'image')
   await simular('GET',url,'document')
   await simular('GET',url,'document')
   lecturas.push(leidas)
   return {ok:()=>true}
  }
  async evaluate(){return {bloques:['Resultado del doble']}}
 }
 browser.newContext=async opciones=>{
  config=opciones
  return {newPage:async()=>new P(),setDefaultTimeout(){},route:async(_,m)=>{ruta=m}}
 }
 browser.close=async()=>{cierres++;browser.emit('disconnected')}
 const b=await chromium({...opciones,chromium:{launch:async o=>{inicio=o;return browser}}})
 await b.actualizar(5)
 await Promise.all(Array.from({length:7},(_,i)=>b.leer(pagina(i))))
 assert.equal(maximo,5)
 assert.equal(inicio.chromiumSandbox,true);assert.equal(inicio.headless,true)
 assert.equal(config.offline,true);assert.equal(config.javaScriptEnabled,false)
 assert.equal(config.serviceWorkers,'block');assert.equal(config.acceptDownloads,false)
 assert.equal(lecturas.length,9)
 for(const r of lecturas){
  assert.equal(r.length,5)
  assert.deepEqual(r.filter(x=>x==='denegada'),Array(4).fill('denegada'))
  assert.equal(r[3].status,200)
  assert.match(r[3].headers['content-security-policy'],/script-src 'none'/)
 }
 await b.cerrar();assert.equal(cierres,1)
})

