import test from 'node:test';
import assert from 'node:assert/strict';
import {franky37,cargar37,demo37} from '../app/franky37.mjs';
import {alAprender37} from '../app/investigacion37.mjs';
import {resolverLote35} from '../app/paralelo35.mjs';
import {foco35,perfilFlujo35,huella} from '../app/flujo35.mjs';
import {perfil29} from '../app/mente29.mjs';
import {reglaWindows37} from '../app/evidencia37.mjs';
const a={ajuste:[[3,1,2,2],[5,3,2,2],[7,2,5,5],[8,6,2,2]],control:[[11,6,5,9],[15,7,8,2],[14,3,11,5]]};
const b={ajuste:[[10,2,8,1],[13,4,9,2],[16,5,11,3],[19,7,12,4]],control:[[24,15,9,3],[29,19,10,5],[27,15,12,7]]};
const renovar=n=>({...b,control:b.control.map(([y,x,...xs])=>[y+n,x+n,...xs])});
const tabla=o=>'/tabla '+JSON.stringify(o);
const inicio=10000000,plazo=180*60000;
function entorno(){
 let ahora=inicio,datos=cargar37({topics:{paused:false},tasks:{},memoria29:perfil29()}),escrituras=0,error=false;
 const reloj=()=>ahora;
 let ia=franky37({reloj});
 const save=()=>{if(error)throw Error('Disco lleno');escrituras++};
 const q=(texto,s={})=>ia.turno(texto,datos,s,save,{huecos:()=>[]},{actual:()=>null});
 return {q,save,reloj,get p(){return datos},get flujo(){return datos.flujo35},get ideas(){return datos.cuaderno36.ideas},
  get n(){return escrituras},avanzar:ms=>ahora+=ms,fallar:()=>error=true,
  reabrir(){datos=cargar37(JSON.parse(JSON.stringify(datos)));ia=franky37({reloj})}}
}
test('Una pregunta pendiente sobrevive al cierre, se resuelve desde otra idea y queda disponible en conversación',()=>{
 const x=entorno();x.q('/idea Deducir los totales del muelle');
 assert.match(x.q(tabla(a)),/ambigua/);assert.equal(x.flujo.logros,0);
 assert.match(x.q('/pendientes'),/Idea 1/);assert.match(x.q('¿Qué quieres investigar?'),/variar por separado/);
 x.reabrir();x.q('/idea Encontrar la regla para el astillero');
 const n=x.n;
 assert.match(x.q(tabla(b)),/Retomé.*muelle.*\nIdea 1 .*origen idea 2.1 · 3\/3/);
 assert.equal(x.n,n+1);assert.equal(x.flujo.puntos,2);assert.equal(x.flujo.continuidad,2);
 assert.match(x.q('/pendientes'),/No quedan/);assert.match(x.q('/hallazgos'),/idea 2.1/);
 x.reabrir();x.q('/retomar-idea 1');assert.match(x.q('Predice [4,7,90]'),/Predicción · 11 /);
 assert.match(x.q('/cuaderno'),/3\/3 controles/);assert.match(x.q('/capitan'),/muelle/);
 assert.match(x.q('/curiosidad'),/misma tarea/);
 assert.match(x.q('¿Qué descubriste?'),/verificada/);assert.equal(x.flujo.puntos,2)
});
test('Un control contrario no cambia la propuesta y tampoco provoca una segunda búsqueda',()=>{
 const x=entorno(),mala=structuredClone(a);mala.control[0][0]=15;
 x.q('/idea Faro');x.q(tabla(mala));x.q('/idea Ola');x.q(tabla(b));
 const r=x.ideas[0].estudios[0];
 assert.deepEqual(r.regla.indices,[1,2]);assert.equal(r.estado,'refutada');assert.equal(r.aciertos,2);
 assert.equal(x.flujo.puntos,1);x.reabrir();x.q('/retomar-idea 1');
 assert.match(x.q('/predecir-idea [4,7,8]'),/Necesito/);
 assert.throws(()=>x.q(tabla(a)),/refutó/);assert.equal(x.flujo.logros,1)
});
test('La referencia se descarta cuando comparte entradas con la reserva de destino',()=>{
 const x=entorno(),origen=structuredClone(b);origen.ajuste[0]=a.control[0];
 x.q('/idea A');x.q(tabla(a));x.q('/idea B');x.q(tabla(origen));
 assert.equal(x.ideas[0].estudios[0].estado,'pendiente');assert.equal(x.flujo.logros,1)
});
test('Dos reglas compatibles con el ajuste mantienen la reserva intacta',()=>{
 const x=entorno();x.q('/idea Primera');x.q(tabla(b));x.q('/idea Segunda');
 const cambio=rows=>rows.map(([y,x,z,t])=>[y,x,t,z]);
 x.q(tabla({ajuste:cambio(b.ajuste),control:cambio(b.control)}));
 x.q('/idea Tercera');x.q(tabla(a));assert.equal(x.ideas.at(-1).estudios[0].estado,'pendiente');assert.equal(x.flujo.logros,2)
});
test('Repetir, renombrar, reordenar o eliminar y volver a crear no paga otro logro',()=>{
 const x=entorno();x.q('/idea Faro');x.q(tabla(b));const prev=structuredClone(x.flujo);x.avanzar(50000);
 const c={ajuste:[...b.ajuste].reverse(),control:[...b.control].reverse().map(r=>r.map(String))};
 assert.match(x.q(tabla(c)),/repetida/);
 x.q('/borrar-idea 1 confirmar');x.q('/idea La misma tabla con otro nombre');x.q(tabla(c));
 assert.deepEqual(x.flujo,prev);assert.equal(x.ideas[0].id,2);
 const mixto=renovar(100);mixto.control[0]=c.control[0];
 assert.match(x.q(tabla(mixto)),/Faltan tres/);assert.deepEqual(x.flujo,prev)
});
test('Una idea conserva su racha entre proyectos y solo un logro nuevo renueva el reloj global',()=>{
 const x=entorno();x.q('/idea Norte');x.q(tabla(b));x.avanzar(3500);x.q('/idea Sur');
 assert.equal(x.flujo.ultima,inicio);assert.equal(x.flujo.racha,1);
 x.q(tabla(renovar(100)));x.avanzar(4000);x.q('/retomar-idea 1');x.q(tabla(renovar(200)));
 assert.equal(x.flujo.racha,2);assert.equal(x.flujo.puntos,4);assert.equal(x.flujo.continuidad,3);
 x.reabrir();assert.equal(foco35(x.flujo,x.reloj()).restan,plazo);x.avanzar(plazo-1);
 x.q('/curiosidad');x.q('/explorar');x.q('/predecir-idea [1,2,3]');x.q('/cuaderno');x.q(tabla(b));
 assert.equal(foco35(x.flujo,x.reloj()).restan,1);x.avanzar(1);assert.equal(foco35(x.flujo,x.reloj()).racha,0);
 x.q(tabla(renovar(300)));assert.equal(x.flujo.racha,1);assert.equal(x.flujo.continuidad,1);assert.equal(x.flujo.puntos,5)
});
test('Reloj atrasado, pausa y compromisos abiertos no renuevan el foco',()=>{
 const x=entorno();x.q('/idea Prueba');x.q(tabla(b));x.avanzar(-1);
 assert.match(x.q(tabla(renovar(300))),/Hora inconsistente/);assert.equal(x.flujo.puntos,1);
 x.p.topics.paused=true;const n=x.n;
 assert.match(x.q(tabla(a)),/pausa/);x.p.topics.paused=false;x.p.viaje35.promesa='Responder una pregunta';
 x.q(tabla(a));assert.equal(x.n,n);assert.equal(x.flujo.ultima,inicio)
});
test('Una escritura fallida revierte la idea, el hallazgo y todas las recompensas',()=>{
 const x=entorno();x.q('/idea Puerto');x.q(tabla(a));x.q('/idea Cubierta');const previo=structuredClone(x.p);
 x.fallar();assert.throws(()=>x.q(tabla(b)),/Disco lleno/);assert.deepEqual(x.p,previo);
 assert.throws(()=>x.q('/idea Otro proyecto'),/Disco lleno/);assert.deepEqual(x.p,previo)
});
test('Los datos ambiguos también requieren entradas distintas y controles válidos',()=>{
 const x=entorno();x.q('/idea Problema');const prev=structuredClone(x.p);
 for(const r of [[5,1,2,2],[5,1,2],[5,-1,2,4],[9,7,8,2],[9,9007199254740992,0,0]]){
  const t=structuredClone(a);t.control[0]=r;
  assert.throws(()=>x.q(tabla(t)));assert.deepEqual(x.p,prev)
 }
 assert.throws(()=>x.q(tabla({...a,control:a.control.slice(1)})),/3 a 16/);
 assert.deepEqual(x.p,prev)
});
test('Se valida la regla almacenada y las predicciones conservan contadores exactos mayores de 53 bits',()=>{
 const x=entorno();x.q('/idea Precisión');x.q(tabla(b));
 assert.match(x.q('/predecir-idea ["9007199254740993",2,1]'),/9007199254740995/);
 const p=structuredClone(x.p);p.cuaderno36.ideas[0].estudios[0].regla.indices=[1,3];assert.throws(()=>cargar37(p));
 const d=structuredClone(x.flujo);d.paralelas[0].tarea='idea/invalida';assert.throws(()=>perfilFlujo35(d))
});
test('REVERSE Windows produce un solo logro y permite reutilizar la suma con otras filas',()=>{
 const x=entorno(),cols=(i,z)=>[4*i+6,i,i+1,i+2,i+3,z,...Array(11).fill(0)];
 x.q('/idea Nuevo registro experimental');
 x.q(tabla({ajuste:[1,2,3,4].map(i=>cols(i,i+3)),control:[5,6,7].map(i=>cols(i,99))}));
 assert.equal(x.ideas[0].estudios[0].estado,'pendiente');
 x.q('/idea REVERSE Windows y los pasos de Laplace');assert.match(x.q('/curiosidad'),/trazas/);
 const r=x.q('investiga por tu cuenta');
 assert.match(r,/wim/);assert.match(r,/origen trazas 128 y 129/);assert.equal(x.flujo.puntos,2);
 assert.equal(reglaWindows37().r.revision.control.aciertos,49);assert.equal(reglaWindows37().r.vuelta.aciertos,99);
 x.reabrir();x.avanzar(2500);const f=structuredClone(x.flujo);
 x.q('/investiga windows');x.q('/idea Otra corrida de REVERSE Windows');x.q('/investiga');
 assert.deepEqual(x.flujo,f);assert.match(x.q('/predecir-idea '+JSON.stringify(cols(10,31).slice(1))),/46 /)
});
test('Las mediciones de formato se contrastan en otra parte del archivo. Las afirmaciones y simulaciones no pagan',()=>{
 const x=entorno();x.q('/idea Mi almacenamiento');x.q('/enfoque archivo');x.q('/hecho Tenemos 400 GB');x.q('/simular-idea 2 TB');assert.equal(x.flujo.puntos,0);
 assert.match(x.q('/investiga archivo'),/81 bytes por registro coincidió en 148/);assert.equal(x.flujo.puntos,1);
 x.q('/investiga archivo');assert.equal(x.flujo.puntos,1)
});
test('Migrar resultados anteriores no crea un premio retroactivo, ni siquiera tras borrar la idea',()=>{
 const x=entorno();x.q('/idea REVERSE Windows');x.q('/investiga windows');x.p.flujo35=perfilFlujo35();delete x.p.revision37;
 x.reabrir();x.q('/borrar-idea 1 confirmar');x.q('/idea REVERSE Windows');x.q('/investiga windows');
 assert.equal(x.flujo.puntos,0);assert.equal(x.flujo.ultima,0)
});
test('La orientación respeta la escucha y el ensayo no modifica la memoria',()=>{
 const x=entorno();x.q('/idea REVERSE Windows');const prev=structuredClone(x.p);
 assert.equal(x.q('investiga por tu cuenta',{hilo23:{escucha:true}}),null);assert.equal(x.q('/ensayo'),demo37());assert.deepEqual(x.p,prev)
});


