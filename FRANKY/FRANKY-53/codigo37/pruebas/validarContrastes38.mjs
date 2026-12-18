// Reutiliza los 48 problemas sesgados del primer grupo de fuzz_aprendizaje.mjs.
// Un evaluador externo responde las preguntas. No se muestran al buscador ni
// la función de referencia ni las 48 entradas finales de cada problema.
import assert from 'node:assert/strict';
import {cargar37} from '../app/franky37.mjs';
import {resolverLote35} from '../app/paralelo35.mjs';
import {computar29} from '../app/formula29.mjs';
const semilla=Number(process.argv[2]??20261216)>>>0;
let estado=semilla;
const azar=n=>{estado=(Math.imul(1664525,estado)+1013904223)>>>0;return Math.floor(n*estado/2**32)};
const nuevo=()=>cargar37({topics:{paused:false},tasks:{}});
const reabrir=p=>cargar37(JSON.parse(JSON.stringify(p)));
let reloj=1700000000000;
const correr=(p,lote)=>resolverLote35(lote,p,{hilos:1,reloj:()=>reloj});
const visto=new Set();
function muestra(fn,i){
 for(let h=0;h<500;h++){
  const x=fn(i),k=String(x);
  if(!visto.has(k)){visto.add(k);return x}
 }
 throw Error('Generador agotado')
}
const vector=()=>Array.from({length:3+azar(7)},()=>azar(101)-50);
const diverso=i=>{
 const x=vector();
 switch(i%8){
 case 0:return x.sort((a,b)=>a-b);
 case 1:return x.sort((a,b)=>b-a);
 case 2:x[0]=x[1]=x.at(-1);return x;
 case 3:x[1]=0;return x;
 case 4:return x.map(k=>Math.abs(k));
 case 5:return x.map(k=>-Math.abs(k));
 case 6:x[x.length-1]=x[0];return x;
 default:return x;
 }
};
const asc=()=>vector().sort((a,b)=>a-b);
const desc=()=>vector().sort((a,b)=>b-a);
const sinNeg=()=>vector().map(k=>1+Math.abs(k));
const tareas=[
 ['maximo',desc,x=>Math.max(...x)],['minimo',asc,x=>Math.min(...x)],
 ['negativos',sinNeg,x=>x.filter(y=>y<0).length],['positivos',sinNeg,x=>x.filter(y=>y>0).length],
 ['amplitud',asc,x=>Math.max(...x)-Math.min(...x)],
 ['variacion',asc,x=>x.slice(1).reduce((acc,n,i)=>acc+Math.abs(n-x[i]),0)],
 ['ascensos',desc,x=>x.slice(1).filter((y,i)=>y>x[i]).length],
 ['descensos',asc,x=>x.slice(1).filter((y,i)=>y<x[i]).length],
];
function caso(i,condicion){
 const [nombre,facil,fn]=tareas[i%tareas.length];
 const ajuste=condicion==='diversa'?diverso:facil;
 const auxiliar=['diversa','auxiliar'].includes(condicion)?diverso:facil;
 const final=condicion==='sesgada'?facil:diverso;
 const tomar=(n,f)=>Array.from({length:n},(_,k)=>muestra(f,k)).map(x=>[x,fn(x)]);
 const t={id:'labor'+i,ajuste:tomar(10,ajuste),control:[...tomar(6,auxiliar),...tomar(6,final)]};
 const externos=tomar(48,diverso);return {t,nombre,externos}
}

const casos=Array.from({length:48},(_,i)=>({...caso(i,'sesgada'),f:tareas[i%tareas.length][2]}));
const originales=structuredClone(casos.map(c=>c.t.control));
let p=nuevo(),porResolver=casos;
const informe={semilla,tareas:casos.length,prediccionesExternas:0,errores:0,rondas:[],ejemplos:[]};
for(let k=0;k<=6&&porResolver.length;k++){
 const r=await correr(p,porResolver.map(c=>c.t));
 const resumen={n:k,tareas:r.total,resueltas:r.verificadas,puntos:r.puntosNuevos,ambiguas:0,preguntas:0,otras:0};
 const cola=[];
 for(const [i,u]of r.tareas.entries()){
  const c=porResolver[i],{t,nombre,f,externos}=c;
  assert.deepEqual(t.control,originales[casos.indexOf(c)]);
  if(u.estado==='verificada'){
   assert.equal(u.puntos,1);
   for(const [x,y]of externos){
    const obtenido=computar29(u.a,x);informe.prediccionesExternas++;
    if(y!==obtenido)informe.errores++
   }
   continue
  }
  assert.equal(u.puntos,0);
  if(u.estado!=='ambigua'){resumen.otras++;continue}
  resumen.ambiguas++;
  if(t.ajuste.length>=16)continue;
  const {entrada:x,opciones}=u.contraste;
  assert.ok(opciones.length>=2);
  assert.ok(!t.ajuste.concat(t.control,externos).some(([xs])=>String(xs)===String(x)));
  const y=f(x);
  if(!informe.ejemplos.some(e=>e.nombre===nombre))informe.ejemplos.push({nombre,pregunta:u.pregunta,observado:y});
  t.ajuste.push([x,y]);cola.push(c);resumen.preguntas++
 }
 informe.rondas.push(resumen);p=reabrir(p);porResolver=cola;reloj+=100000;
 if(!k){
  assert.equal(p.flujo35.puntos,0);assert.equal(p.destrezas35.length,0);assert.equal(resumen.ambiguas,48)
 }
}
informe.reglasGuardadas=p.destrezas35.length;informe.puntosFinales=p.flujo35.puntos;
informe.reglasDiferentes=new Set(p.destrezas35.map(t=>JSON.stringify(t.a))).size;
const antes=structuredClone(p.flujo35);
const rep=await correr(p,casos.map(c=>c.t));
assert.deepEqual(p.flujo35,antes);
informe.puntosAlRepetir=rep.puntosNuevos;
console.log(JSON.stringify(informe,null,2));
assert.equal(informe.errores,0);
