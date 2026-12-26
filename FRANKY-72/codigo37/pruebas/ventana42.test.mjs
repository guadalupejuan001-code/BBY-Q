import test from 'node:test';
import assert from 'node:assert/strict';
import {foco35,ritmo37,ventana42,verFlujo35,perfilFlujo35,cortar35,cambiarPlazo35} from '../app/flujo35.mjs';
import {cargar37,franky37} from '../app/franky37.mjs';

const inicio=1_800_000_000_000,min=60000;
const reposo={intensidad:0,capacidad:6,exploraciones:1,combinar:true,refuerzo:false};
const sinPlazo={plazoMs:0,refuerzoMs:0};
// Estado mínimo del planificador en los ensayos de reloj. Las pruebas del
// cuaderno, más abajo, usan perfiles completos con comprobaciones reales.
const datos=(n,minutos=180)=>({minutos,ultima:inicio,tarea:'idea/1',racha:n,continuidad:n});

test('Conserva la intensidad inicial, el primer logro lineal y los máximos del motor',()=>{
 for(const n of [1,2,3,4,8,9,12,144,8192]){
  const d=datos(n),r=ritmo37(d,inicio);
  assert.equal(r.intensidad,n/(1+n));
  assert.equal(r.capacidad,6+Math.min(18,2*n));
  assert.equal(r.exploraciones,1+Math.floor(4*n/(1+n)));
  assert.equal(r.refuerzo,n>=3);
  assert.equal(foco35(d,inicio).atencion,r.intensidad);
  assert.deepEqual(ritmo37(d,inicio+180*min),reposo);
  assert.deepEqual(ventana42(d,inicio+180*min),sinPlazo)
 }
 assert.equal(ritmo37(datos(1),inicio+90*min).intensidad,.25);
 assert.equal(ventana42(datos(2),inicio).refuerzoMs,0);
 assert(ritmo37(datos(12),inicio+120*min).refuerzo);
 assert(ritmo37(datos(12),inicio+120*min).capacidad>12)
});

test('El plazo de refuerzo alto medido termina antes que la racha y crece con la evidencia',()=>{
 let previa=0;
 for(const n of [3,4,5,8,9,12,16,24,100,8192]){
  const d=datos(n),{refuerzoMs,plazoMs}=ventana42(d,inicio);
  const antes=180*min*(1-.7*(n+1)/n);
  assert(refuerzoMs>antes&&refuerzoMs>previa&&refuerzoMs<plazoMs);
  assert.equal(plazoMs,180*min);
  assert(ritmo37(d,inicio+refuerzoMs-1).refuerzo);
  assert(!ritmo37(d,inicio+refuerzoMs).refuerzo);
  assert.equal(foco35(d,inicio+refuerzoMs).racha,n);
  previa=refuerzoMs
 }
 assert.equal(ventana42(datos(3),inicio).refuerzoMs,3517798)
});

test('Fuzzing reproducible de 4096 plazos, rachas y lecturas del reloj',()=>{
 let semilla=420719;
 const rnd=n=>{semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return Math.floor(n*semilla/4294967296)};
 for(let i=0;i<4096;i++){
  const n=1+rnd(i%2?8192:24),d=datos(n,1+rnd(1440)),plazo=d.minutos*min;
  d.racha=1+rnd(n);
  const ahora=inicio+rnd(plazo),t=ahora-inicio;
  const a=ritmo37(d,ahora),b=ritmo37(d,ahora+1);
  const v=ventana42(d,ahora),corte=ventana42(d,inicio).refuerzoMs;
  assert.equal(v.refuerzoMs,Math.max(0,corte-t));
  assert.equal(v.plazoMs,plazo-t);
  assert(a.combinar&&b.combinar);
  assert.equal(a.refuerzo,v.refuerzoMs>0);
  assert.equal(foco35(d,ahora).restan,plazo-t);
  assert(a.capacidad>=6&&a.capacidad<=24);
  assert(a.exploraciones>=1&&a.exploraciones<=4);
  assert(a.intensidad>=n/(n+1)*(1-t/plazo));
  assert(a.intensidad>=b.intensidad&&a.capacidad>=b.capacidad&&a.exploraciones>=b.exploraciones);
  assert(foco35(d,ahora).atencion>=foco35(d,ahora+1).atencion);
  assert.deepEqual(ventana42(d,inicio-1),sinPlazo);
  assert.deepEqual(ritmo37(d,inicio+plazo),reposo)
 }
});

