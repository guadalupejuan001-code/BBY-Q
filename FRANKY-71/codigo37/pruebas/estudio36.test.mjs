import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync}from'node:fs';
import {win16} from '../app/windows16.mjs';
import {descubrir36,contrastar36,revisarWindows36,medirRegistro36,resumirTabla36} from '../app/estudio36.mjs';
const a=[[3,1,2],[5,3,2],[7,2,5],[8,6,2]],b=[[11,6,5],[15,7,8],[14,3,11]];
test('36 · Traspaso entre trazas con control de 49 filas temporalmente posteriores',()=>{
 const r=revisarWindows36();
 assert.equal(r.estado,'contrastada');assert.equal(r.antes.control.aciertos,50);
 assert.equal(r.transferencia.aciertos,1);assert.equal(r.transferencia.total,98);
 assert.equal(r.transferencia.fallo.diferencia,'896');assert.deepEqual(r.activasSoloEnSegunda,['wim']);
 assert.equal(r.revision.control.aciertos,49);assert.equal(r.vuelta.aciertos,99)
});
test('36 · El orden y el nombre de los contadores no tienen significado en la búsqueda',()=>{
 const c=win16.recorridos,keys=Object.keys(c['128'].frames[0]).filter(k=>!['steps','id','stage','ms'].includes(k)).reverse();
 const f=fs=>fs.map(({steps,id,stage,ms,...rest})=>({steps,id,stage,ms,...Object.fromEntries(keys.map((k,i)=>['v'+i,rest[k]]))}));
 const r=revisarWindows36(f(c['128'].frames),f(c['129'].frames));
 assert.equal(r.revision.control.aciertos,49);assert.deepEqual(r.extra,['v'+keys.indexOf('wim')])
});
test('36 · Si cambia el resultado en el control, se conserva la hipótesis refutada',()=>{
 const correcto=contrastar36(a,b),mal=structuredClone(b);mal[2][0]+=1;
 const r=contrastar36(a,mal);
 assert.deepEqual(r.modelo,correcto.modelo);assert.equal(r.control.estado,'refutada');assert.equal(r.control.fallo.fila,2)
});
test('36 · No se elige una solución mirando los resultados retenidos',()=>{
 const amb=a.map(r=>[...r,r[2]]);
 assert.equal(contrastar36(amb,null).modelo.estado,'ambigua');
 assert.throws(()=>contrastar36(a,a));assert.throws(()=>contrastar36(a,[b[0],b[1],b[0]]));
 assert.throws(()=>descubrir36([a[0],a[0],a[1],a[2]]));assert.equal(descubrir36(a.map(r=>[17,...r.slice(1)])).estado,'insuficiente')
});
test('36 · Aritmética exacta aunque el registro supere el rango seguro de Number',()=>{
 const x=[...a,...b].map(([t,v,w])=>[String((1n<<60n)+BigInt(t)),String((1n<<60n)+BigInt(v)),w]);
 const r=contrastar36(x.slice(0,4),x.slice(4));
 assert.equal(r.control.aciertos,3);
 assert.throws(()=>descubrir36(x.map(row=>row.map(Number))));
 x[6][0]=String(BigInt(x[6][0])+1n);assert.match(resumirTabla36(JSON.stringify({ajuste:x.slice(0,4),control:x.slice(4)})),/Diferencia de 1\./)
});
test('36 · 128 series sin nombres y con posiciones distintas',()=>{
 let s=7729;
 function rand(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s>>>12}
 for(let i=0;i<128;i++){
  const n=4+rand()%8,p=new Set();
  const num=2+rand()%Math.min(4,n-1);while(p.size<num)p.add(rand()%n);
  const t=Array.from({length:15},()=>{
   const v=Array.from({length:n},()=>rand()%10001);
   return [v.reduce((x,y,j)=>x+(p.has(j)?y:0),0),...v]
  });
  const r=contrastar36(t.slice(0,9),t.slice(9));
  assert.deepEqual(r.modelo.indices,[...p].sort((a,b)=>a-b).map(k=>k+1));assert.equal(r.control.aciertos,6)
 }
});
test('36 · Los dos tamaños se verifican con el mismo contenido y un recuento independiente',()=>{
 const d=JSON.parse(readFileSync(new URL('../app/datos/windows16.json',import.meta.url)));
 for(const r of medirRegistro36()){
  const xs=d.recorridos[r.id].frames;
  assert.equal(r.compacto,new TextEncoder().encode(xs.map(x=>JSON.stringify(x)+'\n').join('')).length);
  assert.equal(r.sangrado,new TextEncoder().encode(xs.map(x=>JSON.stringify(x,null,2)+'\n').join('')).length);
  assert.ok(r.igual&&r.compacto<r.sangrado)
 }
});
test('36 · Si la nueva traza cambia después del ajuste, se rechaza la conclusión',()=>{
 const f=structuredClone(win16.recorridos['129'].frames);f.at(-1).steps++;
 const r=revisarWindows36(win16.recorridos['128'].frames,f);
 assert.equal(r.estado,'revisión inconclusa');assert.equal(r.revision.control.aciertos,48)
})

