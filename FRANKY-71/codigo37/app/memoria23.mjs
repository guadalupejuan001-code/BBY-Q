import {bajo23,normal23} from './intencion23.mjs';
import {limpio23,cap23,clave23,fin23} from './hilo23.mjs';
export function revisar23(libro){
 if(!Array.isArray(libro)||libro.length>80||libro.some(a=>!a||!['nombre','hecho','expresion','respuesta','gusto','meta'].includes(a.tipo)||!['k','titulo','v'].every(k=>typeof a[k]==='string'&&a[k].length>0&&a[k].length<=250)))throw Error('No se pudo leer el vocabulario personal. Se conserva intacto.');
}
const riesgo=/\b(?:contrase[nñ]a|contrasena|password|secreto|codigo de acceso|api key|clave privada|token|pin|tarjeta|credenciales)\b|(?:sk-|ghp_)[a-z0-9]{10,}|(?:\d[ .-]?){12}/i;
const detalle=r=>r.tipo==='respuesta'?'Cuando dices «'+r.titulo+'», quieres que responda «'+r.v+'»':r.tipo==='nombre'?'Quieres que te llame '+r.v:r.tipo==='gusto'?'Te gusta '+r.v:r.tipo==='meta'?'Tu objetivo es '+r.v:r.tipo==='hecho'?'Tu '+r.titulo+' '+(r.rel||'es')+' '+r.v:'Para ti, «'+r.titulo+'» significa «'+r.v+'»';
export function vocabulario23(s,h,libro,raw,n,stop){
 const contexto=()=>[...libro.filter(a=>!h.hechos.some(b=>b.k===a.k)),...h.hechos];
 function quitar(key){
  h.hechos=h.hechos.filter(r=>r.k!==key);
  for(let i=libro.length-1;i>=0;i--)if(libro[i].k===key)libro.splice(i,1);
  if(key==='nombre')delete s.nick;
  if(h.ultimoDato===key)h.ultimoDato='';
 }
 const temporal=/^(?:no (?:lo )?guardes|solo (?:por ahora|en este chat))[, ]+/i;
 const guardar=/^(?:por favor[, ]+)?(?:recuerda|recuerda siempre|acu[eé]rdate de|anota|guarda|aprende|memoriza|ten presente)(?: (?:para (?:siempre|despu[eé]s|la pr[oó]xima)|en (?:tu )?memoria))?(?: que)?[ ,:]+/i;
 const conSignos=raw.replace(/^(?:oye|reverse|por favor)[, ]+/i,'');
 const orden=limpio23(conSignos);
 const fijo=guardar.test(orden),solo=temporal.test(orden),x=limpio23(orden.replace(guardar,'').replace(temporal,''));
 function poner(d,corr=false){
  if(riesgo.test(bajo23(raw)))return 'Mejor deja fuera claves, contraseñas y datos privados.';
  if(!d.k||!d.v||d.v.length>240||d.titulo.length>70)return 'Dímelo en una frase más corta para poder distinguir la expresión de su significado.';
  const previa=contexto().find(e=>e.k===d.k),cambio=!!previa&&previa.v!==d.v;
  if(fijo&&stop)return 'El aprendizaje está en pausa. No guardé ese dato.';
  if(fijo){
   if(libro.length>=80&&!libro.some(a=>a.k===d.k))return 'El vocabulario personal está lleno. Puedes pedirme que olvide una expresión.';
   quitar(d.k);libro.push(d)
  }
  h.hechos=[...h.hechos.filter(v=>v.k!==d.k),d].slice(-64);
  h.ultimoDato=d.k;
  if(d.tipo==='nombre')s.nick=d.v;
  const cola=fijo?' Lo guardé.':libro.some(r=>r.k===d.k&&r.v!==d.v)?' El cambio vale para este hilo. Si quieres conservarlo, dímelo con «recuerda que…».':'';
  if(d.tipo==='nombre')return (cambio?'De acuerdo, ':'Mucho gusto, ')+d.v+'.'+cola;
  if(d.tipo==='gusto'&&!fijo)return '¿Qué es lo que más disfrutas de '+d.v+'?';
  return (corr||cambio?'Corregido. ':'')+fin23(detalle(d))+cola
 }
 let m;
 if(/^(?:que (?:tienes|has|te pedi que) guardado|que guardaste|que te pedi que guardaras|que expresiones aprendiste|que recuerdas entre sesiones)$/.test(n))
  return libro.length?libro.map(a=>fin23(detalle(a))).join(' '):'No hay expresiones ni datos guardados de forma explícita.';
 if((m=n.match(/^(?:olvida|borra|elimina)(?: de (?:tu )?memoria)? (.+)$/))){
  if(/^(?:mi aprendizaje|eso|todo|lo anterior|el tema|ese tema|lo que dije)$/.test(m[1]))return null;
  const soloRespuesta=/^la respuesta (?:a|para) /.test(m[1]);
  const key=clave23(m[1].replace(/^(?:lo de |la (?:palabra|expresion) |la respuesta (?:a|para) |el (?:dato|significado) de )/,''));
  const filas=contexto().filter(a=>!soloRespuesta||a.tipo==='respuesta').filter(a=>a.k===key||clave23(a.titulo)===key||a.tipo==='nombre'&&key==='apodo');
  if(!filas.length)return 'No encuentro esa entrada en mi vocabulario personal.';
  if(filas.length>1)return 'Tengo más de una entrada con ese nombre. ¿A cuál te refieres?';
  quitar(filas[0].k);h.ultimas=[];h.respuestas=[];h.ultima='';h.pendiente='';return 'Quité ese dato de mi vocabulario personal.'
 }
 if(/^(?:(?:y|entonces|dime|te acuerdas de|recuerdas) )*(?:como me (?:llamo|dices|llamas)|quien soy(?: yo)?|mi nombre|cual es mi (?:nombre|apodo)|sabes mi nombre)$/.test(n))
  return s.nick?'Me pediste que te llame '+s.nick+'.':'Aún no sé cómo llamarte. ¿Qué nombre prefieres?';
 if(/^(?:que (?:sabes|recuerdas) (?:de|sobre) mi|que te (?:he )?(?:dicho|contado|conte) de mi|que sabes de mi hasta ahora)$/.test(n)){
  const lista=contexto().map(detalle);
  if(!lista.length)return null;
  return lista.slice(-7).map(fin23).join(' ')
 }
 if((m=x.match(/^(?:(?:hola|hey|buenas)(?:[, ]+reverse)?[, ]+)?(?:(?:mejor|ahora|desde hoy|a partir de ahora) )?(?:me llamo|mi (?:nombre|apodo) es|ll[aá]mame|puedes decirme|prefiero que me (?:llames|digas)|dime|yo soy|soy) ([\p{L}\d_-]{1,22}(?: [\p{L}\d_-]{1,18})?)$/iu))&&
   !/^(?:un|una|la|el|lo|mas|me|algo|tu|que|eso|por|como|una|otra|si|no|de|honesto|a ver|humano|feliz|triste|real|gracias|primero|sincero|capaz|quien|todo|bueno|aqui|programador|ingeniero|mayor|normal|cuando|donde|cual|otra)\b/.test(bajo23(m[1]))&&
   (!/^(?:dime|soy|yo soy) /i.test(x)||/^[A-ZÁÉÍÓÚÑ]/.test(m[1])))
  return poner({tipo:'nombre',k:'nombre',titulo:'nombre',v:m[1]});
 // Una frase enseñada se recupera como texto. Nunca se vuelve a interpretar como una orden.
 const ejemplo=conSignos.replace(guardar,'').replace(temporal,'').trim();
 if((m=ejemplo.match(/^(?:cuando|si|cada vez que) (?:yo )?(?:te )?(?:digo|diga|escribo|escriba) (.{1,64}?)[, :]+(?:quiero que (?:me )?(?:digas|respondas|contestes)|resp[oó]ndeme|cont[eé]stame|dime|responde|di)(?: con)?[, :]+(.+)$/iu))){
  const titulo=limpio23(m[1]),valor=m[2].replace(/^[«“"']|[»”"']$/gu,'').trim();
  const clave=normal23(titulo);
  if(!clave||!valor||titulo.startsWith('/')||/^(?:recuerda|aprende|anota|olvida|borra|elimina|pausa|reanuda|que guardaste|que tienes guardado|memoriz[ao])\b/.test(clave))
    return 'Elige otra frase para que sigas teniendo acceso a tu memoria.';
  return poner({tipo:'respuesta',k:'r '+clave,titulo,v:valor})
 }
 const modelo=contexto().find(a=>a.tipo==='respuesta'&&a.k==='r '+n);
 if(modelo)return {texto:modelo.v};
 if((m=x.match(/^(?:para m[ií][, ]+|(?:cuando (?:yo |te )?(?:digo|diga)|si (?:te )?digo|al decir) )(.{1,52}?)(?:[, ]+)(?:quiero decir|me refiero a|significa|es (?:como )?decir|quiere decir|es|entiende que) (.+)$/i))||
    fijo&&(m=x.match(/^(.{1,52}?) (?:significa|quiere decir) (.+)$/i))){
  const palabra=limpio23(m[1]),v=limpio23(m[2]);
  return poner({tipo:'expresion',k:'e '+clave23(palabra),titulo:palabra,v})
 }
 if((m=x.match(/^(?:(?:no|perd[oó]n|correcci[oó]n|en realidad|me equivoqu[eé])[, ]+)?mi ([\p{L}\d _-]{1,52}?) (se llama|se llamaba|se llamar[aá]|es|era|vive en|prefiere|tiene|est[aá] en) (.+)$/iu))&&!/[?¿]/.test(raw)){
  const titulo=limpio23(m[1]),rel=bajo23(m[2]);
  const v=limpio23(m[3].split(/,?\s+no\s+/i)[0]);
  if(/^(?:idea|opinion|pregunta|duda|problema|sueño|hipotesis|meta|objetivo|plan)$/.test(bajo23(titulo))&&!fijo)return null;
  return poner({tipo:'hecho',k:'h '+clave23(titulo),titulo,v,rel:rel==='esta en'?'está en':rel})
 }
 if(fijo&&(m=x.match(/^(?:me gusta(?:n)?|me encanta|prefiero) (.+)$/i)))return poner({tipo:'gusto',k:'gusto',titulo:'gusto',v:m[1]});
 if(fijo&&(m=x.match(/^(?:quiero|mi meta es|mi objetivo es) (.+)$/i)))return poner({tipo:'meta',k:'meta',titulo:'meta',v:m[1]});
 if((m=n.match(/^(?:y |pero |dime |te acuerdas de |recuerdas |sabes )*(?:como (?:se )?(?:llama|llamaba|llamara)|cual (?:era|es)|donde (?:vive|esta)|que (?:tiene|prefiere)|quien es|que es|que te dije de) mi (.+)$/))){
  const target=clave23(m[1]);
  const a=contexto().find(r=>r.k==='h '+target);
  if(a)return h.respuestas.at(-1)===fin23(detalle(a))?fin23(cap23(a.v)):fin23(detalle(a));
  if(['idea','plan','proposito','propuesta'].includes(target)&&h.hilos[0]?.tipo==='idea')return null;
  if(target==='meta'||target==='objetivo'){
   const dato=contexto().find(a=>a.k==='meta');
   if(dato)return fin23(detalle(dato));
   return null;
  }
  return 'Todavía no tengo ese dato sobre tu '+target+'.'
 }
 const ult=contexto().find(e=>e.k===h.ultimoDato);
 if(ult&&h.ultima==='dato'&&(m=x.match(/^(?:no[, ]+|en realidad |perd[oó]n[, ]+|me equivoqu[eé][, ]+|correcci[oó]n[, ]+)(?:se llama |quise decir |quer[ií]a decir |es |era |significa )?([^,]{1,80}?)(?:,? no .+)?$/i))&&!/^(?:me|era eso|te|entiendo|puedo|quiero|se|gracias|eso|dije|es eso|tengo|lo|fue)\b/.test(bajo23(m[1]))&&!/[?¿]/.test(raw)){
  return poner({...ult,v:limpio23(m[1])},true)
 }
 const etiqueta=clave23(n.replace(/^(?:(?:y|recuerdas|dime|te acuerdas) )*(?:a que me refiero (?:cuando|si) digo|que (?:significa|quiere decir)(?: para mi)?|que es para mi|que entiendes por|que te (?:enseñe|dije) (?:sobre|de)) /,'').replace(/ para mi$/,''));
 const voz=contexto().find(a=>a.k==='e '+etiqueta);
 if(voz){
  if(etiqueta===clave23(n)&&/^(?:mas corto|en una frase|dame un ejemplo|solo escucha|sin consejos|continua|cambiemos de tema|que opinas|explicamelo mas facil|preguntame algo)$/.test(normal23(voz.v)))return {uso:normal23(voz.v)};
  return h.respuestas.at(-1)===fin23(detalle(voz))?'Con «'+voz.titulo+'» te refieres a «'+voz.v+'».':fin23(detalle(voz))
 }
 if(fijo&&/^(?:mi |cuando |para mi |llamame |me gusta|si digo |quiero )/.test(bajo23(x)))return 'Puedo guardar una expresión como «recuerda que cuando digo pausa quiero decir solo escucha» o un dato como «recuerda que mi perro se llama Max».';
 return null;
}
