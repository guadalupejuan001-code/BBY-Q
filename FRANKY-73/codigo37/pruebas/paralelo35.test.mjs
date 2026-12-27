import test from 'node:test';
import assert from 'node:assert/strict';
import {cargar35} from '../app/tripulacion35.mjs';
import {resolverLote35,usar35,validarLote35,destrezas35} from '../app/paralelo35.mjs';
import {perfilFlujo35,cortar35} from '../app/flujo35.mjs';
import {computar29} from '../app/formula29.mjs';
import {lote35,adicionales35} from './lote35.mjs';

const inicio=1800000000000,plazo=180*60000;
function perfil(){
 const p={topics:{},tasks:{},memoria29:{skills:[]},destrezas35:[]};
 cargar35(p);assert.equal(p.flujo35.minutos,180);return p
}
function ejecutar(lote,p,ahora=inicio,opciones={}){
 return resolverLote35(lote,p,{hilos:2,reloj:()=>ahora,...opciones})
}
function contrastar(r){
 for(const t of r.tareas){
   assert.equal(t.estado,'verificada');assert.equal(t.reservados,6);
   for(const [x,y] of adicionales35(t.id))assert.equal(computar29(t.a,x),y,t.id)
 }
}

test('Una y cuatro vías congelan las mismas respuestas sin depender del orden de llegada',async()=>{
 const lote=lote35().slice(0,4),original=structuredClone(lote);
 const a=perfil(),b=perfil();
 const [x,y]=await Promise.all([ejecutar(lote,a,inicio,{hilos:1}),ejecutar(lote,b,inicio,{hilos:4})]);
 assert.equal(x.hilosUsados,1);assert.equal(y.hilosUsados,4);
 assert.ok(y.maximoSimultaneo>=1&&y.maximoSimultaneo<=4);
 assert.deepEqual(x.tareas,y.tareas);assert.deepEqual(a,b);
 assert.deepEqual(lote,original);assert.equal(x.verificadas,4);
 assert.equal(x.puntosNuevos,4);assert.equal(b.flujo35.continuidad,4);
 contrastar(y);
 assert.match(usar35('/usar35 alba [5,-3,2]',b),/4 según/);
 assert.deepEqual(destrezas35(JSON.parse(JSON.stringify(a.destrezas35))),a.destrezas35)
});

test('Rachas independientes, reloj de tres horas y controles sin doble pago',async()=>{
 const p=perfil(),[a,b]=lote35();
 const primera=await ejecutar([a,b],p);
 assert.equal(primera.puntosNuevos,2);
 const antes=structuredClone(p.flujo35);
 const repetida=await ejecutar([{...a,control:a.control.slice().reverse()}],p,inicio+plazo-2);
 assert.equal(repetida.directas,1);assert.equal(repetida.puntosNuevos,0);
 assert.deepEqual(p.flujo35,antes);
 const nombre=await ejecutar([{...b,id:'copia'}],p,inicio+plazo-2);
 assert.equal(nombre.puntosNuevos,0);assert.deepEqual(p.flujo35,antes);
 const dentro=await ejecutar([lote35(36)[0]],p,inicio+plazo-1);
 assert.equal(dentro.puntosNuevos,2);assert.equal(dentro.directas,1);
 const borde=await ejecutar([lote35(36)[1]],p,inicio+plazo);
 assert.equal(borde.puntosNuevos,1);
 const misma=await ejecutar([lote35(37)[0]],p,inicio+plazo+1);
 assert.equal(misma.puntosNuevos,3);assert.equal(p.flujo35.continuidad,5);
 const vencida=await ejecutar([lote35(38)[0]],p,inicio+2*plazo+1);
 assert.equal(vencida.puntosNuevos,1);assert.equal(p.flujo35.continuidad,1);
 cortar35(p.flujo35);
 const reinicio=await ejecutar([lote35(39)[0]],p,inicio+2*plazo+2);
 assert.equal(reinicio.puntosNuevos,1);
 assert.deepEqual(perfilFlujo35(p.flujo35),p.flujo35)
});

