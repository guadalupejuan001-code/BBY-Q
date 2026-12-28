// Desde la carpeta FRANKY-65, ejecutar node --test Laboratorio65/fuentes65.test.mjs
// Todos los transportes usan datos en memoria. No se consulta la red.
import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {Readable,PassThrough} from 'node:stream'
import {abrirDirecto61} from '../codigo37/app/red61.mjs'
import {url65,descargar65,buscar65} from '../codigo37/app/fuentes65.mjs'

const lugar='https://example.org/lectura'
function respuesta(texto,estado=200,cab={}){
 return Object.assign(Readable.from(Array.isArray(texto)?texto:[texto]),{
  statusCode:estado,headers:{'content-type':'text/html; charset=UTF-8',...cab}
 })
}
const pagina=(url,html)=>({url,html,tipo:'text/html'})
const leer=(...args)=>descargar65(lugar,{abrir:()=>respuesta(...args)})
const esperar=()=>new Promise(resolve=>setImmediate(resolve))
const ddg=(url,titulo)=>'<h2 class="result__title"><a class="result__a" href="//duckduckgo.com/l/?uddg='+encodeURIComponent(url)+'&amp;rut=resumen">'+titulo+'</a></h2>'
const bing=(url,titulo)=>'<li class="b_algo"><h2><a href="https://www.bing.com/ck/a?!&amp;u=a1'+Buffer.from(url).toString('base64url')+'&amp;ntb=1">'+titulo+'</a></h2></li>'

