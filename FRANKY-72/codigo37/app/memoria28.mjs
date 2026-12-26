import {texto28} from './selector28.mjs';
import {reservado24} from './aprender24.mjs';
import {clave24,limpia24,tu24} from './lengua24.mjs';
import {validarSkill28} from './sintesis28.mjs';
const eventos=['concepto enseñado','concepto corregido','proyecto preparado','habilidad comprobada','habilidad retirada','control correcto','control fallido','experimento causal','simulación completada','inferencia revisada','método cambiado'];
const hacia=v=>("a "+tu24(v)).replace(/^a el /,"al ");
const canales51={cuenta:'aritmética',medidas:'medidas',catalogo:'catálogo',dialogo:'interpretación',loto:'tabla del Loto'}
const estados51={conflicto:'conflicto',verificada:'sin incidencia',correccion:'corrección',duda:'duda',faltan:'faltan datos',fallo:'fallo de control'}
export const categoria51=(canal,evento)=>canales51[canal]+' · '+estados51[evento]
for(const canal of Object.keys(canales51))for(const estado of Object.keys(estados51))eventos.push(categoria51(canal,estado))
export const evento28=e=>!!e&&Object.keys(e).length===2&&eventos.includes(e.tipo)&&Number.isSafeInteger(e.fecha)&&e.fecha>=0&&e.fecha<=8e15
const blanco=()=>({activo:true,diario:[],skills:[],resultados:{}});
export function validarMemoria28(a){
 if(a===undefined)return blanco();
 const error=()=>{throw Error('La memoria experimental de la edición 28 tiene un formato incompatible.')};
 if(!a||typeof a.activo!=='boolean'||!Array.isArray(a.diario)||!Array.isArray(a.skills)||a.skills.length>24||!a.resultados||typeof a.resultados!=='object')error();
 const d=blanco();d.activo=a.activo;d.skills=a.skills.map(validarSkill28);
 if(new Set(d.skills.map(x=>x.nombre)).size!==d.skills.length)error();
 d.diario=a.diario.map(e=>{if(!evento28(e))error();return {tipo:e.tipo,fecha:e.fecha}});
 for(const [k,v]of Object.entries(a.resultados)){
  if(!['programar','inferir','simular','comparar','definir','analizar'].includes(k)||!Array.isArray(v)||v.length!==2||!v.every(x=>Number.isSafeInteger(x)&&x>=0&&x<1e9))error();d.resultados[k]=v.slice()
 }
 return d
}
// El alcance es el turno síncrono. No cambia la preferencia persistente
// aunque una orden anterior guarde el perfil en medio de la respuesta.
const privados28=new WeakSet()
export function sinAnotar28(d,responder){
 if(privados28.has(d))return responder()
 privados28.add(d)
 try{return responder()}finally{privados28.delete(d)}
}
export function anota28(d,tipo){
 if(d.activo&&!privados28.has(d)&&eventos.includes(tipo))d.diario.push({tipo,fecha:Date.now()})
}
export function voces28(estado,p){
 const lista=[...(estado.sesion24?.datos??[])].reverse().concat(p.asociaciones24??[]);
 const keys=new Set();
 return lista.filter(x=>x.tipo==='voz'&&!keys.has(x.k)&&keys.add(x.k))
}
// Las expresiones de la 23 se consultan en su archivo original. Una corrección
// explícita actualiza el mismo registro. Leer no copia ni convierte el perfil.
export function definiciones57(estado,p){
 const voces=voces28(estado,p),claves=new Set(voces.map(x=>x.k))
 for(const e of [...(estado.hilo23?.hechos??[])].reverse().concat(p.dialogo23??[])){
  if(e.tipo!=='expresion'||!e.titulo||reservado24(e.titulo+' '+e.v))continue
  const k=clave24(e.titulo)
  if(!claves.has(k)){voces.push({tipo:'voz',tema:e.titulo,k,v:e.v,legado:true});claves.add(k)}
 }
 return voces
}
export function actualizar23(archivo,hilo,k,v){
 const entradas=(archivo??[]).filter(e=>e.tipo==='expresion'&&clave24(e.titulo)===k)
 if(entradas.length!==1)return false
 entradas[0].v=v
 for(const e of hilo?.hechos??[])if(e.k===entradas[0].k)e.v=v
 return true
}
function sesion(estado){return estado.sesion24??={n:0,prev:'inicio',datos:[],salidas:[],preguntas:true,escucha:false,ocultos:[],foco:null,pendiente:null,choque:null}}
export function memoriaTurno28(q,h,p,estado,d,anotar){
 const n=texto28(q),raw=limpia24(q).replace(/[.!]+$/g,'').trim(),pausa=!!p.topics?.paused;
 if(/^\/diario(?: |$)/.test(q)){
  const cmd=n.split(' ')[1]||'ver';
  if(cmd==='borrar'){d.diario=[];return ['memoria','Borré el diario de eventos.']}
  if(cmd==='activar'||cmd==='desactivar'){
   if(pausa&&cmd==='activar')return ['memoria','El aprendizaje está en pausa.'];
   d.activo=cmd==='activar';
   return ['memoria',d.activo?'Diario activo. Guardaré los eventos de aprendizaje con fecha y categoría, sin copiar mensajes.':'El diario quedó desactivado. Para eliminar lo anterior usa /diario borrar.']
  }
  return ['memoria','Diario '+(d.activo?'activo':'inactivo')+' · '+d.diario.length+(d.diario.length===1?' evento.':' eventos.'),d.diario.slice(-20).map(e=>new Date(e.fecha).toISOString().slice(0,16).replace('T',' ')+' UTC · '+e.tipo).join('\n')||(d.activo?'Todavía no hay eventos.':'Para registrar eventos usa /diario activar.')]
 }
 if(q.startsWith('/'))return null;
 const apodo=estado.nick||p.dialogo23?.find(a=>a.tipo==='nombre')?.v;
 if(/^(?:ahora |mejor |a partir de ahora |prefiero que me |por favor )*(?:llamame |llames |dime |me llamo |recuerda que me llamo )/.test(n)&&apodo&&!reservado24(apodo)&&!/^(?:dime )/.test(n))h.apodos=[...(h.apodos??[]),apodo].slice(-6);
 if(/(?:vuelve|regresa|volvamos|recupera|devuelveme|prefiero) (?:al |el |a mi |mi )?(?:nombre|apodo|alias) (?:de antes|anterior|previo)/.test(n)){
  const v=h.apodos?.pop();if(!v)return ['apodo','No tengo otro apodo en este hilo.'];
  estado.nick=v;return ['apodo','Vuelvo a llamarte '+v+'.']
 }
 if(/^(?:(?:entonces |me |tu |todavia |aun |ahora |oye |dime |recuerdas |sabes |te acuerdas de |puedes recordarme )*)como me llamo(?: yo| ahora)?$/.test(n))return ['nombre',apodo?'Te llamas '+apodo+'.':'Todavía no sé cómo llamarte. ¿Qué nombre prefieres?'];
 if(/^(?:olvida|borra|elimina|quita) (?:el |mi )?(?:apodo|nombre)/.test(n))h.apodos=[];
 if(/^(?:olvida|borra|elimina|quita)\b/.test(n)){h.cambios=[];h.tema=null;h.idea=null;h.respuesta=null;return null}
 if(estado.hilo23?.escucha||estado.sesion24?.escucha||/^(?:solo escucha|no guardes|no aprendas|esto es privado|no quiero|si te digo )/.test(n))return null;
 const voces=definiciones57(estado,p);
 const escribir=(tema,v,explicito=false)=>{
  if(pausa)return ['concepto','El aprendizaje está en pausa. No guardé ese cambio.'];
  if(reservado24(q+' '+v+' '+tema))return ['concepto','Ese contenido puede incluir datos privados. No lo anoté.'];
  tema=tema.replace(/^[«"']|[»"']$/g,'').trim();v=v.trim();
  const k=clave24(tema),ant=voces.find(x=>x.k===k),a=sesion(estado);
  if(!k||!v||k===clave24(v)||tema.length>55||v.length>116||/^(no|que|como|si|eso|esto|lo|algo)$/.test(k))throw Error('Necesito un término corto y una definición distinta.');
  const anterior23=p.dialogo23?.find(e=>e.tipo==='expresion'&&clave24(e.titulo)===k)?.v;
  if(explicito&&!anterior23&&!p.asociaciones24.some(x=>x.tipo==='voz'&&x.k===k)&&p.asociaciones24.length>=48)throw Error('Primero libera una asociación.');
  const nuevo={tipo:'voz',tema,k,v};
  h.cambios=[...(h.cambios||[]),{k,previo:ant??null,actual:v,anterior23,salva:p.asociaciones24.find(x=>x.tipo==='voz'&&x.k===k)||null}].slice(-12);
  if(explicito&&(!actualizar23(p.dialogo23,estado.hilo23,k,v)||p.asociaciones24.some(e=>e.tipo==='voz'&&e.k===k))){
   const i=p.asociaciones24.findIndex(x=>x.tipo==='voz'&&x.k===k);if(i>=0)p.asociaciones24.splice(i,1);
   p.asociaciones24.push(nuevo)
  }
  a.datos=[...a.datos.filter(x=>x.tipo!=='voz'||x.k!==k),{...nuevo,n:++a.n,origen:'definición local'}].slice(-160);a.foco={tipo:'voz',k};h.tema=k;h.idea=null;
  anotar(ant?'concepto corregido':'concepto enseñado');
  return ['definición local',(ant?'Corrijo el significado. ':'')+'Cuando dices «'+tema+'», te refieres '+hacia(v)+'.',explicito?'Lo guardé en tu perfil.':'Lo usaré en este hilo. Para conservarlo di «Guarda mis asociaciones».','Es una definición personal que me diste.']
 };
 if(/^(?:deshaz|revierte|anula) (?:la |mi |el )?(?:ultima |ultimo )?(?:correccion|definicion|cambio de significado)$/.test(n)){
  if(pausa)return ['memoria','El aprendizaje está en pausa.'];
  const c=h.cambios?.pop();if(!c)return ['memoria','No hay un cambio de significado que pueda deshacer en este hilo.'];
  const a=sesion(estado);
  a.datos=a.datos.filter(x=>x.tipo!=='voz'||x.k!==c.k);
  if(c.previo&&!c.previo.legado)a.datos.push(c.previo);
  if(c.anterior23&&p.dialogo23?.some(e=>e.tipo==='expresion'&&clave24(e.titulo)===c.k&&e.v===c.actual))actualizar23(p.dialogo23,estado.hilo23,c.k,c.anterior23);
  if(p.asociaciones24.some(x=>x.tipo==='voz'&&x.k===c.k&&x.v===c.actual)){const i=p.asociaciones24.findIndex(x=>x.tipo==='voz'&&x.k===c.k);if(i>=0)p.asociaciones24.splice(i,1);if(c.salva)p.asociaciones24.push(c.salva)}
  h.tema=c.previo?.k??null;anotar('concepto corregido');
  return ['memoria',c.previo?'Restauré «'+c.previo.tema+'» como '+tu24(c.previo.v)+'.':'Quité la última definición del hilo.']
 }
 if(h.idea&&/^(?:si|exacto|eso es|correcto|confirmo|asi es)(?: guardalo)?$/.test(n))return escribir(h.idea.tema,h.idea.v,/guardalo/.test(n));
 const posible=raw.match(/^(?:creo que |quiz[aá](?:s)? |parece que )(.{2,45}?) (?:significa|quiere decir|se refiere a) (.{2,100})$/i);
 if(posible&&!pausa&&!reservado24(q)){
  h.idea={tema:posible[1],v:posible[2]};
  return ['significado provisional','¿Confirmas que «'+posible[1]+'» significa «'+posible[2]+'» para ti? Todavía lo trato como hipótesis.']
 }
 const definido=raw.replace(/^(?:recuerda que |guarda que )/i,'').replace(/^(?:(?:no|perd[oó]n|me equivoqu[eé]|corrijo|correcci[oó]n|en realidad|rectifico|mejor dicho|mejor)[, ]+)+/i,'');
 if(!/[?¿]/.test(raw)&&!/^(?:si |quizas|creo que|parece|quiero saber|dime |que |como )/.test(n)){
  const uso=definido.match(/^(?:yo )?(?:uso|utilizo|usamos) (?:el t[eé]rmino |la palabra |la expresi[oó]n )?(.{2,48}?) para (?:nombrar |describir |referirme a )?(.{2,116})$/i);
  if(uso&&/t[eé]rmino|palabra|expresi[oó]n|referirme a|nombrar |describir /i.test(definido))return escribir(uso[1],uso[2],/^(?:recuerda que|guarda que)/.test(n));
  const m=definido.match(/^(?:para m[ií][ ,]+|en mi (?:proyecto|taller|trabajo|sistema|equipo|laboratorio|casa)[ ,]+|cuando (?:te )?(?:digo|dije) |con )(.{1,55}?)[ ,]+(?:significa|es|quiero decir|quiero indicar|quer[ií]a decir|quise decir|me refer[ií]a a|me refiero a|equivale a|se refiere a|quiere decir) (.{1,116})$/i)||definido.match(/^(.{1,55}?) (?:para m[ií] significa|significa en mi proyecto) (.{1,116})$/i)||definido.match(/^(?:en mi (?:proyecto|taller|laboratorio|equipo|casa)[ ,]+)(?:le )?(?:decimos|llamamos|llamo|digo) (.{1,55}?) a (.{1,116})$/i);
  if(m&&!/^(?:que|cuando|si|un momento|me ayuda)\b/i.test(m[1])&&!/quiero decir que /i.test(raw))return escribir(m[1],m[2],/^(?:recuerda que|guarda que)/.test(n));
  const aclara=definido.match(/^(.{1,55}?) (?:es|era|representa) (.{1,116})$/i);
  if(aclara&&/^(?:no |rectifico |en realidad |correccion |mejor dicho |me equivoque |corrijo )/.test(n)&&voces.some(t=>t.k===clave24(aclara[1])))return escribir(aclara[1],aclara[2]);
  const revisa=definido.match(/^(.{1,55}?) (?:significa|quiere decir|se refiere a|ahora significa|en realidad es) (.{1,116})$/i);
  if(revisa&&voces.some(t=>t.k===clave24(revisa[1])))return escribir(revisa[1],revisa[2]);
  const corr=definido.match(/^(?:quise decir|quer[ií]a decir|me refer[ií]a a|significa|es m[aá]s bien) (.{2,116})$/i);
  const ant=voces.find(x=>x.k===h.tema);
  if(corr&&ant)return escribir(ant.tema,corr[1]);
 }
 const consulta=n.replace(/^(?:(?:y |ahora |entonces |para mi |dime |recuerdas |me recuerdas |te acuerdas |segun yo )*)/,'').replace(/ (?:para mi|en mi proyecto|en mi casa|ahora)$/,'');
 const r=consulta.match(/^(?:que (?:es|era|significa|representa|quiere decir|entiendes por)|a que me (?:referia|refiero) con|como defini|que te dije de|de que hablo cuando digo) (.+)$/);
 if(r){
  const d=voces.find(x=>x.k===clave24(r[1]));
  if(d){h.tema=d.k;return ['significado personal','Para ti, «'+d.tema+'» se refiere '+hacia(d.v)+'.',null,'Usé la definición más reciente que me diste.']}
  if(/para mi|en mi (?:casa|taller|proyecto)|segun yo/.test(n)&&!reservado24(q))return ['concepto desconocido','Aún no tengo un significado tuyo para «'+r[1]+'». ¿Qué describe o qué ejemplo encaja?']
 }
 return null
}