test('Las composiciones nuevas dependen del bloque anterior y no conocen los controles',async()=>{
 const lote=lote35(),bloque=[lote[30],lote[31],lote[0],lote[1],lote[32],lote[33]];
 const p=perfil(),sin=perfil();
 const con=await ejecutar(bloque,p);
 assert.equal(con.verificadas,6);assert.equal(con.porTransferencia,2);contrastar(con);
 assert.deepEqual(con.tareas[4].usa.includes('coral'),true);
 assert.deepEqual(con.tareas[5].usa.includes('greda'),true);
 const base=await ejecutar(bloque.slice(4),sin,inicio,{transferencia:false});
 assert.equal(base.verificadas,0);assert.equal(base.puntosNuevos,0);
 assert.deepEqual(sin.destrezas35,[]);
 const memoria=perfil();
 memoria.memoria29.skills.push({a:con.tareas[0].a});
 const previa=await ejecutar([lote[30]],memoria);
 assert.equal(previa.directas,1);assert.equal(previa.hilosUsados,0)
});

test('Un examen reservado adverso impide memorizar y puntuar incluso con una regla de memoria',async()=>{
 const p=perfil(),lote=lote35();
 const mal=await ejecutar(lote.slice(-2),p);
 assert.equal(mal.verificadas,0);assert.equal(mal.puntosNuevos,0);
 assert.ok(mal.tareas.every(t=>t.estado==='refutada por control reservado'));
 assert.deepEqual(p.destrezas35,[]);
 await ejecutar([lote[0]],p);
 const siguiente=lote35(36)[0];siguiente.control.at(-1)[1]++;
 const original=structuredClone(p),error=await ejecutar([siguiente],p,inicio+1);
 assert.equal(error.tareas[0].estado,'refutada por control reservado');
 assert.deepEqual(p,original);
 const conflicto=await ejecutar([{...lote[1],id:lote[0].id}],p,inicio+2);
 assert.equal(conflicto.tareas[0].estado,'identificador ocupado');
 assert.deepEqual(p,original)
});

test('El guardado fallido restaura el perfil exacto del último bloque confirmado',async()=>{
 const p=perfil(),lote=lote35().slice(0,5);
 let guardados=0,confirmado;
 await assert.rejects(ejecutar(lote,p,inicio,{guardar(){
   if(++guardados===2)throw Error('Sin espacio');
   confirmado=structuredClone(p)
 }}),/Sin espacio/);
 assert.equal(guardados,2);assert.deepEqual(p,confirmado);
 assert.equal(p.destrezas35.length,4);assert.equal(p.flujo35.logros,4)
});

test('Parar antes y entre bloques o agotar el reloj deja intactas las tareas pendientes',async()=>{
 const lote=lote35().slice(0,5),p=perfil(),antes=structuredClone(p);
 const cancelado=await ejecutar(lote,p,inicio,{parar:()=>true});
 assert.equal(cancelado.fin,'interrupción');assert.equal(cancelado.pendientes,5);
 let reloj=inicio;
 const agotado=await ejecutar(lote,p,inicio,{reloj:()=>{const t=reloj;reloj+=plazo;return t}});
 assert.equal(agotado.fin,'plazo agotado');assert.equal(agotado.evaluadas,0);
 assert.deepEqual(p,antes);
 let parar=false;
 const corte=await ejecutar(lote,p,inicio,{guardar(){parar=true},parar:()=>parar});
 assert.equal(corte.fin,'interrupción');assert.equal(corte.evaluadas,4);
 assert.equal(corte.pendientes,1);assert.equal(p.destrezas35.length,4);
 p.topics.paused=true;
 await assert.rejects(ejecutar(lote,p),/detenida/)
});

test('Rechaza control solapado, duplicados y cantidad de hilos inválida antes de tocar el perfil',async()=>{
 const [t]=lote35(),p=perfil(),antes=structuredClone(p);
 assert.throws(()=>validarLote35([t,t]));
 assert.throws(()=>validarLote35([{...t,control:t.control.slice(0,5)}]));
 assert.throws(()=>validarLote35([{...t,control:[...t.control,t.ajuste[0]]}]));
 for(const hilos of [0,9,1.5])await assert.rejects(ejecutar([t],p,inicio,{hilos}));
 assert.deepEqual(p,antes)
});

