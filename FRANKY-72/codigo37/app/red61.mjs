// FRANKY 70 · Lector de documentos públicos. Leer nunca envía formularios,
// ejecuta código de una página ni visita los enlaces que encuentra.
import {lookup} from 'node:dns/promises';
import {BlockList,isIP} from 'node:net';
import http from 'node:http';
import https from 'node:https';

const LIMITE = 5 * 1024 * 1024, PLAZO = 12000, SALTOS = 4;
const TIPOS = new Set(['text/html','application/xhtml+xml','text/plain','text/csv',
  'text/markdown','application/json','image/png','image/jpeg','image/webp']);
const control = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u;
const limpiar = s => String(s).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu,' ').replace(/\s+/gu,' ').trim();
class ErrorRed extends Error {}
function fallo(msg) { throw new ErrorRed(msg); }
const privado = 'Solo puedo visitar direcciones públicas. Descarté un destino privado, local o reservado.';
const plazo = 'Se agotó el tiempo de la consulta. No tengo una respuesta completa.';
const exceso = 'El recurso supera los 5 MiB. Detuve la lectura sin guardarlo.';

// Selección conservadora. Véanse los registros IANA de direcciones especiales
// https://www.iana.org/assignments/iana-ipv4-special-registry/
// https://www.iana.org/assignments/iana-ipv6-special-registry/
const especiales = new BlockList(), unicast6 = new BlockList();
unicast6.addSubnet('2000::',3,'ipv6');
for (const bloque of [
  '0.0.0.0/8','10.0.0.0/8','100.64.0.0/10','127.0.0.0/8',
  '169.254.0.0/16','172.16.0.0/12','192.0.0.0/24','192.0.2.0/24',
  '192.31.196.0/24','192.52.193.0/24','192.88.99.0/24','192.168.0.0/16',
  '192.175.48.0/24','198.18.0.0/15','198.51.100.0/24','203.0.113.0/24',
  '224.0.0.0/3','2001::/23','2001:db8::/32','2002::/16','2620:4f:8000::/48','3fff::/20'
]) {
  const [red,n] = bloque.split('/');
  especiales.addSubnet(red, Number(n), isIP(red)===4 ? 'ipv4':'ipv6');
}
export function publica61(ip) {
  if (typeof ip!=='string'||ip.includes('%')) return false;
  switch (isIP(ip)) {
    case 4: return !especiales.check(ip,'ipv4');
    case 6: return unicast6.check(ip,'ipv6') && !especiales.check(ip,'ipv6');
    default: return false;
  }
}

const hostSinCorchetes = u => u.hostname.replace(/^\[|\]$/g,'');
export function validarURL61(entrada,base) {
  const s = String(entrada);
  if (!s.trim()||s.length>4096||control.test(s)||s.includes('\\')) fallo('La dirección está vacía, es demasiado larga o contiene caracteres no admitidos.');
  let u;
  try { u=new URL(s.trim(),base); } catch { fallo('Necesito una dirección web completa que empiece con https:// o http://.'); }
  if (!['http:','https:'].includes(u.protocol)||u.port||u.href.length>4096) fallo('Solo admito HTTP y HTTPS con sus puertos habituales.');
  if (u.username||u.password) fallo('No acepto credenciales dentro de una dirección web.');
  const nombre=hostSinCorchetes(u);
  if (isIP(nombre)) {
    if (!publica61(nombre)) fallo(privado);
  } else {
    if (!nombre.includes('.')||nombre.length>253||
        nombre.split('.').some(et=>!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(et))||
        /(?:^|\.)(localhost|local|localdomain|lan|internal|intranet|home|corp|arpa|onion|invalid|test|example)$/i.test(nombre)) fallo(privado);
  }
  u.hash='';
  return u;
}

