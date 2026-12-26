import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readdirSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {encargo} from '../app/coding15.mjs';
import {operacionesLocales} from '../app/ejecutor15.mjs';
import {task} from '../app/experiencia.mjs';
import {iniciar35} from '../app/entrenar35.mjs';
import {
 minutos35,perfilFlujo35,cortar35,foco35,verFlujo35,cambiarPlazo35,
 puntosPares35,puntosPractica35,tareaCodigo35,leerControles35,probarCodigo35
} from '../app/flujo35.mjs';

const t0=1_800_000_000_000;
const ventana=d=>d.minutos*60000;
const sinFoco={tarea:null,racha:0,restan:0,atencion:0};
const json=JSON.stringify;
function pares(){
 const banco={},d=perfilFlujo35();
 function turno(nombre,filas,hora=t0){
   const k='t_'+nombre,antes=banco[k];
   task(banco,'ejemplos '+nombre+' '+filas.map(row=>row.join(' ')).join('; '));
   return puntosPares35(d,nombre,antes,banco[k],hora)
 }
 for(const nombre of ['brisa','otro']){
   const pago=turno(nombre,[[0,0,5],[1,0,8],[0,1,7],[-2,3,5],[4,2,21]]);
   assert.ok(banco['t_'+nombre].model);assert.equal(pago,'')
 }
 const control=(n,hora,nombre='brisa')=>turno(nombre,[[n,1,3*n+7]],hora);
 return {d,control,turno}
}

test('La racha se renueva desde el último logro, incluso un milisegundo antes del límite',()=>{
 const {d,control}=pares(),plazo=ventana(d);
 assert.equal(d.minutos,minutos35);assert.deepEqual(foco35(d,t0),sinFoco);
 assert.match(control(5,t0),/\+1\b/);
 assert.deepEqual(foco35(d,t0),{tarea:'pares/brisa',racha:1,restan:plazo,atencion:0.5});
 assert.equal(foco35(d,t0+plazo/2).atencion,0.25);
 assert.equal(foco35(d,t0+plazo-1).restan,1);
 assert.match(control(6,t0+plazo-1),/\+2\b/);
 const tercero=t0+2*plazo-2;
 assert.match(control(7,tercero),/\+3\b/);
 assert.equal(d.puntos,6);assert.equal(foco35(d,tercero).atencion,0.75);
 assert.match(verFlujo35(d,tercero),/flow/i);
 assert.deepEqual(foco35(d,tercero+plazo),sinFoco);
 assert.deepEqual(foco35(d,tercero+plazo+1),sinFoco);
 assert.match(control(8,tercero+plazo),/\+1\b/);
 assert.equal(d.puntos,7);assert.equal(d.logros,4);
 assert.match(control(9,tercero+2*plazo+1),/\+1\b/);
 assert.equal(d.puntos,8);
 assert.deepEqual(perfilFlujo35(JSON.parse(json(d))),d)
});

test('Cambio de tarea y pausa cortan la continuidad y conservan las evidencias',()=>{
 const {d,control}=pares();
 control(5,t0);control(6,t0+1);
 const antes=structuredClone(d);
 control(5,t0+2,'otro');assert.deepEqual(d,antes); // misma fórmula y entrada, otra etiqueta
 control(7,t0+3,'otro');assert.equal(d.tarea,'pares/otro');assert.equal(d.racha,1);
 control(8,t0+4);assert.equal(d.tarea,'pares/brisa');assert.equal(d.racha,1);
 control(9,t0+5);assert.equal(d.racha,2);
 const pausa=structuredClone(d);cortar35(d);
 assert.deepEqual(d,{...pausa,tarea:null,racha:0,continuidad:0,paralelas:[]});assert.deepEqual(foco35(d,t0+6),sinFoco);
 assert.deepEqual(perfilFlujo35(d),d);
 control(10,t0+7);assert.equal(d.racha,1);assert.equal(d.puntos,pausa.puntos+1)
});

test('La ventana acepta minutos enteros en los límites y bloquea fechas incoherentes',()=>{
 const {d,control}=pares();
 control(5,t0);
 cambiarPlazo35(d,d.minutos);assert.equal(d.racha,1);
 const horasInvalidas=[t0-1,-1,NaN,Infinity,t0+0.5,8e15+1];
 for(const [i,hora] of horasInvalidas.entries()){
   const antes=structuredClone(d);
   assert.deepEqual(foco35(d,hora),sinFoco);
   control(20+i,hora);
   assert.deepEqual(d,antes)
 }
 for(const n of [0,1441,-1,NaN,0.5,'1',null]){
   const antes=structuredClone(d);
   assert.throws(()=>cambiarPlazo35(d,n));assert.deepEqual(d,antes)
 }
 const p=d.minutos===1?[1440,1]:[1,1440];
 for(const [i,n] of p.entries()){
   cambiarPlazo35(d,n);
   assert.equal(d.racha,0);
   control(12+i,t0+i);
   assert.equal(foco35(d,t0+i).restan,60000*n)
 }
});