test('Reloj inválido, pausa y cambios de ventana no aportan ni consumen evidencia',()=>{
 const d=datos(12);
 for(const ahora of [NaN,Infinity,-1,inicio-1,inicio+.5]){
  assert.deepEqual(ritmo37(d,ahora),reposo);
  assert.deepEqual(ventana42(d,ahora),sinPlazo)
 }
 for(const minutos of [1,180,360,1440]){
  const p=datos(12,minutos);
  assert(ritmo37(p,inicio+minutos*min/2).refuerzo);
  assert.equal(ventana42(p,inicio).plazoMs,minutos*min);
  assert.deepEqual(ritmo37(p,inicio+minutos*min),reposo);
  cortar35(p);
  assert.deepEqual(ritmo37(p,inicio),reposo);
  assert.deepEqual(ventana42(p,inicio),sinPlazo)
 }
});

function preparar(){
 const p=cargar37({topics:{paused:false},tasks:{}}),filas=[[2,5,7],[4,1,3],[7,3,9],[3,4,2],[9,8,4],[1,6,11],[4,9,6]];
 let t=inicio,fallar=false;
 const ia=franky37({reloj:()=>t});
 const q=s=>ia.turno(s,p,{},()=>{if(fallar)throw Error('Disco lleno')});
 function tabla(i,fn,alterar=false){
  const x=filas.map(([a,b,c])=>[fn(a+30*i,b,c),a+30*i,b,c]);
  if(alterar)x[5][0]++;
  return q('/tabla '+JSON.stringify({ajuste:x.slice(0,4),control:x.slice(4)}))
 }
 const ancho=(a,b)=>a+b,alto=(a,b,c)=>b+c;
 for(const [i,fn] of [ancho,alto,ancho].entries()){
  q('/idea Estudio '+i);
  assert.match(tabla(i,fn),/verificada/)
 }
 assert.equal(p.flujo35.logros,3);
 return {p,q,tiempo:dt=>t=inicio+dt,repetir:()=>tabla(2,ancho),disco:()=>fallar=true,
  area:alterar=>tabla(3,(a,b,c)=>(a+b)*(b+c),alterar)}
}

test('El cuaderno combina a un milisegundo del corte y en el corte exacto',()=>{
 const x=preparar(),y=preparar(),fin=ventana42(x.p.flujo35,inicio).refuerzoMs;
 assert(fin>58*min);
 x.tiempo(fin-1);y.tiempo(fin);
 for(const e of [x,y])e.q('/idea Estimar el área');
 assert.match(x.area(),/origen composición .*3\/3 controles/);
 assert.match(y.area(),/origen composición .*3\/3 controles/);
 assert.equal(x.p.flujo35.logros,4);assert.equal(y.p.flujo35.logros,4);
 assert.equal(x.p.flujo35.ultima,inicio+fin-1);assert.equal(y.p.flujo35.ultima,inicio+fin)
});

test('Refutación, repetición, consulta y fallo de escritura no prolongan el Flow',()=>{
 const x=preparar(),d=perfilFlujo35(x.p.flujo35);
 assert.match(x.q('/flujo'),/58 min 38 s restantes/);
 x.tiempo(45*min);assert.match(x.repetir(),/repetida/);
 assert.deepEqual(x.p.flujo35,d);
 x.q('/idea Calcular superficie');
 const antes=structuredClone(x.p);
 x.disco();assert.throws(()=>x.area(),/Disco lleno/);assert.deepEqual(x.p,antes);
 const y=preparar();y.tiempo(45*min);y.q('/idea Calcular superficie');
 assert.match(y.area(true),/Falló el control/);assert.deepEqual(y.p.flujo35,d);
 const perfil=perfilFlujo35(d);
 cambiarPlazo35(perfil,360);
 assert.deepEqual(ventana42(perfil,inicio),sinPlazo);
 assert.equal(perfil.puntos,d.puntos);assert.deepEqual(perfil.vistos,d.vistos);
 assert.match(verFlujo35(perfil,inicio),/0 min 0 s restantes/)
});
