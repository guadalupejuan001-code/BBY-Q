import {bajo23,normal23} from './intencion23.mjs';
import {cap23} from './hilo23.mjs';
import {clave24,limpia24,tu24,estado24} from './lengua24.mjs';

const estadosConocidos=new Set(['estres','bloqueo','agobio','cansancio','tristeza','nervios','alegria','enojo','aburrimiento','preocupacion','frustracion','miedo','duda']);
const signo=/\b(?:contrase[nñ]a|password|secreto|codigo de acceso|pin|tarjeta|claves?|cuenta bancaria|credencial|api key|token|direccion|telefono|numero de seguro|domicilio|correo|correo electronico)\b|(?:\d[ .-]?){8}|@|https?:|(?:sk-|ghp_)[a-z0-9]{9}/i;
export function reservado24(s){
 const plano=String(s).replace(/\btarjeta (?=(?:de (?:desarrollo|red|sonido|video|v[ií]deo|expansi[oó]n|memoria|adquisici[oó]n|captura)|gr[aá]fica|madre|electr[oó]nica|que (?:mide|registra|controla|procesa) (?:el |la )?(?:caudal|voltaje|corriente|temperatura|sonido|sensor|datos))\b)/gi,'placa ');
 return signo.test(bajo23(plano))||signo.test(plano)
}
export function ficha24(d){
 if(d.tipo==='voz')return '«'+d.tema+'» significa «'+d.v+'» para ti.';
 if(d.tipo==='habito')return (d.indicio?'Una vez te sirvió ':d.costumbre?'Sueles ':'Te sirve ')+tu24(d.v)+' cuando '+d.etiqueta+'.';
 return ''
}
export function revisar24(a){
 if(!Array.isArray(a)||a.length>48||a.some(d=>!d||!['voz','habito'].includes(d.tipo)||!['tema','k','v'].every(k=>typeof d[k]==='string'&&d[k].length>0&&d[k].length<=160)||d.tipo==='habito'&&typeof d.etiqueta!=='string'||reservado24(d.tema+' '+d.v)))throw Error('No pude leer las asociaciones locales. Conservé el perfil anterior.')
}
function aspecto(s){
 const o=limpia24(s).replace(/^me qued[eé] en blanco$/i,'estoy en blanco').replace(/^(?:(?:si|cuando|cada vez que|ayer|otra vez|ahora|hoy|de nuevo|yo|anoche|últimamente|a veces|aquí|todavía|ya|otra vez)[ ,]+)+/i,'');
 const m=o.match(/^(me siento|me sent[ií]|estoy|estaba|ando|andaba|tengo|ten[ií]a|me pongo|me quedo|voy|est[eé]|siento|me encuentro|estuve) (.+)$/i);
 const dato=(m?m[2]:o).replace(/^como |^un poco |^medio |^algo |^con |^muy |^otra vez /i,'').replace(/ (?:desde|por |porque|otra vez|de nuevo|de repente|con |hoy|de tanto|todo el día|al |esta |últimamente|xD\b).*/i,'');
 const k=estado24(dato);
 let etiqueta='estás '+dato;
 if(m&&/^(?:tengo|tenia|siento)/.test(bajo23(m[1])))etiqueta='sientes '+dato;
 else if(!m)etiqueta=tu24(o).replace(/^te bloqueo/i,'te bloqueas').replace(/^te trabo/i,'te trabas').replace(/^necesito /i,'necesitas ').replace(/^quiero /i,'quieres ').replace(/^se te (acaba|agota)/i,'se te $1');
 return {k,dato,etiqueta,explicito:!!m||/^me (?:bloqueo|trabo)$/.test(bajo23(o))}
}
function infinitivo(s){
 const x=s.replace(/^(?:y |luego |entonces |después |al final |un rato después |ayer )+/i,'').replace(/^(?:me fui a |sal[ií] a |me puse a |fui a |empec[eé] a )/i,'');
 const a=x.split(' '),v=bajo23(a.shift());
 const formas={hago:'hacer',escucho:'escuchar',toco:'tocar',dibujo:'dibujar',leo:'leer',escribo:'escribir',pinto:'pintar',cocino:'cocinar',camino:'caminar',corro:'correr',canto:'cantar',bailo:'bailar',juego:'jugar',nado:'nadar',practico:'practicar',ordeno:'ordenar',tejo:'tejer',miro:'mirar',sali:'salir',hice:'hacer',lei:'leer',escribi:'escribir',puse:'poner',corri:'correr',vi:'ver',dormi:'dormir',fui:'ir',tome:'tomar',di:'dar',pinte:'pintar',escuche:'escuchar',hable:'hablar',camine:'caminar',nade:'nadar',cocine:'cocinar',cante:'cantar',baile:'bailar',dibuje:'dibujar',jugue:'jugar',descanse:'descansar',practique:'practicar',regue:'regar',toque:'tocar',ordene:'ordenar'};
 if(formas[v])return [formas[v],...a].join(' ');
 return /(?:ar|er|ir)(?:me)?$/.test(v)?x:null
}
const vozDef=[
 /^(?:en (?:mi |nuestra )?(?:casa|familia|grupo|equipo|pueblo|escuela|barrio)|aqu[ií]|ac[aá]|entre nosotros)[, ]+(?:a (.{1,116}?) (?:le |lo |la )?(?:digo|decimos|llamamos|llamo) (.{1,55}))$/i,
 /^a (.{1,116}?) (?:yo )?(?:le |lo |la )?(?:digo|decimos|llamamos|llamo) (.{1,55})$/i,
 /^(?:(?:en (?:mi |nuestra )?(?:casa|familia|grupo|equipo|pueblo|escuela|barrio)|aqu[ií]|ac[aá]|entre nosotros|yo|nosotros)[, ]+)*(?:le |lo |la )?(?:decimos|digo|llamamos|llamo|apodamos|apodo) (.{1,55}?) a (.{1,116})$/i,
 /^(?:en (?:mi |nuestra )?(?:casa|familia|grupo|equipo|pueblo|escuela|barrio)|aqu[ií]|ac[aá]|entre nosotros|en mi caso|en mi idioma)[, ]+(.{1,55}?) (?:significa|es|quiere decir|se refiere a) (.{1,116})$/i,
 /^(?:(?:no|perd[oó]n|o sea|me equivoqu[eé])[, ]+)*(?:con |cuando (?:te )?(?:dije|digo) )(.{1,55}?)[, ]+(?:me refer[ií]a a|quise decir|hablaba de|estoy hablando de|en realidad hablo de|me refiero a|quiero decir que) (.{1,116})$/i,
 /^(.{1,55}?) (?:es como (?:le )?(?:decimos|digo|llamamos|llamo) a|es (?:mi |nuestra )?forma de (?:decir|llamar a)) (.{1,116})$/i
];
export function aprende24(c){
 const {t,h,raw,listaDe,busca,guarda,acto,esPregunta}=c;
 const resp=(texto,dato,plan='social',pregunta)=>({plan,texto,dato,pregunta});
 let m;
 const voces=listaDe('voz');
 if(!esPregunta&&!/^(?:no (?!con |cuando )|quizas |si |tal vez )/.test(t)){
  for(let i=0;i<vozDef.length;i++){
   m=raw.match(vozDef[i]);if(!m)continue;
   const nombre=limpia24(m[i<2?2:1]),v=limpia24(m[i<2?1:2]);
   if(!clave24(nombre)||!v||clave24(nombre)===clave24(v)||/^(?:que |algo |esto |eso |si |no )/.test(bajo23(nombre)))continue;
   const ant=busca('voz',clave24(nombre)),d=guarda('voz',nombre,v);
   return resp((ant?'Corrijo lo que entendí. ':'')+'Cuando hablas de «'+nombre+'», te refieres a '+tu24(v)+'.',d,'vocabulario')
  }
 }
 if(voces.length){
  const p=t.replace(/^(?:(?:y|entonces|oye|dime|recuerdas|te acuerdas|para mi) )*/,'');
  const inversa=/^(?:como (?:le |lo |la )?(?:digo|decimos|llamo|llamamos|llamaba)|que nombre (?:uso|le puse)) (?:yo |a )*/;
  if(inversa.test(p)){
   const ds=voces.filter(d=>clave24(d.v)===clave24(p.replace(inversa,'')));
   if(ds.length)return resp('Le dices «'+ds[0].tema+'».',ds[0],'recordar')
  }
  const nombre=p.replace(/^(?:que (?:significa|es|quiere decir|era)|a que me (?:referia|refiero) (?:con|al decir|cuando digo)|de que hablo (?:si digo|cuando digo)|que (?:te dije|sabes) (?:de|sobre)|que entiendes por) (?:para mi )?/,'').replace(/ (?:para mi|en mi casa|en mi familia)$/,'');
  const d=busca('voz',clave24(nombre));
  if(d&&(!/^(?:olvida|borra|recuerda que|guarda)/.test(t)))return resp('Para ti, «'+d.tema+'» se refiere a '+tu24(d.v)+'.',d,'recordar');
  if(!/^(?:don[dt]e|en donde|en que (?:sitio|lugar|parte)|quien tiene|cuando es)\b/.test(p)&&(esPregunta||/^(?:hablemos|hablame|volvamos|cuentame|vamos a hablar|regresemos)/.test(p))){
   const ds=voces.filter(x=>(' '+p+' ').includes(' '+x.k+' '));
   if(ds.length===1){
    const d=ds[0];
    return resp('Por «'+d.tema+'» entiendo '+tu24(d.v)+'.',d,'retomar',esPregunta?'¿Qué detalle quieres revisar?':'¿Cómo va eso?')
   }
  }
 }
 const habitual=raw.match(/^(?:siempre que|cada vez que|cuando|si) (.{2,51}?)[, ]+((?:salgo a|me pongo a|suelo|prefiero|me gusta|voy a|hago|escucho|toco|dibujo|leo|escribo|pinto|cocino|camino|corro|canto|bailo|juego|nado|practico|ordeno|tejo|miro)\b.{0,85})$/iu);
 const condicion=raw.match(/^(?:(?:ahora|a m[ií]|en mi caso|normalmente|por lo general|yo|a veces)[, ]+)*(?:cuando|si|cada vez que|siempre que) (.{2,62}?)[, ]+(?:a m[ií] )?(?:me (?:ayuda|funciona|sirve|relaja|gusta|calma|hace bien)|prefiero|suelo|necesito|lo que me ayuda es|lo que hago es) (.{2,118})$/i);
 const accion=raw.match(/^(.{2,115}?) me (?:ayuda|sirve|funciona|relaja|calma|hace bien) (?:si|cuando) (.{2,62})$/i)
    ||raw.match(/^(?:a m[ií] )?(?:me (?:ayuda|sirve|funciona|relaja|gusta|calma)|prefiero|suelo|necesito) (.{2,118}?) (?:si|cuando) (.{2,62})$/i);
 if(!esPregunta&&(condicion||accion||habitual)&&!/(?:^| )(?:quizas|tal vez|podria|nunca|no|tampoco)(?: |$)/.test(t)){
   const est=condicion?condicion[1]:accion?accion[2]:habitual[1];
   const v=condicion?condicion[2]:accion?accion[1]:infinitivo(habitual[2].replace(/^(?:salgo a|me pongo a|voy a|suelo|prefiero|me gusta) /i,''));
   const costumbre=!!habitual&&!condicion&&!accion||/(?:prefiero|suelo|me gusta|necesito) /.test(t);
   if(!est||!v||/\b(?:no|nunca|tampoco|tal vez|quizas)\b/.test(bajo23(est+' '+v)))return null;
   const f=aspecto(est),ant=busca('habito',f.k);
   if(f.k&&f.k.length<=55&&f.etiqueta.length<=95){
    const d=guarda('habito',f.dato,v,{k:f.k,etiqueta:f.etiqueta,veces:ant?.v===v?ant.veces+1:1,indicio:false,costumbre});
    h.asunto=d.k;
    return resp((ant&&ant.v!==v?'Entendido, cambio esa asociación. ':'')+'Cuando '+f.etiqueta+(costumbre?', sueles ':', te sirve ')+tu24(v)+'.',d,'asociar')
   }
 }
 if(!esPregunta&&h.animo&&!h.animo.interrumpido&&h.n-h.animo.turno<=4&&(m=raw.match(/^(.{1,115}?)[, ]+(?:y |eso )?(?:se me pas[oó]|me (?:ayud[oó]|sirvi[oó]|calm[oó]|desbloque[oó]|sent[ií] mejor|hizo bien|funcion[oó]|relaj[oó])|funcion[oó]|ya estoy mejor)(?: mucho| un poco| todo| bastante)?$/i))){
  const v=infinitivo(m[1]),z=h.animo;
  if(v&&!/\b(?:no|mal|peor|nunca)\b/.test(bajo23(m[1]))){
   const ant=busca('habito',z.k);
   if(ant&&ant.v!==v&&!ant.indicio)return resp('Esta vez te sirvió '+tu24(v)+'. Hasta ahora me habías contado que te ayudaba '+tu24(ant.v)+'.',ant,'ejemplo');
   const d=guarda('habito',z.dato,v,{k:z.k,etiqueta:z.etiqueta,veces:(ant?.v===v?ant.veces:0)+1,indicio:ant?.indicio!==false});
   h.asunto=z.k;h.animo=null;
   return resp('Me alegra que te haya servido '+tu24(v)+'.',d,'indicioNuevo')
  }
 }
 if(!/^(?:ya )?no me (?:ayuda|sirve)/.test(t)&&(m=raw.match(/^(?:no[, ]+|perd[oó]n[, ]+|ahora |[uú]ltimamente |en realidad |ya )+(?:mejor |prefiero |me (?:ayuda|sirve) (?:m[aá]s )?)(.{2,112})$/i))&&h.asunto&&!esPregunta){
  const old=busca('habito',h.asunto);
  if(old&&!/^(?:la |el )?(?:primer|segund)/i.test(m[1])){
   const d=guarda('habito',old.tema,m[1],{k:old.k,etiqueta:old.etiqueta,veces:1,indicio:false});
   return resp('Corregido. Cuando '+d.etiqueta+', prefieres '+tu24(d.v)+'.',d,'asociar')
  }
 }
 if((m=raw.match(/^(?:ya no|no) me (?:sirve|funciona|ayuda|gusta) (.{1,115})$/i))){
  const ds=listaDe('habito').filter(x=>bajo23(x.v)===bajo23(m[1])||bajo23(x.v)===bajo23(m[1]).replace(/^salir a /,''));
  if(ds.length){for(const d of ds)c.descarta('habito',d.k);h.asunto=null;return resp('De acuerdo, dejaré de sugerirte '+tu24(m[1])+'.',null,'olvido')}
 }
 const aplicar=/^(?:y |entonces |ahora |ahora si |a mi |dime |recuerdas )*(?:que (?:es lo que |era lo que |sabes que )?me (?:suele |solia |podria )?(?:sirve|ayuda|funciona|ayudaba|sirvio|ayudo|recomiendas|aconsejas|recomendarias)|que (?:hago|puedo hacer|suelo hacer|podria hacer|prefiero)|lo que me ayuda|dame un consejo|que sugieres|aconsejame)\b/.test(t);
 if(aplicar||(['aplicar','consejo'].includes(acto)&&/ayud|funcion|servir|aconsej|recom|consejo|suelo|prefiero|podria hacer/.test(t))){
  const directa=raw.match(/(?:cuando|si) (.+)$/i),k=directa?aspecto(directa[1]).k:h.animo?.k||h.asunto;
  const d=k?busca('habito',k):null;
  if(d){
   h.asunto=d.k;c.abrirConsejo();
   return {plan:d.indicio?'indicio':'resolver',dato:d}
  }
  if(/(?:suelo|ayuda|funciona|sirve|me ayudo|prefiero)/.test(t)&&listaDe('habito').length)return resp('No sé todavía qué te sirve en esa situación.',null,'duda')
 }
 if(!esPregunta&&(m=raw.match(/^(?:me (?:ilusiona|emociona|entusiasma|alegra|encanta)|quiero) (.{1,98}?)[, ]+(?:pero|y a la vez|aunque|y al mismo tiempo) (?:tambi[eé]n )?(?:me (?:asusta|preocupa|da miedo|inquieta)|tengo miedo de|temo) (.{1,98})$/i))){
   return {plan:'mezcla',ilusion:tu24(m[1]),temor:tu24(m[2]),pregunta:'¿Cuál de las dos cosas tienes más presente ahora?'}
 }
 if(!esPregunta&&(m=raw.match(/^(?:me siento|estoy|ando) (?:muy )?([\p{L}]+)[, ]+(?:pero|y a la vez|aunque|y al mismo tiempo) (?:tambi[eé]n )?(?:muy |estoy |ando )?([\p{L}]+)$/iu))){
   return resp('Puedes sentirte '+m[1]+' y '+m[2]+' a la vez.',null,'mezcla',h.privado?'':'¿Qué pesa más en este momento?')
  }
 if(!esPregunta&&!/^(?:cuando|si |no |nunca |mi |ella |el |ya no )/.test(t)){
  const f=aspecto(raw),d=busca('habito',f.k);
  
  const apodo=busca('voz',clave24(f.dato))||busca('voz','estar '+clave24(f.dato))||busca('voz','sentirme '+clave24(f.dato));
  if(apodo&&f.explicito&&!h.escucha){
    const k=aspecto(apodo.v.replace(/^(?:que |estar |sentirme |sentir |andar )+/i,'')).k,ejemplo=busca('habito',k);
    if(ejemplo){
     h.animo={...f,k,turno:h.n};h.asunto=k;
     return resp('Por «'+apodo.tema+'» entiendo '+tu24(apodo.v)+'. '+(ejemplo.indicio?'Una vez te sirvió ':ejemplo.costumbre?'Me dijiste que sueles ':'Me contaste que te sirve ')+tu24(ejemplo.v)+'.',{...ejemplo,enlace:apodo.tema,significa:apodo.v},'enlazar','¿Es eso lo que quisiste decir?')
    }
  }
  if((f.explicito||d||acto==='sentir')&&(d||estadosConocidos.has(f.k))){
   h.animo={...f,turno:h.n};h.asunto=f.k;
   if(d&&!h.escucha){
    if(d.indicio)return resp('Recuerdo que una vez te sirvió '+tu24(d.v)+'.',d,'eco','¿Hoy se parece a aquella ocasión?');
    return resp('Me habías contado que cuando '+d.etiqueta+(d.costumbre?', sueles ':' te ayuda ')+tu24(d.v)+'.',d,'eco','¿Hoy te vendría bien o prefieres que te escuche?')
   }
   if(estado24(f.dato)==='bloqueo'&&!h.escucha)return resp('Suena a que te quedaste sin saber por dónde seguir.',null,'animo','¿En qué parte te atoraste?')
  }
 }
 return null
}
