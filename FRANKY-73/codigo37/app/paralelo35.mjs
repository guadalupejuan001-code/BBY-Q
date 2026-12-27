import {leerCriterio39,bajoRevision39,observar39} from './criterio39.mjs';
import {buscarEnBanco38} from './entrenamiento38.mjs';
import {contraste38,preguntar38} from './contraste38.mjs';
import {registro37,entrada37} from './registro37.mjs';
import {desdeCuaderno37} from './evidencia37.mjs';
import {Worker} from 'node:worker_threads';
import os from 'node:os';
import {datos29,arbol29,computar29,forma29,huella29,complejidad29,entrada29,contiene29} from './formula29.mjs';
import {metodos35} from './estrategias35.mjs';
import {perfilFlujo35,verificarLote35,ritmo37} from './flujo35.mjs';
import {impedimentos35} from './proposito35.mjs';
import {reservado24} from './aprender24.mjs';
const j=huella29;
const verificar=(ok,msg)=>{if(!ok)throw Error(msg)};
const alias=id=>typeof id==='string'&&/^[a-z][a-z0-9_-]{1,23}$/.test(id)&&!reservado24(id);
const cumple=(ast,datos)=>{try{return datos.every(([x,y])=>computar29(ast,x)===y)}catch{return false}};
export function destrezas35(valor=[]){
 verificar(Array.isArray(valor)&&valor.length<=256,'Biblioteca de tareas incompatible.');
 const nombres=new Set();
 return valor.map(({id,a,controles,entradas})=>{
  verificar(alias(id)&&!nombres.has(id)&&Number.isInteger(controles)&&controles>=6&&controles<=16,'Registro de habilidad incoherente.');
  if(entradas!==undefined)verificar(Array.isArray(entradas)&&entradas.length>=9&&entradas.length<=32&&entradas.every(v=>typeof v==='string'&&/^[0-9a-f]{32}$/.test(v)),'Huellas de lote incompatibles.');
  nombres.add(id);return {id,a:arbol29(a),controles,...(entradas?{entradas:entradas.slice()}:{})}
 })
}
export function usar35(q,p){
 if(q==='/destrezas')return ['Habilidades del lote · '+p.destrezas35.length+' nombres. Usa /usar35 nombre [1,2,3].',
  ...p.destrezas35.map(k=>k.id+' · '+forma29(k.a)+' · '+k.controles+' controles en la última validación.')].join('\n');
 if(q==='/lote35'||q==='/paralelo')return ayudaParalelo35;
 if(!q.startsWith('/usar35 '))return null;
 const m=q.match(/^\/usar35 (\S+) (.+)$/),s=m&&p.destrezas35.find(x=>x.id===m[1]);
 verificar(s,'Usa /destrezas para ver las reglas verificadas.');
 const x=entrada29(JSON.parse(m[2]));return s.id+' · '+computar29(s.a,x)+' según '+forma29(s.a)+'.'
}
export const ayudaParalelo35=[
 'Búsqueda paralela · En la terminal, con el chat cerrado, usa bash ~/REVERSE/iniciar --lote35 tareas.json',
 'Para solicitar hasta ocho hilos y ocho tareas por bloque, usa bash ~/REVERSE/iniciar --lote8 tareas.json. Si dos reglas coinciden, revisa la pregunta de contraste.',
 'La opción --lote-total incluye una búsqueda en el catálogo completo. Conserva hasta 64 coincidencias simples por tarea.',
 'Cada tarea del arreglo JSON tiene id, ajuste y control. Usa listas de enteros y una salida entera por caso. Separa entre 3 y 16 ejemplos de ajuste y entre 6 y 16 controles diferentes.',
 'Abre la charla de nuevo y usa /destrezas o /usar35 nombre [1,2,3]. Para un ensayo aislado usa bash ~/REVERSE/iniciar --ensayo35.'
].join('\n');
export function validarLote35(datos){
 verificar(Array.isArray(datos)&&datos.length>0&&datos.length<=256,'Se requieren de 1 a 256 tareas.');
 const nombres=new Set();
 return datos.map((t,i)=>{
  verificar(t&&alias(t.id)&&!nombres.has(t.id),'Revisa el identificador de la tarea '+(i+1)+'. Usa nombres únicos y cortos en minúsculas.');
  nombres.add(t.id);
  const a=datos29(t.ajuste,3),c=datos29(t.control,6);
  verificar(a.length<=16&&c.length<=16,'Límite de 16 ejemplos por conjunto.');
  const xs=new Set(a.concat(c).map(([x])=>j(x)));
  verificar(xs.size===a.length+c.length,'En '+t.id+' hay una entrada compartida entre el ajuste y los controles.');
  return {id:t.id,ajuste:a,control:c}
 })
}
function hilo(){
 const w=new Worker(new URL('./trabajador35.mjs',import.meta.url),{execArgv:[],resourceLimits:{maxOldGenerationSizeMb:128}});
 let fallo=null,operacion=null;
 function cerrar(e){fallo=e;operacion?.(e)}
 w.on('error',cerrar);w.on('exit',()=>cerrar(Error('Hilo finalizado.')));
 return {terminar:()=>w.terminate(),enviar(datos,limite){
  return new Promise((resolve,reject)=>{
   if(fallo){reject(fallo);return}
   const timer=setTimeout(()=>cerrar(Error('El ensayo agotó el plazo.')),Math.max(1,Math.min(30000,limite)));
   const recibe=r=>terminar(r.error?Error(r.error):null,r);
   function terminar(e,v){clearTimeout(timer);operacion=null;w.off('message',recibe);if(e)reject(e);else resolve(v)}
   operacion=terminar;w.once('message',recibe);w.postMessage(datos)
  })
 }}
}
// Se unen intervalos de trabajadores [inicio, fin). Una tarea puede tener
// varios métodos en ejecución a la vez. La espera en cola y las respuestas
// directas de la memoria no se contabilizan como trabajo de un hilo.
export function medirParalelo35(intervalos,historial){
 const verificadas=new Map(historial.filter(r=>r.estado==='verificada').map(r=>[r.id,r.pasada??Number(!!r.revisada)]));
 const eventos=[];
 for(const {id,revision=false,pasada=Number(revision),inicio,fin} of intervalos){
  if(!(fin>inicio))continue;
  const ok=verificadas.get(id)===pasada;
  eventos.push({hora:inicio,id,ok,delta:1},{hora:fin,id,ok,delta:-1})
 }
 eventos.sort((a,b)=>a.hora-b.hora||a.delta-b.delta);
 const porTarea=new Map(),histogramaMetodosMs=Array(9).fill(0),histogramaTareasMs=Array(9).fill(0);
 let metodos=0,validas=0,previa=0,tiempoActivoMs=0;
 let maximoSimultaneo=0,maximoTareasSimultaneas=0,maximoTareasVerificadasSimultaneas=0;
 for(const {hora,id,ok,delta}of eventos){
  const dt=hora-previa;
  if(metodos>0&&dt>0){
   tiempoActivoMs+=dt;
   histogramaMetodosMs[metodos]+=dt;
   histogramaTareasMs[porTarea.size]+=dt;
   maximoSimultaneo=Math.max(maximoSimultaneo,metodos);
   maximoTareasSimultaneas=Math.max(maximoTareasSimultaneas,porTarea.size);
   maximoTareasVerificadasSimultaneas=Math.max(maximoTareasVerificadasSimultaneas,validas)
  }
  const antes=porTarea.get(id)||0,despues=antes+delta;
  if(ok&&(!antes||!despues))validas+=delta;
  if(despues)porTarea.set(id,despues);else porTarea.delete(id);
  metodos+=delta;previa=hora
 }
 return {maximoSimultaneo,maximoTareasSimultaneas,maximoTareasVerificadasSimultaneas,
  tiempoActivoMs,histogramaTareasMs,histogramaMetodosMs}
}
function memoria(p){
 const unicas=new Map();
 for(const {a}of [...p.destrezas35,...(p.memoria29?.skills??[])])unicas.set(j(a),a);
 return [...unicas.values()]
}
function opcionesValidas(t,resultados){
 // Primera mitad para resolver ambigüedades. La segunda queda intacta hasta
 // después de fijar la respuesta. Nunca se reintenta usando las de examen.
 const aux=t.control.slice(0,Math.floor(t.control.length/2)),opciones=new Map();
 for(const {metodo,candidatos}of resultados)for(const a of candidatos){
   if(!opciones.has(j(a))&&cumple(a,t.ajuste)&&cumple(a,aux))opciones.set(j(a),{a,metodo})
 }
 return [...opciones.values()].sort((x,y)=>complejidad29(x.a)-complejidad29(y.a)||j(x.a).localeCompare(j(y.a)))
}
const elegir=(t,r)=>opcionesValidas(t,r)[0];
export async function resolverLote35(datos,p,{hilos=Math.min(4,os.availableParallelism?.()||os.cpus().length||2),guardar=()=>{},reloj=Date.now,parar=()=>false,transferencia=true,grupos=4,flow=true,trazas=false,bancoCompleto=false,reconsiderar=true}={}){
 verificar(!p.topics.paused&&!p.viaje35.promesa&&!impedimentos35(p.viaje35).length,'La exploración está detenida. Revisa /capitan y /estado.');
 const lote=validarLote35(datos);
 verificar(Number.isInteger(hilos)&&hilos>=1&&hilos<=8,'Usa de 1 a 8 hilos.');
 verificar(Number.isInteger(grupos)&&grupos>=1&&grupos<=8,'Usa de 1 a 8 tareas por bloque.');
 verificar(typeof flow==='boolean'&&typeof trazas==='boolean'&&typeof reconsiderar==='boolean'&&typeof bancoCompleto==='boolean','Las opciones flow, trazas, bancoCompleto y reconsiderar son booleanas.');
 const inicio=performance.now(),apertura=reloj(),intervalo=p.flujo35.minutos*60000;
 const pool=[],historial=[],ids=new Set();
 let vence=apertura+intervalo,intentos=0,fin='cola agotada',pagos=0;
 const pendiente=()=>!parar()&&reloj()<vence;
 const externas=bancoCompleto&&transferencia&&p.banco38?buscarEnBanco38(lote,()=>!pendiente()):null;
 const h=()=>parar()?'interrupción':'plazo agotado';
 const intervalos=[],cola=lote.slice(),sinRespuesta=new Set();
 let pasada=0,version=0;
 const consultada=new Map();
 const revisarPendientes=()=>{
  // Una regla aprendida en la primera revisión puede resolver una tarea
  // pendiente del mismo bloque. Reabrimos solo las búsquedas sin candidato
  // que aún no la vieron, nunca un examen ni una pregunta de contraste.
  if(!transferencia||pasada>=2||!sinRespuesta.size||!p.destrezas35.length)return;
  if(pasada&&!reconsiderar)return;
  const revisar=lote.filter(t=>sinRespuesta.has(t.id)&&(!pasada||consultada.get(t.id)<version));
  if(!revisar.length)return;
  sinRespuesta.clear();pasada++;cola.push(...revisar)
 };
 try{
  for(let i=0;i<cola.length;){
   if(!pendiente()){fin=h();break}
   const previas=transferencia?memoria(p):[];
   const capacidad=flow?ritmo37(p.flujo35,reloj()).capacidad:6;
   const disponibles=previas.concat(transferencia&&p.banco38?p.banco38.map(t=>t.a):[]);
   const biblioteca=disponibles.slice(0,capacidad),archivo=disponibles.slice(capacidad);
   const revision=pasada>0;
   const alIniciar=version;
   const bloque=cola.slice(i,i+grupos);
   i+=bloque.length;
   const resultados=bloque.map(()=>[]),trabajos=[],revisar=new Set();
   const previo=p.criterio39;
   const criterio=p.revision39===1&&p.reserva37?leerCriterio39(previo):null;
   let cambio=false;
   for(const [k,t]of bloque.entries()){
    // Vía directa. Se usa solo la memoria que ya existía antes del bloque.
    const ideas=transferencia?desdeCuaderno37(p.cuaderno36,t).filter(a=>cumple(a,t.ajuste)):[];
    const delCuaderno={metodo:'cuaderno',candidatos:ideas};
    if(ideas.length===1&&elegir(t,[delCuaderno])){resultados[k].push(delCuaderno);
     if(!bajoRevision39(criterio,ideas[0]))continue;
     revisar.add(k)
    }
    const coinciden=previas.filter(a=>cumple(a,t.ajuste));
    const recordada=coinciden.length&&elegir(t,[{metodo:'memoria',candidatos:coinciden}]);
    if(recordada){
     resultados[k].push({metodo:'memoria',candidatos:coinciden});
     if(!revisar.has(k)&&!bajoRevision39(criterio,recordada.a))continue;
     revisar.add(k)
    }
    // Una regla del laboratorio puede imitar otra más simple en los ejemplos.
    // Solo la memoria personal ya confirmada permite saltar la búsqueda.
    if(transferencia&&p.banco38){
     const fichas=externas?.get(t.id)??p.banco38.filter(f=>cumple(f.a,t.ajuste));
     if(fichas.length)resultados[k].push({metodo:'memoria',candidatos:fichas.map(f=>f.a)})
    }
    for(const metodo of (pasada===2?['transferir']:metodos35)){
     if(metodo==='transferir'&&!biblioteca.length)continue;
     trabajos.push({k,metodo})
    }
   }

   // Primero se reparten tareas distintas, empezando por el método más
   // costoso. La selección de candidatos conserva el orden de metodos35.
   const prioridad=['inducir','transferir','componer','directo'];
   trabajos.sort((a,b)=>prioridad.indexOf(a.metodo)-prioridad.indexOf(b.metodo)||a.k-b.k);
   while(pool.length<Math.min(hilos,trabajos.length))pool.push(hilo());
   const activos=bloque.map(()=>0);
   const ejecutar=async rescate=>Promise.all(pool.map(async w=>{
    while(trabajos.length&&pendiente()){
     // Al terminar un método se da preferencia a la tarea con menos
     // hilos asignados, sin esperar a que terminen los demás trabajadores.
     let indice=0;
     for(let j=1;j<trabajos.length&&activos[trabajos[indice].k];j++){
      if(activos[trabajos[j].k]<activos[trabajos[indice].k])indice=j
     }
     const [{k,metodo}]=trabajos.splice(indice,1),t=bloque[k];
     activos[k]++;
     let r;
     try{r=await w.enviar({metodo,ajuste:t.ajuste,biblioteca:metodo==='transferir'?biblioteca:[],archivo:rescate?archivo:undefined},vence-reloj())}
     catch(e){if(!pendiente())return;throw e}
     finally{activos[k]--}
     intervalos.push({id:t.id,revision,pasada,metodo,...(rescate?{rescate:true}:{}),hilo:r.hilo,inicio:r.inicio,fin:r.fin});
     ids.add(r.hilo);intentos+=r.intentos;resultados[k].push(r)
    }
   }));
   await ejecutar(false);
   // La decisión de ampliar se toma antes de seleccionar con los controles
   // auxiliares. El trabajador solo recibe el ajuste, nunca el examen.
   if(archivo.length&&pendiente()){
    for(const [k,t]of bloque.entries()){
     if(resultados[k].some(r=>r.candidatos.length)||consultada.get(t.id)===alIniciar)continue;
     trabajos.push({k,metodo:'transferir'})
    }
    if(trabajos.length)await ejecutar(true)
   }
   if(!pendiente()){fin=h();break}

   const antes=p.flujo35,anterior=p.destrezas35,reserva=p.reserva37;
   const reg=reserva?registro37(reserva):null;
   const d=perfilFlujo35(antes),destrezas=destrezas35(anterior);
   const claves=datos=>datos.map(([xs])=>entrada37(xs));
   // Los ajustes y ejemplos auxiliares de todo el bloque ya están expuestos.
   // El orden de acreditación no puede volver a convertirlos en una reserva.
   if(reg)for(const t of bloque){
    reg.anotar(claves(t.ajuste.concat(t.control.slice(0,Math.floor(t.control.length/2)))))
   }
   for(const [k,t] of bloque.entries()){
    if(!pendiente()){fin=h();break}
    const opciones=resultados[k].sort((a,b)=>metodos35.indexOf(a.metodo)-metodos35.indexOf(b.metodo));
    const info={id:t.id,metodos:[...new Set(opciones.map(x=>x.metodo))],candidatos:opciones.reduce((s,x)=>s+x.candidatos.length,0),puntos:0,capacidad};
    const mitad=Math.floor(t.control.length/2);
    const candidatas=opcionesValidas(t,opciones);
    const seleccion=candidatas[0];
    // No se lee ninguna salida del examen para elegir el método.
    const cautela=revisar.has(k)||!!(seleccion&&bajoRevision39(previo,seleccion.a));
    if(cautela)info.revisadaPorAntecedente=true;
    const previa=destrezas.find(x=>x.id===t.id);
    if(revision){
     const indice=historial.findIndex(r=>r.id===t.id);
     historial.splice(indice,1);info.revisada=true;info.pasada=pasada
    }
    if(!seleccion){consultada.set(t.id,alIniciar);sinRespuesta.add(t.id);historial.push({...info,estado:'sin solución verificada'});continue}
    const {a,metodo}=seleccion;
    info.metodo=metodo;
    if(p.banco38&&metodo==='memoria'&&!anterior.some(s=>j(s.a)===j(a))&&!p.memoria29?.skills?.some(s=>j(s.a)===j(a))){
     const ficha=(externas?.get(t.id)??p.banco38).find(s=>j(s.a)===j(a));
     if(ficha)info.reglaDeEntrenamiento=ficha.id
    }
    if(previa&&j(previa.a)!==j(a)){
     historial.push({...info,estado:'identificador ocupado',aviso:'Conservé la regla anterior. Verifica qué cambió y utiliza otro nombre.'});continue
    }
    // No convertir toda variante arbitrariamente compleja en una objeción.
    // Una operación adicional cuesta como mínimo una unidad de complejidad.
    const cercanas=cautela?candidatas.slice(1,9).filter(r=>complejidad29(r.a)<complejidad29(a)+1).map(r=>r.a):[];
    const contraste=contraste38(a,t.ajuste.concat(t.control.slice(0,mitad)),t.control.slice(mitad).map(([x])=>x),cercanas);
    if(contraste){
     historial.push({...info,estado:'ambigua',contraste,pregunta:preguntar38(contraste)});continue
    }
    const ahora=reloj();
    if(ahora>=vence){if(revision)historial.push({...info,estado:'sin solución verificada'});fin=h();break}
    const examen=claves(t.control.slice(mitad));
    // Un solo valor coincidente (p. ej. [4]) no invalida las demás
    // referencias independientes. Solo las inéditas sirven para acreditar.
    if(reg&&examen.some(reg.refutada)&&examen.filter(k=>!reg.vista(k)).length<3){
     historial.push({...info,estado:'control ya refutado',aviso:'Reserva entradas nuevas.'});continue
    }
    const prueba=verificarLote35(d,t.id,a,t.ajuste,t.control,ahora,reg);
    if(criterio&&examen.length>=3&&new Set(examen).size===examen.length&&examen.every(k=>!reg.vista(k))){
     observar39(criterio,metodo,a,prueba.ok,cautela);cambio=true
    }
    reg?.anotar(examen,!prueba.ok);
    if(!prueba.ok){historial.push({...info,estado:'refutada por control reservado'});continue}
    if(prueba.puntos){vence=ahora+intervalo;pagos+=prueba.puntos}
    let guardada=false;
    if(previa||destrezas.length<256){
      if(!destrezas.some(regla=>j(regla.a)===j(a)))version++;
      if(previa)destrezas.splice(destrezas.indexOf(previa),1);
      destrezas.unshift({id:t.id,a,controles:t.control.length,entradas:claves(t.ajuste.concat(t.control))});guardada=true
    }
    const usa=anterior.filter(s=>contiene29(a,s.a)).map(s=>s.id);
    historial.push({...info,estado:'verificada',a,formula:forma29(a),usa,guardada,controles:t.control.length,
     reservados:Math.ceil(t.control.length/2),puntos:prueba.puntos,aviso:prueba.aviso})
   }
   const siguiente=reg?.exportar();
   if(cambio||j(antes)!==j(d)||j(anterior)!==j(destrezas)||(reg&&j(reserva)!==j(siguiente))){
    if(cambio)p.criterio39=criterio;
    if(reg)p.reserva37=siguiente;
    p.flujo35=d;p.destrezas35=destrezas;
    try{guardar()}catch(e){
     if(cambio){if(previo===undefined)delete p.criterio39;else p.criterio39=previo}
     if(reg)p.reserva37=reserva;p.flujo35=antes;p.destrezas35=anterior;throw e}
    if(p.flujo35.logros>d.logros)vence=p.flujo35.ultima+intervalo
   }
   if(fin!=='cola agotada')break;
   if(i===cola.length)revisarPendientes()
  }
 }finally{await Promise.allSettled(pool.map(w=>w.terminar()))}
 const orden=new Map(lote.map((t,i)=>[t.id,i]));
 historial.sort((a,b)=>orden.get(a.id)-orden.get(b.id));
 const ok=historial.filter(x=>x.estado==='verificada');
 return {fin,total:lote.length,reevaluadasPorReglaNueva:historial.filter(t=>t.pasada===2).length,recuperadasPorReglaNueva:ok.filter(t=>t.pasada===2).length,revisadas:historial.filter(t=>t.revisada).length,evaluadas:historial.length,verificadas:ok.length,pendientes:lote.length-historial.length,
   delEntrenamiento:ok.filter(t=>t.reglaDeEntrenamiento).length,desdeCuaderno:ok.filter(x=>x.metodo==='cuaderno').length,directas:ok.filter(x=>x.metodo==='memoria').length,porTransferencia:ok.filter(x=>x.metodo==='transferir').length,
   puntosNuevos:pagos,minutos:p.flujo35.minutos,expresionesProbadas:intentos,hilosUsados:ids.size,
   ...medirParalelo35(intervalos,historial),...(trazas?{intervalos}:{}),
   duracionMs:Math.round(performance.now()-inicio),tareas:historial}
}
