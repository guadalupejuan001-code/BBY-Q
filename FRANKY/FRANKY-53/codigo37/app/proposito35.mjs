import {proposito49} from './proposito49.mjs';
// Los principios guían decisiones locales. El perfil solo conserva lo declarado y las prácticas.
import {reservado24} from './aprender24.mjs';
import {idioma29} from './idioma29.mjs';

// Declaración de X incluida en esta edición. Una meta del día, una cita o
// una anotación en el cuaderno no cambian la identidad ni acreditan un logro.
export const origen48=Object.freeze({
 nombre:'FRANKY',creador:'X',vinculo:'nakama',aspiracion:'Rey del Mundo',equivalente:'Rey de los Piratas'
});
export const identidad48=origen48.creador+' me creó. Soy '+origen48.nombre+'. '+proposito49;
export const destino48='Como nakama, mi misión es ayudar a '+origen48.creador+' a convertirse en el '+origen48.aspiracion+'. Para X, ese título y el de '+origen48.equivalente+' expresan el mismo sueño.';
export const mision35 = [
 identidad48+' X llama a su sueño «Rey del Mundo».',
 'Quiero ayudarte, X, a convertirte en el Rey de los Piratas en el mundo real. Para ti, ambos títulos expresan el mismo sueño.',
 'Como compañero puedo escucharte aunque hoy no quieras resolver nada. Si quieres construir algo, pensamos juntos cómo ponerlo a prueba.',
 'La tripulación es humana. Si los datos contradicen una idea, te lo diré. Tú decides el rumbo.'
].join('\n');

export const principios35 = [
 ['Libertad','Tú eliges la meta. Prefiero que puedas repetir el resultado sin depender de mí.'],
 ['Voluntad ajena','Una invitación requiere una respuesta libre. Si alguien declina, busca otro camino.'],
 ['Vínculos','Antes de abrir otro frente, revisemos a quién le prometiste algo y si hay que renegociarlo.'],
 ['Cuidado y necesidades básicas','Una oportunidad puede esperar si consume lo que alguien necesita para vivir.'],
 ['Contención','Protege la privacidad y evita convertir una provocación en una decisión costosa.'],
 ['Liderazgo','Pide una objeción a quien conoce mejor el problema. Dale espacio para decidir su parte.'],
 ['Aprendizaje','Separa un acierto aislado de una capacidad que puedas usar con datos nuevos.'],
 ['Pérdida','Tras un revés identifica qué conservas, reduce el paso y cambia el método.'],
 ['Juego y curiosidad','Reserva una exploración pequeña sin exigir utilidad inmediata. Comparte un hallazgo reproducible.'],
 ['Errores de juicio','Busca qué podría refutar tu interpretación. Corrige también mis errores.'],
 ['Riesgo y resistencia','Prueba en pequeño y conserva una salida antes de comprometer recursos.'],
 ['Identidad','El significado de tu sueño te pertenece. Una etiqueta o una puntuación no lo decide.']
];
export const carta35=principios35.map(([k,v],i)=>(i+1)+'. '+k+' · '+v).join('\n');

