import test from 'node:test';
import assert from 'node:assert/strict';
import {descubrir41} from '../app/descubrir41.mjs';
import {medir41} from '../app/instrumento41.mjs';

function ruido(n,m,semilla=347){
 let s=semilla;
 function valor(){s^=s<<13;s^=s>>>17;s^=s<<5;return s%997}
 return Array.from({length:n},()=>Array.from({length:m},valor))
}

function canales(a){
 if(a[0]==='c')return [a[1]];
 return a.slice(1).filter(Array.isArray).flatMap(canales)
}

function auditar(X,r){
 const n=X.length,seleccion=Math.floor(3*n/5),examen=Math.floor(4*n/5);
 assert.deepEqual(r.cortes,{seleccion,examen});
 assert.equal(r.tareas,2*X[0].length);
 assert.equal(r.detalle.length,r.tareas);
 assert.equal(r.tareas,r.aceptadas.length+r.rechazadas);
 assert.equal(r.probadas,r.detalle.reduce((s,t)=>s+t.probadas,0));
 assert.equal(r.seleccionadas,r.detalle.filter(t=>t.examen).length);
 assert.deepEqual(JSON.parse(JSON.stringify(r)),r);
 const ids=new Set();
 for(const t of r.detalle){
  const clave=t.modo+','+t.objetivo;
  assert.ok(!ids.has(clave));
  ids.add(clave);
  if(!t.a)continue;
  assert.ok(t.ancho>=1&&t.ancho<=256);
  if(t.modo==='reconstruir')assert.ok(!canales(t.a).includes(t.objetivo));
  else assert.equal(t.modo,'predecir');
 }
 for(const p of r.aceptadas){
  const {a,ancho,objetivo:j,modo}=p;
  const media=Math.trunc(X.slice(0,seleccion).reduce((s,f)=>s+f[j],0)/seleccion)||0;
  let aciertos=0,persistencia=0,promedio=0;
  for(let t=examen;t<n;t++){
   const fin=modo==='predecir'?t:t+1;
   const ventana=X.slice(fin-ancho,fin);
   const y=X[t][j];
   aciertos+=+(medir41(a,ventana)===y);
   persistencia+=+(X[t-1][j]===y);
   promedio+=+(media===y)
  }
  assert.equal(p.controles,n-examen);
  assert.equal(p.seleccion.controles,examen-seleccion);
  assert.deepEqual([p.media,p.aciertos,p.persistencia,p.promedio],[media,aciertos,persistencia,promedio]);
  assert.equal(p.base,Math.max(persistencia,promedio));
  assert.ok(p.aciertos>p.base)
 }
}

test('genera preguntas para todos los canales y reconstruye una suma sin usar su destino',()=>{
 const X=ruido(113,2).map(([x,y])=>Object.freeze([x,x+y,y]));
 const r=descubrir41(Object.freeze(X),{flow:false});
 auditar(X,r);
 const p=r.aceptadas.find(t=>t.modo==='reconstruir'&&t.objetivo===1);
 assert.ok(p);
 assert.equal(p.aciertos,p.controles);
 assert.deepEqual(canales(p.a).sort(),[0,2]);
 assert.ok(!r.aceptadas.some(t=>t.modo==='predecir'))
});

test('Aprende pesos y retardos distintos con y sin Flow sin observar la fila futura',()=>{
 const X=ruido(151,2);
 for(let i=0;i<X.length;i++)X[i].push(2*(X[i-2]?.[0]??0)-3*(X[i-4]?.[1]??0)+13);
 const base=descubrir41(X,{flow:false}),ampliado=descubrir41(X,{flow:true});
 for(const r of [base,ampliado]){
  auditar(X,r);
  const p=r.aceptadas.find(t=>t.modo==='predecir'&&t.objetivo===2);
  assert.ok(p);
  assert.equal(p.aciertos,p.controles);
  assert.ok(p.ancho>=4);
  assert.deepEqual(canales(p.a).sort(),[0,1])
 }
 assert.ok(ampliado.probadas>base.probadas)
});

test('predice la suma de las cuatro lecturas anteriores con historia a ambos lados del corte',()=>{
 const X=ruido(80,1);
 for(let i=0;i<X.length;i++)X[i].push(X.slice(Math.max(0,i-4),i).reduce((s,f)=>s+f[0],0));
 const r=descubrir41(X,{flow:false});
 auditar(X,r);
 const p=r.aceptadas.find(t=>t.modo==='predecir'&&t.objetivo===1);
 assert.ok(p);
 assert.equal(p.ancho,4);
 assert.equal(p.aciertos,16)
});

