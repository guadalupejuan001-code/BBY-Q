import {idioma29} from './idioma29.mjs';
import {juegos31,marco31,ficha31} from './juegos31.mjs';
import {elegir31,aprender31,clasificacion31} from './practica31.mjs';
import {rondaMemoria31,prueba31,repaso31} from './memoria31.mjs';
import {balance31,incidente31,simulacros31} from './revision31.mjs';
import {comparar31} from './historial31.mjs';
import {guia31,fichas31,explicar31,recomendar31,mapa31} from './lecciones31.mjs';
const js=JSON.stringify;
const entero=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n;
const semilla=x=>{
 if(x===undefined)return 31;
 if(!/^\d{1,10}$/.test(x)||!entero(+x,4294967295))throw Error('Usa una semilla entera entre 0 y 4294967295.');
 return +x
};
function sello(x){
 let h=2166136261;for(const t of js(x))h=Math.imul(h^t.charCodeAt(0),16777619);
 return (h>>>0).toString(16).padStart(8,'0')
}
export function perfil31(d){
 if(d===undefined)return {ciclos:0,ultima:null};
 const err='Memoria de defensa incompatible.';
 if(!d||!entero(d.ciclos,512))throw Error(err);
 const {ciclos,ultima}=d;
 if(ultima===null)return {ciclos,ultima:null};
 if(!ultima||!entero(ultima.antes,ciclos)||!entero(ultima.seed,4294967295)||typeof ultima.sello!=='string'||!/^[\da-f]{8}$/.test(ultima.sello))throw Error(err);
 const {j,m,seed,antes}=ultima;
 if(j===-1?m!=='auto':!entero(j,10)||m!=='auto'&&!juegos31[j].metodos.includes(m))throw Error(err);
 return {ciclos,ultima:{j,m,seed,antes,sello:ultima.sello}}
}
function resumen(c){
 return c.detectados+'/'+c.defectos+' con fallo detectado · '+c.falsas+' falsas alarmas en '+c.controles+' controles · '+c.intentos+' intentos'
}
function informe(c){
 return ['Defensa simulada · semilla '+c.seed,resumen(c),'',
 ...c.filas.map(r=>juegos31[r.j].id+' · '+(r.hallado?'prioridad '+r.decision.prioridad+(r.recordado?' · por memoria':' · '+r.metodo):r.v?'omitido':'control sin señal')+' · '+r.n+(r.n===1?' intento':' intentos')),
 '','La corrección del ejercicio revela qué casos omití después de probarlos. Para examinar uno usa /defensa caso '+juegos31[c.filas.find(t=>t.hallado)?.j??0].id+'. Para explorar los casos sin señal usa /defensa segunda.'].join('\n')
}
export function explicarCaso31(t){
 const {j,seed,decision:d,reducida:red,aislado:o}=t,m=juegos31[j],e=marco31(j,seed);
 const l=[m.nombre+' · '+e.contexto,m.ley,'Método · '+t.metodo+' · '+t.n+(t.n===1?' intento · ':' intentos · ')+(t.evocados??0)+(t.evocados===1?' ejemplo de memoria.':' ejemplos de memoria.')];
 if(t.hallado){
  l.push('Primera diferencia · '+ficha31(j,t.caso.x),'Caso reducido · '+ficha31(j,red.y),
   (j===8?'Tras intercambiar medidas · ':'Referencia · ')+js(o.debe)+'\nObservación · '+js(o.da),o.nota,
   'Repetición · '+js(t.replica.da)+' · control sano '+(t.control.fallo?'falló':'correcto')+'.',
   red.pruebas+' pruebas adicionales de reducción y contraste.');
  if(red.contraste)l.push('Al '+red.contraste.operacion+' desapareció la diferencia. Resultado · '+js(red.contraste.da)+'. Esto identifica una condición del ejemplo. La causa de fondo queda por comprobar.');
  else l.push('No aislé un cambio que elimine la discrepancia dentro del presupuesto.')
 }else l.push('La última entrada fue '+ficha31(j,red.y)+'. La corrección indica '+(t.v?'que omití un defecto.':'que era un control sano.'));
 l.push('Prioridad · '+d.prioridad+'. '+d.accion);
 if(d.revision)l.push('Se requiere revisión humana. No cambié ningún sistema.');
 return l.filter(Boolean).join('\n')
}
export function textoIncidente31(r){
 const {decision:d,recurso:a}=r;
 return ['Simulacro · '+r.tipo+' · semilla '+r.seed,
 'Movimientos · '+r.lecturas.map(x=>x??'sin dato').join(' → '),
 a?'Mediana '+a.centro+' · umbral '+a.umbral+'. '+(a.sostenido?'Dos excesos consecutivos.':a.pico?'Pico aislado. Hace falta seguimiento.':'Dentro del margen.'):'Falta una medición.',
 'Mural esperado '+js(r.registro)+' · observado '+js(r.mural)+' · copia '+js(r.copia)+'.',
 'Repetición del segundo valor · '+r.repeticiones.join(' y ')+'. Control del mural · '+js(r.control)+'.',
 a?.pico&&d.codigo==='limitado'?'El exceso no persistió. Aún no lo clasifico como incidente.':'Prioridad · '+d.prioridad+'. '+d.accion,
 d.revision?'Requiere revisión humana. No ejecuté cambios.':'No cierro el caso como seguro. Solo describo la muestra.'].join('\n')
}
export function aula31(base,banco,selector,practica){
 const cache=new Map([[0,base.politica]]);
 let ultima=null,activo=null,segunda=null;
 function reset(){ultima=null;activo=null;segunda=null}
 function modelo(n){
  if(!cache.has(n)){
   let i=n;while(!cache.has(i))i--;
   const p=aprender31(cache.get(i),n-i);
   if(cache.size>=8)cache.delete([...cache.keys()][1]);cache.set(n,p)
  }
  return cache.get(n)
 }
 function rehacer({j,m,seed,antes}){
  const pol=modelo(antes);
  if(j===-1)return rondaMemoria31(pol,banco,seed);
  const filas=[prueba31(pol,banco,j,1+seed%5,seed,m)];
  return {seed,filas,...balance31(filas)}
 }
 function turno(q,p,save){
  const n=idioma29(q),f=n.replace(/^\/fuzz(?:ing)?(?: |$)/,'');
  let arg=null;
  if(/^\/defensa(?: |$)/.test(n))arg=n.slice(8).trim();
  if(f!==n){
   if(/^defensa(?: |$)/.test(f))arg=f.slice(7).trim();
   if(f==='tipos')return mapa31();
   if(f.startsWith('explica ')&&Object.hasOwn(fichas31,f.slice(8)))return explicar31(f.slice(8));
   if(f.startsWith('elige '))return recomendar31(selector,f.slice(6));
   if(f===''||f==='curso'||f==='ayuda')return guia31+'\n\nPara el curso de ocho mesas usa /fuzz reto 30, /fuzz mesas y /fuzz caso. Para las fichas originales usa /fuzz 25.';
  }
  if(/^(?:que tipos de fuzzing (?:sabes|conoces|manejas|dominas)|ensename (?:los )?tipos de fuzzing)$/.test(n))return mapa31();
  if(/^(?:estas seguro (?:de )?que (?:ya )?)?(?:tienes todos los tipos de fuzzing(?: del mundo)?|dominas (?:todo|todos los tipos de) (?:el )?fuzzing|puedes defenderme|eres capaz de defenderme|ya (?:me )?puedes (?:proteger|defender))$/.test(n))return 'Mi práctica se limita a ejercicios locales. No puedo garantizar cobertura universal ni vigilar tu equipo. Puedo enseñarte lo que sé con /defensa juegos.';
  const pide=n.match(/^(?:que (?:tipo|metodo|tecnica) de fuzzing (?:usarias|uso|recomiendas|elegirias)|elige (?:una )?tecnica de fuzzing)(?: si| para)?[ ,:]+(.+)/);
  if(pide)return recomendar31(selector,pide[1]);
  if(/^(?:inicia|haz|prueba|activa|ejecuta)(?: un| una| la| el)? (?:ronda de defensa|defensa simulada|simulacro de defensa|fuzzing defensivo)(?: (?:con )?semilla \d+)?$/.test(n))arg='reto '+(n.match(/\d+$/)?.[0]||31);
  if(activo!==null){
   if(/^(?:por que (?:ese metodo|lo elegiste|elegiste ese metodo)|como elegiste)$/.test(n))arg='criterio';
   if(/^(?:muestrame (?:el )?(?:caso reducido|contraejemplo)|que paso|que fallo|como lo comprobaste)$/.test(n))arg='caso';
   if(/^(?:vuelve a probarlo|repite (?:la ronda|el simulacro))$/.test(n))arg='repite';
   if(/^(?:prueba otra (?:tecnica|vez)|intenta otro metodo|haz una segunda pasada)$/.test(n))arg='segunda';
  }
  if(arg===null){if(n!=='/pausa'&&n!=='/reanuda'){activo=null;segunda=null}return null}
  if(!arg||arg==='ayuda')return guia31;
  if(/^\d+$/.test(arg))arg='reto '+arg;
  const [cmd,a,b,c,...demas]=arg.split(' '),mem=perfil31(p.fuzz31),anterior=p.fuzz31;
  function actualizar(dato){
   p.fuzz31=perfil31(dato);
   try{save()}catch(e){p.fuzz31=anterior;throw e}
  }
  try{
   if(demas.length||cmd!=='ensayo'&&c!==undefined||!['ensayo','incidente'].includes(cmd)&&b!==undefined||['juegos','progreso','criterio','repite','segunda','memoria','tipos'].includes(cmd)&&a!==undefined)return 'Revisa los argumentos con /defensa ayuda.';
   if(cmd==='tipos')return mapa31();
   if(cmd==='juegos')return juegos31.map(t=>t.id+' · '+t.nombre+'\n'+['auto',...t.metodos].join(', ')).join('\n\n')+'\n\nPrueba /defensa ensayo dueto concurrencia 31.';
   if(cmd==='incidente'){
    if(!simulacros31.includes(a))return 'Elige un simulacro · '+simulacros31.join(', ')+'. Ejemplo · /defensa incidente pico 31';
    activo=null;segunda=null;
    return textoIncidente31(incidente31(a,semilla(b)))
   }
   if(cmd==='anterior'){
    const s=semilla(a),t=comparar31(s,base.banco,practica.plan);
    return ['Ocho mesas anteriores · semilla '+s,'Edición 30 · '+t.antes+'/24. Con memoria y pares completos · '+t.ahora+'/24. Falsas alarmas · '+t.alarmas+'/8.',
     ...t.casos.map(z=>z.id+' · '+z.filas.filter(f=>f.v&&f.antes).length+' → '+z.filas.filter(f=>f.v&&f.nueva).length+' de 3'),
     'Hasta 32 entradas por ensayo. Son variantes conocidas. /fuzz reto 30 sigue reproduciendo el plan original.'].join('\n')
   }
   if(cmd==='progreso'||cmd==='memoria'){
    const pol=modelo(mem.ciclos);
    return 'Selector · '+base.politica.ciclos+' ciclos base y '+mem.ciclos+'/512 locales. Memoria de ejemplos · '+Object.values(banco).flat().length+' casos de 128 ciclos separados.\n'+
     juegos31.map(({j,id})=>id+' · '+elegir31(pol,j)).join('\n')+'\nÚltima semilla guardada · '+(mem.ultima?.seed??'ninguna')+'. La práctica local solo ajusta la selección.'
   }
   if(cmd==='practica'){
    if(p.topics.paused)return 'El aprendizaje está en pausa. Usa /reanuda antes de practicar.';
    const t=a===undefined?8:semilla(a);
    if(t<1||t>64||t+mem.ciclos>512)return 'Elige de 1 a 64 ciclos por orden, hasta 512 locales.';
    const ini=modelo(mem.ciclos),fin=modelo(mem.ciclos+t),cambios=juegos31.filter(({j})=>elegir31(ini,j)!==elegir31(fin,j)).length;
    actualizar({...mem,ciclos:mem.ciclos+t});
    return 'Completé '+t+' ciclos con '+t*11+' ensayos y '+(fin.entradas-ini.entradas)+' entradas. Cambió el primer método en '+cambios+' de 11 ejercicios. La memoria de ejemplos quedó intacta.'
   }
   if(cmd==='compara'){
    const s=semilla(a),pol=modelo(mem.ciclos);
    return 'Ronda '+s+' · hasta 24 entradas por ejercicio\n'+[['Azar',{tabla:juegos31.map(()=>[{m:'azar',n:1,p:0}])},{}],['Selección actual',pol,{}],['Selección y memoria',pol,banco]].map(([nombre,politica,ejemplos])=>nombre+' · '+resumen(rondaMemoria31(politica,ejemplos,s))).join('\n')
   }
   if(['reto','ensayo'].includes(cmd)){
    const j=cmd==='reto'?-1:juegos31.findIndex(x=>x.id===a),m=b??'auto';
    if(cmd==='ensayo'&&(j<0||m!=='auto'&&!juegos31[j].metodos.includes(m)))return 'Usa una mesa y un método de /defensa juegos.';
    const spec={j,m,seed:semilla(j===-1?a:c),antes:mem.ciclos},r=rehacer(spec);
    spec.sello=sello(r);
    if(!p.topics.paused)actualizar({...mem,ultima:spec});
    ultima=spec;segunda=null;activo=(r.filas.find(x=>x.hallado)??r.filas[0]).j;
    return (j===-1?informe(r):explicarCaso31(r.filas[0]))+(p.topics.paused?'\nEnsayo temporal en pausa.':'')
   }
   if(['caso','criterio','repite','segunda'].includes(cmd)){
    const spec=ultima||mem.ultima;
    if(!spec)return 'Primero usa /defensa 31.';
    const r=rehacer(spec);
    if(sello(r)!==spec.sello)return 'La firma de la ronda no coincide. Revisa la versión y la memoria antes de decidir.';
    if(cmd==='repite'){segunda=null;activo=(r.filas.find(t=>t.hallado)??r.filas[0]).j;return 'Reproducción idéntica · '+spec.sello+'\n'+(spec.j===-1?informe(r):explicarCaso31(r.filas[0]))}
    if(cmd==='segunda'){
     segunda=r.filas.filter(t=>!t.hallado).map(t=>({...repaso31(t),v:t.v}));
     const nuevos=segunda.filter(t=>t.hallado);
     if(nuevos.length)activo=nuevos[0].j;
     return 'Segunda pasada · '+segunda.length+' ejercicios sin señal · '+segunda.reduce((s,t)=>s+t.n,0)+' intentos adicionales.\n'+(segunda.length?segunda.map(t=>juegos31[t.j].id+' · '+t.metodo+' · '+(t.hallado?'diferencia confirmada':t.v?'aún omitido':'control sin señal')).join('\n'):'No quedaron ejercicios sin señal.')+'\nAcumulado · '+(r.detectados+nuevos.filter(t=>t.v).length)+'/'+r.defectos+' detectados · '+(r.falsas+nuevos.filter(t=>!t.v).length)+' falsas alarmas.'+(nuevos.length?' Usa /defensa caso '+juegos31[activo].id+'.':'')
    }
    const j=a?juegos31.findIndex(t=>t.id===a):activo??(r.filas.find(t=>t.hallado)??r.filas[0]).j;
    const otro=segunda?.find(t=>t.j===j),t=otro??r.filas.find(t=>t.j===j);
    if(!t)return 'La mesa no estaba en esta ronda. Consulta /defensa juegos.';
    activo=j;
    if(cmd==='caso')return (otro?'Segunda pasada\n':'')+explicarCaso31(t);
    return (otro?'Cambié de técnica porque la primera no encontró una diferencia.':spec.m!=='auto'?'Seguí el método que pediste.':t.recordado?'Un ejemplo aprendido bastó. No necesité generar otra entrada.':'Elegí el método con mayor recompensa media en esta mesa.')+
     '\nLa recompensa combina detección y rapidez. Se selecciona antes de ver la respuesta. El valor no es una probabilidad.\n'+clasificacion31(modelo(spec.antes),j).map(f=>f.metodo+' · '+f.exitos+'/'+f.ensayos+' · recompensa '+f.puntos).join('\n')
   }
   return 'Solo uso los ejercicios incluidos. Prueba /defensa ayuda.'
  }catch(e){return 'No completé el ensayo. '+e.message}
 }
 return {turno,reset}
}