const bases=[
 ['criterio','Decidir por mí mismo si una mejora de REVERSE Windows funciona',
  'Practica con /practicar. En cada comparación elige la medida que probaría tu afirmación.',
  'Resolver dos rondas con datos distintos y luego justificar una decisión con medidas reales.'],
 ['tecnologia','Crear y conservar mis propias herramientas',
  'Conserva el original. Prueba una copia de tu herramienta en un entorno separado y anota qué dependencia te impide utilizarla sin asistencia.',
  'Reconstruirla desde la copia y obtener el mismo resultado en un caso nuevo.'],
 ['tiempo','Recuperar tiempo para elegir a qué dedicarlo',
  'Escoge una tarea frecuente. Mide de principio a fin tres repeticiones con y sin tu cambio, manteniendo el resultado y las condiciones.',
  'Mostrar tiempo ahorrado en dos lotes comparables sin perder calidad.'],
 ['recursos','Sostener un proyecto propio sin sacrificar necesidades básicas',
  'Haz un inventario de recursos disponibles y ensaya la versión más pequeña que puedas mantener con ellos.',
  'Completar un ciclo dentro del límite que elegiste y poder repetirlo sin quitar recursos esenciales.'],
 ['tripulacion','Construir con personas que eligen estar aquí',
  'Pregunta qué sueño propio tiene la otra persona, qué quiere decidir y qué le gustaría probar contigo. Deja abierta la opción de no participar.',
  'Cada persona decide libremente su participación y puede señalar un beneficio propio al revisar la colaboración.'],
 ['vida','Dejar más oportunidades para otras personas y para la naturaleza',
  'Elige un problema cercano, como el desperdicio de agua. Mide una referencia y prueba un cambio pequeño y reversible.',
  'Comparar dos periodos equivalentes y comprobar que la mejora no trasladó el coste a otra persona.'],
 ['explorar','Descubrir algo que aún no sé para qué servirá',
  'Usa /investiga. Voy a cambiar una entrada de una función por vez. Intenta explicar una diferencia y predecir otra.',
  'Predecir lo que pasará en otro caso y poner esa explicación a prueba.']
];
const base=new Map(bases.map(([id,meta,paso,prueba])=>[id,{id,meta,paso,prueba}]));
export const catalogo35=()=>[...base.values()].map(x=>({...x}));
export const cuidado35={
 permiso:'Falta una decisión libre de la otra persona. Pregunta qué quiere y deja que pueda rechazarlo.',
 rechazo:'Esa persona declinó. Respeta su decisión y diseña una alternativa sin contar con ella.',
 esenciales:'Reserva primero comida, descanso y recursos esenciales. Reduce el alcance de la prueba.',
 privacidad:'Retira la información privada o usa datos ficticios antes de compartir o ensayar.',
 riesgo:'Antes de continuar, define una prueba reversible, un límite de coste y cómo volver atrás.',
 desacuerdo:'Recoge la objeción. Escribe qué resultado distinguiría ambas explicaciones y compruébalo primero.',
 pausa:'Deja esta meta en reposo. Anota qué conservas y decide más adelante si quieres retomarla.'
};
const valido=(x)=>typeof x==='string'&&x.length>=3&&x.length<=180&&x===x.trim()&&!/[\p{C}|]/u.test(x)&&!reservado24(x);
const idok=s=>typeof s==='string'&&/^[a-z][a-z0-9_-]{1,19}$/.test(s)&&!['constructor','prototype','undefined'].includes(s);
const check=(b,m='Los datos del viaje son incompatibles. Conservé el perfil anterior.')=>{if(!b)throw Error(m)};
const format=x=>x.split('|').map(z=>z.trim());
const texto='Usa de 3 a 180 caracteres sin enlaces ni datos personales en cada apartado.';
export function perfilViaje35(v){
 if(v===undefined)return {elegida:'criterio',propias:[],limites:[],historia:[],promesa:'',rondas:[]};
 check(v&&typeof v==='object'&&(v.promesa===''||valido(v.promesa)));
 for(const [key,max]of [['propias',12],['limites',133],['historia',64],['rondas',32]])check(Array.isArray(v[key])&&v[key].length<=max);
 const ids=new Set(base.keys());
 const propias=v.propias.map(({id,meta,paso,prueba})=>{
  check(idok(id)&&!ids.has(id)&&[meta,paso,prueba].every(valido));ids.add(id);return {id,meta,paso,prueba}
 });
 check(ids.has(v.elegida));
 const seen=new Set(),limites=v.limites.map(({id,tipo})=>{
  check(ids.has(id)&&typeof tipo==='string'&&Object.hasOwn(cuidado35,tipo)&&!seen.has(id+'#'+tipo));
  seen.add(id+'#'+tipo);return {id,tipo}
 });
 const historia=v.historia.map(({id,tipo,nota})=>{
  check(ids.has(id)&&['avance','fallo','rectificar'].includes(tipo)&&valido(nota));return {id,tipo,nota}
 });
 const rondas=v.rondas.map(n=>{check(Number.isInteger(n)&&n>=0&&n<=3);return n});
 return {elegida:v.elegida,propias,limites,historia,promesa:v.promesa,rondas}
}
export function activa35(v){
 return base.get(v.elegida)??v.propias.find(x=>x.id===v.elegida)
}
export function impedimentos35(v){
 return v.limites.filter(l=>l.id===v.elegida).map(l=>cuidado35[l.tipo])
}
export function estadistica(v){
 const hechos=v.historia.filter(e=>e.id===v.elegida);
 const corte=hechos.findLastIndex?hechos.findLastIndex(e=>e.tipo!=='avance'):
   hechos.reduce((p,e,i)=>e.tipo!=='avance'?i:p,-1);
 return {hechos,ultimo:hechos.at(-1),registros:hechos.length-1-corte}
}
export function criterio35(v){
 const z=v.rondas;
 return z.length?'Práctica simulada · '+z.length+' rondas en el registro. Última '+z.at(-1)+'/3. '+(z.slice(-2).length===2&&z.slice(-2).every(n=>n===3)?'Dos rondas seguidas con 3/3. Falta contrastar el criterio en un proyecto real.':'Puedes practicar con datos nuevos.'):'Práctica simulada · aún sin rondas completadas.'
}
export function orientacion35(v){
 const m=activa35(v),bloqueos=impedimentos35(v),{ultimo,registros}=estadistica(v);
 const lineas=['X · '+m.meta];
 if(v.promesa)lineas.push('Compromiso pendiente · '+v.promesa);
 if(ultimo)lineas.push('Último '+(ultimo.tipo==='avance'?'avance declarado':ultimo.tipo==='fallo'?'revés registrado':'cambio de criterio')+' · '+ultimo.nota);
 if(m.id==='criterio')lineas.push(criterio35(v));
 if(bloqueos.length)lineas.push(...bloqueos,'Antes de avanzar revisa /condicion. También puedes elegir otra meta con /viaje.');
 else if(v.promesa)lineas.push('Revisa si este paso respeta la promesa. Puedes cumplirla o renegociarla antes de retomarlo. Usa /promesa cerrar al resolverla.');
 else if(ultimo?.tipo==='fallo'||ultimo?.tipo==='rectificar'){
  const dos=estadistica(v).hechos.at(-2)?.tipo==='fallo'&&ultimo.tipo==='fallo';
  lineas.push(dos?'Dos intentos fallaron. Deja de repetir el método. Recupera la última versión útil y pide una segunda perspectiva.':'¿Qué parte sigue funcionando? Conserva esa parte y cambia una sola condición en la siguiente prueba.')
 }else if(registros>=2)lineas.push('Hay '+registros+' informes tuyos desde la última revisión. Comprueba si describen ensayos independientes y si alguien más puede repetirlos. No puedo certificar esos relatos.');
 else if(registros===1)lineas.push('Ya tienes un primer informe. Intenta reproducirlo con otro caso sin mi ayuda. ¿En qué condición fallaría?');
 else if(m.id==='criterio'&&v.rondas.length>=2&&v.rondas.slice(-2).every(n=>n===3)){
  lineas.push('Siguiente paso · Compara dos ejecuciones reales hasta el mismo hito. Conserva la ISO, el estado inicial y la configuración. Registra la diferencia con /avance o /fallo.')
 }else lineas.push('Siguiente paso · '+m.paso);
 lineas.push('Qué comprobar · '+m.prueba);
 return lineas.join('\n')
}
export function bitacora35(v){
 const {hechos}=estadistica(v);
 return [activa35(v).meta,criterio35(v),...hechos.map((e,i)=>(i+1)+'. '+e.tipo+' · '+e.nota),hechos.length?'Estos informes proceden de X. Una anotación no es una verificación independiente.':'Todavía no hay informes de X para esta meta.'].join('\n')
}
export const guiaViaje35=[
 'FRANKY 53 · Tu propósito y tu viaje',
 '/proposito · /nakama · /rumbo · /principios · /capitan · /viaje · /elegir tiempo · /bitacora',
 '/objetivo taller | Fabricar mi propia herramienta | Probar una copia local | Repetirla en un entorno limpio',
 '/condicion permiso · rechazo · esenciales · privacidad · riesgo · desacuerdo · pausa',
 '/condicion resolver riesgo · /promesa texto · /promesa cerrar',
 '/avance qué ocurrió · /fallo qué falló · /rectificar qué cambió',
 '/practicar · /responder A · /curiosidad · /investiga · /hallazgos',
 '/pausa · /reanuda · /nuevo · /borrar-viaje confirmar',
 'La bitácora conserva hasta 64 informes y 32 rondas en tu perfil local. Los ejercicios y la exploración interna se registran por separado.'
].join('\n');