// Si una sola respuesta DNS no es pública, rechazar todo el conjunto.
// La conexión usa la IP validada, conserva Host y verifica el nombre TLS.
export async function resolver61(entrada,buscar=lookup) {
  const u=validarURL61(entrada), nombre=hostSinCorchetes(u);
  if (isIP(nombre)) return nombre;
  let ips;
  try { ips=await buscar(nombre,{all:true,verbatim:true}); }
  catch { fallo('No pude resolver el dominio por DNS. No abrí la página.'); }
  if (!Array.isArray(ips)||!ips.length||ips.some(v=>!publica61(v?.address))) fallo(privado);
  return (ips.find(v=>isIP(v.address)===4)||ips[0]).address;
}

export function cabeceras61() {
  return {'User-Agent':'FRANKY/70 (lector de documentos)',
    Accept:[...TIPOS].join(', '),'Accept-Language':'es, en;q=0.7','Accept-Encoding':'identity',Connection:'close'};
}

export async function abrirDirecto61(entrada,signal,buscar=lookup,peticion) {
  const u=validarURL61(entrada), nombre=hostSinCorchetes(u);
  const ip=await resolver61(u,buscar);
  if (signal.aborted) fallo(plazo);
  const tls=u.protocol==='https:';
  const opciones={method:'GET',protocol:u.protocol,hostname:ip,port:tls?443:80,
    path:u.pathname+u.search,agent:false,maxHeaderSize:32768,signal,
    headers:{...cabeceras61(),Host:u.host}};
  if (tls) {
    opciones.rejectUnauthorized=true;
    if (!isIP(nombre)) opciones.servername=nombre;
  }
  const enviar=peticion || (tls ? https.get : http.get);
  return new Promise((resolve,reject)=>{
    const req=enviar(opciones,resolve);
    req.once('error',reject);
    req.once('upgrade',(_r,socket)=>{socket.destroy(); reject(new ErrorRed('No acepto cambios de protocolo.'));});
  });
}

function vigilarTipo(tipo,buffer) {
  if (!buffer.length) fallo('El recurso llegó vacío.');
  if (tipo.startsWith('image/')) {
    const png=buffer.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'));
    const jpeg=buffer[0]===255&&buffer[1]===216&&buffer[2]===255;
    const webp=buffer.subarray(0,4).toString('latin1')==='RIFF'&&buffer.subarray(8,12).toString('latin1')==='WEBP';
    if (!(tipo==='image/png'&&png||tipo==='image/jpeg'&&jpeg||tipo==='image/webp'&&webp))
      fallo('Los primeros bytes no corresponden al formato de imagen anunciado.');
  } else if (buffer.includes(0)) fallo('El archivo se anunció como texto pero parece binario.');
}

const salto = new Set([301,302,303,307,308]);
function revisarGoogle(u) {
  if (['consent.google.com','accounts.google.com'].includes(u.hostname)||(/^(?:www\.)?google\.com$/.test(u.hostname)&&/^\/sorry(?:\/|$)/.test(u.pathname)))
    fallo('Google pidió consentimiento o una comprobación. No pude leer resultados.');
}