test('Una tanda gana una vez y los casos repetidos, disputados o refutados no pagan',()=>{
 const lote=[[6,1,25],[7,1,28],[8,1,31]];
 for(const fallo of [[9,1,999],[7,1,1000]]){
   const {d,turno}=pares();
   turno('brisa',lote);
   assert.equal(d.puntos,1);assert.equal(d.logros,1);assert.equal(d.recientes[0].casos,3);
   const antes=structuredClone(d);
   turno('brisa',lote.slice().reverse(),t0+1);assert.deepEqual(d,antes);
   turno('brisa',[[10,1,37],fallo],t0+2);assert.deepEqual(d,antes)
 }
});

test('Las últimas 24 entradas conservan el orden y los perfiles mal formados se rechazan',()=>{
 const {d,control}=pares();
 for(let i=0;i<40;i++)control(5+i,t0+i);
 assert.equal(d.puntos,820);assert.equal(d.recientes.length,24);
 assert.equal(d.recientes[0].valor,17);assert.equal(d.recientes.at(-1).valor,40);
 assert.deepEqual(perfilFlujo35(d),d);
 const copia=perfilFlujo35(d);copia.recientes[0].valor=0;copia.vistos.pop();
 assert.equal(d.recientes[0].valor,17);assert.equal(d.vistos.length,40);
 for(const mal of [{minutos:0},{minutos:1441},{vistos:[]},{vistos:[...d.vistos,d.vistos[0]]},
     {racha:0},{racha:41},{puntos:821},{tarea:'pares/otro'},{ultima:d.ultima-1},{recientes:[]}]){
   assert.throws(()=>perfilFlujo35({...d,...mal}))
 }
});

test('Validación de controles y límites de tamaño',()=>{
 const limite=Array.from({length:24},(_,i)=>[[i],i]);
 assert.deepEqual(leerControles35(json(limite)),limite);
 for(const texto of ['{','null','[]','[1]', '[[[0],false]]','[[[0],1.25]]','[[[0],1000000001]]',
     '[[[1],1],[[1],2]]',json([[Array(65).fill(0),0]]),json([...limite,[[24],24]])]){
   assert.throws(()=>leerControles35(texto))
 }
});