test('normaliza direcciones públicas y preserva la búsqueda sin fragmentos',()=>{
 assert.equal(url65('https://EXAMPLE.ORG:443/a/../b?q=luz+solar&page=2#texto'),'https://example.org/b?q=luz+solar&page=2')
 assert.equal(url65('https://social.example.org/@aula.rss'),'https://social.example.org/@aula.rss')
 assert.equal(url65('https://es.example.org/café'),'https://es.example.org/caf%C3%A9')
})
test('la entrada de lectura rechaza enlaces privados, claves y acciones antes de abrir',async()=>{
 let n=0
 for(const enlace of ['http://example.org/','data:a','https://usuario:clave@example.org','https://@example.org',
  'https://localhost','https://10.0.0.1','https://0x7f000001/','https://[::ffff:127.0.0.1]/',
  'https://example.org:8443/','https://local.lan','https://example.org/\n',
  ...['?access_token=123','?apiKey=abc','?sig=123','?X-Amz-Signature=1','?csrf=1','?pass=123',
   '?session_id=123','?%2574oken=oculto','?q=api_key%3Dabc','/intent/tweet','/formulario','?%74oken=123','?action=write','?q=hola%0aotra','?q=a%26token%3Dabc','?link=https://localhost',
   '/login','/shop/checkout','/oauth2/authorize','/send','/delete','/log%6fut','/sub%2faccount','/submit/1',
   ';jsessionid=abc','/clave/0123456789abcdef0123456789abcdef'].map(s=>lugar+s)]){
   assert.throws(()=>url65(enlace),/HTTPS/,enlace)
   await assert.rejects(descargar65(enlace,{abrir(){n++}}),/HTTPS/)
  }
 assert.equal(n,0)
})
test('TLS fija la IP pública, solo GET y no propaga cookies de un origen a otro',async()=>{
 const historial=[]
 const abrir=(u,s)=>abrirDirecto61(u,s,async()=>[{address:'1.1.1.1'}],(o,devolver)=>{
  historial.push(o)
  devolver(historial.length===1?respuesta('',302,{'set-cookie':'privado=SI',location:'https://dos.example.org/tema'}):
   respuesta(['luz',' y color'],200,{'content-type':'text/plain','content-length':'11'}))
  return new EventEmitter()
 })
 const resultado=await descargar65(lugar,{abrir})
 assert.deepEqual(resultado,{url:'https://dos.example.org/tema',html:'luz y color',tipo:'text/plain'})
 assert.deepEqual(historial.map(o=>o.headers.Host),['example.org','dos.example.org'])
 for(const o of historial){
  assert.equal(o.hostname,'1.1.1.1')
  assert.equal(o.servername,o.headers.Host)
  assert.equal(o.rejectUnauthorized,true)
  assert.equal(o.method,'GET')
  assert.equal(o.port,443)
  assert.ok(!Object.keys(o.headers).find(k=>/cookie|auth|referer/i.test(k)))
 }
})
test('salto interno pide de nuevo la IP, rechaza DNS privado o mixto',async()=>{
 let consultas=0,envios=0
 const abrir=(u,s)=>abrirDirecto61(u,s,async()=>{
  consultas++
  return consultas===1?[{address:'1.0.0.1'}]:[{address:'1.0.0.1'},{address:'127.0.0.1'}]
 },(o,cb)=>{
  envios++;cb(respuesta('',301,{location:'/texto'}));return new EventEmitter()
 })
 await assert.rejects(descargar65(lugar,{abrir}))
 assert.equal(consultas,2)
 assert.equal(envios,1)
})
test('rechaza ciclos, saltos excesivos, acciones y destinos no HTTPS',async()=>{
 for(const location of [lugar,'http://ejemplo.org','https://127.0.0.1','/login','?token=privado','']){
  let n=0
  await assert.rejects(descargar65(lugar,{abrir(){n++;return respuesta('',302,{location})}}))
  assert.equal(n,1)
 }
 let n=0
 await assert.rejects(descargar65(lugar,{abrir(){return respuesta('',307,{location:'/'+(++n)})}}),/excesiva/)
 assert.equal(n,4)
})
test('el transporte devuelve HTML original y no descarga scripts, formularios ni imágenes',async()=>{
 const html='<img src="https://images.example.org/uno"><form action="/login"></form><script>fetch("/accion")</script><p>Ángulo</p>'
 let veces=0
 const r=await descargar65(lugar,{abrir(){veces++;return respuesta(Buffer.from(html))}})
 assert.deepEqual(r,pagina(lugar,html))
 assert.equal(veces,1)
 assert.equal((await leer(Buffer.from('Observación','latin1'),200,{'content-type':'text/markdown;charset=iso-8859-1'})).html,'Observación')
})
test('límite por cabecera y por flujo, mensajes incompletos, estados y datos incompatibles',async()=>{
 const bytes=2*1024*1024
 assert.equal((await leer(Buffer.alloc(bytes,97))).html.length,bytes)
 await assert.rejects(leer(['abc',Buffer.alloc(bytes,97)]),/2 MiB/)
 await assert.rejects(leer('a',200,{'content-length':String(bytes+1)}),/2 MiB/)
 await assert.rejects(leer('a',200,{'content-length':'2'}),/incompleta/)
 await assert.rejects(leer('a',200,{'content-type':'application/pdf'}),/HTML/)
 await assert.rejects(leer('a',200,{'content-encoding':'gzip'}),/compresión/)
 await assert.rejects(leer('a\0b'),/binarios/)
 await assert.rejects(leer(Buffer.from([255,255])),/decodificar/)
 for(const code of [204,206,401,403,404,429,503])await assert.rejects(leer('falso',code),new RegExp('HTTP '+code))
 await assert.rejects(descargar65(lugar,{abrir(){throw Error('privado')}}),e=>!e.message.includes('privado'))
})
test('cancelación antes de la apertura, al leer y durante una resolución tardía',async()=>{
 let n=0
 const pre=new AbortController()
 pre.abort()
 await assert.rejects(descargar65(lugar,{signal:pre.signal,abrir(){n++}}),/cancelada/)
 const detener=new AbortController()
 const flujo=Object.assign(new PassThrough(),{headers:{'content-type':'text/html'},statusCode:200})
 const p=descargar65(lugar,{signal:detener.signal,abrir:()=>flujo})
 await esperar()
 detener.abort()
 await assert.rejects(p,/cancelada/)
 assert.ok(flujo.destroyed)
 let completar
 const abrir=(u,s)=>abrirDirecto61(u,s,()=>new Promise(r=>{completar=r}),()=>{n++})
 await assert.rejects(descargar65(lugar,{tiempo:15,abrir}),/agotó/)
 completar([{address:'1.0.0.1'}])
 await esperar()
 assert.equal(n,0)
})
test('DuckDuckGo devuelve títulos válidos únicos, sin visitar resultados ni enlaces ocultos',async()=>{
 const historial=[]
 const descargar=async url=>{
  historial.push(url)
  return pagina(url,'<a href="https://otros.example.org/">Anuncio</a>'+
   '<script>'+ddg('https://tres.example.org/','invisible')+'</script>'+
   ddg(lugar+'?page=2','Luz <b>azul</b> &amp; energía')+
   ddg(lugar+'?page=2#uno','Duplicado')+ddg('http://example.org/','HTTP')+
   ddg('https://127.0.0.1','Local')+ddg('https://example.org/delete','Acción')+
   '<h2><a href="https://dos.example.org/">Segunda fuente</a></h2>')
 }
 assert.deepEqual(await buscar65('energía & luz',{descargar}),[
  {url:lugar+'?page=2',titulo:'Luz azul & energía'},{url:'https://dos.example.org/',titulo:'Segunda fuente'}
 ])
 assert.equal(historial.length,1)
 assert.equal(new URL(historial[0]).searchParams.get('q'),'energía & luz')
})
test('Bing como alternativa de una página vacía, tope de pestañas y enlaces directos decodificados',async()=>{
 const consultados=[]
 const descargar=async url=>{
  consultados.push(new URL(url).hostname)
  return pagina(url,consultados.length===1?'<p>Sin resultados</p>':
   Array.from({length:18},(_,i)=>bing(lugar+'/'+i,'Título '+i)).join(''))
 }
 const salida=await buscar65('lectura',{descargar})
 assert.deepEqual(consultados,['html.duckduckgo.com','www.bing.com'])
 assert.equal(salida.length,12)
 assert.deepEqual(salida[11],{url:lugar+'/11',titulo:'Título 11'})
})
test('una búsqueda no reenvía el término fuera de su motor mediante redirección',async()=>{
 let n=0
 await assert.rejects(buscar65('Lectura',{abrir(){n++;return respuesta('',302,{location:lugar})}}),/dominio/)
 assert.equal(n,1)
})
test('no reintenta tras captcha, denegación o cancelación',async()=>{
 let n=0
 await assert.rejects(buscar65('Lectura',{descargar:async url=>{n++;return pagina(url,'<div id="anomaly-modal">Verificar</div>'+ddg(lugar,'prueba'))}}),/verificación/)
 await assert.rejects(buscar65('Lectura',{abrir(){n++;return respuesta('',429)}}),/429/)
 const detener=new AbortController()
 const p=buscar65('Lectura',{signal:detener.signal,descargar(){n++;return new Promise(()=>{})}})
 detener.abort()
 await assert.rejects(p,/cancelada/)
 assert.equal(n,3)
})
test('no publica temas que contienen claves evidentes, correos o enlaces',async()=>{
 let n=0
 for(const t of ['','persona@example.org','token=privado','https://example.org','x'.repeat(181),'Física\nOrden']){
  await assert.rejects(buscar65(t,{descargar(){n++}}),/tema público/)
 }
 assert.equal(n,0)
})
