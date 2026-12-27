import {idioma29,intencion29} from './idioma29.mjs';
import {reservado24} from './aprender24.mjs';
const j=JSON.stringify;
const TIPOS=['necesita','lugar','clase','estado','propiedad'];
const limpia=t=>String(t).replace(/^[\s,¿¡«"]+|[.,?!;»"\s]+$/gu,'').trim().replace(/^(?:el |la |los |las |al |un |una |mi |mis |del )/i,'').trim();
const clave=t=>idioma29(limpia(t));
const safe=t=>typeof t==='string'&&t.length<=68&&/^[\p{L}\d][\p{L}\d ._+-]*$/u.test(t)&&!reservado24(t)&&!/(?:\d[ ._-]?){6}/.test(t);
const conecta=(a,b)=>a.t===b.t&&clave(a.s)===clave(b.s)&&(!['necesita','propiedad'].includes(a.t)||clave(a.v)===clave(b.v));
const hechos=(lista,t,s)=>lista.filter(f=>f.t===t&&(!s||clave(f.s)===clave(s)));
function validarDato(f){
 if(!f||!TIPOS.includes(f.t)||!safe(f.s)||!safe(f.v)||!clave(f.v)||!clave(f.s)||f.t==='estado'&&!['operativo','detenido'].includes(f.v))throw Error('Para este mapa usa nombres cortos de objetos o procesos, sin datos personales.');
 return {s:f.s,t:f.t,v:f.v}
}
export function leerMapa29(a){
 if(a===undefined)return {activo:false,base:[],eventos:[]};
 if(!a||typeof a.activo!=='boolean'||!Array.isArray(a.base)||a.base.length>96||!Array.isArray(a.eventos)||a.eventos.length>128)throw Error('Estructura del mapa incompatible.');
 const b={activo:a.activo,base:a.base.map(validarDato),eventos:a.eventos.map(e=>{
  if(!Number.isSafeInteger(e.fecha)||e.fecha<0||e.fecha>8e15||!Array.isArray(e.lista)||e.lista.length>12||!e.lista.length)throw Error('Episodio no válido.');
  return {fecha:e.fecha,lista:e.lista.map(validarDato)}
 })};
 if(!b.activo&&(b.base.length||b.eventos.length))throw Error('Hay datos con el mapa desactivado.');
 const ult=materializar(b);if(ult.length>96)throw Error('Demasiadas relaciones.');return b
}
function colocar(l,f){return [...l.filter(x=>!conecta(f,x)),f]}
export function hechosMapa57(m){return m?materializar(m).map(f=>({...f})):[]}
function materializar(m){return m.eventos.reduce((a,z)=>z.lista.reduce(colocar,a),m.base)}
export function iniciarMapa29(m){return m.activo?leerMapa29(m):leerMapa29()}
function rutas(lista,t,inicio,inversa=false){
 const aristas=hechos(lista,t),cola=[{ruta:[inicio]}],visitado=new Set([clave(inicio)]),salida=[];
 for(let i=0;i<cola.length;i++){
  const a=cola[i].ruta;
  for(const f of aristas){
   const [x,y]=inversa?[f.v,f.s]:[f.s,f.v];
   if(clave(x)!==clave(a.at(-1))||visitado.has(clave(y)))continue;
   visitado.add(clave(y));const ruta=a.concat(y);cola.push({ruta});salida.push(ruta)
  }
 }
 return salida
}
function agregar(m,lista){
 let l=materializar(m);let nuevos=[];
 for(const parte of lista){
  const f=validarDato(parte);
  if(l.some(x=>conecta(x,f)&&clave(x.v)===clave(f.v)))continue;
  if(['necesita','lugar','clase'].includes(f.t)&&(clave(f.s)===clave(f.v)||rutas(l,f.t,f.v).some(r=>clave(r.at(-1))===clave(f.s))))throw Error('Esa relación cerraría un ciclo. Conservé el estado anterior. ¿Qué enlace tendría que cambiar?');
  l=colocar(l,f);
  if(l.length>96)throw Error('Llegué al máximo de 96 relaciones en el mapa.');
  nuevos.push(f)
 }
 if(!nuevos.length)return false;
 if(nuevos.length>12)throw Error('Separa el cambio en grupos de hasta doce hechos.');
 m.eventos.push({fecha:Date.now(),lista:nuevos});
 while(m.eventos.length>128)m.base=m.eventos.shift().lista.reduce(colocar,m.base);
 return true
}
const capital=t=>t[0].toUpperCase()+t.slice(1);
function frase(f){if(f.t==='estado')return f.s+(f.v==='operativo'?' funciona':' no funciona');return f.s+' '+({necesita:'requiere',lugar:'está dentro de',clase:'pertenece a la clase',estado:'está',propiedad:'tiene la propiedad'})[f.t]+' '+f.v}
function segmentos(s){
 return s.replace(/^(?:(?:no|corrijo|rectifico|en realidad|ahora|me equivoqu[eé]|perd[oó]n|luego)[, ]+)+/i,'').replace(/^(?:en (?:mi |el )?(?:proyecto|taller|mapa|sistema|experimento)[,:]?\s*|(?:recuerda|anota) que )/i,'').split(/(?:[.;]\s+|\n+|,\s*(?=[^,]{1,40} (?:depende|requiere|est[aá]|contiene))| y (?=(?:[A-Za-zÀ-ÿ0-9_-]+ ){1,4}(?:depende |requiere |contiene |est[aá] (?:en|dentro|operativo|detenido))))/i).filter(Boolean)
}
function parsear(s,h){
 s=s.replace(/\bdel\b/gi,'de el').replace(/^(?:(?:no|corrijo|rectifico|en realidad|ahora|me equivoqu[eé]|perd[oó]n|luego)[, ]+)+/i,'').replace(/[.!?]+$/g,'').trim();
 let m,datos=[];
 function pon(a,t,b){
  a=limpia(a);b=limpia(b);
  if(/^(?:eso|esa|este|esta|[eé]l|ella|lo|la|su|el mismo|la misma)$/i.test(a)&&h.foco)a=h.foco;
  if(!a||!b)return;
  datos.push({s:a,t,v:b})
 }
 if((m=s.match(/^(.{1,68}?) (?:depende de|necesita|requiere|solo funciona con|no funciona sin|precisa|se apoya en) (.+)$/i))){
  for(const z of m[2].split(/, | y (?:de )?/i))pon(m[1],'necesita',z)
 }else if((m=s.match(/^(.{1,68}?) (?:es (?:indispensable|necesari[oa]|imprescindible) para|alimenta|habilita) (.{1,68})$/i)))pon(m[2],'necesita',m[1]);
 else if((m=s.match(/^(.{1,68}?) (?:contiene|alberga|guarda dentro|incluye dentro) (.{1,68})$/i)))pon(m[2],'lugar',m[1]);
 else if((m=s.match(/^(.{1,68}?) (?:est[aá] (?:dentro de|dentro del|ubicad[oa] en|guardad[oa] en)|se encuentra dentro de|va dentro de|est[aá] metid[oa] en) (.{1,68})$/i)))pon(m[1],'lugar',m[2]);
 else if((m=s.match(/^(.{1,68}?) (?:es (?:un |una )?(?:tipo|clase|ejemplar|subtipo) de|pertenece a (?:la )?categor[ií]a|es (?:un|una) ejemplar de) (.{1,68})$/i)))pon(m[1],'clase',m[2]);
 else if((m=s.match(/^(.{1,68}?) (?:tiene la propiedad|se caracteriza por|presenta el rasgo|tiene el atributo) (.{1,68})$/i)))pon(m[1],'propiedad',m[2]);
 else if((m=s.match(/^(.{1,68}?) (?:est[aá] |qued[oó] |se encuentra |ha |se )?(apagad[oa]|detenid[oa]|averiad[oa]|fallando|fall[oó]|falla|se detuvo|detuvo|ca[ií]d[oa]|cay[oó]|no funciona|sin servicio|fuera de servicio|funciona|volvi[oó] a funcionar|list[oa]|en l[ií]nea|operativ[oa]|encendid[oa]|activ[oa]|recuper[oó]|reparad[oa])$/i)))pon(m[1],'estado',/funciona$|list|operativ|encendid|reparad|activ|l[ií]nea|recuper/i.test(m[2])&&!/^no /i.test(m[2])?'operativo':'detenido');
 else if(h.foco&&(m=s.match(/^(?:depende (?:ahora )?de|necesita|requiere) (.+)$/i)))pon(h.foco,'necesita',m[1]);
 return datos
}
const unir=a=>a.length>1?a.slice(0,-1).join(', ')+' y '+a.at(-1):a.join('');
function estado(lista,x){
 const paths=[[x],...rutas(lista,'necesita',x)];
 const fallos=[],faltantes=[];
 for(const r of paths){
  const fin=r.at(-1),st=hechos(lista,'estado',fin)[0];
  if(st?.v==='detenido')fallos.push(r);
  else if(!st&&(r.length===1&&!paths[1]||!hechos(lista,'necesita',fin).length))faltantes.push(fin)
 }
 const msg=fallos.length?'Hay un bloqueo para '+x+'. La cadena afectada es '+fallos.map(r=>r.join(' → ')).join(' y ')+'.':faltantes.length?'No puedo confirmar que '+x+' funcione. Falta saber el estado de '+unir(faltantes)+'.':'Para '+x+' se cumplen los requisitos declarados. Falta comprobar su ejecución real.';
 return {msg,fallos,faltantes,rutas:paths.slice(1)}
}
function responderMapa(l,h,q,m){
 const n=idioma29(q).replace(/\bdel\b/g,'de el').replace(/^(?:(?:y |entonces |ahora |dime |por favor |si |me dices )*)/,'').replace(/[¿?]/g,'');
 let x=null,tipo=null,consulta=n.replace(/(?: (?:ahora|hoy|en mi mapa|en el mapa|en este momento))$/,'');
 for(const [re,k]of [[/^(?:que (?:hay|tengo) (?:en|dentro de)|que contiene|cuales estan en|que guarda) (.+)$/,'contenido'],[/^(?:donde (?:esta|estan|queda|quedo|se encuentra|se guarda)|en que lugar esta|localiza) (.+)$/,'lugar'],[/^(?:de que depende|que necesita|que requiere|cuales son los requisitos de|que hace falta para|que necesita para funcionar) (.+)$/,'requisitos'],[/^(?:que (?:depende|dependeria) de|a (?:que|quien) afecta|que usa|que necesita de|que procesos dependen de|que se afecta si falla|que dejo de funcionar por) (.+)$/,'consecuencia'],[/^(?:que (?:propiedades|rasgos|atributos|caracteristicas) tiene|que hereda) (.+)$/,'propiedades'],[/^(?:que sabemos de|que sabes (?:de|sobre)|que recuerdas de|resume (?:lo de|lo que sabes de)|hablame de) (.+)$/,'resumen'],[/^(?:funciona|funcionaria|puede funcionar|podria funcionar|puede arrancar|se puede ejecutar|como esta|cual es el estado de|arranca|podra funcionar|por que (?:falla|no funciona|no arranca|se detuvo)|esta bloquead[oa]) (.+)$/,'estado'],[/^(.+) (?:puede (?:funcionar|arrancar)|funcionaria|funciona bien)$/,'estado']]){
  const a=consulta.match(re);if(a){x=limpia(a[1].replace(/ para (?:funcionar|arrancar)$/,''));tipo=k;break}
 }
 if(!tipo&&/^(?:(?:que|quien) (?:la |lo |le )?(?:esta )?(?:frenando|frena|bloquea|bloqueando|impide|detiene|deteniendo)|por que (?:no arranca|no funciona|se detuvo|falla))$/.test(consulta)){
  const raiz=new Map(hechos(l,'necesita').map(t=>[clave(t.s),t.s]));
  for(const r of hechos(l,'necesita'))raiz.delete(clave(r.v));
  if(raiz.size>1)return ['desambiguación','¿Te refieres a '+[...raiz.values()].join(' o ')+'? Hay varias cadenas de requisitos.'];
  if(raiz.size===1){x=[...raiz.values()][0];tipo='estado'}
 }
 if(!tipo&&h.foco&&/^(?:y )?(?:de que depende|que necesita|que requiere|que contiene|que hereda|funciona|funcionaria|puede funcionar|donde esta)$/.test(consulta))return responderMapa(l,h,consulta+' '+h.foco,m);
 if(!tipo&&h.foco&&/^(?:y |entonces |ahora )/.test(idioma29(q))&&l.some(f=>clave(f.s)===clave(consulta)||clave(f.v)===clave(consulta))){x=limpia(consulta);tipo=h.ultima||'resumen'}
 if(!tipo&&h.foco&&n.length<=90&&!/\b(?:escribe|funcion|programa|calcula|proyecto en|prueba con)\b/.test(n)){
  const g=intencion29(m,n);
  if(g.margen>.28&&/^(?:y |que |a que |de que |cuales |como |quien )/.test(n))tipo=({'consecuencias':'consecuencia','causa':'requisitos','referencia':'lugar','memoria':'resumen'})[g.top];
  if(tipo){
   const incluidos=[...new Set(l.flatMap(f=>[f.s,f.v]).filter(k=>k.length>2&&(' '+n+' ').includes(' '+clave(k)+' ')))];
   if(incluidos.length>1)return ['desambiguación','Mencionaste '+unir(incluidos)+'. ¿Por cuál empiezo?'];
   x=incluidos[0]||h.foco
  }
 }
 if(!tipo||!x)return null;
 if(/^(?:eso|ella|el|este|esa|el mismo|la misma|ello|ahi|all[ií])$/.test(x))x=h.foco;
 if(!x)return null;
 const nombre=l.flatMap(f=>[f.s,f.v]).find(z=>clave(z)===clave(x))||(clave(x)===clave(h.foco)?h.foco:null);
 if(!nombre)return null;
 h.foco=nombre;h.ultima=tipo;
 const ruta=rutas(l,'necesita',nombre);
 const razon=(p)=>'Seguí los enlaces que me diste. '+p.map(x=>x.join(' → ')).join(' · ')+'.';
 const res=(z,p)=>[tipo,z,p?.length?razon(p):'Solo utilicé las relaciones explícitas del mapa.'];
 if(tipo==='estado'){const a=estado(l,nombre);return res(a.msg,a.rutas)}
 if(tipo==='requisitos')return res(ruta.length?nombre+' requiere '+unir(ruta.filter(x=>x.length===2).map(x=>x[1]))+'. '+(ruta.some(x=>x.length>2)?'Indirectamente también requiere '+unir(ruta.filter(x=>x.length>2).map(x=>x.at(-1)))+'.':''):'No tengo requisitos declarados para '+nombre+'.',ruta);
 if(tipo==='consecuencia'){const r=rutas(l,'necesita',nombre,true);return res(r.length?'Un fallo de '+nombre+' afecta a '+unir(r.map(x=>x.at(-1)))+'.':'No hay un proceso registrado que dependa de '+nombre+'.',r)}
 if(tipo==='lugar'){const r=rutas(l,'lugar',nombre);return res(r.length?nombre+' está en '+r.map(x=>x.at(-1)).join(', dentro de ')+'.':'No conozco la ubicación de '+nombre+'.',r)}
 if(tipo==='contenido'){const r=rutas(l,'lugar',nombre,true);return res(r.length?'En '+nombre+' se encuentran '+unir(r.map(x=>x.at(-1)))+'.':'No conozco el contenido de '+nombre+'.',r)}
 if(tipo==='propiedades'){
  const r=[[nombre],...rutas(l,'clase',nombre)],ps=r.flatMap(t=>hechos(l,'propiedad',t.at(-1)).map(v=>t.concat(v.v)));
  return res(ps.length?'Propiedades de '+nombre+' · '+unir([...new Set(ps.map(t=>t.at(-1).replace(/^de /i,'')))])+'.':'No tengo propiedades para '+nombre+'.',ps)
 }
 const f=l.filter(f=>clave(f.s)===clave(nombre));
 return res((f.length?f.map(a=>capital(frase(a))).join('. ')+'. ':'')+(ruta.length?estado(l,nombre).msg:f.length?'':'Solo tengo referencias indirectas a '+nombre+'.'),ruta)
}
export function conversar29(q,h,d,p,modelo){
 const m=h.mapa,n=idioma29(q),pausa=!!p.topics?.paused,l=materializar(m);
 if(/^\/historia(?: |$)/.test(n)){
  const op=n.split(' ')[1]||'ver';
  if(op==='borrar'||op==='desactivar'){d.mapa=leerMapa29();h.mapa=leerMapa29();h.foco=null;h.respuesta=null;return ['memoria','Borré el mapa y sus episodios del perfil activo. El registro está desactivado.']}
  if(op==='activar'){
   if(pausa)return ['memoria','El aprendizaje está en pausa.'];
   if(!m.activo){h.mapa={activo:true,base:[],eventos:[]};d.mapa=h.mapa;h.foco=null}
   return ['memoria','Registro activo para los hechos de proyecto que compartas desde ahora. Conservo hasta 128 cambios y el estado del mapa. Los mensajes completos quedan fuera del registro.']
  }
  if(op==='deshacer'){
   if(pausa)return ['memoria','El aprendizaje está en pausa.'];
   const f=m.eventos.pop();h.foco=null;return ['memoria',f?'Deshice el último episodio. '+(materializar(m).map(frase).join('. ')||'El mapa quedó vacío.'):'No hay cambios recientes para deshacer.']
  }
  if(!['ver','resumen'].includes(op))return ['memoria','Usa /historia activar, ver, resumen, deshacer o borrar. Desactivar también borra este registro.'];
  return ['memoria',(m.activo?'Registro persistente':'Mapa de este hilo')+' · '+m.eventos.length+' episodios.\n'+(op==='ver'?m.eventos.slice(-12).map(e=>new Date(e.fecha).toISOString().slice(0,10)+' · '+e.lista.map(frase).join('. ')):l.map(frase)).join('\n')]
 }
 if(n==='/mapa'||/^(?:resume|muestra|dime) (?:el |mi )?(?:mapa|proyecto completo)$/.test(n))return ['mapa',l.length?l.map(frase).join('. ')+'.':'El mapa está vacío. Prueba «Taller depende de Banco. Banco necesita Energía».'];
 if(q.startsWith('/'))return null;
 if(!l.length&&!/\b(?:depende del?|requiere|solo funciona con|no funciona sin|es necesario para|es indispensable para|contiene|alberga|dentro del?|subtipo de|ejemplar de|tipo de|clase de|tiene la propiedad|necesita|esta operativo|esta detenido|propiedad|mapa|alimenta)\b/.test(n))return null;
 if(reservado24(q)||/^(?:no quiero|no guardes|no aprendas|cuando digo|para mi |solo escucha|si te digo|hoy estoy|estoy |que es |explica|tengo )/.test(n))return null;
 if(/^(?:deshaz|revierte) (?:el |la )?ultim[oa] (?:episodio|cambio del mapa|evento)$/.test(n))return conversar29('/historia deshacer',h,d,p,modelo);
 if(/^(?:que cambio|que paso|cual fue el ultimo cambio|que fue lo ultimo que aprendiste)(?: en (?:el|mi) (?:mapa|proyecto))?$/.test(n)&&m.eventos.length){
  const ant=m.eventos.at(-1),base=materializar({...m,eventos:m.eventos.slice(0,-1)});
  return ['historial',ant.lista.map(f=>{const previo=base.find(b=>conecta(b,f));return (previo?'Antes, '+frase(previo).replace(' está ',' estaba ').replace(' requiere ',' requería ').replace(' funciona',' funcionaba')+'. Ahora, ':'Registré que ')+frase(f)+'.'}).join(' ')]
 }
 const situacion=n.replace(/\bdel\b/g,'de el');
 const ubi=situacion.match(/^(.+?) (?:esta|queda|se encuentra) dentro de (.+)$/);
 if(ubi&&/[¿?]/.test(q)&&l.length){
  const nombre=x=>l.flatMap(f=>[f.s,f.v]).find(v=>clave(v)===clave(limpia(x)));
  const a=nombre(ubi[1]),b=nombre(ubi[2]);
  if(a&&b){
   const va=(a,b)=>rutas(l,'lugar',a).find(t=>clave(t.at(-1))===clave(b));
   const ida=va(a,b),vuelta=va(b,a),camino=t=>capital(t[0])+' está dentro de '+t.slice(1).join(', dentro de ');
   return ['orientación',ida?'Sí. '+camino(ida)+'.':vuelta?'No. La relación está al revés. '+camino(vuelta)+'.':'No tengo una relación confirmada entre '+a+' y '+b+'.']
  }
 }
 const color=situacion.match(/^(?:de que color es|que color tiene|cual es el color de) (.+)$/);
 if(color&&l.length){
  const obj=limpia(color[1]),raices=[obj,...rutas(l,'clase',obj).map(t=>t.at(-1))];
  const props=raices.flatMap(x=>hechos(l,'propiedad',x).map(a=>a.v)).filter(v=>/^(?:color |rojo|amarillo|verde|azul|negro|blanco|naranja|violeta|gris|morado|rosa|cafe|marron)/.test(clave(v)));
  return ['propiedad',props.length?'Tengo registrado '+unir(props)+' para '+obj+'.':'No me has indicado el color de '+obj+'.']
 }
 if(l.length&&/^(?:que|quien) (?:no funciona|(?:esta )?fallando|fallo|falla|se detuvo|se cayo)(?: y por que)?$/.test(n)){
  const fallos=hechos(l,'estado').filter(a=>a.v==='detenido');
  return ['diagnóstico',fallos.length?fallos.map(a=>{
   const camino=estado(l,a.s).fallos.filter(t=>t.length>1);
   return capital(frase(a))+'. '+(camino.length?'Otros bloqueos declarados · '+camino.map(x=>x.join(' → ')).join(', ')+'.':'Me falta evidencia para explicar la causa.')
  }).join(' '):'Todavía no me has indicado qué componente está fallando.']
 }
 const hipotetico=n.replace(/^que cambia si /,'que pasaria si ').replace(/ (?:deja de funcionar|se desconecta|pierde alimentacion)$/,' falla').replace(/^(?:y )?(?:que (?:sucederia|pasaria|ocurriria|cambiaria) )?(?:en caso de |de |al |si )(?:cortarse|interrumpirse|caerse|fallar|apagarse|detenerse|averiarse|se corta|se cortara|se interrumpe|se interrumpiera) (.+)$/,'si falla $1').replace(/^que ocurriria si /,'que pasaria si ');
 const sup=hipotetico.match(/^(?:y )?(?:que pasaria |que ocurre |que cambiaria |que se afecta |que se afecta(?:ria)? |que sucederia )?si (.+?)(?:, (?:que pasaria|que cambiaria|puede funcionar (.+)|funcionaria (.+)))?$/);
 if(sup&&l.length){
  let suf=sup[1].replace(/^(?:se cae|falla|fallara|se detiene|se apaga) (.+)/,'$1 detenido').replace(/ (?:fallara|dejara de funcionar|se apagara|se cae|falla|se apaga|se detiene|se detuviera)$/,' detenido').replace(/ (?:se recupera|volviera a funcionar|se repara|arranca)$/,' operativo');
  const a=parsear(suf,h)[0];
  if(a?.t==='estado'&&l.some(f=>clave(a.s)===clave(f.s)||clave(a.s)===clave(f.v))){
   const original=s=>l.flatMap(f=>[f.s,f.v]).find(v=>clave(v)===clave(s))||s;
   a.s=original(a.s);
   const virtual=colocar(l,a),destino=sup[2]||sup[3],afectados=destino?[original(limpia(destino))]:rutas(l,'necesita',a.s,true).map(r=>r.at(-1));
   if(!afectados.length)afectados.push(a.s);
   return ['contrafactual','Supuesto · '+frase(a)+'. '+afectados.map(z=>estado(virtual,z).msg).join(' ')+' El mapa original sigue igual.','Cambié un único estado en una copia y recorrí sus dependientes.']
  }
 }
 if(l.length&&!/[.;] .+/.test(q)){const r=responderMapa(l,h,q,modelo);if(r)return r}
 const partes=segmentos(q),pregunta=partes.length>1&&/[?¿]/.test(partes.at(-1))?partes.pop():null;
 if(!partes.length||partes.some(t=>/[?¿]/.test(t))||/^(?:que|donde|por que|como|puede|si|de que|cual|cuando|funciona|explica|escribe|calcula|programa una)\b/.test(n))return null;
 const a=partes.map(t=>parsear(t,h));
 if(a.some(v=>!v.length))return null;
 if(pausa)return ['memoria','El aprendizaje está en pausa. Dejé el mapa como estaba.'];
 const facts=a.flat(),cambio=agregar(m,facts);h.foco=facts.at(-1).s;
 if(pregunta){const r=responderMapa(materializar(m),h,pregunta,modelo);if(r)return r}
 const prev=facts.flatMap(f=>l.filter(g=>conecta(f,g)&&clave(f.v)!==clave(g.v)));
 return ['mapa',(prev.length?'Actualicé el mapa. ':'')+facts.map(f=>capital(frase(f))).join('. ')+'. '+(!cambio?'Ya lo tenía registrado.':m.activo?'Lo añadí al historial de este perfil.':'Lo usaré en esta conversación.'),'El dato procede de lo que acabas de decirme.']
}

// Una duda por dependencia sin estado. Solo se usa la vista actual del mapa.
export function huecos35(mapa){
 if(!mapa)return [];
 const l=materializar(mapa),arestas=hechos(l,'necesita');
 const origenes=new Map(arestas.map(f=>[clave(f.s),f.s]));
 const destinos=new Map(arestas.map(f=>[clave(f.v),f.v]));
 const estados=new Map(hechos(l,'estado').map(f=>[clave(f.s),f.v]));
 const qs=[];
 for(const [k,parte] of destinos){
  if(origenes.has(k)||estados.has(k))continue;
  const afectados=rutas(l,'necesita',parte,true).map(r=>r.at(-1));
  const relevantes=afectados.filter(s=>!destinos.has(clave(s)));
  if(!relevantes.length)continue;
  const choque=relevantes.some(s=>estados.get(clave(s))==='detenido');
  qs.push({parte,afectados,relevantes,choque});
 }
 return qs.sort((x,y)=>Number(y.choque)-Number(x.choque)||y.relevantes.length-x.relevantes.length||y.afectados.length-x.afectados.length)
}
