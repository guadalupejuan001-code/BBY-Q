import {bajo23} from './intencion23.mjs';
import {cap23} from './hilo23.mjs';
import {clave24,limpia24,numero24,tema24,tu24} from './lengua24.mjs';

const instante=/^(?:(?:al final|esta mañana|hoy|antes|ayer|anoche|ahora|despu[eé]s|luego|tambi[eé]n|entonces|en realidad|m[aá]s tarde|por fin|yo|oye|pues|ya|y)[, ]+)+/i;
const fecha='(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)';
const cuando=new RegExp('^(?:el |este |para el |al )?('+fecha+'|hoy|mañana|pasado mañana)(?: (a (?:las? )?[\\p{L}\\d: ]+|por la (?:mañana|tarde|noche)))?$','iu');
const formato=s=>{const m=limpia24(s).match(cuando);return m?(/^(hoy|ma[ñn]ana|pasado)/i.test(m[1])?'':'el ')+m[1]+(m[2]?' '+m[2]:''):null};
const encaja=(s,x)=>(' '+bajo23(s)+' ').includes(' '+x.k+' ');
const lista=a=>a.map(x=>tema24(x.tema)).join(' o ');
const lugar=s=>limpia24(s).replace(/^(?:al |del )/i,'en el ').replace(/^a /i,'en ');
const monedas=/^(?:pesos?|d[oó]lares?|euros?)$/i;
function cuenta(raw){
 const z=raw.match(/^(?:(?:yo |a[l] principio |de entrada )?)(tengo|ten[ií]a|tra[ií]a|llevaba|empec[eé] con|comenc[eé] con|arranqu[eé] con|sal[ií] con|pagu[eé]|gast[eé]|us[eé]|me gast[eé]|me dieron|recib[ií]|me pagaron|gan[eé]|encontr[eé]|compr[eé] .{1,60}? por) (?:otros |otras )?(\d{1,7}|[a-záéíóú]+(?: y [a-záéíóú]+)?)(?: (.*))?$/iu);
 if(!z)return null;
 const n=numero24(z[2]),mon=z[3]?.split(' ')[0],unidad=monedas.test(mon)?bajo23(mon):'';
 if(n===null||/[\d.,]/.test(z[3]||'')||(!unidad&&z[3]&&!/^(?:en |por |para |de |m[aá]s$)/i.test(z[3])))return null;
 const inicio=/^(tengo|tenia|traia|llevaba|empece|comence|arranque|sali)/.test(bajo23(z[1]));
 if(inicio&&!unidad)return null;
 const moneda=unidad.startsWith('dolar')?'dólares':unidad?unidad.replace(/s$/,'')+'s':'';
 return {inicio,n,moneda,signo:/^(pague|gaste|use|me gaste|compre)/.test(bajo23(z[1]))?-1:1}
}
export function interpretarEscena24(c){
 const {raw,t,h,busca,listaDe,guarda,acto,pred,esPregunta}=c,s=raw.replace(instante,'').replace(/^(Le|Me|Ya|Se|Él|Ella) /,w=>w.toLowerCase()),a=bajo23(s);
 const resp=(texto,dato,plan='contar')=>({plan,texto,dato});
 const elegir=(tipo,peticion)=>{
  const opciones=listaDe(tipo),conNombre=opciones.filter(x=>encaja(peticion,x));
  if(conNombre.length){
   const max=Math.max(...conNombre.map(d=>d.k.length));
   return conNombre.filter(d=>d.k.length===max)
  }
  return []
 };
 const entre=(tipo,opciones,accion,datos={})=>{
  h.pendiente={tipo,claves:opciones.slice(0,4).map(x=>x.k),accion,...datos};
  return resp('Hay varias posibilidades. ¿Te refieres a '+lista(opciones.slice(0,4))+'?',null,'aclarar')
 };
 function respuesta(d,accion,extra){
  if(!d)return null;
  h.foco={tipo:d.tipo,k:d.k};
  if(accion==='traslado'){
   const x=guarda('lugar',d.tema,extra.lugar,{anterior:d.v});
   return {plan:'destino',dato:x}
  }
  if(accion==='rectifica'){
   const x=guarda('agenda',d.tema,extra.nueva,{anterior:d.v});
   return {plan:'fecha',dato:x}
  }
  if(accion==='devuelto')return devolucion(d,extra.persona);
  return {plan:accion,dato:d}
 }
 function devolucion(d,persona){
  if(persona&&clave24(persona)!==clave24(d.receptor))return resp('Me habías dicho que el préstamo fue a '+d.receptor+'. ¿Intervino también '+persona+'?',d,'contraste');
  if(d.devuelto)return resp('Ya había registrado la devolución a '+d.dueno+'.',d);
  const x=guarda('prestamo',d.tema,d.dueno,{dueno:d.dueno,receptor:d.receptor,actual:d.dueno,devuelto:true,origen:d.origen});
  return resp((x.dueno==='tú'?'Recuperaste ':cap23(x.dueno)+' recuperó ')+tema24(x.tema)+'.',x)
 }
 let m;
 const pendiente=h.pendiente;
 if(pendiente){
  const xs=pendiente.claves.map(k=>busca(pendiente.tipo,k)).filter(Boolean);
  const ref=clave24(t.replace(/^(?:me referia al? |me refiero al? |quise decir |es |era |dije |sobre |el de |la de )/,''));
  const item=/^(?:primer[oa]?|1)$/.test(ref)?xs[0]:/^(?:segund[oa]|2)$/.test(ref)?xs[1]:xs.find(x=>x.k===ref);
  h.pendiente=null;
  if(item)return respuesta(item,pendiente.accion,pendiente)
 }
 if(!esPregunta){
  const q=cuenta(s);
  if(q){
   const old=busca('saldo','dinero');
   if(!q.inicio&&!old)return resp('Para calcular lo que queda, me falta saber cuánto tenías al principio.',null,'duda');
   if(!q.inicio&&q.moneda&&old.moneda!==q.moneda)return resp('El saldo está en '+old.moneda+' y este movimiento en '+q.moneda+'. Prefiero llevarlos por separado.',old,'contraste');
   const v=q.inicio?q.n:old.v+q.signo*q.n;
   const expresion=q.inicio?String(v):((old.cuenta.length>100?String(old.v):old.cuenta)+(q.signo<0?' − ':' + ')+q.n);
   const d=guarda('saldo','dinero',v,{cuenta:expresion,moneda:q.moneda||old.moneda});
   return q.inicio?resp('Partimos de '+v+' '+d.moneda+'.',d):{plan:'saldo',dato:d}
  }
 }
 if(/(?:^| )(?:cuanto (?:dinero |me |dinero me |efectivo |tengo |me ha |me deberia )*(?:quedo|queda|sobro|sobra|tengo)|con cuanto (?:me quede|termine)|(?:mi |que )?saldo|cuanta (?:plata|lana|pasta))\b/.test(t)||acto==='saldo'&&esPregunta&&/cuant|saldo/.test(t)){
  const d=busca('saldo','dinero');if(d)return {plan:'saldo',dato:d};
  if(/dinero|saldo|plata|lana|pesos/.test(t))return resp('Me falta la cantidad inicial para saber tu saldo.',null,'duda')
 }
 if(!esPregunta&&(m=s.match(/^(?:([\p{Lu}][\p{L}-]{1,24}) )?(?:le )?(prest[eé]|prest[oó]) (.{1,70}?) a ([\p{L}][\p{L} -]{0,36})$/u))){
  if(!m[1]&&bajo23(m[2])==='presto')return resp('¿Quién hizo el préstamo?',null,'aclarar');
  const dueno=m[1]||'tú',receptor=m[4].replace(/ (?:hoy|ayer|el .*)$/i,''),obj=m[3].replace(/^su /i,'').replace(/^sus /i,'');
  let tema=m[3];
  if(/^sus? /i.test(tema)){
   const sust=bajo23(obj.split(' ')[0]);
   const esFem=/^(?:llaves?|luz|flor|tablets?|bicis?|fotos?|manos?|motos?|clases?|radios?)$/.test(sust)||/as?$/.test(sust)&&!/^(?:mapas?|problemas?|temas?|programas?|dias?|paraguas)$/.test(sust);
   tema=(/^sus /i.test(tema)?(esFem?'las ':'los '):(esFem?'la ':'el '))+obj
  }
  const d=guarda('prestamo',tema,receptor,{actual:receptor,dueno,receptor,devuelto:false});
  return {plan:'tenencia',dato:d}
 }
 if(!esPregunta&&listaDe('prestamo').length&&(m=s.replace(/^(?:[eé]l|ella) /i,'').match(/^(?:([\p{Lu}][\p{L}-]{1,24}) )?(?:(?:se|me|le) )?(?:(?:la|lo|los|las) )?(?:devolvi[oó]|regres[oó])(?: (.*))?$/u))){
  const persona=/^(?:el|ella)$/i.test(bajo23(m[1]||''))?'':m[1];
  const elegidas=elegir('prestamo',t);
  if(!elegidas.length&&m[2]&&!/^(?:hoy|ayer|anoche|a |el (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo))/.test(m[2]))return resp('No ubico un préstamo de ese objeto.',null,'duda');
  const xs=elegidas.length?elegidas:listaDe('prestamo').filter(d=>!d.devuelto&&(!persona||clave24(persona)===clave24(d.receptor)));
  if(xs.length>1)return entre('prestamo',xs,'devuelto',{persona});
  if(xs.length)return devolucion(xs[0],persona)
 }
 if(/^(?:y |ahora |entonces |dime )*(?:quien (?:tiene|lo tiene|la tiene|los tiene|las tiene|recupero|se quedo|presto|devolvio|guarda|es (?:el |la )?dueñ)|a quien (?:le )?prest|en manos de quien|de quien (?:es|era)|con quien esta)/.test(t)||acto==='tenencia'&&esPregunta&&/quien/.test(t)){
  const ds=listaDe('prestamo');if(ds.length){
   const xs=elegir('prestamo',t);
   if(!xs.length&&/ (?:la|el|su|las|los|sus|mi) \w+$/.test(t)&&!/ (?:lo|la|los|las) tiene$/.test(t))return resp('No me has contado quién tiene ese objeto.',null,'duda');
   const op=xs.length?xs:ds;
   if(op.length>1)return entre('prestamo',op,'tenencia');
   const d=op[0];
   if(/a quien|quien devolvio/.test(t))return resp(t.includes('devolvio')&&!d.devuelto?'No has mencionado una devolución.':d.receptor+'.',d);
   if(/recupero/.test(t)&&!d.devuelto)return resp('No has mencionado que se haya devuelto.',d);
   if(/^de quien|quien presto|dueñ/.test(t))return resp(cap23(d.dueno)+'.',d);
   return {plan:'tenencia',dato:d}
  }
 }
 if(!esPregunta&&(m=s.match(/^(?:guard[eé]|dej[eé]|coloqu[eé]|puse|met[ií]|escond[ií]|acomod[eé]|mov[ií]|cambi[eé]|pas[eé]|llev[eé]) ((?:el|la|los|las|mi|mis|un|una|unos|unas|tu|su) .{1,78}?) (en |al |dentro de |junto a |sobre |debajo de |detr[aá]s de |a la |a mi )(.{1,90})$/i))){
  const sitio=lugar(m[2]+m[3]);
  if(!/^(?:la|el|los|las|mi|mis|un|una|unos|unas|tu|su) /i.test(m[1]))return null;
  const antes=busca('lugar',clave24(m[1])),d=guarda('lugar',m[1],sitio,{anterior:antes?.v});
  return {plan:'destino',dato:d}
 }
 if(!esPregunta&&(m=s.match(/^(en |sobre |dentro de |debajo de |junto a )(.{1,84}?)[, ]+(?:yo )?(?:guard[eé]|dej[eé]|coloqu[eé]|puse|met[ií]|escond[ií]|acomod[eé]) ((?:el|la|los|las|mi|mis|un|una|unos|unas|tu|su) .{1,80})$/iu))){
  const anterior=busca('lugar',clave24(m[3]))?.v;
  const sitio=m[1].toLowerCase()+m[2];
  return {plan:'destino',dato:guarda('lugar',m[3],sitio,{anterior})}
 }
 const locs=listaDe('lugar');
 if(!esPregunta&&locs.length&&(m=s.match(/^(?:(?:no|perd[oó]n|me equivoqu[eé])[, ]+)?(?:(?:lo|la|los|las) (?:mov[ií]|cambi[eé]|pas[eé]|puse|dej[eé]|guard[eé]|met[ií]) |era |fue )?((?:en |al |a el |a la |a mi |sobre |junto a |debajo de |dentro de ).+)$/i))&&/^(?:lo |la |los |las |no |perdon |me equivoque |era |fue )/.test(a)){
  const ext={lugar:lugar(m[1])},f=h.foco?.tipo==='lugar'?busca('lugar',h.foco.k):null;
  if(!f&&locs.length>1)return entre('lugar',locs,'traslado',ext);
  return respuesta(f||locs[0],'traslado',ext)
 }
 if(locs.length&&(/^(?:y |entonces |oye |sabes |recuerdas |dime |ahora )*(?:donde|en donde|en que (?:sitio|lugar|parte)|adonde)\b/.test(t)||acto==='localizar'&&esPregunta)){
  const xs=elegir('lugar',t);
  if(xs.length>1)return entre('lugar',xs,'lugar');
  if(xs.length){
   const d=xs[0];if(/\b(?:antes|primero|principio|originalmente)\b/.test(t))return resp(d.anterior?cap23(tu24(d.anterior))+'.':'No me dijiste dónde estaba antes.',d);
   return respuesta(d,'lugar')
  }
  if(/^(?:y |en |ahora )*donde (?:(?:la|lo|las|los) )?(?:quedo|quedaron|esta|estan|guarde|puse|deje|meti)(?: ahora)?$/.test(t)){
   if(locs.length>1)return entre('lugar',[...locs].reverse(),'lugar');
   return respuesta(locs[0],'lugar')
  }
  if(/donde (?:guarde|deje|puse|meti|escondi|quedo|esta[n]?) (?:el|la|mi|mis|los|las) /.test(t))return resp('No me dijiste dónde quedó ese objeto.',null,'duda')
 }
 // Citas. Dos fechas incompatibles para el mismo asunto abren una pregunta.
 const planes=listaDe('agenda');
 if(!esPregunta&&h.choque){
  const c=h.choque,eleccion=formato(s.replace(/^(?:no[, ]+|perd[oó]n[, ]+|es |ser[aá] |mejor |quise decir |correcci[oó]n[, ]+)+/i,''));
  const d=busca('agenda',c.k);
  if(d&&(eleccion||/^(?:la |el )?(?:primer[oa]|segund[oa])$/.test(t))){
   const nuevo=eleccion||(/segund/.test(t)?c.nueva:d.v);
   h.choque=null;return respuesta(d,'rectifica',{nueva:nuevo})
  }
 }
 const cita=s.match(/^(?:(?:perd[oó]n|correcci[oó]n|me equivoqu[eé]|no)[, ]+)?((?:el|la|mi|nuestr[oa]|su) .{1,57}?) (?:es|ser[aá]|se hace|se har[aá]|qued[oó] para|queda para|se (?:pas[oó]|movi[oó]) (?:para |a )?|va a ser|se celebra|toca) (.{2,60})$/i);
 if(!esPregunta&&cita&&formato(cita[2])){
  const tema=cita[1],v=formato(cita[2]),old=busca('agenda',clave24(tema));
  if(old&&bajo23(old.v)!==bajo23(v)&&!/\b(?:perdon|no|ahora|correccion|cambio|me equivoque|paso|movio|realidad|mejor)\b/.test(t)){
   h.choque={k:old.k,nueva:v};return resp('Antes dijiste '+old.v+' y ahora '+v+' para '+tema24(tema)+'. ¿Qué fecha vale?',old,'contraste')
  }
  if(h.choque?.k===clave24(tema))h.choque=null;
  return {plan:'agenda',dato:guarda('agenda',tema,v,{anterior:old?.v})}
 }
 if(planes.length){
  const dia=formato(s.replace(/^(?:no[, ]+|perd[oó]n[, ]+|mejor |me equivoqu[eé][, ]+|al final |en realidad |es |era |ser[aá] |se (?:movi[oó]|pas[oó]) |cambi[oó] |quise decir |correcci[oó]n[, ]+)+/i,''));
  if(!esPregunta&&dia&&(/(?:mejor|cambio|movio|paso|equivoque|perdon|realidad|ahora|correccion|^no )/.test(t)||acto==='rectificar')){
   const d=h.foco?.tipo==='agenda'?busca('agenda',h.foco.k):null;
   if(planes.length>1&&!d)return entre('agenda',planes,'rectifica',{nueva:dia});
   return respuesta(d||planes[0],'rectifica',{nueva:dia})
  }
  if(/(?:mis planes|mi agenda|que planes|mis compromisos|recuerdame las fechas|tenia pendiente|que tengo (?:esta|para)|tengo agendado)/.test(t)||acto==='resumir'&&/agenda|plan|compromiso|semana/.test(t)&&!/^(?:me |no |mi |estoy )/.test(t)){
   return resp(planes.slice(0,6).reverse().map(d=>cap23(tema24(d.tema))+(d.k===h.choque?.k?' sigue sin fecha confirmada':' '+d.v)+'.').join(' '),null,'resumir')
  }
  if(/^(?:(?:y|entonces|dime|recuerdas|recuerdame|sabes) )*(?:cuando|para cuando|para que dia|que dia|cual es la fecha|en que fecha)\b/.test(t)||acto==='fecha'&&esPregunta){
   const xs=elegir('agenda',t);
   const corta=/^(?:y )?(?:cuando|para cuando|que dia)(?: es| queda| quedo| era)?$/.test(t);
   if(xs.length>1||corta&&planes.length>1)return entre('agenda',xs.length?xs:planes,'fecha');
   const d=xs[0]||(corta?planes[0]:null);
   if(d){
    if(h.choque?.k===d.k)return resp('Hay dos fechas sin resolver para '+tema24(d.tema)+'. ¿'+cap23(d.v)+' o '+h.choque.nueva+'?',d,'contraste');
    if(/\b(?:antes|original|principio)\b/.test(t))return resp(d.anterior?'Antes era '+d.anterior+'.':'No tengo una fecha anterior.',d);
    return respuesta(d,'fecha')
   }
   if(/^(?:cuando es |que dia es |para cuando es )/.test(t))return resp('Todavía no tengo fecha para eso.',null,'duda')
  }
 }
 if(!esPregunta&&(m=s.match(/^no (?:fui|llegu[eé]|entr[eé]) (al? .{1,73})$/i))){
  const d=guarda('viaje','salida',null,{negado:m[1]});
  return resp('Entiendo, no fuiste '+tu24(m[1])+'.',d)
 }
 if(!esPregunta&&(m=s.match(/^(?:me qued[eé]|estuve|acab[eé]|termin[eé]) (?:toda la (?:tarde|noche|mañana) )?en (.{1,75})$/i))){
  const d=guarda('viaje','salida',m[1],{negado:busca('viaje','salida')?.negado});return resp('Te quedaste en '+tu24(m[1])+'.',d)
 }
 const d=busca('viaje','salida');
 if(d&&(/^(?:y |entonces |al final |de verdad |es verdad que )*(?:a donde fui|donde estuve|fui a|sali o|donde me quede|me quede en|estuve en)/.test(t)||acto==='contrastar'&&esPregunta)){
  return resp((d.negado?'No fuiste '+tu24(d.negado)+'. ':'')+(d.v?'Te quedaste en '+tu24(d.v)+'.':'No me dijiste dónde terminaste.'),d,'contrastar')
 }
 return null
}