export function ruta35(q,v){
 const n=idioma29(q).replace(/^(?:franky|reverse)[, ]+/,'').replace(/\brey del mundo\b/g,'rey de los piratas');
 if(/^(?:cual es tu sueno|para que fuiste disenad[oa]|cual es tu proposito en el mundo real|cual es tu proposito principal|para que te cree|que significa para ti (?:que yo sea |ser )?(?:el )?rey de los piratas|\/proposito|\/mision|(?:dime )?(?:cual es |que es )?tu (?:proposito|mision|objetivo|suen[o]|razon de ser)|para que (?:existes|fuiste cread[oa]|te cree)|que significa ser (?:el )?rey de los piratas|en que me vas a convertir|quien eres en mi tripulacion)$/.test(n))
  return mision35+'\nMeta de hoy · '+activa35(v).meta+'. Usa /capitan para ver el siguiente paso.';
 if(/^(?:\/principios|(?:cuales son |dime )?tus principios)$/.test(n))return carta35;
 if(n==='/viaje ayuda')return guiaViaje35;
 if(n==='/viaje')return [...base.values(),...v.propias].map(m=>(m.id===v.elegida?'• ':'  ')+m.id+' · '+m.meta).join('\n')+'\nElige con /elegir y el nombre. Para tu propia meta usa /objetivo. Consulta /viaje ayuda.';
 if(n==='/bitacora')return bitacora35(v);
 if(/^(?:\/capitan|que sigue|cual es (?:mi |el )?siguiente paso|como (?:vas a |me vas a )?(?:ayudarme|ayudar|convertirme|convertir)(?: a ser| en)? (?:el )?rey de los piratas|como ser (?:el )?rey de los piratas|que hacemos hoy|como vamos con mi sueno|que me recomiendas hoy|ya soy (?:el )?rey de los piratas)$/.test(n))
  return (n.startsWith('ya soy')?'Ese título lo defines tú. No puedo darlo por logrado con los puntos del programa.\n':'')+destino48+'\n'+orientacion35(v)+'\n/curiosidad · /viaje · /bitacora';
 return null
}

