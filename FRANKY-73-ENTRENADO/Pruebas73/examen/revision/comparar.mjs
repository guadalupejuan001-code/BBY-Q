import {readFileSync,writeFileSync} from 'node:fs';
import {casos} from './historias.mjs';
import {evaluar} from './evaluar.mjs';
const ruta=f=>new URL(f,import.meta.url);
const lee=v=>JSON.parse(readFileSync(ruta(v+'.json'),'utf8'));
const guarda=(f,obj)=>writeFileSync(ruta(f+'.json'),JSON.stringify(obj,null,2)+'\n');
const A=lee('A'), B=lee('B');
const filas=casos.map((c,i)=>({id:i+1,grupo:c.grupo,tipo:c.tipo,A:evaluar(c,A[i].at(-1)),B:evaluar(c,B[i].at(-1))}));
for(const [v,res] of Object.entries({A,B}))guarda('fallos-'+v,filas.filter(f=>!f[v]).map(f=>({id:f.id,...casos[f.id-1],respuesta:res[f.id-1].at(-1)})));
function contar(f){
 const n=cb=>f.filter(cb).length;
 const A=n(x=>x.A),B=n(x=>x.B);
 return {n:f.length,A,B,diferencia:B-A,ambas:n(x=>x.A&&x.B),soloA:n(x=>x.A&&!x.B),soloB:n(x=>x.B&&!x.A),ninguna:n(x=>!x.A&&!x.B)}
}
const resumen=Object.fromEntries(['total','D','R','C','I',...new Set(casos.map(c=>c.grupo))].map(k=>[k,contar(filas.filter(f=>k==='total'||k===f.grupo||k===f.tipo))]));
guarda('comparacion',{resumen,filas});
console.table(resumen);