function entorno(t){
 const dir=mkdtempSync(join(tmpdir(),'reverse-35-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const motor=operacionesLocales(dir,()=>{throw Error('No se debe exportar durante estas pruebas.')});
 const pruebas=[];
 return {dir,pruebas,ops:{test(item){pruebas.push(structuredClone(item.pruebas));return motor.test(item)}}}
}

test('El código real en JS y Python se contrasta con un oráculo independiente y comparte tarea',t=>{
 const {ops,pruebas,dir}=entorno(t),d=perfilFlujo35();
 const js=encargo('js suma los cuadrados de los pares');
 const py=encargo('python suma los cuadrados de los pares');
 const oraculo=x=>x.reduce((s,n)=>s+(n%2===0?n*n:0),0);
 const par=x=>[x,oraculo(x)];
 const a=par([14,-2,1,2]),b=par([33,12,9,-14]),c=par([44,42,45]);
 assert.equal(tareaCodigo35(js),tareaCodigo35(py));
 const salida=probarCodigo35(d,js,json([a,b]),ops,()=>t0);
 assert.match(salida,/JavaScript/);assert.equal(pruebas[0].length,3);
 assert.equal(d.puntos,1);assert.equal(d.vistos.length,2);
 const antes=structuredClone(d);
 const repetida=probarCodigo35(d,py,json([b,a]),ops,()=>t0+1);
 assert.match(repetida,/Python/);assert.deepEqual(d,antes);
 assert.equal(pruebas[1].length,6);
 probarCodigo35(d,py,json([a,c]),ops,()=>t0+2);
 assert.equal(d.puntos,3);assert.equal(d.racha,2);assert.equal(d.vistos.length,3);
 assert.equal(d.recientes.at(-1).casos,1);
 for(const lote of pruebas){
   assert.equal(new Set(lote.map(([x])=>json(x))).size,lote.length);
   for(const [x,y] of lote)assert.equal(y,oraculo(x))
 }
 assert.deepEqual(readdirSync(dir),[])
});

test('Una referencia de lista también se comprueba con los dos programas emitidos',t=>{
 const {ops,dir}=entorno(t),d=perfilFlujo35();
 const entradas=[[9,4,5,-8,5,4],[-2,13,9,19,9]];
 const controles=entradas.map(x=>[x,Array.from(new Set(x)).sort((a,b)=>a-b).slice(0,3)]);
 for(const idioma of ['python','js']){
   const item=encargo(idioma+' elimina duplicados, ordena y toma los primeros 3');
   const mensaje=probarCodigo35(d,item,json(controles),ops,()=>t0);
   assert.match(mensaje,/Ejecución real/)
 }
 assert.equal(d.logros,1);assert.equal(d.puntos,1);assert.deepEqual(readdirSync(dir),[])
});

test('Los ejemplos incluidos y las verificaciones internas no pagan. El foco expira durante una prueba',t=>{
 const {ops,pruebas}=entorno(t),d=perfilFlujo35();
 const item=encargo('js suma'),otra=encargo('js cuenta');
 probarCodigo35(d,item,json(item.pruebas.slice(0,2)),ops,()=>t0);
 assert.equal(d.logros,0);assert.equal(d.vistos.length,0);
 probarCodigo35(d,item,'[[[5,9],14]]',ops,()=>t0);
 const limite=t0+ventana(d),horas=[limite-1,limite];
 probarCodigo35(d,item,'[[[6,9],15]]',ops,()=>horas.shift());
 assert.equal(pruebas.at(-1).length,2);assert.equal(d.racha,1);assert.equal(d.puntos,2);
 assert.equal(d.vistos.length,2);
 probarCodigo35(d,otra,'[[[8,7],2]]',ops,()=>limite+1);
 assert.equal(pruebas.at(-1).length,2);assert.equal(d.racha,1);
 probarCodigo35(d,otra,'[[[3,2],2]]',ops,()=>limite+1+ventana(d));
 assert.equal(pruebas.at(-1).length,2);assert.equal(d.racha,1)
});

test('Sin referencia válida o con fallo del ejecutor la memoria no se altera',t=>{
 const {ops,dir,pruebas}=entorno(t),d=perfilFlujo35(),item=encargo('js suma');
 probarCodigo35(d,item,'[[[5,9],14]]',ops,()=>t0);
 const antes=structuredClone(d);
 for(const texto of ['[[[7,9],13]]','[[[5,9],14],[[7,9],30]]','[[[1000000000,1],5]]']){
   assert.match(probarCodigo35(d,item,texto,ops,()=>t0+1),/sin recompensa/i)
 }
 assert.equal(pruebas.length,1);
 assert.throws(()=>probarCodigo35(d,item,'[[2,2]]',ops,()=>t0+2));
 assert.throws(()=>probarCodigo35(d,null,'[[[4],4]]',ops,()=>t0+2));
 const falla={test(){throw Error('El proceso no respondió.')}};
 assert.throws(()=>probarCodigo35(d,item,'[[[2],2]]',falla,()=>t0+2),/no respondió/);
 // Ejecutor real con carpeta ausente. Nunca llega a emitir un programa.
 const sinCarpeta=operacionesLocales(join(dir,'ausente'),()=>{});
 assert.throws(()=>probarCodigo35(d,item,'[[[2],2]]',sinCarpeta,()=>t0+2),{code:'ENOENT'});
 assert.deepEqual(d,antes);assert.deepEqual(readdirSync(dir),[])
});

test('En la práctica solo paga la tanda perfecta y no se duplica al cambiar las opciones',()=>{
 const d=perfilFlujo35(),ronda=iniciar35(1753),casos=[];
 let r=ronda;
 for(let i=0;i<3;i++){
   casos.push(r.texto);
   const actual=r.texto.split('Simulación · Caso ').at(-1);
   const tiempos=[...actual.matchAll(/^(Sol|Luna) · ([-\d, ]+)/gm)].map(m=>{
     const xs=m[2].trim().split(', ').map(Number).sort((a,b)=>a-b);
     return [m[1],xs[Math.floor(xs.length/2)]]
   });
   const gana=i===2?'Falta aislar la causa.':tiempos.sort((a,b)=>a[1]-b[1])[0][0];
   const letra=actual.split('\n').find(line=>line.endsWith(') '+gana))[0];
   r=ronda.responder(letra);
   if(!r.final)assert.equal(puntosPractica35(d,r,casos,t0),'')
 }
 assert.ok(r.superado);
 assert.equal(puntosPractica35(d,{...r,aciertos:2,superado:false},casos,t0),'');
 assert.equal(d.puntos,0);
 puntosPractica35(d,r,casos,t0);
 assert.equal(d.puntos,1);assert.equal(d.vistos.length,3);
 const antes=structuredClone(d);
 const variantes=casos.map(s=>s.split('A) ')[0]+'A) otra opción');
 puntosPractica35(d,r,variantes,t0+1);assert.deepEqual(d,antes)
});