test('compone la diferencia consecutiva de un sensor con otro y trunca las medias hacia cero',()=>{
 const X=ruido(119,2);
 for(let i=0;i<X.length;i++){
  const u=X[i-1]?.[0]??0,v=X[i-2]?.[0]??0,w=X[i-1]?.[1]??0;
  X[i].push(u-v+w,Math.trunc((v+w)/2))
 }
 for(const flow of [false,true]){
  const r=descubrir41(X,{flow});
  auditar(X,r);
  for(const objetivo of [2,3]){
   const p=r.aceptadas.find(t=>t.modo==='predecir'&&t.objetivo===objetivo);
   assert.ok(p);
   assert.equal(p.aciertos,p.controles)
  }
 }
});

test('un cambio solo en el examen no cambia la selección ni desencadena otra búsqueda',()=>{
 const X=ruido(120,2).map(([x,y])=>[x,y,x+y]);
 const Y=X.map(([x,y,z],i)=>[x,y,i>=96?x-y:z]);
 const antes=descubrir41(X),despues=descubrir41(Y);
 auditar(X,antes);
 auditar(Y,despues);
 const plan=r=>r.detalle.map(({motivo,examen,...resto})=>resto);
 assert.deepEqual(plan(antes),plan(despues));
 assert.ok(antes.aceptadas.length>0);
 assert.equal(antes.seleccionadas,despues.seleccionadas);
 assert.equal(despues.aceptadas.length,0);
 assert.equal(despues.detalle.find(t=>t.modo==='reconstruir'&&t.objetivo===2).motivo,'ruptura')
});

test('si la relación falla en selección, el examen no puede rescatarla',()=>{
 const X=ruido(160,2).map(([x,y],i)=>[x,y,i>=96&&i<128?x-y:x+y]);
 const r=descubrir41(X,{flow:false});
 auditar(X,r);
 assert.equal(r.seleccionadas,0);
 assert.equal(r.aceptadas.length,0);
 assert.ok(r.detalle.some(t=>t.motivo==='ruptura'))
});

test('tres fallos finales consecutivos tras una selección perfecta revelan una posible ruptura tardía',()=>{
 const X=ruido(160,2).map(([x,y],i)=>[x,y,x+y+(i>=157?1:0)]);
 const r=descubrir41(X,{flow:false});
 auditar(X,r);
 const t=r.detalle.find(p=>p.modo==='reconstruir'&&p.objetivo===2);
 assert.equal(t.seleccion.precision,1);
 assert.ok(t.examen.precision>.90);
 assert.equal(t.examen.fallosFinales,3);
 assert.equal(t.motivo,'ruptura');
 assert.equal(r.aceptadas.length,0)
});

test('se abstiene ante copias, desplazamientos idénticos y constantes',()=>{
 const X=ruido(100,1);
 for(let i=0;i<X.length;i++)X[i].push(X[i][0],X[i-2]?.[0]??0,7);
 const r=descubrir41(X);
 auditar(X,r);
 assert.equal(r.aceptadas.length,0);
 assert.equal(r.detalle.find(t=>t.modo==='predecir'&&t.objetivo===2).motivo,'copia');
 assert.equal(r.detalle.find(t=>t.modo==='reconstruir'&&t.objetivo===1).motivo,'copia');
 assert.ok(r.detalle.filter(t=>t.objetivo===3).every(t=>t.motivo==='constante'))
});

test('no promueve regularidades accidentales del ruido, incluso binario',()=>{
 for(const X of [ruido(120,3),ruido(100,3,193).map(f=>f.map(v=>v&1))]){
  const r=descubrir41(X);
  auditar(X,r);
  assert.ok(r.probadas>0);
  assert.deepEqual(r.aceptadas,[])
 }
});

test('admite los límites de tamaño y rechaza matrices dispersas, irregulares o fuera de dominio',()=>{
 const max=Array.from({length:4096},()=>Array.from({length:12},(_,i)=>i%2?-1000000:1000000));
 const r=descubrir41(max);
 assert.equal(r.tareas,24);
 assert.equal(r.aceptadas.length,0);
 const X=ruido(80,2);
 for(const f of [null,[1],[0,1,2],Array(2),[0,'1'],[Infinity,0],[-1000001,0],[1.5,0]]){
  assert.throws(()=>descubrir41([f,...X.slice(1)]),TypeError)
 }
 for(const m of [null,[],Array(80),X.slice(1),[...max,max[0]],ruido(80,1),ruido(80,13)])
  assert.throws(()=>descubrir41(m),TypeError);
 assert.throws(()=>descubrir41(X,{flow:'sí'}),TypeError)
});