// La versión instalada llama exclusivamente a solicitar61. La inyección del
// transporte permite probar la validación y los límites sin abrir un servidor.
export function crearTransporte61({abrir=abrirDirecto61,tiempo=PLAZO,redirecciones=SALTOS}={}) {
  const ms=Number.isInteger(tiempo)&&tiempo>0?Math.min(tiempo,PLAZO):PLAZO;
  const max=Number.isInteger(redirecciones)?Math.max(0,Math.min(redirecciones,SALTOS)):SALTOS;
  return async function leer(entrada) {
    const abortar=new AbortController(), {signal}=abortar;
    let reloj;
    const vencida=new Promise((_,rechazar)=>{
      reloj=setTimeout(()=>{abortar.abort(); rechazar(new ErrorRed(plazo));},ms);
    });
    async function recorrido() {
      let u=validarURL61(entrada);
      const vistos=new Set();
      for (;;) {
        if (signal.aborted) fallo(plazo);
        revisarGoogle(u);
        if (vistos.has(u.href)) fallo('Detecté un ciclo de redirecciones. No obtuve contenido.');
        vistos.add(u.href);
        const res=await abrir(u,signal);
        try {
          if (signal.aborted) fallo(plazo);
          const estado=res.statusCode, h=res.headers;
          if (salto.has(estado)) {
            if (vistos.size>max||!h.location) fallo('Redirección incompleta o límite de redirecciones alcanzado.');
            const otra=validarURL61(h.location,u);
            if (u.protocol==='https:'&&otra.protocol!=='https:') fallo('Detuve una redirección de HTTPS a HTTP.');
            u=otra;
            continue;
          }
          if (estado!==200) {
            if (estado===403||estado===429||estado===401)
              fallo('El sitio restringió la consulta (HTTP '+estado+'). No leí su contenido.');
            fallo('El servidor respondió HTTP '+estado+'. No recibí un documento completo.');
          }
          if (h['content-encoding'] && h['content-encoding'].trim().toLowerCase()!=='identity')
            fallo('El servidor envió contenido comprimido. Solicité una copia sin compresión.');
          const cabecera=h['content-type']||'', tipo=cabecera.split(';')[0].trim().toLowerCase();
          if (!TIPOS.has(tipo)) fallo('Formato no admitido. Puedo leer HTML, texto, Markdown, CSV, JSON, PNG, JPEG y WebP.');
          const declarado=h['content-length'];
          if (declarado!=null&&(!/^\d+$/.test(declarado)||Number(declarado)>LIMITE)) fallo(exceso);
          // El número de trozos lo controla el servidor. No se guarda un
          // objeto por cada fragmento recibido, aun si llegan bytes sueltos.
          const capacidad=declarado!=null?Number(declarado):LIMITE;
          const datos=Buffer.alloc(capacidad);
          let bytes=0;
          for await (const dato of res) {
            if (signal.aborted) fallo(plazo);
            const trozo=Buffer.isBuffer(dato)?dato:Buffer.from(dato);
            if (bytes+trozo.length>LIMITE) fallo(exceso);
            if (bytes+trozo.length>capacidad) fallo('El tamaño recibido supera el valor declarado.');
            trozo.copy(datos,bytes);
            bytes+=trozo.length;
          }
          if (res.complete===false||declarado!=null&&Number(declarado)!==bytes) fallo('La descarga quedó incompleta.');
          const buffer=bytes===capacidad?datos:Buffer.from(datos.subarray(0,bytes));
          vigilarTipo(tipo,buffer);
          const charset=cabecera.match(/charset\s*=\s*["']?([\w-]{1,30})/i)?.[1]||'';
          return {url:u.href,buffer,tipo,charset,bytes,estado,saltos:vistos.size-1};
        } finally {res.destroy?.();}
      }
    }
    try { return await Promise.race([recorrido(),vencida]); }
    catch(e) {
      if (signal.aborted) fallo(plazo);
      if (e instanceof ErrorRed) throw e;
      if (/CERT|TLS|SSL/.test(e?.code||'')) fallo('No pude verificar la conexión HTTPS.');
      fallo('La conexión falló o se interrumpió. No obtuve el documento completo.');
    } finally { clearTimeout(reloj); }
  };
}

export const solicitar61=crearTransporte61();

export function google61(consulta) {
  const q=limpiar(consulta??'');
  if (!q||q.length>300) fallo('La búsqueda necesita entre 1 y 300 caracteres.');
  const u=new URL('https://www.google.com/search');
  u.searchParams.set('q',q);
  u.searchParams.set('hl','es');
  return u.href;
}

// Extracción estática acotada. No intenta reconstruir el DOM dinámico, la
// disposición CSS ni la accesibilidad de un navegador. Lo que sigue es dato.
const entidades = new Map(Object.entries({
  amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',laquo:'«',raquo:'»',copy:'©',
  aacute:'á',eacute:'é',iacute:'í',oacute:'ó',uacute:'ú',ntilde:'ñ',uuml:'ü',
  iquest:'¿',iexcl:'¡',mdash:'—',ndash:'–',hellip:'…',bull:'•',middot:'·',
  lsquo:'‘',rsquo:'’',ldquo:'“',rdquo:'”',euro:'€',deg:'°',times:'×',reg:'®'
}));
function decodificar(s) {
  return s.replace(/&(#\d{1,8}|#x[\da-f]{1,6}|[a-z]{2,12});/gi,(todo,n)=>{
    if (n[0]==='#') {
      const cp=n[1].toLowerCase()==='x'?parseInt(n.slice(2),16):Number(n.slice(1));
      return cp>0&&cp<=0x10ffff&&(cp<0xd800||cp>0xdfff)?String.fromCodePoint(cp):'�';
    }
    const v=entidades.get(n.toLowerCase());
    return v?(n[0]===n[0].toUpperCase()?v.toUpperCase():v):todo;
  });
}
function atributos(marca) {
  const salida=Object.create(null);
  const rx=/([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>\x60]+)))?/g;
  let m, contador=0;
  while ((m=rx.exec(marca))&&++contador<=80) {
    const clave=m[1].toLowerCase();
    if (!Object.hasOwn(salida,clave)) salida[clave]=decodificar(m[2]??m[3]??m[4]??'');
  }
  return salida;
}
function finMarca(s,i) {
  const limite=Math.min(i+16384,s.length);
  let comilla='';
  for (;i<limite;i++) {
    if (comilla) {if (s[i]===comilla) comilla='';}
    else if (s[i]==='"'||s[i]==="'") comilla=s[i];
    else if (s[i]==='>') return i;
  }
  return -1;
}
function obtenerTexto(buffer,charset,html) {
  if (typeof buffer==='string'&&Buffer.byteLength(buffer)<=LIMITE) return buffer;
  if (!Buffer.isBuffer(buffer)||buffer.length>LIMITE) fallo('Necesito un documento de texto de hasta 5 MiB.');
  let cod=String(charset||'').toLowerCase();
  if (!cod&&html) cod=buffer.subarray(0,2048).toString('latin1').match(/<meta\s+[^>]*?charset\s*=\s*["']?([\w-]{1,30})/i)?.[1]?.toLowerCase()||'';
  if (['latin1','iso-8859-1','windows-1252'].includes(cod)) {
    try { return new TextDecoder('windows-1252').decode(buffer); }
    catch { return buffer.toString('latin1'); }
  }
  if (cod&&!['utf-8','utf8','us-ascii','ascii'].includes(cod)) fallo('No puedo decodificar la codificación de texto indicada.');
  return buffer.toString('utf8');
}
const vacias=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const crudas=new Set('script style iframe textarea'.split(' '));
const excluir=new Set('template noscript object svg math canvas'.split(' '));
const deCabeza=new Set('html head base link meta title'.split(' '));
const bloque=new Set('a address article aside blockquote br button dd div dl dt fieldset figcaption figure footer form header hr li main nav ol p pre section table tbody td tfoot th thead tr ul h1 h2 h3 h4 h5 h6'.split(' '));
const MAX_TEXTO=240000, MAX_RECURSOS=250;
function esGoogle(u) {
  return u && ['www.google.com','google.com'].includes(u.hostname)&&u.pathname==='/search';
}
function paginaBloqueada(u,titulo,texto,html) {
  if (!u||!/(^|\.)google\.com$/.test(u.hostname)) return '';
  if (/^(?:consent|accounts)\./.test(u.hostname)||u.pathname.startsWith('/sorry/')||
     /before you continue to google|antes de (?:ir a|continuar (?:a|con)) google|unusual traffic|tr[aá]fico inusual|enable javascript to continue|habilita javascript para continuar/i.test(titulo+' '+texto.slice(0,1000))||
     /(?:id=["']captcha-form["']|class=["']g-recaptcha["'])/i.test(html))
    return 'Google pidió una verificación, consentimiento o JavaScript. No pude leer los resultados.';
  return '';
}

// El modo lector de la edición 65 conserva los límites de párrafo y omite
// controles y contenido auxiliar. La vía de la edición 61 sigue aplanando.
const fueraDelArticulo = new Set('nav header footer aside form button select dialog menu'.split(' '));
const enLinea = new Set(['a','td','th']);
export function pagina61(buffer,url='',tipo='text/html',charset='',modoLector=false) {
  const base=url?validarURL61(url):null;
  const mime=String(tipo).split(';')[0].trim().toLowerCase();
  if (!TIPOS.has(mime)||mime.startsWith('image/')) fallo('Necesito una página HTML o un documento de texto.');
  const html=['text/html','application/xhtml+xml'].includes(mime);
  const s=obtenerTexto(buffer,charset,html);
  const salida={url:base?.href||'',titulo:'',texto:'',encabezados:[],enlaces:[],imagenes:[],aviso:'',truncado:false};
  if (!html) {
    salida.texto=limpiar(s.slice(0,MAX_TEXTO));
    if (modoLector) salida.bloques=s.slice(0,MAX_TEXTO).split(/[\r\n]+/).map(limpiar).filter(Boolean);
    salida.truncado=s.length>MAX_TEXTO;
    if (salida.truncado) salida.aviso='Solo extraje la primera parte del texto.';
    return salida;
  }
  let origen=base, baseUsada=false, i=0, marcas=0, caracteres=0;
  let enTitulo=false, cabeza=false, h=null, a=null, oculto=null, candidatos=0;
  const cuerpo=[], urls=new Set(), fotos=new Set();
  function esArchivo(ruta) {
    return !base && Buffer.byteLength(ruta)<=245 &&
      /^[\p{L}\d_][\p{L}\d_-]*\.(?:txt|md|csv|json|html?|png|jpe?g|webp)$/iu.test(ruta);
  }
  const referencia=(texto,url)=>esArchivo(url)?{texto,url,local:true}:{texto,url};
  function resolver(ruta) {
    if (!ruta||!ruta.trim()||ruta.trim().startsWith('#')) return '';
    if (++candidatos>2000) {salida.truncado=true; return '';}
    if (esArchivo(ruta)) return ruta;
    try {return validarURL61(ruta,origen||undefined).href;} catch {return '';}
  }
  function anotar(raw) {
    if (!raw||oculto) return;
    const t=decodificar(raw);
    if (enTitulo) {salida.titulo+=t.slice(0,Math.max(0,300-salida.titulo.length)); return;}
    if (cabeza) return;
    if (a) a.texto+=t.slice(0,Math.max(0,400-a.texto.length));
    if (h) h.texto+=t.slice(0,Math.max(0,400-h.texto.length));
    if (caracteres<MAX_TEXTO) {
      const parte=t.slice(0,MAX_TEXTO-caracteres);
      cuerpo.push(modoLector?parte.replace(/[\n\r]/g,' '):parte);
      caracteres+=t.length;
    } else salida.truncado=true;
  }
  function cerrarA() {
    if (a?.url&&!urls.has(a.url)&&(!modoLector||limpiar(a.texto))) {
      if (salida.enlaces.length<MAX_RECURSOS) {
        urls.add(a.url);
        salida.enlaces.push(referencia(limpiar(a.texto)||limpiar(a.etiqueta)||a.url.slice(0,160),a.url));
      } else salida.truncado=true;
    }
    a=null;
  }
  function cerrarH() {
    const nombre=h&&limpiar(h.texto);
    if (nombre&&salida.encabezados.length<80) salida.encabezados.push(nombre);
    h=null;
  }
  while (i<s.length) {
    const p=s.indexOf('<',i);
    if (p<0) {anotar(s.slice(i)); break;}
    if (++marcas>80000) {salida.truncado=true; break;}
    anotar(s.slice(i,p));
    if (s.startsWith('<!--',p)) {
      const fin=s.indexOf('-->',p+4);
      if (fin<0) {salida.truncado=true; break;}
      i=fin+3; continue;
    }
    if (!/[a-z/!?]/i.test(s[p+1]||'')) {anotar('<'); i=p+1; continue;}
    const fin=finMarca(s,p+1);
    if (fin<0) {salida.truncado=true; break;}
    i=fin+1;
    const marca=s.slice(p+1,fin), partes=marca.match(/^(\/?)([a-z][\w:-]*)(?:\s|\/|$)/i);
    if (!partes) continue;
    const tag=partes[2].toLowerCase(), cierra=!!partes[1];
    if (!cierra&&crudas.has(tag)) {
      if (marca.endsWith('/')&&!['script','style'].includes(tag)) continue;
      // Solo nombres de la lista fija «crudas». Ignorar contenido activo,
      // aunque dentro haya etiquetas que parezcan controles o enlaces.
      const cierre=new RegExp('</'+tag+'\\s*>','gi');
      cierre.lastIndex=i;
      if (!cierre.exec(s)) {salida.truncado=true; break;}
      i=cierre.lastIndex; continue;
    }
    if (oculto) {
      if (tag===oculto.tag) {
        if (cierra) oculto.n--;
        else if (!marca.endsWith('/')) oculto.n++;
        if (!oculto.n) oculto=null;
      }
      continue;
    }
    if (!cierra&&(excluir.has(tag)||(modoLector&&fueraDelArticulo.has(tag)))) {
      if (!marca.endsWith('/')) oculto={tag,n:1};
      continue;
    }
    const attrs=cierra?null:atributos(marca.slice(partes[0].length));
    if (attrs&&(Object.hasOwn(attrs,'hidden')||attrs['aria-hidden']==='true'||/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/i.test(attrs.style||'')||
        (modoLector&&(Object.hasOwn(attrs,'inert')||
          /(?:^|;)\s*(?:opacity\s*:\s*0(?:\.0*)?(?:\s*!important)?\s*(?:;|$)|content-visibility\s*:\s*hidden\b)/i.test(attrs.style||'')||
          /^(?:banner|navigation|contentinfo|complementary|search|menubar|menu|dialog)$/i.test((attrs.role||'').trim())||
          /^true$/i.test((attrs['aria-hidden']||'').trim())||/(?:^|\s)(?:hidden|visually-hidden|sr-only)(?:\s|$)/i.test(attrs.class||''))))) {
      if (!vacias.has(tag)&&!marca.endsWith('/')) oculto={tag,n:1};
      continue;
    }
    if (tag==='title') {enTitulo=!cierra; continue;}
    if (tag==='head') {cabeza=!cierra; continue;}
    if (tag==='body') {cabeza=false; enTitulo=false;}
    if (cabeza&&!enTitulo&&!cierra&&!deCabeza.has(tag)) cabeza=false;
    if (!modoLector&&base&&tag==='base'&&attrs&&!baseUsada&&attrs.href) {
      const resuelta=resolver(attrs.href);
      baseUsada=true;
      if (resuelta) origen=new URL(resuelta);
    }
    if (cabeza||enTitulo) continue;
    if (bloque.has(tag)) {
      if (modoLector&&!enLinea.has(tag)&&caracteres<MAX_TEXTO) {
        cuerpo.push('\n');
        caracteres++;
      } else if (!(modoLector&&tag==='a'&&cierra)) anotar(' ');
    }
    if (/^h[1-6]$/.test(tag)) {cerrarH(); if (!cierra) h={texto:''};}
    if (tag==='a') {
      cerrarA();
      if (attrs&&(!modoLector||!Object.hasOwn(attrs,'download'))) a={url:resolver(attrs.href),texto:'',etiqueta:(attrs['aria-label']||attrs.title||'').slice(0,400)};
    }
    if (tag==='img'&&attrs) {
      const dest=resolver(attrs.src||attrs['data-src']);
      const alt=limpiar(attrs.alt||attrs['aria-label']||attrs.title||'').slice(0,300);
      if (a&&!a.etiqueta) a.etiqueta=alt;
      if (dest&&!fotos.has(dest)) {
        if (salida.imagenes.length<MAX_RECURSOS) {
          fotos.add(dest);
          salida.imagenes.push(referencia(alt,dest));
        } else salida.truncado=true;
      }
    }
  }
  cerrarA(); cerrarH();
  salida.titulo=limpiar(salida.titulo);
  salida.texto=limpiar(cuerpo.join(''));
  if (modoLector) salida.bloques=cuerpo.join('').split(/\n+/).map(limpiar).filter(Boolean);
  salida.truncado ||= caracteres>MAX_TEXTO;
  salida.aviso=paginaBloqueada(base,salida.titulo,salida.texto,s);
  if (!salida.aviso&&salida.truncado) salida.aviso='La extracción es parcial por tamaño o etiquetas incompletas.';
  if (!salida.aviso&&!salida.texto&&!salida.enlaces.length&&!salida.imagenes.length) salida.aviso='No encontré contenido HTML estático legible. La página podría depender de JavaScript.';
  return salida;
}

export function resultadosGoogle61(pagina) {
  const origen=validarURL61(pagina.url);
  revisarGoogle(origen);
  if (!esGoogle(origen)||origen.protocol!=='https:') fallo('No recibí una página de búsqueda de Google.');
  if (pagina.aviso?.startsWith('Google pidió')) fallo(pagina.aviso);
  const enlaces=[],unicos=new Set();
  for (const item of pagina.enlaces) {
    let u;
    try {
      u=validarURL61(item.url,origen);
      if (['www.google.com','google.com'].includes(u.hostname)&&u.pathname==='/url') {
        const destino=u.searchParams.get('q')||u.searchParams.get('url');
        if (!destino) continue;
        u=validarURL61(destino);
      }
    } catch {continue;}
    if (/(^|\.)(google\.com|googleusercontent\.com|gstatic\.com|googleadservices\.com|doubleclick\.net)$/.test(u.hostname)||unicos.has(u.href)) continue;
    unicos.add(u.href);
    enlaces.push({texto:limpiar(item.texto||'').slice(0,400)||u.hostname,url:u.href});
  }
  if (!enlaces.length) fallo('No pude identificar resultados externos en el HTML de Google. Puede requerir JavaScript o verificación. No puedo concluir que no existan resultados.');
  return {...pagina,enlaces};
}

const plegar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export function coincidencias61(pagina,consulta,{entera=false}={}) {
  const q=plegar(limpiar(consulta??'').slice(0,300));
  if (!q) return [];
  const texto=limpiar((pagina.titulo||'')+' '+(pagina.texto||'')).normalize('NFC');
  const bajo=plegar(texto), halladas=[];
  let pos=0;
  while (halladas.length<6) {
    const i=bajo.indexOf(q,pos);
    if (i<0) break;
    // «La palabra mar» excluye submarino y mares. No interpreto los
    // caracteres del usuario como una expresión regular.
    if (entera && (/[\p{L}\p{N}_]$/u.test(bajo.slice(Math.max(i-2,0),i)) ||
                   /^[\p{L}\p{N}_]/u.test(bajo.slice(i+q.length,i+q.length+2)))) {
      pos=i+1;
      continue;
    }
    const inicio=Math.max(0,i-72), fin=Math.min(texto.length,i+q.length+100);
    halladas.push((inicio?'…':'')+texto.slice(inicio,fin)+(fin<texto.length?'…':''));
    pos=i+q.length+100;
  }
  return halladas;
}
