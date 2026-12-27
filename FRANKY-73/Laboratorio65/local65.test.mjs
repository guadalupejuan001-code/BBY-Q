import test from 'node:test'
import assert from 'node:assert/strict'
import {request} from 'node:http'
import {setTimeout as esperar} from 'node:timers/promises'
import {navegador65} from '../codigo37/app/local65.mjs'
import {pagina61} from '../codigo37/app/red61.mjs'

const base='https://example.org/ruta/'
const muestra='<html><head><title>Visi&oacute;n &amp; prueba</title></head><body>'+
 '<nav><a href="/menu">Menú</a></nav><header>Cabecera</header><aside>Noticias</aside>'+
 '<article><h1>Desplazamiento</h1><p>Compara\n dos <a href="imagenes">imágenes</a>.</p>'+
 '<script>document.write("ejecuto")</script><noscript>Respaldo</noscript>'+
 '<section hidden><section><a href="/oculto">Secreto</a></section></section>'+
 '<form><button>Enviar</button></form><span aria-hidden="True">No visible</span>'+
 '<div class="visor hidden">Secreto</div><div role="navigation">Opciones</div>'+
 '<div style="display : none!important">Oculto</div><p>La posición <b>cambió</b> 4 cm.</p>'+
 '<span><a href="imagenes#ancla">Otra sección</a> <a href="http://otro.org/">No HTTPS</a> '+
 '<a href="https://127.0.0.1/">Local</a> <a href="/login">Acceso</a></span>'+
 '</article><footer>Pie de página</footer></body></html>'
const leerEjemplo=async url=>({url,html:muestra,tipo:'text/html'})
const enPrueba=(t,config={})=>navegador65({visible:false,descargar:leerEjemplo,...config,abrir:false})
 .then(m=>{t.after(()=>m.cerrar());return m})

test('Sin servidor obtiene párrafos visibles y enlaces HTTPS de lectura sin cambiar la ruta 61',async t=>{
 const m=await enPrueba(t)
 assert.equal(m.direccion,'')
 const p=await m.leer(base)
 assert.equal(p.titulo,'Visión & prueba')
 assert.deepEqual(p.bloques.slice(0,3),['Desplazamiento','Compara dos imágenes.','La posición cambió 4 cm.'])
 assert.deepEqual(p.enlaces,[{url:base+'imagenes',titulo:'imágenes'}])
 assert.equal(p.texto,p.bloques.join('\n'))
 assert.doesNotMatch(p.texto,/Menú|Cabecera|Noticias|ejecuto|Respaldo|Secreto|Enviar|No visible|Opciones|Oculto|Pie de página/)
 const antes=pagina61(muestra,base)
 assert.match(antes.texto,/Cabecera/)
 assert.equal(antes.bloques,undefined)
 await m.actualizar({})
})
test('MIME de texto preserva líneas y trata marcas como texto',async t=>{
 const m=await enPrueba(t,{descargar:async url=>({url,tipo:'text/plain',html:'Dato 1\r\n\nDato 2\n<script>prueba</script>'})})
 const p=await m.leer(base)
 assert.deepEqual(p.bloques,['Dato 1','Dato 2','<script>prueba</script>'])
 assert.deepEqual(p.enlaces,[])
})
test('Exige URL e identificador válidos y vuelve a validar el destino final',async t=>{
 let n=0
 const m=await enPrueba(t,{descargar:async()=>{n++;return {url:'http://example.org/',html:'texto'}}})
 for(const url of ['http://example.org/','https://127.0.0.1/','https://example.org/login','https://example.org/?token=x']){
  await assert.rejects(m.leer(url))
 }
 await assert.rejects(m.leer(base,{id:'../prueba'}))
 assert.equal(n,0)
 await assert.rejects(m.leer(base))
 assert.equal(n,1)
})
test('Cuatro lecturas en paralelo. Las demás esperan y se liberan al terminar',async t=>{
 let vivas=0,pico=0,finales=0
 const m=await enPrueba(t,{descargar:async url=>{
  vivas++
  pico=Math.max(pico,vivas)
  try{await esperar(8);return {url,tipo:'text/html',html:'<p>'+url+'</p>'}}
  finally{vivas--;finales++}
 }})
 const solicitudes=Array.from({length:13},(_,i)=>m.leer(base+i))
 const resultados=await Promise.all(solicitudes)
 assert.equal(pico,4)
 assert.equal(finales,13)
 assert.equal(vivas,0)
 assert.deepEqual(resultados.map(x=>x.texto),Array.from({length:13},(_,i)=>base+i))
})
test('Cancela en cola y en curso aunque una descarga no responda',async t=>{
 let n=0,abortadas=0
 const m=await enPrueba(t,{descargar:(_,{signal})=>new Promise(()=>{n++;signal.addEventListener('abort',()=>abortadas++)})})
 const control=new AbortController()
 const lote=Array.from({length:4},()=>m.leer(base))
 const espera=m.leer(base,{signal:control.signal})
 const result=Promise.allSettled(lote)
 await esperar(0)
 control.abort()
 await assert.rejects(espera,{name:'AbortError'})
 assert.equal(n,4)
 await Promise.all([m.cerrar(),m.cerrar()])
 assert.ok((await result).every(r=>r.status==='rejected'&&r.reason.name==='AbortError'))
 assert.equal(abortadas,4)
 await assert.rejects(m.leer(base),{name:'AbortError'})
 await assert.rejects(m.actualizar({}),{name:'AbortError'})
})
test('Acota texto, enlaces y cantidad de bloques',async t=>{
 const m=await enPrueba(t,{descargar:async url=>({url,html:url===base?
  '<p>'+'x'.repeat(50000)+'</p>':
  '<p>Texto.</p>'.repeat(600)+Array.from({length:70},(_,i)=>'<a href="/doc'+i+'">doc</a>').join('')})})
 assert.equal((await m.leer(base)).texto.length,32768)
 const muchos=await m.leer(base+'otros')
 assert.equal(muchos.bloques.length,512)
 assert.equal(muchos.enlaces.length,48)
})

