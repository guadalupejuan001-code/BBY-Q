import test from 'node:test';
import assert from 'node:assert/strict';
import {entrenadas38,obtener38,instalarBanco38} from '../app/entrenamiento38.mjs';
import {cargar37} from '../app/franky37.mjs';
import {resolverLote35} from '../app/paralelo35.mjs';
import {computar29} from '../app/formula29.mjs';
const perfil=()=>cargar37({topics:{},tasks:{}});
const ref=x=>x.reduce((s,v)=>s+v*v+(v%2===0?1:0),0)+(x.length?Math.max(...x):0);
const entrada=[[3,1,-5,2],[8,-4,1],[1,4,6,7],[12,14,15],[-8,-9,6],[7,9,11,12],[-1,-9,4,4],[5,5,8],[13,15,17,-6],[7,3,2,1],[-7,0,-1],[1,-2,4,6],[7,-9,2,5],[6,1,0,-2],[9,9,7],[3,3,3,3],[1,0,9],[12,-4,6,9]];
const datos=entrada.map(x=>[x,ref(x)]);
test('El banco se consulta sin ocupar el perfil. La fórmula equivale a la referencia externa',()=>{
 const p=perfil(),inicial=JSON.stringify(p);
 instalarBanco38(p);assert.equal(p.banco38.length,256);
 assert.equal(inicial,JSON.stringify(p));
 const t=obtener38('r00001j');
 for(const x of [...entrada,[],[-512,512],Array(64).fill(7)])assert.equal(computar29(t.a,x),ref(x));
 assert.match(entrenadas38('/aplicar r00001j [4,1,3]'),/Resultado · 31/);
 assert.match(entrenadas38('/aprendidas cuadrados pares'),/cuadrados/);
 assert.match(entrenadas38('/aprendidas r00001j'),/160\/160/);
 assert.equal(entrenadas38('hola'),null);
 assert.equal(obtener38('rzzzzzz'),null);
 assert.throws(()=>entrenadas38('/aplicar r00001j [513]'));
 assert.equal(JSON.stringify(p),inicial)
});
test('La regla entrenada resuelve un lote nuevo, la reserva sigue siendo obligatoria y repetir no paga',async()=>{
 const nuevo=()=>instalarBanco38(perfil());
 const p=nuevo(),t={id:'puerto',ajuste:datos.slice(0,8),control:datos.slice(8)};
 const opts={hilos:8,grupos:8};
 const r=await resolverLote35([t],p,opts);
 assert.equal(r.delEntrenamiento,1);assert.equal(r.puntosNuevos,1);assert.ok(r.hilosUsados>0);
 assert.equal(r.tareas[0].reglaDeEntrenamiento,'r00001j');
 assert.equal((await resolverLote35([t],p,opts)).puntosNuevos,0);
 const mal=structuredClone(t);mal.control.at(-1)[1]++;
 const f=await resolverLote35([mal],nuevo(),opts);
 assert.equal(f.verificadas,0);assert.equal(f.puntosNuevos,0);
 const sin=await resolverLote35([t],perfil(),opts);
 assert.equal(sin.verificadas,0)
});
test('La biblioteca tiene fórmulas distintas y todas las seleccionadas admiten lectura por id',()=>{
 const p=instalarBanco38(perfil());
 assert.equal(new Set(p.banco38.map(x=>JSON.stringify(x.a))).size,256);
 const sub=[0,3,42,115,232,255];
 for(const i of sub){
  const t=p.banco38[i];assert.deepEqual(obtener38(t.id).a,t.a)
 }
});

test('Una fórmula de laboratorio que coincide localmente no bloquea una explicación más sencilla',async()=>{
 const problema=JSON.parse((await import('node:fs')).readFileSync(new URL('../app/datos/ensayo35.json',import.meta.url))).find(t=>t.id==='laurel');
 const p=perfil();p.banco38=[{id:'r0000ik',a:['max',['afin',['+',['f',8],['f',0]],-2,-18],['f',19]]}];
 const r=await resolverLote35([problema],p);
 assert.equal(r.verificadas,1);assert.equal(r.tareas[0].formula,'descensos');assert.equal(r.delEntrenamiento,0)
});
test('La exploración completa recupera una regla sin añadirla a la selección ni modificar la reserva',async()=>{
 const p=instalarBanco38(perfil());
 Object.defineProperty(p,'banco38',{value:[],configurable:true});
 const t={id:'indice',ajuste:datos.slice(0,8),control:datos.slice(8)};
 const r=await resolverLote35([t],p,{bancoCompleto:true});
 assert.equal(r.tareas[0].reglaDeEntrenamiento,'r00001j');
 assert.equal(r.verificadas,1);assert.equal(p.banco38.length,0);
 const r2=await resolverLote35([t],p,{bancoCompleto:true});
 assert.equal(r2.puntosNuevos,0)
});
