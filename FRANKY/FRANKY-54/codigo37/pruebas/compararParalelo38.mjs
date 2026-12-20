// Fuzzing funcional de la cola. Ejecutar con Node y ningún perfil personal.
// Cada semilla crea un lote. Se conservan el mismo lote y el mismo reloj
// de premios en los tres ensayos y se alterna el orden de ejecución.
// Los intervalos de trabajo se miden siempre con performance.now() real.
import assert from 'node:assert/strict';
import {cargar37} from '../app/franky37.mjs';
import {computar29} from '../app/formula29.mjs';
import {lote35,adicionales35} from './lote35.mjs';
import {resolverLote35 as antes} from './referenciaParalelo37.mjs';
import {resolverLote35 as despues} from '../app/paralelo35.mjs';

const escenarios=[
 {nombre:'anterior4',grupos:4,resolver:antes},
 {nombre:'anterior8',grupos:8,resolver:antes},
 {nombre:'nuevo8',grupos:8,resolver:despues}
];
const semillas=[3801,3802,3803];
const redondear=x=>Math.round(x*1000)/1000;
function datos(semilla){
 let z=semilla;
 const azar=n=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return Math.floor((z/4294967296)*n)};
 const barajar=a=>{for(let i=a.length-1;i>0;i--){const j=azar(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const lote=barajar(lote35(semilla).slice(0,32));
 const malas=new Set(barajar(lote.slice()).slice(0,8).map(x=>x.id));
 for(const t of lote){
  barajar(t.ajuste);barajar(t.control);
  if(malas.has(t.id))t.control[6+azar(6)][1]+=(azar(2)?1:-1)*(1+azar(9))
 }
 return {lote,malas}
}

// Revisión independiente por segmentos. Los extremos se interpretan como [inicio,fin).
function comprobar(r){
 const cortes=[...new Set(r.intervalos.flatMap(x=>[x.inicio,x.fin]))].sort((a,b)=>a-b);
 const histo=Array(9).fill(0),hilos=Array(9).fill(0);let picoVerificado=0;
 for(let i=1;i<cortes.length;i++){
  const l=cortes[i-1],u=cortes[i],trabajo=r.intervalos.filter(x=>x.inicio<=l&&x.fin>=u);
  if(!trabajo.length)continue;
  assert.equal(trabajo.length,new Set(trabajo.map(t=>t.hilo)).size);
  histo[new Set(trabajo.map(x=>x.id)).size]+=u-l;hilos[trabajo.length]+=u-l;
  const validas=trabajo.filter(x=>r.tareas.some(t=>t.id===x.id&&!!t.revisada===x.revision&&t.estado==='verificada'));
  picoVerificado=Math.max(picoVerificado,new Set(validas.map(t=>t.id)).size)
 }
 const max=h=>h.reduce((n,x,i)=>x?i:n,0);
 assert.equal(r.maximoSimultaneo,max(hilos));
 assert.equal(r.maximoTareasSimultaneas,max(histo));
 assert.equal(r.maximoTareasVerificadasSimultaneas,picoVerificado);
 assert.deepEqual(r.histogramaTareasMs.map(redondear),histo.map(redondear));
 assert.deepEqual(r.histogramaMetodosMs.map(redondear),hilos.map(redondear))
}

const registros=[];
for(const [i,semilla]of semillas.entries()){
 const {lote,malas}=datos(semilla);
 let firmas=null;
 for(let j=0;j<escenarios.length;j++){
  const escenario=escenarios[(j+i)%escenarios.length];
  const p=cargar37({topics:{},tasks:{}});
  const r=await escenario.resolver(structuredClone(lote),p,{grupos:escenario.grupos,hilos:8,trazas:true,reloj:()=>1_800_000_000_000});
  comprobar(r);
  let predicciones=0,refutadas=0;
  assert.equal(r.total,32);assert.equal(r.verificadas,24);
  assert.equal(p.flujo35.puntos,24);assert.equal(p.destrezas35.length,24);
  for(const t of r.tareas){
   if(malas.has(t.id)){
    assert.equal(t.estado,'refutada por control reservado');assert.equal(t.puntos,0);refutadas++
   }else{
    assert.equal(t.estado,'verificada');assert.equal(t.puntos,1);
    for(const [x,y]of adicionales35(t.id)){assert.equal(computar29(t.a,x),y===0?0:y,t.id);predicciones++}
   }
  }
  const modelos=r.tareas.map(t=>[t.id,t.a,t.estado,t.puntos]);
  if(firmas)assert.deepEqual(modelos,firmas);else firmas=modelos;
  registros.push({semilla,grupo:escenario.nombre,verificadas:r.verificadas,refutadas,predicciones,
   metodos:r.maximoSimultaneo,tareas:r.maximoTareasSimultaneas,tareasVerificadas:r.maximoTareasVerificadasSimultaneas,
   ms:r.duracionMs,activoMs:r.tiempoActivoMs,histo:r.histogramaTareasMs})
 }
}
const resumen={};
for(const x of escenarios){
 const ensayos=registros.filter(r=>r.grupo===x.nombre);
 const total=k=>ensayos.reduce((a,r)=>a+r[k],0);
 const pico=k=>Math.max(...ensayos.map(r=>r[k]));
 const proporcion=ensayos.reduce((a,r)=>a+r.histo.reduce((s,ms,n)=>s+n*ms,0),0)/total('activoMs');
 resumen[x.nombre]={validas:total('verificadas'),refutadas:total('refutadas'),predicciones:total('predicciones'),
  picoMetodos:pico('metodos'),picoTareas:pico('tareas'),picoTareasVerificadas:pico('tareasVerificadas'),
  mediaTareasEnTiempoActivo:redondear(proporcion),duracionTotalMs:total('ms')}
}
console.log(JSON.stringify({version:process.version,plataforma:process.platform,arquitectura:process.arch,semillas,
 lotesDistintos:3,tareasDistintas:96,hilos:8,resumen,registros},(_k,v)=>typeof v==='number'?redondear(v):v,2))
