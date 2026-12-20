import assert from 'node:assert/strict';
import test from 'node:test';
import {cargar37, franky37} from '../app/franky37.mjs';
import {resolverLote35} from '../app/paralelo35.mjs';
import {alAprender37} from '../app/investigacion37.mjs';

function laboratorio(){
 let ahora = 1000000;
 const reloj = () => ahora;
 let p = cargar37({topics:{paused:false},tasks:{}}), chat = franky37({reloj});
 const q = texto => chat.turno(texto,p,{},()=>{});
 return {
  q, tabla: datos => q('/tabla '+JSON.stringify(datos)),
  lote: tarea => resolverLote35([tarea],p,{reloj,hilos:1,guardar:()=>alAprender37(p,()=>{},ahora)}),
  reabrir(){
   ahora += 60000;
   p = cargar37(JSON.parse(JSON.stringify(p)));
   chat = franky37({reloj});
  },
  get estudio(){return p.cuaderno36.ideas[0].estudios?.[0]},
  saldo(){
   const {puntos,logros,ultima,racha,continuidad} = p.flujo35;
   return {puntos,logros,ultima,racha,continuidad};
  }
 };
}

const b = {
 ajuste:[[10,2,8,1],[13,4,9,2],[16,5,11,3],[19,7,12,4]],
 control:[[24,15,9,3],[29,19,10,5],[27,15,12,7]]
};
function maximo(){
 const par = xs => [xs,Math.max(...xs)];
 return {
  id:'maxi',
  ajuste:[[21,8],[7,39],[13,47],[48,4],[19,18],[45,45],[20,27],[1,31]].map(par),
  control:[[66,60],[45,99],[61,89],[123,99],[95,73],[33,102]].map(par)
 };
}

test('Intercambiar ajuste y control de una tabla no renueva la racha',()=>{
 const x = laboratorio();
 x.q('/idea Dos de tres');
 x.tabla(b);
 const antes = x.saldo();
 assert.equal(antes.puntos,1);
 x.reabrir();
 x.tabla({ajuste:[...b.control,b.ajuste[0]],control:b.ajuste.slice(1)});
 assert.deepEqual(x.saldo(),antes);
});

test('Borrar una idea refutada no vuelve inéditos los controles que ya se abrieron',()=>{
 const x = laboratorio(), mala = structuredClone(b);
 mala.control[0][0]++;
 x.q('/idea Canal');
 x.tabla(mala);
 assert.equal(x.estudio.estado,'refutada');
 assert.equal(x.saldo().puntos,0);
 x.q('/borrar-idea 1 confirmar');
 x.reabrir();
 x.q('/idea Dársena');
 const antes = x.saldo();
 try{x.tabla(b)}catch(error){assert.match(error.message,/refut|control|reserva|entrada.*usada/i)}
 assert.deepEqual(x.saldo(),antes);
});

test('Revalidar el mismo lote no borra la coincidencia con la reserva de una idea pendiente',async()=>{
 const x = laboratorio(), t = maximo();
 x.q('/idea Altura');
 x.tabla({ajuste:[[5,1,5],[7,7,1],[8,3,8],[6,6,2]],control:[[21,21,8],[30,25,30],[16,16,2]]});
 assert.equal((await x.lote(t)).verificadas,1);
 assert.equal(x.estudio.estado,'pendiente');
 const antes = x.saldo();
 x.reabrir();
 t.ajuste[0] = [[21,9],21];
 assert.equal((await x.lote(t)).verificadas,1);
 assert.equal(x.estudio.estado,'pendiente');
 assert.deepEqual(x.saldo(),antes);
});

test('Un lote no cobra por presentar su antiguo ajuste como examen reservado',async()=>{
 const x = laboratorio(), t = maximo();
 assert.equal((await x.lote(t)).puntosNuevos,1);
 const antes = x.saldo();
 x.reabrir();
 const repetido = await x.lote({id:t.id,ajuste:t.control,control:t.ajuste});
 assert.equal(repetido.puntosNuevos,0);
 assert.deepEqual(x.saldo(),antes);
});

test('Un control expuesto no oculta otros cinco independientes ni cuenta como evidencia nueva',async()=>{
 const p=cargar37({topics:{},tasks:{}}),ahora=1000000;
 const correr=t=>resolverLote35([t],p,{hilos:2,reloj:()=>ahora});
 const bad=maximo();bad.control.at(-1)[1]++;
 assert.equal((await correr(bad)).verificadas,0);
 assert.equal((await correr(maximo())).puntosNuevos,0);
 const bueno=maximo();
 bueno.control=Array.from({length:11},(_,i)=>[[201+i,213-i],Math.max(201+i,213-i)]);
 bueno.control.push([[33,102],102]);
 const r=await correr(bueno);
 assert.equal(r.verificadas,1);assert.equal(r.puntosNuevos,1);
 assert.equal(p.flujo35.recientes.at(-1).casos,5);
 assert.equal((await correr(bueno)).puntosNuevos,0)
});
