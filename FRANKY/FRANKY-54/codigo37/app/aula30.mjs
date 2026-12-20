import {calculos30} from './calculos30.mjs';
import {mesas30,generadores30,ver30,escenario30} from './ejercicios30.mjs';
import {ensayo30} from './muestreo30.mjs';
import {plan30,compactar30,agregar30,practicar30,campana30,resumir30} from './seleccion30.mjs';
import {fichas30,nombre30,leccion30,elegir30} from './lecciones30.mjs';
import {idioma29} from './idioma29.mjs';
const js=JSON.stringify,natural=(n,tope)=>Number.isInteger(n)&&n>=0&&n<=tope;
const tipos=Object.keys(fichas30);
const mesa=s=>mesas30.findIndex(t=>t.id===s);
export const guia30=[
 'FRANKY · Módulo 30 · Fuzzing de lógica en ocho ejercicios locales',
 'Genero entradas, compruebo una regla y reduzco lo que falla. Los defectos están preparados para practicar. La mesa correcta sirve de control.',
 '/fuzz reto 30 · Ocho ejercicios mezclados, con hasta 32 intentos por mesa.',
 '/fuzz caso · Ver un hallazgo y sus pasos de reducción. También puedes pedir /fuzz caso pincel.',
 '/fuzz repite · Rehacer la ronda sin modificar el aprendizaje.',
 '/fuzz tipos · Diez generadores, cinco comprobaciones y dos técnicas de diagnóstico.',
 '/fuzz mesas · /fuzz mesa musica gramatica 30 · /fuzz explica estado',
 '/fuzz elige Tengo dos cálculos que deberían coincidir.',
 '/fuzz compara 30 · /fuzz practica 4 · /fuzz progreso · /fuzz calculos 30',
 'El curso anterior sigue con /fuzz 25, /fuzz auto 3 y /fuzz memoria.'
].join('\n');
function codigo(r){
 let h=2166136261;
 for(const c of js(r)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 return (h>>>0).toString(16).padStart(8,'0')
}
export function perfil30(v){
 if(v===undefined)return {practicas:0,ultima:null};
 const error='La memoria del curso de fuzzing no es compatible.';
 if(!v||typeof v!=='object'||!natural(v.practicas,32))throw Error(error);
 const {practicas,ultima}=v;
 if(ultima===null)return {practicas,ultima};
 if(!ultima||!natural(ultima.seed,4294967295)||!natural(ultima.antes,practicas)||typeof ultima.sello!=='string'||!/^[a-f0-9]{8}$/.test(ultima.sello))throw Error(error);
 const {j,m,seed,antes,sello}=ultima;
 if(j===-1?m!=='plan':!natural(j,7)||!(m==='plan'||mesas30[j].metodos.includes(m)))throw Error(error);
 return {practicas,ultima:{j,m,seed,antes,sello}}
}
function listado(){
 const secciones=[['Cómo genero entradas',tipos.slice(0,10)],['Cómo compruebo la respuesta',tipos.slice(10,15)],['Cómo estudio una diferencia',tipos.slice(15)]];
 return secciones.map(([tit,lista])=>tit+'\n'+lista.map(k=>k+' · '+nombre30(k)).join('\n')).join('\n\n')+'\n\nPrueba /fuzz explica vuelta o /fuzz mesas.'
}
function menu(){
 return 'Cada mesa permite los métodos de su fila, o auto para elegir según mi práctica.\n\n'+mesas30.map(m=>m.id+' · '+m.titulo+'\n'+m.metodos.join(', ')).join('\n\n')+'\n\nPrueba /fuzz mesa pincel estado 30'
}
function lectura(c){
 const s=c.resumen;
 return s.detectados+'/'+s.defectos+' variantes defectuosas detectadas · '+s.falsas+' falsas alarmas en '+s.controles+' controles · '+s.intentos+' intentos de búsqueda.'
}
function mostrar(c){
 const lineas=c.casos.map(t=>{
  const id=mesas30[t.j].id;
  if(!t.hallado)return id+' · '+(t.v===0?'control correcto':'fallo sin detectar')+' · '+t.n+' intentos';
  return id+' · '+t.caso.m+' en el intento '+t.n+' · '+t.caso.original.length+' → '+t.caso.reducido.length+' fichas'
 });
 const primer=c.casos.find(t=>t.hallado);
 return 'Reto '+c.seed+' · Fallos didácticos\n'+lectura(c)+'\n\n'+lineas.join('\n')+'\n\n'+(primer?'Para ver un caso, escribe /fuzz caso '+mesas30[primer.j].id+'. ':'')+'Para repetirlo, usa /fuzz repite.'
}
function detalle(t){
 const m=mesas30[t.j],e=escenario30(t.j,t.seed),c=t.caso;
 const titulo=m.titulo+' · '+nombre30(m.oraculo)+'\n'+m.ley+'\n'+e.contexto;
 const linea='Intentos · '+Object.entries(t.porMetodo).map(([k,n])=>k+' × '+n).join(', ')+'.';
 if(!c)return [titulo,linea,t.v===0?'El control correcto pasó en esta ronda.':'Los ejemplos no revelaron el fallo preparado. No puedo dar por correcta esta variante.'].join('\n');
 const antes=js(ver30(t.j,c.original)),despues=js(ver30(t.j,c.reducido)),o=c.evidencia;
 return [titulo,linea,'Método que lo encontró · '+nombre30(c.m),'Entrada inicial · '+antes,'Caso reducido · '+despues,(t.j===1?'Al invertir · ':'Esperaba · ')+js(o.debe),(t.j===1?'En orden original · ':'Obtuve · ')+js(o.da),o.nota,'Reproduje la diferencia y el control sano pasó. '+c.consultas+' pruebas adicionales de reducción.','Ya no puedo quitar una ficha ni bajar un valor conservando este fallo con las reglas de la mesa. El mínimo es local.'].filter(Boolean).join('\n')
}
function razon(t){
 const m=t.caso?.m??t.primero;
 return 'Empecé con '+nombre30(t.primero)+'. '+(t.modo==='plan'?'Distribuí hasta 32 intentos según cuánto tardó cada método en detectar diferencias durante la práctica. Solo conocía la mesa.':'El método fue elegido para esta práctica.')+'\n'+(m===t.primero?'':'Después usé '+nombre30(m)+'. ')+fichas30[m][2]+'\nComprobación · '+fichas30[mesas30[t.j].oraculo][2]
}
function descubrir(texto,clasificador){
 const r=elegir30(clasificador,texto);
 if(!r.top)return 'Me falta contexto para elegir con confianza. ¿Quieres generar entradas, comprobar una respuesta o reducir un fallo? Con /fuzz tipos puedes ver ejemplos.';
 return 'Mi propuesta es '+nombre30(r.top)+'. Es una recomendación a partir de tus palabras.\n\n'+leccion30(r.top)
}
function idSemilla(s){
 if(s===undefined)return 30;
 if(!/^\d{1,10}$/.test(s)||!natural(+s,4294967295))throw Error('La semilla debe ser un entero de 0 a 4294967295.');
 return Number(s)
}
function validarOrden(arg){
 const [k,...resto]=arg.split(' ');
 const sinDato=['curso','ayuda','tipos','mesas','progreso','repite','criterio','pasos','verifica'];
 const conDato=['caso','explica','reto','practica','compara','calculos'];
 if((sinDato.includes(k)&&resto.length)||(conDato.includes(k)&&resto.length>1)||k==='mesa'&&resto.length>3)throw Error('Revisa la orden. Usa /fuzz curso.');
 return [k,...resto]
}
export function aula30(base,selector){
 const cache=new Map([[0,{filas:base.filas,plan:base.plan}]]);
 let transitorio=null,ultimaVista=null;
 function reset(){transitorio=null;ultimaVista=null}
 function modelo(n){
  if(!cache.has(n)){
   let i=n;
   while(!cache.has(i))i--;
   let filas=cache.get(i).filas;
   for(;i<n;i++)filas=agregar30(filas,practicar30(500000+i).filas);
   cache.set(n,{filas,plan:plan30(filas)})
  }
  return cache.get(n)
 }
 function ejecutar({j,m,seed,antes}){
  const plan=modelo(antes).plan;
  if(j===-1)return campana30(plan,seed);
  const v=1+(seed%3),t=ensayo30(j,v,seed,m,plan);
  return {seed,modo:m,casos:[{v,...t}],resumen:resumir30([{v,...t}])}
 }
 function turno(q,p,save){
  const n=idioma29(q);
  let arg=null;
  if(/^\/fuzz(?:ing)?(?: |$)/.test(n)){
   arg=n.replace(/^\/fuzz(?:ing)?\s*/,'');
   if(/^(?:\d+$|(?:memoria|auto|repetir|verificar|comparar)(?: |$))/.test(arg))return null;
   if(!arg)arg='curso'
  }else{
   if(/^(?:que es (?:el )?fuzzing|para que (?:es|sirve) el fuzzing)$/.test(n))return 'Fuzzing es probar muchas variaciones de una entrada y comprobar si se rompe una regla. Puedo generar secuencias de acciones, comparar respuestas y reducir un fallo. Usa /fuzz reto 30 o /fuzz tipos.';
   if(/^(?:haz|inicia|ejecuta|prueba)(?: el| un)? fuzzing(?: (?:con )?semilla \d+)?$/.test(n))arg='reto '+(n.match(/\d+$/)?.[0]||30);
   if(/^(?:que tipos de fuzzing (?:sabes|conoces|manejas|dominas)|ensename (?:los )?tipos de fuzzing)$/.test(n))arg='tipos';
   const pide=n.match(/^(?:que (?:tipo|metodo|tecnica) de fuzzing (?:usarias|uso|recomiendas|elegirias)|elige (?:una )?tecnica de fuzzing)(?: si| para)?[ ,:]+(.+)/);
   if(pide)arg='elige '+pide[1];
   if(ultimaVista!==null&&/^(?:por que (?:ese metodo|elegiste (?:ese|ese metodo|esa tecnica)|lo elegiste)|como (?:lo )?encontraste el fallo)$/.test(n))arg='criterio';
   if(ultimaVista!==null&&/^(?:muestrame (?:el )?(?:caso reducido|contraejemplo)|cual (?:fue|es) el caso reducido)$/.test(n))arg='caso';
   if(ultimaVista!==null&&/^(?:repite (?:el )?(?:reto|fuzzing)|vuelve a probarlo)$/.test(n))arg='repite';
   if(ultimaVista!==null&&/^(?:como lo redujiste|que pasos seguiste)$/.test(n))arg='pasos';
   if(arg===null){
    if(!q.startsWith('/')||q==='/nuevo')ultimaVista=null;
    return null
   }
  }
  const anterior=p.fuzz30,mem=perfil30(anterior);
  function actualizar(siguiente){
   p.fuzz30=perfil30(siguiente);
   try{save()}catch(e){if(anterior===undefined)delete p.fuzz30;else p.fuzz30=anterior;throw e}
  }
  try{
   const [cmd,a,b,z]=validarOrden(arg);
   if(cmd==='curso'||cmd==='ayuda')return guia30;
   if(cmd==='tipos')return listado();
   if(cmd==='mesas')return menu();
   if(cmd==='explica')return leccion30(a);
   if(cmd==='elige')return descubrir(arg.slice(6),selector);
   if(cmd==='calculos')return calculos30(idSemilla(a));
   if(cmd==='progreso'){
    const plan=modelo(mem.practicas).plan;
    return 'Práctica inicial · 64 semillas. Prácticas locales · '+mem.practicas+'/32.\nPrimer método por mesa\n'+mesas30.map((m,i)=>m.id+' · '+nombre30(plan[i][0])).join('\n')+'\nÚltima semilla guardada · '+(mem.ultima?.seed??'ninguna')+'.'
   }
   if(cmd==='practica'){
    if(p.topics.paused)return 'El aprendizaje está en pausa. Usa /reanuda antes de practicar.';
    const n=a===undefined?1:idSemilla(a);
    if(n<1||n>8||n+mem.practicas>32)return 'Elige de 1 a 8 ciclos por orden, hasta 32 locales. Consulta /fuzz progreso.';
    const ant=modelo(mem.practicas).plan,fin=mem.practicas+n,ahora=modelo(fin).plan;
    const cambios=ant.filter((l,i)=>js(l)!==js(ahora[i])).length;
    actualizar({...mem,practicas:fin});
    return 'Completé '+n+' ciclos de práctica con '+n*78+' ensayos. Cambió el reparto de intentos en '+cambios+' de 8 mesas. Llevo '+fin+' ciclos locales. Puedes medir el efecto con /fuzz compara 30.'
   }
   if(cmd==='compara'){
    const seed=idSemilla(a);
    return 'Mismas mesas, variantes y semillas. Hasta 32 entradas por mesa.\n'+[['Azar','azar'],['Rotación','rotacion'],['Plan inicial','plan'],['Plan actual','plan']].map(([t,m],i)=>t+' · '+lectura(campana30(modelo(i===3?mem.practicas:0).plan,seed,m))).join('\n')+'\nLa comparación no cambia el perfil.'
   }
   if(cmd==='reto'||cmd==='mesa'){
    const j=cmd==='reto'?-1:mesa(a);
    if(cmd==='mesa'&&j<0)return 'Elige una de las ocho mesas internas con /fuzz mesas.';
    const m=j===-1||!b||b==='auto'?'plan':b;
    if(j>=0&&m!=='plan'&&!mesas30[j].metodos.includes(m))return 'Para '+a+' puedo usar auto o '+mesas30[j].metodos.join(', ')+'.';
    const seed=idSemilla(j===-1?a:z),orden={j,m,seed,antes:mem.practicas};
    const c=ejecutar(orden);orden.sello=codigo(c);
    if(!p.topics.paused)actualizar({...mem,ultima:orden});
    transitorio=orden;ultimaVista=c.casos.find(t=>t.hallado)?.j??c.casos[0].j;
    return (j===-1?mostrar(c):detalle(c.casos[0]))+(p.topics.paused?'\nEn pausa. La prueba queda en este hilo.':'')
   }
   if(['caso','repite','criterio','pasos','verifica'].includes(cmd)){
    const orden=transitorio||mem.ultima;
    if(!orden)return 'Primero ejecuta /fuzz reto 30.';
    const c=ejecutar(orden);
    if(codigo(c)!==orden.sello)return 'La firma de reproducción no coincide. Revisa el perfil y la versión del curso.';
    if(cmd==='repite'||cmd==='verifica')return 'Reproducción idéntica · '+orden.sello+'. No modifiqué los datos de práctica.\n'+(orden.j===-1?mostrar(c):detalle(c.casos[0]));
    const j=a===undefined?(ultimaVista??c.casos.find(t=>t.hallado)?.j??c.casos[0].j):mesa(a);
    const t=c.casos.find(t=>t.j===j);
    if(!t)return 'La mesa no figura en el último ensayo. Usa /fuzz mesas.';
    ultimaVista=j;
    if(cmd==='criterio')return razon(t);
    if(cmd==='pasos'){
     if(!t.hallado)return 'No hay una diferencia que reducir para esta mesa.';
     return 'Simplificaciones que conservaron el fallo · '+(t.caso.pasos.length-1)+'\n'+t.caso.pasos.map((x,i)=>i+' · '+js(ver30(j,x))).join('\n')
    }
    return detalle(t)
   }
   return 'Pruebo únicamente los ejercicios didácticos incluidos. Consulta /fuzz curso.'
  }catch(e){return 'No completé la práctica. '+e.message}
 }
 return {turno,reset}
}