test('Recupera tareas tempranas solo si faltaba un candidato y deja cerrado el examen fallido',async()=>{
 const t=lote35(),p=perfil(),r=await ejecutar([t[32],t[33],t[34],t[35],t[30],t[31]],p);
 assert.equal(r.verificadas,4);assert.equal(r.revisadas,2);
 assert.equal(r.porTransferencia,2);assert.equal(r.puntosNuevos,4);
 assert.deepEqual(r.tareas.filter(t=>t.revisada).map(t=>t.id),['faro','marea']);
 assert.ok(r.tareas.slice(2,4).every(t=>t.estado==='refutada por control reservado'&&!t.revisada))
});

test('Modificar solo la selección con un examen final ya pagado no renueva la ventana',async()=>{
 const [a]=lote35(),[b]=lote35(36),p=perfil();
 await ejecutar([a],p);const antes=structuredClone(p.flujo35);
 const r=await ejecutar([{...a,control:[...b.control.slice(0,6),...a.control.slice(6)]}],p,inicio+30);
 assert.equal(r.verificadas,1);assert.equal(r.puntosNuevos,0);assert.deepEqual(p.flujo35,antes)
});

test('Recupera dos reglas fuera de la ventana de seis sin usar la reserva ni duplicar el rescate',async()=>{
 const t=lote35(),p=perfil(),opciones={flow:false,trazas:true};
 const base=await ejecutar([t[30],t[31],...t.slice(0,6)],p,inicio,opciones);
 assert.equal(base.verificadas,8);
 assert.deepEqual(p.destrezas35.slice(6).map(t=>t.id),['greda','coral']);
 const reto={...t[33],id:'profundo'};
 for(const par of reto.ajuste.concat(reto.control)){
  par[1]=computar29(base.tareas[0].a,par[0])+computar29(base.tareas[1].a,par[0])
 }
 const sin=await ejecutar([reto],structuredClone(p),inicio,opciones);
 const con=await ejecutar([reto],structuredClone(p),inicio,{flow:true,trazas:true});
 assert.equal(sin.tareas[0].capacidad,6);assert.ok(con.tareas[0].capacidad>6);
 assert.equal(sin.intervalos.filter(t=>t.rescate).length,1);
 assert.ok(con.intervalos.every(t=>!t.rescate));
 for(const r of [sin,con]){
  assert.equal(r.verificadas,1);assert.equal(r.porTransferencia,1);
  assert.ok(['coral','greda'].every(id=>r.tareas[0].usa.includes(id)));
  assert.deepEqual(r.tareas[0].a,sin.tareas[0].a)
 }
 const alterada=structuredClone(reto);
 alterada.control.at(-1)[1]++;
 const antes=structuredClone(p),fallo=await ejecutar([alterada],p,inicio,opciones);
 assert.equal(fallo.expresionesProbadas,sin.expresionesProbadas);
 assert.equal(fallo.tareas[0].estado,'refutada por control reservado');
 assert.equal(fallo.intervalos.filter(t=>t.rescate).length,1);
 assert.equal(fallo.puntosNuevos,0);assert.deepEqual(p,antes)
});

test('Sin refuerzo se reabre la segunda pasada al aprender la combinación intermedia',async()=>{
 const t=lote35(3809),profunda={...t[33],id:'profunda'};
 for(const par of profunda.ajuste.concat(profunda.control)){
  const x=par[0];
  par[1]=x.reduce((s,v,i)=>s+v*v+Number(v%2===0)+(i?Math.abs(v-x[i-1]):0),0)+Math.min(...x)
 }
 const r=await ejecutar([profunda,t[32],t[30],t[0],t[1],t[34]],perfil(),inicio,{flow:false,grupos:8,trazas:true});
 assert.equal(r.recuperadasPorReglaNueva,1);
 assert.equal(r.tareas[0].pasada,2);assert.equal(r.tareas[1].pasada,1);
 assert.equal(r.tareas[0].estado,'verificada');assert.ok(r.tareas[0].usa.includes('faro'));
 assert.ok(r.tareas.every(t=>t.capacidad===6));
 assert.equal(r.tareas[5].estado,'refutada por control reservado');
 assert.ok(r.intervalos.filter(t=>t.id==='cobre').every(t=>t.pasada===0))
});
