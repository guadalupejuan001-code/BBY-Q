// node --test Laboratorio61/test-red.mjs
// Todas las respuestas son locales en memoria. No hay sockets ni peticiones
// de red en esta batería. El ensayo real usa transporte-lab.mjs por separado.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {EventEmitter} from 'node:events';
import {readFileSync} from 'node:fs';
import {
  abrirDirecto61, validarURL61, resolver61, publica61, crearTransporte61, pagina61,
  coincidencias61, google61, resultadosGoogle61
} from '../codigo37/app/red61.mjs';
import {solicitarLab61} from './transporte-lab.mjs';

const base='https://example.org/';
const dns=async()=>[{address:'1.1.1.1',family:4}];
function respuesta(estado=200,texto='hola',cabeceras={}) {
  const r=Readable.from(Array.isArray(texto)?texto:[texto]);
  r.statusCode=estado;
  r.headers={'content-type':'text/html; charset=utf-8',...cabeceras};
  return r;
}
function conRespuesta(...args) {
  return crearTransporte61({abrir:()=>respuesta(...args)})(base);
}
const html=(s,url=base)=>pagina61(Buffer.from(s),url);

test('clasificación conservadora de redes locales, reservadas y de transición',()=>{
  for (const ip of ['0.1.2.3','10.2.3.4','100.64.3.5','100.127.255.255','127.0.0.1',
    '169.254.169.254','172.16.0.1','172.31.254.1','192.0.0.1','192.168.6.5',
    '192.0.2.10','192.88.99.2','198.18.0.3','198.51.100.4','203.0.113.5',
    '224.0.0.1','239.255.0.0','240.0.0.1','255.255.255.255','::','::1',
    '::ffff:127.0.0.1','::ffff:0a00:0001','64:ff9b::1','fc00::1','fd11::1234',
    'fe80::ef','ff02::1','2001:db8::1','2002::1234','2001::1','3fff::1','nada',''])
    assert.equal(publica61(ip),false,ip);
  for (const ip of ['1.1.1.1','8.8.8.8','2606:4700:4700::1111','2001:4860:4860::8888'])
    assert.equal(publica61(ip),true,ip);
});
test('direcciones mal formadas, hosts no públicos, credenciales y puertos alternos',()=>{
  for(const url of ['','texto','file:///tmp/nota','ftp://example.org/','javascript:void(0)',
    'http://user:pw@example.org/','http://localhost/','http://LOCALHOST./','http://casa.local/',
    'http://example.org:90/','http://127.1','http://2130706433','http://0x7f000001/',
    'http://0177.0.0.1','http://[::1]/','http://[::ffff:7f00:1]/','http://[fe80::1]/',
    'https://example.org/\ntexto','https://example.org/\\archivo','https://example.org/'+'x'.repeat(4096)])
    assert.throws(()=>validarURL61(url),undefined,url);
  assert.equal(validarURL61('https://example.org:443/abc#fragmento').href,base+'abc');
  assert.equal(validarURL61('http://example.org:80/').href,'http://example.org/');
  assert.equal(validarURL61('../a',base+'b/doc.html').href,base+'a');
});
test('DNS vacío o mixto privado/público impide enviar la solicitud',async()=>{
  for (const conjunto of [[],[{address:'127.0.0.1'}],[{address:'1.1.1.1'},{address:'fd00::1'}]])
    await assert.rejects(resolver61(base,async()=>conjunto),/privado/);
  await assert.rejects(resolver61(base,async()=>{throw new Error('fallo DNS simulado');}),/DNS/);
  assert.equal(await resolver61('https://[2606:4700::1]/',()=>assert.fail()),'2606:4700::1');
});
test('conexión directa fija la IP y conserva nombre TLS, host, solo GET y sin cookies',async()=>{
  let n=0;
  const buscar=async(nombre,opciones)=>{
    n++; assert.equal(nombre,'example.org'); assert.equal(opciones.all,true); return dns();
  };
  function enviar(opt,cb) {
    assert.equal(opt.hostname,'1.1.1.1');
    assert.equal(opt.headers.Host,'example.org');
    assert.equal(opt.servername,'example.org');
    assert.equal(opt.rejectUnauthorized,true);
    assert.equal(opt.method,'GET');
    assert.equal(opt.path,'/mapa?x=2');
    assert.equal(opt.agent,false);
    assert.equal(opt.port,443);
    assert.ok(!Object.keys(opt.headers).some(h=>/cookie|auth|referer/i.test(h)));
    cb(respuesta(200,['ab','cd'],{'set-cookie':'id=nunca'}));
    return new EventEmitter();
  }
  const leer=crearTransporte61({abrir:(u,s)=>abrirDirecto61(u,s,buscar,enviar)});
  const r=await leer(base+'mapa?x=2#seccion');
  assert.equal(n,1); assert.equal(r.buffer.toString(),'abcd');
  assert.equal(r.bytes,4); assert.equal(r.tipo,'text/html'); assert.equal(r.charset,'utf-8');
  assert.equal(r.estado,200); assert.equal(r.saltos,0);
  assert.equal(r.url,base+'mapa?x=2');
  assert.doesNotMatch(JSON.stringify(r),/nunca/);
});
test('el canal HTTP pide la ruta sin parámetros de TLS',async()=>{
  const leer=crearTransporte61({abrir:(u,s)=>abrirDirecto61(u,s,dns,(o,cb)=>{
    assert.equal(o.protocol,'http:'); assert.equal(o.port,80);
    assert.equal(o.servername,undefined); assert.equal(o.path,'/a');
    cb(respuesta()); return new EventEmitter();
  })});
  assert.equal((await leer('http://example.org/a')).bytes,4);
});
test('redirección válida resuelta desde la URL anterior, ruta revisada sin reenviar cookies',async()=>{
  const destinos=[];
  const leer=crearTransporte61({abrir:(u,s)=>abrirDirecto61(u,s,dns,(o,cb)=>{
    destinos.push(o.path); assert.ok(!o.headers.Cookie);
    cb(destinos.length===1?respuesta(302,'saltar',{location:'../lectura','set-cookie':'cuenta=abc'}):respuesta(200,'Bien'));
    return new EventEmitter();
  })});
  const r=await leer(base+'r/archivo.html');
  assert.equal(r.saltos,1); assert.equal(r.buffer.toString(),'Bien');
  assert.deepEqual(destinos,['/r/archivo.html','/lectura']);
});
test('redirecciones a destino local, a esquema inseguro, ciclos o consentimiento se detienen',async()=>{
  for(const location of ['http://example.org/','https://127.0.0.1/','file:///etc/hosts',
    'https://consent.google.com/','https://www.google.com/sorry/','/','']) {
    let veces=0;
    const leer=crearTransporte61({abrir:()=>{veces++;return respuesta(302,'',{location});}});
    await assert.rejects(leer(base)); assert.equal(veces,1);
  }
  let veces=0;
  const leer=crearTransporte61({abrir:()=>respuesta(302,'',{location:'/'+(++veces)})});
  await assert.rejects(leer(base),/límite/); assert.equal(veces,5);
});
test('cambio de resolución a IP privada en una redirección no produce una segunda conexión',async()=>{
  let resoluciones=0, envios=0;
  const buscar=async()=>++resoluciones===1?dns():[{address:'10.1.1.1'}];
  const leer=crearTransporte61({abrir:(u,s)=>abrirDirecto61(u,s,buscar,(_o,cb)=>{
    envios++; cb(respuesta(307,'',{location:'/nuevo'})); return new EventEmitter();
  })});
  await assert.rejects(leer(base),/privado/);
  assert.equal(resoluciones,2); assert.equal(envios,1);
});
test('errores HTTP, 206 parcial, contenido vacío, cortado, binario o comprimido',async()=>{
  for (const status of [204,206,401,403,404,429,500])
    await assert.rejects(conRespuesta(status),new RegExp('HTTP '+status));
  await assert.rejects(conRespuesta(200,''),/vacío/);
  await assert.rejects(conRespuesta(200,'abc',{'content-length':'4'}),/incompleta/);
  await assert.rejects(conRespuesta(200,'a\0b'),/binario/);
  await assert.rejects(conRespuesta(200,'abc',{'content-encoding':'gzip'}),/comprimido/);
  await assert.rejects(conRespuesta(200,'abc',{'content-type':'application/octet-stream'}),/Formato/);
  await assert.rejects(conRespuesta(200,'abc',{'content-type':'image/png'}),/imagen/);
});
test('recibe tipos permitidos y no confunde una imagen con texto',async()=>{
  for (const tipo of ['text/html','text/plain','application/xhtml+xml','text/csv','application/json','text/markdown'])
    assert.equal((await conRespuesta(200,'{}',{'content-type':tipo})).tipo,tipo);
  const png=readFileSync(new URL('./escenas/panel.png',import.meta.url));
  const r=await conRespuesta(200,png,{'content-type':'image/png'});
  assert.deepEqual(r.buffer,png);
  assert.throws(()=>pagina61(r.buffer,r.url,r.tipo),/documento/);
});
test('límite por longitud declarada y por recuento real de bytes',async()=>{
  const max=5*1024*1024;
  await assert.rejects(conRespuesta(200,'a',{'content-length':String(max+1)}),/5 MiB/);
  const txt=Buffer.alloc(max,'a');
  await assert.rejects(conRespuesta(200,[txt,'b']),/5 MiB/);
  assert.equal((await conRespuesta(200,txt)).bytes,max);
});
test('el plazo global incluye una espera de DNS sin conexión tardía',async()=>{
  let notificar, peticiones=0;
  const buscar=()=>new Promise(r=>{notificar=r;});
  const leer=crearTransporte61({tiempo:15,abrir:(u,s)=>abrirDirecto61(u,s,buscar,()=>{peticiones++;})});
  await assert.rejects(leer(base),/agotó/);
  notificar(await dns()); await new Promise(r=>setImmediate(r));
  assert.equal(peticiones,0);
});
test('el canal de laboratorio se niega a resolver rutas, consultas u otros destinos',async()=>{
  for(const u of ['https://example.org/','https://chatgpt.com/?q=1','http://chatgpt.com/','https://chatgpt.com/p'])
    await assert.rejects(solicitarLab61(u),/portada/);
});
test('extrae título, secciones, texto, enlaces e imágenes sin incluir scripts, estilos o bloques ocultos',()=>{
  const p=html('<head><base href="/manual/"><title>Las &aacute;reas &amp; &#x3c0;</title><style>.a{}</style></head>'+
    '<body><h1>Clase <b>dos</b></h1><h2>Tema</h2><p>Una &ntilde; y &#233;.</p>'+
    '<!-- secreto --><script><a href="/falso">falso</a></script><p hidden>oculto</p>'+
    '<article aria-hidden="true"><p>otro</p></article><i style="display:none">x</i>'+
    '<a href="uno?x=1&amp;y=2" title="a > b">Leer <b>más</b></a>'+
    '<a href="uno?x=1&amp;y=2">duplicado</a>'+
    '<a href=dos?q=x><img src="../foto.jpg" alt="Ver foto"></a></body>');
  assert.equal(p.titulo,'Las áreas & π');
  assert.deepEqual(p.encabezados,['Clase dos','Tema']);
  assert.equal(p.texto,'Clase dos Tema Una ñ y é. Leer más duplicado');
  assert.deepEqual(p.enlaces,[{texto:'Leer más',url:base+'manual/uno?x=1&y=2'},{texto:'Ver foto',url:base+'manual/dos?q=x'}]);
  assert.deepEqual(p.imagenes,[{texto:'Ver foto',url:base+'foto.jpg'}]);
});
test('direcciones de acción, credenciales y contenido falsamente prometido no entran a la lista',()=>{
  const p=html('<a href="javascript:alert(1)">ejecutar</a><a href="file:///etc/hosts">leer</a>'+
    '<a href="//127.0.0.1/">local</a><a href="https://user:pw@example.org/">clave</a>'+
    '<a href="#parte">ir</a><img src="data:image/png;base64,test"><iframe src="/falso"></iframe>');
  assert.deepEqual(p.enlaces,[]); assert.deepEqual(p.imagenes,[]);
  assert.match(html('<script>crearDOM()</script>').aviso,/estático/);
});
test('en página local solo se admiten nombres directos del taller, sin convertir rutas a enlaces públicos',()=>{
  const p=html('<base href="https://example.org/"><a href="ficha-2.txt">Datos</a><img src="foto_1.png">'+
    ['../fuera.txt','/raiz.txt','foto.png?x=1','hola.txt#x','a.py','-a.txt','a%2Fb.md','a.b.txt'].map(v=>'<a href="'+v+'">x</a>').join(''),'');
  assert.deepEqual(p.enlaces,[{texto:'Datos',url:'ficha-2.txt',local:true}]);
  assert.deepEqual(p.imagenes,[{texto:'',url:'foto_1.png',local:true}]);
  const web=html('<a href="ficha.txt">Leer</a>');
  assert.deepEqual(web.enlaces,[{texto:'Leer',url:base+'ficha.txt'}]);
});
test('extrae el contenido medible del panel de trabajo y las dos rutas locales',()=>{
  const p=pagina61(readFileSync(new URL('./escenas/panel.html',import.meta.url)));
  assert.equal(p.titulo,'Bitácora de densidad'); assert.match(p.texto,/Masa 36 g Volumen 9 mL/);
  assert.deepEqual(p.enlaces.filter(v=>v.local).map(v=>v.url),['ficha.txt','cambio.html']);
  assert.equal(coincidencias61(p,'bitacora').length,1);
  assert.equal(coincidencias61(p,'fantasma').length,0);
});
test('respeta MIME de texto plano, juegos de caracteres y controles del terminal',()=>{
  const p=pagina61(Buffer.from('Español <a href="/ok">Texto</a>','latin1'),base,'text/plain','iso-8859-1');
  assert.match(p.texto,/Español <a/); assert.deepEqual(p.enlaces,[]);
  assert.doesNotMatch(html('<p>&#27;[0m&#x202e;Hola\u009b</p>').texto,/[\x1b\u202e\u009b]/u);
});
test('límites del lector y tolerancia a documentos incompletos',()=>{
  const p=html('<a href="roto'); assert.equal(p.truncado,true); assert.ok(p.aviso);
  assert.equal(html('<p>'+('a'.repeat(300000))+'</p>').truncado,true);
  assert.equal(html(Array.from({length:310},(_,i)=>'<a href="/'+i+'">Ir</a>').join('')).enlaces.length,250);
  assert.throws(()=>pagina61(Buffer.alloc(5*1024*1024+1)),/5 MiB/);
});
test('la búsqueda codifica la consulta y solo expone candidatos externos válidos y únicos',()=>{
  const q='ondas & energía + agua', url=google61(q);
  assert.equal(new URL(url).searchParams.get('q'),q);
  const g=resultadosGoogle61(html('<a href="/search?x=y">Menú</a><a href="/url?q=https%3A%2F%2Fexample.org%2Fa">Prueba</a>'+
    '<a href="/url?url=https%3A%2F%2Fexample.org%2Fa">Repetido</a><a href="https://example.org/b">Segundo</a>'+
    '<a href="//support.google.com/">Soporte</a><a href="/url?q=http://127.0.0.1">Privado</a>',url));
  assert.deepEqual(g.enlaces,[{texto:'Prueba',url:base+'a'},{texto:'Segundo',url:base+'b'}]);
  assert.throws(()=>google61('   '),/búsqueda/);
  assert.throws(()=>google61('a'.repeat(301)),/búsqueda/);
});
test('no presenta un bloqueo o una página vacía de Google como resultados',()=>{
  assert.throws(()=>resultadosGoogle61(html('<h1>Google</h1>')),/búsqueda/);
  assert.throws(()=>resultadosGoogle61(html('<title>Google</title>',google61('mapas'))),/identificar/);
  assert.throws(()=>resultadosGoogle61(html('<p>Unusual traffic</p><a href="https://example.org">X</a>',google61('mapas'))),/verificación/);
  assert.throws(()=>resultadosGoogle61(html('<h1>Consentir</h1>','https://consent.google.com/')),/consentimiento/);
});
test('plantillas y regiones anidadas, cierre implícito de la cabecera y señales de dirección de escritura',()=>{
  const p=html('<html><head><title>Prueba</title><meta charset="utf8"><main>'+
    '<template><template>X</template><a href="uno">Y</a></template>'+
    '<section hidden><section>Oculto</section><p>Oculto</p></section>'+
    '<p>Este&#x200f;texto se lee.</p></main>');
  assert.equal(p.titulo,'Prueba');
  assert.equal(p.texto,'Este texto se lee.');
  assert.deepEqual(p.enlaces,[]);
});
test('múltiples fragmentos, longitud inferior a la enviada y control del plazo durante el cuerpo',async()=>{
  const datos=await conRespuesta(200,Array.from({length:1000},()=>Buffer.from('a')));
  assert.equal(datos.bytes,1000); assert.equal(datos.buffer.toString(),'a'.repeat(1000));
  await assert.rejects(conRespuesta(200,['ab','cd'],{'content-length':'3'}),/tamaño/);
  let cerrada=false;
  const leer=crearTransporte61({tiempo:15,abrir:(_u,signal)=>{
    const res=new Readable({read(){}});
    res.statusCode=200; res.headers={'content-type':'text/plain'};
    signal.addEventListener('abort',()=>{cerrada=true;res.destroy();});
    res.push('primer trozo');
    return res;
  }});
  await assert.rejects(leer(base),/tiempo/);
  assert.ok(cerrada);
});
