import {final33,nombresFinal33} from './final33.mjs';
import {numeros33,permutar33} from './numeros33.mjs';
import {decidir33,revisar33} from './apoyo33.mjs';
export const nuevas33=['reloj de fases','etiquetas de lotes','medición central','distancia circular','fases con salto variable','mezcla con período variable','extremos de tres canales','arcos de distintos radios','sin relación construida'];
export function conjunto33(j,seed){
 const {r,p,fila}=numeros33(seed);
 const m=[53,29,0,50000,149+r(802),199+r(993),0,30000+r(60000),0][j],k=[1,7,0,0,2+r(15),2+r(15),0,0,0][j],bajo=r(2);
 function lote(){
  return permutar33(Array.from({length:24},()=>{
   const f=fila(),[a,b,c]=f;
   if(j===0||j===4)f[4]=a*k%m;
   if(j===1||j===5)f[4]=(k*a+b)%m;
   if(j===2)f[4]=a+b+c-Math.min(a,b,c)-Math.max(a,b,c);
   if(j===6)f[4]=bajo?Math.min(a,b,c):Math.max(a,b,c);
   if(j===3||j===7){f[0]=r(m);f[1]=r(m);const t=Math.abs(f[0]-f[1]);f[4]=t<=m/2?t:m-t}
   return f
  }),p)
 }
 const referencia=lote(),ampliaciones=[lote(),lote(),lote()],sana=lote(),alterada=sana.map(x=>x.slice()),pos=r(24),c=p.indexOf(4);
 alterada[pos][c]=String(Number(alterada[pos][c])+1+r(30));
 return {referencia,ampliaciones,sana,observadas:j===8?[]:[alterada],espera:j===8?[]:[7]}
}
export function ampliar33(m,t){
 let muestra=t.referencia,p=decidir33(m,muestra),extra=0;
 while(!p.elegidas.length&&extra<(t.ampliaciones??[]).length){
  muestra=muestra.concat(t.ampliaciones[extra++]);p=decidir33(m,muestra)
 }
 return {...p,extra}
}
export function reto33(j,seed){
 if(j!==11)return final33(j,seed);
 return conjunto33(3,seed)
}