const maximo={ajuste:[[5,1,5],[7,7,1],[8,3,8],[6,6,2]],control:[[21,21,8],[30,25,30],[16,16,2]]};
function desafio(id,op){
 const generar=([u,v])=>[[u,v],op(u,v)];
 return {id,ajuste:[[42,17],[7,39],[13,47],[48,4],[19,18],[45,45],[20,27],[1,31]].map(generar),
  control:[[66,60],[45,99],[61,89],[123,99],[95,73],[33,102]].map(generar)}
}
function resolver(x,t){
 const mensajes=[];
 return resolverLote35([t],x.p,{reloj:x.reloj,hilos:2,guardar:()=>mensajes.push(...alAprender37(x.p,x.save,x.reloj()))}).then(r=>({r,mensajes}))
}
test('Un lote desbloquea una pregunta que la búsqueda de sumas no resolvía',async()=>{
 const x=entorno();x.q('/idea Encontrar el límite');x.q(tabla(maximo));
 assert.match(x.q('/pendientes'),/sin ajuste/);x.reabrir();
 const {r,mensajes}=await resolver(x,desafio('cumbre',Math.max));
 assert.equal(r.verificadas,1);assert.match(mensajes.join('\n'),/origen lote cumbre/);
 assert.equal(x.flujo.logros,2);assert.equal(x.ideas[0].estudios[0].aciertos,3);
 x.reabrir();assert.match(x.q('predice [87,408]'),/408 /);
 assert.match(x.q('/destrezas'),/cumbre/);
 const d=structuredClone(x.flujo);x.avanzar(1000);
 assert.equal((await resolver(x,desafio('cumbre',Math.max))).mensajes.length,0);
 assert.deepEqual(x.flujo,d)
});
test('El lote no puede usar como nueva una reserva ya resuelta en el cuaderno',async()=>{
 const x=entorno(),t=desafio('suma',(a,b)=>a+b);
 const rows=t.control.map(([xs,y])=>[y,...xs]);
 x.q('/idea Clasificar');x.q(tabla({ajuste:[[3,1,2],[5,3,2],[7,2,5],[8,6,2]],control:rows}));
 const previo=structuredClone(x.flujo);const {r}=await resolver(x,t);
 assert.equal(r.verificadas,1);assert.equal(r.desdeCuaderno,0);assert.equal(r.puntosNuevos,0);assert.deepEqual(x.flujo,previo)
});
test('El lote reutiliza una suma parcial del cuaderno sin buscarla de nuevo',async()=>{
 const x=entorno();x.q('/idea Dos de tres');x.q(tabla(b));x.reabrir();
 const t=desafio('suma',(a,b)=>a+b);
 for(const [i,[v]] of [...t.ajuste,...t.control].entries())v.push(4*i+1);
 const {r}=await resolver(x,t);assert.equal(r.desdeCuaderno,1);assert.equal(r.hilosUsados,0);assert.equal(r.verificadas,1);assert.match(x.q('/usar35 suma [2,3,99]'),/5 según/)
});
test('Una entrada de control que pasó por el lote impide la transferencia, incluso si cambió su etiqueta',async()=>{
 const x=entorno();x.q('/idea Altura');x.q(tabla(maximo));
 const t=desafio('altura',Math.max);t.ajuste[0]=[[21,8],21];
 const {r}=await resolver(x,t);assert.equal(r.verificadas,1);assert.equal(x.ideas[0].estudios[0].estado,'pendiente');
 const antes=structuredClone(x.flujo);
 x.q('/idea Referencias');x.q(tabla({ajuste:maximo.ajuste,control:t.control.map(([v,y])=>[y,...v])}));
 assert.deepEqual(x.flujo,antes)
});
test('Ante un fallo al guardar el lote no hay regla, puntos, ni transferencia parciales',async()=>{
 const x=entorno();x.q('/idea Pendiente');x.q(tabla(maximo));
 const antes=structuredClone(x.p);x.fallar();await assert.rejects(()=>resolver(x,desafio('altura',Math.max)),/Disco lleno/);assert.deepEqual(x.p,antes)
});
test('Las destrezas heredadas sin huellas siguen disponibles y se pueden volver a verificar',async()=>{
 const x=entorno();x.p.destrezas35=[{id:'antigua',a:['f',4],controles:6}];x.reabrir();
 assert.match(x.q('/usar35 antigua [7,9]'),/9 según/);x.q('/idea Altura');x.q(tabla(maximo));
 assert.equal(x.ideas[0].estudios[0].estado,'pendiente');
 await resolver(x,desafio('antigua',Math.max));
 assert.equal(x.ideas[0].estudios[0].estado,'verificada');assert.equal(x.p.destrezas35[0].entradas[0],huella(['42','17']))
});

