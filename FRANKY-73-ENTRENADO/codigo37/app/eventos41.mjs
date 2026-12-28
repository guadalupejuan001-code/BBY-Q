import {calcularEnlace42,nombreEnlace42,codigoEnlace42} from './vocabulario42.mjs'
// Segunda gramática para registros de eventos. Los índices, pesos, orden de
// desempate y reducción se eligen por consistencia con los pares observados.
import {matriz41,medir41,exportar41,forma41} from './instrumento41.mjs';
import {muestra41} from './fabricar41.mjs';
const resumenes=['alto','bajo','ultimo','rango','suma','positivos','negativos','energia'];
export function normal41(a){
 if(!a||a.tipo!=='barrido'||![a.i,a.j].every(i=>Number.isInteger(i)&&i>=0&&i<16)||a.i>=a.j||
  ![a.u,a.v].every(v=>[1,-1].includes(v))||![0,1,-1].includes(a.orden)||!resumenes.includes(a.op))throw Error('Programa de eventos inválido.');
 const {tipo,i,j,u,v,orden,op}=a;
 return {tipo,i,j,u,v,orden,op}
}
function barrer(a,x){
 if(x[0].length<=a.j)throw Error('Faltan canales de eventos.');
 const e=[];
 for(const f of x)e.push([f[a.i],0,a.u],[f[a.j],1,a.v]);
 e.sort((p,q)=>p[0]-q[0]||a.orden*(p[1]-q[1]));
 let estado=0,alto=-Infinity,bajo=Infinity,suma=0,positivos=0,negativos=0,energia=0;
 for(let k=0;k<e.length;k++){
  estado+=e[k][2];
  if(!a.orden&&e[k+1]?.[0]===e[k][0])continue;
  alto=Math.max(alto,estado);bajo=Math.min(bajo,estado);
  suma+=estado;positivos+=+(estado>0);negativos+=+(estado<0);energia+=estado*estado
 }
 return {alto,bajo,ultimo:estado,rango:alto-bajo,suma,positivos,negativos,energia}
}
export function eventos41(ajuste){
 const pares=muestra41(ajuste),n=pares[0][0][0].length,lista=[];
 let examinados=0;
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(const orden of [0,1,-1])for(const u of [1,-1])for(const v of [-1,1]){
  const t={tipo:'barrido',i,j,u,v,orden};let ops=resumenes;
  examinados+=ops.length;
  for(const [x,y] of pares){
   const r=barrer(t,x);
   ops=ops.filter(op=>r[op]===y);
   if(!ops.length)break
  }
  for(const op of ops)lista.push({...t,op})
 }
 return {examinados,lista}
}
export function aplicar41(a,x){if(a?.tipo==='scan42')return calcularEnlace42(a,x);return Array.isArray(a)?medir41(a,x):barrer(normal41(a),matriz41(x))[a.op]}
export function explicar41(a){
 if(a?.tipo==='scan42')return nombreEnlace42(a)
 if(Array.isArray(a))return forma41(a);
 a=normal41(a);
 return a.op+' del acumulado por tiempo, C'+(a.i+1)+' × '+a.u+' y C'+(a.j+1)+' × '+a.v+', '+(a.orden===0?'empates simultáneos':'primero C'+(1+(a.orden===1?a.i:a.j)))
}
export function fuente41(a){
 if(a?.tipo==='scan42')return codigoEnlace42(a)
 if(Array.isArray(a))return exportar41(a);
 a=normal41(a);
 return 'function instrumento41(x){\n"use strict"\n'+matriz41.toString()+'\n'+barrer.toString()+'\nreturn barrer('+JSON.stringify(a)+',matriz41(x)).'+a.op+'\n}'
}
