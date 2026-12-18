import {datos26} from './datos26.mjs';
import {cards,resolveId} from './genesis13.mjs';
import {catalogo26,buscar26,normal26} from './asociar26.mjs';
import {clave26,acepta26,campo26,campos26,mapear26} from './leer26.mjs';
import {interpretar26,resolver26,nombre26} from './criterio26.mjs';

export const ayuda26='Sistemas · Escribe el problema en español. /criterio muestra la operación y sus datos. /asocia TEMA consulta Genesis. /escenarios muestra la evolución de la cola. /volver recupera el caso anterior. /fusiona compara dos ediciones de un registro. Para SQL, indica dos tablas y qué filas buscas sin coincidencia. /vocabulario muestra las equivalencias que confirmaste. /nuevo abre otro hilo.';
const simple=s=>normal26(s).replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const aliasSeguro=k=>/^[a-z][a-z0-9_]{2,29}$/.test(k)&&!['constructor','prototype','__proto__'].includes(k);
const valor=s=>/^-?\d+$/.test(s)?Number(s):/^(?:si|sí|true)$/i.test(s)?true:/^(?:no|false)$/i.test(s)?false:s;
const serial=v=>typeof v==='string'?v.replaceAll('_',' '):JSON.stringify(v);
function pares(s){
 if(s.trim().startsWith('{')||s.trim().startsWith('['))return JSON.parse(s);
 const x=Object.create(null);
 for(const p of s.trim().split(/\s+/)){
  const m=p.match(/^([\p{L}\d_]+)=(.+)$/u);
  if(!m||Object.hasOwn(x,m[1]))return null;
  x[m[1]]=valor(m[2]);
 }
 return x;
}
export function ver26(r){
 if(!r)return 'Todavía no hay un caso de sistemas activo.';
 const a=['Operación · '+r.etiqueta+' ('+r.id+')','Datos · '+JSON.stringify(r.x)];
 if(r.basis?.length)a.push('Deciden · '+r.basis.map(campo26).join(', '));
 if(r.steps)for(const p of r.steps)a.push((p.key||p.operacion)+' → '+serial(p.value??p.salidas));
 if(r.status==='answer')a.push('Resultado · '+serial(r.value));
 else a.push(r.texto);
 if(r.candidatos?.length>1)a.push('Otras opciones consideradas · '+r.candidatos.slice(1,4).map(nombre26).join(', '));
 return a.join('\n')
}
function opciones(x,modelo,dic){
 const r=mapear26(modelo,x,dic);
 if(!r.length)return null;
 const a=r[0];if(r[1]&&r[1].resto===a.resto&&r[1].hits===a.hits)return null;
 if(a.resto>2&&a.hits<3)return null;
 return a;
}
function sugerencia(x,m,dic){
 const ks=Object.keys(x);if(ks.length<3)return null;
 const v=[];
 for(const id of m.ids){
  if(id==='otro')continue;
  const campos=campos26(id);
  if(campos.length!==ks.length)continue;
  const faltan=campos.filter(k=>!ks.some(a=>acepta26(k,a,dic)));
  const sobran=ks.filter(a=>!campos.some(k=>acepta26(k,a,dic)));
  if(faltan.length===1&&sobran.length===1){
   const a=clave26(sobran[0]),b=clave26(faltan[0]);
   if(!aliasSeguro(a)||Object.hasOwn(dic,a)||m.ids.some(i=>i!=='otro'&&campos26(i).some(k=>acepta26(k,a))))continue;
   const opt=opciones(x,m,{...dic,[a]:b});if(opt?.id!==id)continue;
   if(resolver26(id,opt.x).status==='answer')v.push({a,b,opt});
  }
 }
 return v.length===1?v[0]:null;
}
export function validarVoz26(d,m){
 if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).length>40)throw Error('Diccionario técnico inválido.');
 const ids=m.ids.filter(i=>i!=='otro'),keys=ids.flatMap(i=>campos26(i));
 for(const [k,v] of Object.entries(d))if(!aliasSeguro(k)||keys.some(n=>acepta26(n,k))||!keys.some(n=>clave26(n)===v))throw Error('Revisa la equivalencia técnica.');
}
export function sistemas26(m){
 let actual=null,previas=[],oferta=null;
 function reset(){actual=null;previas=[];oferta=null}
 function activar(r,formal=false,continuar=false){
  if(r.status==='invalid'){
   return {...r,mostrado:r.texto}
  }
  if(continuar&&actual)previas=[...previas.slice(-6),actual];else previas=[];
  const anterior=actual;
  let text=r.texto;
  if(formal){
   text=[r.id+' · '+r.etiqueta,continuar&&anterior?.status==='answer'?'Antes · '+serial(anterior.value):'',r.missing?'Falta · '+r.missing.join(', '):'',r.texto,r.status==='answer'?'Resultado · '+serial(r.value):''].filter(Boolean).join('\n');
  }
  actual={...r,formal,mostrado:text};return actual;
 }
 function actualizar(pares,dic){
  const x={...actual.x};
  const campos=[...new Set([...campos26(actual.id),...Object.keys(x)])];
  for(const [k,v]of Object.entries(pares)){
   const matches=campos.filter(t=>acepta26(t,k,dic)||simple(campo26(t))===simple(k));
   if(matches.length!==1)return {mostrado:'No encontré ese dato en el caso. Puedes cambiar '+campos.map(campo26).join(', ')+'.'};
   x[matches[0]]=v;
  }
  return activar(resolver26(actual.id,x,actual.unidad,'revisión'),actual.formal,true);
 }
 function despachar(q,perfil,save){
  q=q.trim();
  const t=simple(q),dic=perfil.alias26||{};
  const decir=mostrado=>({mostrado});
  if(q==='/nuevo'){reset();return null}
  if(q==='/sistemas'||q==='/sistemas ayuda')return decir(ayuda26);
  if(q==='/criterio'||actual&&(/^\/porqu[eé]$/.test(q)||['como lo calculaste','como lo sabes','por que'].includes(t)))return decir(ver26(actual));
  if(q.startsWith('/asocia ')){
   const r=buscar26(q.slice(8)),n=catalogo26();
   return decir(['Índice · '+n.habilidades+' habilidades y '+n.especialidades+' especialidades.',...r.map(x=>x.id+' · '+x.nombre),r.length?'La coincidencia por texto orienta la búsqueda.':'No encontré una coincidencia.'].join('\n'))
  }
  if(q==='/escenarios'){
   if(!actual?.escenarios)return decir('Primero plantea una cola con tasa de entrada, rendimiento por trabajador, trabajadores activos, tiempo y pendientes iniciales.');
   return decir(actual.escenarios.map(e=>e.trabajadores+' × '+actual.x.rendimiento+'/s · '+e.serie.map(p=>p.t+' s → '+p.pendientes).join(' · ')).join('\n'));
  }
  if(q==='/vocabulario')return decir(Object.keys(dic).length?Object.entries(dic).map(([a,b])=>a+' → '+b).join('\n'):'Aún no has confirmado equivalencias técnicas.');
  if(q.startsWith('/olvida-campo ')){
   const k=clave26(q.slice('/olvida-campo '.length));if(!Object.hasOwn(dic,k))return decir('No tenía esa equivalencia.');
   const copia={...dic};delete copia[k];perfil.alias26=copia;
   try{save()}catch(e){perfil.alias26=dic;throw e}return decir('Retiré la equivalencia de '+k+'.')
  }
  if(oferta){
   const {a,b,opt}=oferta;oferta=null;
   if(['si','si recuerda','si guardalo','solo esta vez','confirmo'].includes(t)){
    const guardar=['si recuerda','si guardalo'].includes(t)&&!perfil.topics?.paused;
    if(guardar){
     const d={...dic,[a]:b};validarVoz26(d,m);perfil.alias26=d;
     try{save()}catch(e){perfil.alias26=dic;throw e}
    }
    const r=activar(resolver26(opt.id,opt.x),true);
    return {...r,mostrado:(guardar?'Guardé la equivalencia.':'La usé solo para este caso.')+'\n'+r.mostrado};
   }
   if(t==='no')return decir('Descarté esa asociación.');
  }
  const casoDatos=q.startsWith('/sistemas ')?q.slice(10):q;
  if(casoDatos.length<=600&&(!casoDatos.startsWith('/')||casoDatos.startsWith('/fusiona'))){
   const r=datos26(casoDatos);if(r)return activar(r);
  }
  if(actual&&['fusion','ausencia-sql'].includes(actual.id)){
   if(/^\/(?:dato|cambia|volver|limite)\b/.test(q))return decir('Para este caso, envía de nuevo los registros o las dos tablas con los cambios.');
   reset();
  }
  if(actual){
   if(q==='/volver'){
    if(!previas.length)return decir('No hay una versión anterior en este caso.');
    actual=previas.pop();return actual;
   }
   if(q.startsWith('/limite ')){
    const k=q.slice(8).trim(),a=actual.x[k];
    if(actual.status!=='answer'||!Number.isInteger(a))return decir('Elige un campo numérico del caso resuelto.');
    for(let d=1;d<=64;d++)for(const nuevo of [a-d,a+d]){
     if(nuevo<0)continue;
     const prueba=resolver26(actual.id,{...actual.x,[k]:nuevo},actual.unidad);
     if(prueba.status==='answer'&&serial(prueba.value)!==serial(actual.value))return decir('Al cambiar solo '+k+' de '+a+' a '+nuevo+', el resultado pasa de «'+serial(actual.value)+'» a «'+serial(prueba.value)+'». El caso original sigue intacto.');
    }
    return decir('No apareció otro resultado a 64 unidades o menos del valor inicial.');
   }
   if(/^\/(?:cambia|dato) /.test(q)){
    const o=pares(q.slice(q.indexOf(' ')+1));return o?actualizar(o,dic):decir('Usa campo=valor.');
   }
   const corto=t.match(/^(?:y si |ahora |con |y con |mejor )(?:hay |tengo |uso |usamos |pongo |subo a |bajo a |fueran |son )?(\d+) (consumidores|trabajadores|servidores|instancias|nodos|segundos|contenedores)$/);
   if(corto&&!q.includes('-'))return actualizar({[corto[2]]:+corto[1]},dic);
   const cambio=t.match(/^(?:y si |ahora |corrijo |cambia |sube |baja )(?:la |el |los |las )?([a-z0-9_ ]{2,46}?) (?:baja a |bajan a |sube a |suben a |vale |es |pasa a |pasan a |a |tarda |fuera |son |queda en |quedan en )?(\d+)(?: (?:ms|s|gb|gib|mb|mib|segundos|minutos))?$/);
   if(cambio&&(!q.startsWith('/')||/^\/cambia /.test(q))&&![...q].some(c=>c==='-'))return actualizar({[cambio[1]]:+cambio[2]},dic);
   if(actual.status==='ask'&&!q.startsWith('/')){
    const n=t.match(/^(?:es |son |tengo |la capacidad es |la capacidad es de |la demanda es |puede procesar )?(\d+)(?: (?:por segundo|ms|s|segundos|minutos|gb|gib|mb|mib))?$/);
    if(n&&!q.includes('-'))return actualizar({[actual.missing[0]]:+n[1]},dic);
    const a=t.match(/^([a-z ]+) (?:es |vale |de )?(\d+)$/);
    if(a&&actual.missing.some(k=>acepta26(k,a[1],dic)))return actualizar({[a[1]]:+a[2]},dic)
   }
  }
  const directo=q.match(/^\/usa\s+(\S+)\s+(.+)$/i),automatico=q.match(/^(?:\/resuelve|resuelve|calcula con)\s+(.+)$/i);
  if(directo||automatico&&/[={]/.test(automatico[1])){
   const id=directo?m.ids.find(k=>k!=='otro'&&resolveId(k)===resolveId(directo[1])):null;
   if(directo&&!id){reset();return null}
   let obj;try{obj=pares(directo?directo[2]:automatico[1])}catch{return decir('No pude leer los campos. Usa nombres y valores válidos.')}
   if(obj&&Array.isArray(obj)&&id&&campos26(id).length===obj.length)obj=Object.fromEntries(campos26(id).map((k,i)=>[k,obj[i]]));
   if(!obj||typeof obj!=='object'||Array.isArray(obj)){reset();return null}
   if(id)return activar(resolver26(id,obj),true);
   const opt=opciones(obj,m,dic);
   if(opt)return activar(resolver26(opt.id,opt.x),true);
   oferta=sugerencia(obj,m,dic);
   if(oferta)return decir('¿Con «'+oferta.a+'» te refieres a «'+oferta.b+'»? Di «sí» para usarlo una vez o «sí, recuerda» para guardarlo.');
   reset();return null;
  }
  if(q.startsWith('/')&&!q.startsWith('/sistemas ')){if(/^\/(ejemplo|ficha|practica|aplica|combina|inversa|resuelve)\b/.test(q))reset();return null}
  const forzar=q.startsWith('/sistemas '),frase=forzar?q.slice(10):q;
  if(frase.length>600)return decir('Resume el problema en 600 caracteres.');
  const r=interpretar26(frase,m,forzar);
  if(!r){if(!forzar)reset();return forzar?decir('No pude identificar una operación con esos datos. Prueba /asocia seguido del tema.'):null}
  return activar(r);
 }
 return {reset,actual:()=>actual,responder(q,perfil={topics:{}},save=()=>{}){try{return despachar(q,perfil,save)}catch(e){return {status:'invalid',mostrado:e.message}}}};
}
