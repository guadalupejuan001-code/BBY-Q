import {atributos29,rasgos29} from './formula29.mjs';
import {azar30} from './ejercicios30.mjs';
import {marco31,medir31,juegos31} from './juegos31.mjs';
import {claves32,tecnicas32} from './estrategia32.mjs';
import {clave31} from './memoria31.mjs';
// Referencia independiente para los 24 atributos de listas que utiliza REVERSE al deducir fórmulas.
function referencia(x){
 const total=ys=>Number(ys.reduce((u,t)=>u+BigInt(t),0n)),n=x.length;
 const unicos=x.filter((v,i)=>x.indexOf(v)===i);
 const frecuentes=unicos.map(v=>[v,x.filter(t=>t===v).length]).sort((a,b)=>b[1]-a[1]);
 const dif=x.slice(1).map((t,i)=>t-x[i]),contar=(ys,signo)=>ys.filter(v=>Math.sign(v)===signo).length;
 const bajo=n?Math.min(...x):0,alto=n?Math.max(...x):0;
 const bloques=[];
 for(const v of x){if(!bloques.length||bloques.at(-1)[0]!==v)bloques.push([]);bloques.at(-1).push(v)}
 const mediana=n?[...x].sort((a,b)=>b-a)[Math.floor(n/2)]:0;
 return [x[0]??0,x.at(-1)??0,n,bajo,alto,total(x),unicos.length,x.filter(v=>!(v&1)).length,contar(x,1),contar(x,-1),
  frecuentes[0]?.[0]??0,mediana,total(x.map(t=>t*t)),total(dif.map(t=>Math.abs(t))),Math.max(0,bloques.length-1),Math.max(0,...bloques.map(a=>a.length)),
  total(x.map((t,i)=>t*(i+1))),alto-bajo,contar(dif,1),contar(dif,-1),total(x.filter((_,i)=>!(i%2)))-total(x.filter((_,i)=>i%2)),
  total(x.slice(1).map((v,i)=>v*x[i])),n-unicos.length,contar(x,0)]
}
export function aritmetica32(seed,n=256){
 if(!Number.isInteger(n)||n<1||n>4096)throw Error('Tamaño de práctica incorrecto.');
 const r=azar30(seed),limites=[-512,-511,-1,0,1,511,512];
 const casos=[[],[0],[-512,512],[5,4,4,5],[2,1,2,1],Array(64).fill(0),Array(64).fill(-512),Array(64).fill(512)];
 let diferencias=0,ejemplo=null;
 for(let i=0;i<n;i++){
  const a=limites[r(limites.length)],b=limites[r(limites.length)],longitud=i%9===0?64:r(65);
  const x=casos[i]??Array.from({length:longitud},(_,p)=>[r(1025)-512,limites[r(7)],p%2?a:b,p%8<5?a:p-32,Math.min(512,a+p),b][i%6]);
  const debe=referencia(x),da=rasgos29(x);
  for(const [k,t]of debe.entries())if(t!==da[k]){diferencias++;ejemplo??={atributo:atributos29[k],x,debe:t,da:da[k]}}
 }
 return {seed,listas:n,comparaciones:n*24,diferencias,ejemplo}
}
export function consistencia32(datos){
 const visitados=new Set();let total=0,fallos=0,ejemplos=0;
 for(const {j} of juegos31){
  const lista=datos.plan[j],esperados=tecnicas32(j);
  if(lista.length!==esperados.length||!esperados.every(m=>lista.some(f=>f.m===m&&Number.isFinite(f.valor)&&f.valor>=0&&f.valor<=1)))fallos++;
  for(let i=0;i<512;i++){
   const e=marco31(j,i),k=clave31(e);
   if(visitados.has(k))continue;
   visitados.add(k);
   const xs=claves32(e,datos,[]);ejemplos+=xs.length;
   for(const x of xs){const z=medir31(e,0,x);total++;fallos+=+z.fallo}
   for(let v=1;v<=(datos.consolidada?9:5);v++){total++;if(!xs.some(x=>medir31(e,v,x).fallo))fallos++}
   if(![0,1,2,8].includes(j))break
  }
 }
 if(visitados.size!==39||Object.keys(datos.casos).length!==39)fallos++;
 return {total,fallos,ejemplos,grupos:visitados.size}
}
export function resumenSalud32(datos,seed=32){
 const a=aritmetica32(seed),b=consistencia32(datos);
 return 'Motor de deducción · '+a.listas+' listas, '+a.comparaciones+' comparaciones y '+a.diferencias+' discrepancias.\nMemoria de pruebas · '+b.ejemplos+' ejemplos en '+b.grupos+' grupos. '+b.fallos+' comprobaciones fallidas.'+
 (b.fallos||a.diferencias?'\nHay diferencias. Se necesita revisión.':'\nSin diferencias en esta muestra. El resultado solo cubre estos cálculos y ejemplos.')
}

