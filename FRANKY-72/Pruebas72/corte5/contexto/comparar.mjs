import {readFileSync, writeFileSync} from 'node:fs';
import {deepStrictEqual} from 'node:assert';
import {generar,casos} from './historias.mjs';
import {puntuar} from './oraculo.mjs';
const cargar = v => JSON.parse(readFileSync(new URL('salidas-'+v+'.json',import.meta.url),'utf8'));
const A=cargar('A'), B=cargar('B');
for (const lote of [A,B]){
  deepStrictEqual(lote.map(({id,forma,turnos})=>({id,forma,turnos})),generar());
  for (const h of lote) deepStrictEqual([h.acierto,h.motivo],puntuar(h,h.respuestas.at(-1)));
}
const pares = A.map(({id,forma,acierto},i)=>({id,forma,A:+acierto,B:+B[i].acierto,delta:+B[i].acierto-acierto}));
const trios = casos.map(([id])=>{
  const fila=pares.filter(p=>p.id===id);
  const a=fila.every(h=>h.A),b=fila.every(h=>h.B);
  return {id,formasA:fila.map(h=>h.A).join(''),formasB:fila.map(h=>h.B).join(''),A:+a,B:+b,delta:+b-a};
});
function resumen(nombre,filas){
  const contar = f=>filas.filter(f).length;
  return {nombre,n:filas.length,A:contar(p=>p.A),B:contar(p=>p.B),ganadas:contar(p=>p.delta===1),perdidas:contar(p=>p.delta===-1),ambas:contar(p=>p.A&&p.B),ninguna:contar(p=>!p.A&&!p.B)};
}
const recuentos=[resumen('historias',pares),...['a','b','i'].map(f=>resumen(f,pares.filter(p=>p.forma===f))),resumen('contestables',pares.filter(p=>p.forma!=='i')),resumen('dobletes',trios.map(t=>{const A=+t.formasA.startsWith('11'),B=+t.formasB.startsWith('11');return {A,B,delta:B-A}})),resumen('tríos',trios)];
for (const [nombre,datos] of [['comparacion',pares],['trios',trios],['resumen',recuentos]])
  writeFileSync(new URL(nombre+'.tsv',import.meta.url),[Object.keys(datos[0]),...datos.map(Object.values)].map(r=>r.join('\t')).join('\n')+'\n');
console.table(recuentos);