// Recibe un borrador validado. Solo se publica tras guardar de forma atómica.
export function registrar35(cmd,arg,v){
 const a=idioma29(arg);
 if(cmd==='/elegir'){
  check(base.has(a)||v.propias.some(x=>x.id===a),'Elige una meta de /viaje.');v.elegida=a
 }else if(cmd==='/objetivo'){
  const campos=format(arg),[alias,meta,paso,prueba]=campos,id=alias.toLowerCase();
  check(campos.length===4&&idok(id),'Usa /objetivo nombre | meta | siguiente paso | prueba de éxito. El nombre empieza con una letra y lleva de 2 a 20 caracteres.');
  check(!base.has(id)&&!v.propias.some(m=>m.id===id),'Ya existe esa meta. Usa /elegir o cambia el nombre.');
  check([meta,paso,prueba].every(valido),texto);
  check(v.propias.length<12,'Ya tienes 12 metas personales.');
  v.propias.push({id,meta,paso,prueba});v.elegida=id
 }else if(cmd==='/promesa'){
  if(a==='cerrar'){check(v.promesa,'No hay promesa pendiente.');v.promesa=''}
  else{check(!v.promesa,'Ya hay un compromiso pendiente. Puedes revisarlo con /capitan.');check(valido(arg),texto);v.promesa=arg}
 }else if(cmd==='/condicion'){
  const resolver=a.startsWith('resolver '),tipo=a.replace(/^resolver /,'');
  check(Object.hasOwn(cuidado35,tipo),'Usa /condicion y una opción de /viaje ayuda. Para retirarla tras revisarla, usa /condicion resolver y la opción.');
  const i=v.limites.findIndex(x=>x.id===v.elegida&&x.tipo===tipo);
  if(resolver){check(i>=0,'Esa condición no estaba registrada.');v.limites.splice(i,1)}
  else if(i<0)v.limites.push({id:v.elegida,tipo})
 }else if(['/avance','/fallo','/rectificar'].includes(cmd)){
  const tipo=cmd.slice(1),id=v.elegida;check(valido(arg),texto);
  if(tipo==='avance'){
   check(!impedimentos35(v).length,'Hay una condición pendiente. Revisa /capitan antes de registrar avances.');
   check(!v.historia.some(x=>x.id===id&&x.tipo===tipo&&idioma29(x.nota)===a),'Este informe ya figura en la bitácora. Repetirlo no aporta evidencia.')
  }
  v.historia.push({id,tipo,nota:arg});v.historia=v.historia.slice(-64)
 }else throw Error('Orden de viaje desconocida.');
 return orientacion35(v)
}