function pagina(url,opciones={}){
 return new Promise((ok,fallo)=>{
  const r=request(url,{agent:false,...opciones},res=>{
   let html=''
   res.setEncoding('utf8')
   res.on('error',fallo)
   res.on('data',trozo=>{html+=trozo})
   res.on('end',()=>ok({estado:res.statusCode,cabeceras:res.headers,html}))
  })
  r.on('error',fallo)
  r.end()
 })
}
test('Servidor en bucle local. Sin acciones, rutas abiertas ni documentos externos',async t=>{
 const m=await enPrueba(t,{visible:true,panel:estado=>'<h1>'+estado.fase+'</h1>'})
 const url=m.direccion,u=new URL(url)
 assert.equal(u.hostname,'127.0.0.1')
 assert.match(u.pathname,/^\/[a-f0-9]{48}\/$/)
 assert.match((await pagina(url)).html,/refresh/)
 await m.actualizar({fase:'Listo'})
 const r=await pagina(url)
 assert.equal(r.estado,200)
 assert.equal(r.html,'<h1>Listo</h1>')
 assert.equal(r.cabeceras['referrer-policy'],'no-referrer')
 assert.equal(r.cabeceras['cache-control'],'no-store')
 assert.match(r.cabeceras['content-security-policy'],/default-src 'none'/)
 assert.equal((await pagina(url,{method:'POST'})).estado,405)
 assert.equal((await pagina(url,{method:'HEAD'})).html,'')
 assert.equal((await pagina(url,{headers:{Host:'localhost:'+u.port}})).estado,404)
 assert.equal((await pagina(url,{headers:{'Sec-Fetch-Site':'cross-site'}})).estado,404)
 for(const otra of [u.origin+'/',url+'?url=https://example.org',url+'index.html',url+'pagina/R1P1']){
  assert.equal((await pagina(otra)).estado,404)
 }
 await m.cerrar()
 await assert.rejects(pagina(url))
})
test('Reconstruye vistas de texto, conserva ocho y descarta la ronda anterior',async t=>{
 let estado
 const m=await enPrueba(t,{visible:true,panel:e=>{estado=e;return '<h1>lector</h1>'},descargar:async url=>({
  url,html:'<title>&lt;/title&gt;&lt;script&gt;Prueba&lt;/script&gt;</title>'+
  '<p>&lt;img src=x&gt; &amp; texto</p><img src="https://example.org/foto">'+
  '<script>alert(123)</script><iframe src="https://example.org/widget"></iframe>'
 })})
 const ruta=id=>pagina(m.direccion+'pagina/'+id)
 for(let i=1;i<=8;i++)await m.leer(base+i,{id:'R1P'+i})
 await m.actualizar({})
 assert.equal(estado.vistasLocales.length,8)
 const vista=await ruta('R1P1')
 assert.equal(vista.estado,200)
 assert.match(vista.html,/&lt;img src=x&gt; &amp; texto/)
 assert.doesNotMatch(vista.html,/<(?:script|img|iframe)\b|alert\(123\)|href="https:/i)
 await m.leer(base+'9',{id:'R1P9'})
 assert.equal((await ruta('R1P1')).estado,404)
 assert.equal((await ruta('R1P2')).estado,200)
 await m.leer(base+'nueva',{id:'R2P1'})
 await m.actualizar({})
 assert.deepEqual(estado.vistasLocales,['R2P1'])
 assert.equal((await ruta('R1P9')).estado,404)
 assert.equal((await ruta('R2P1')).estado,200)
})
test('Enlaces visibles y referencias relativas al origen final, sin solicitudes implícitas',async t=>{
 const llamadas=[]
 const m=await enPrueba(t,{descargar:async url=>{
  llamadas.push(url)
  return {url:base+'inicio',html:'<base href="https://otra.org/"><section>'+
    '<span inert>Invisible</span><p style="opacity:0.0!important">Transparente</p>'+
    '<a href="foto"><img src="/foto"/></a><a href="archivo" download>Archivo</a>'+
    '<a href="doc">Leer el documento</a></section>'}
 }})
 const p=await m.leer(base)
 assert.deepEqual(llamadas,[base])
 assert.doesNotMatch(p.texto,/Invisible|Transparente/)
 assert.deepEqual(p.enlaces,[{titulo:'Leer el documento',url:base+'doc'}])
})
test('Ronda real del coordinador con transporte de prueba y panel en vivo',async t=>{
 const {investigar65}=await import('../codigo37/app/orquesta65.mjs')
 const motor=await enPrueba(t,{visible:true})
 const e=await investigar65({motor,tema:'desplazamiento de dos imágenes',urls:[base],numero:7,notificar:estado=>motor.actualizar(estado)})
 assert.equal(e.documentos,1)
 const inicio=await pagina(motor.direccion)
 assert.match(inicio.html,/http-equiv="refresh"/i)
 assert.ok(inicio.html.includes('href="./pagina/R7P1"'))
 assert.equal((await pagina(motor.direccion+'pagina/R7P1')).estado,200)
 await motor.actualizar({...e,numero:8,fuentes:[]})
 assert.equal((await pagina(motor.direccion+'pagina/R7P1')).estado,404)
})
