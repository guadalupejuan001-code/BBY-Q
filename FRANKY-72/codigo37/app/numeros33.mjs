import {azar30} from './ejercicios30.mjs';
export function mezclar33(v,r){
 const s=v.slice();for(let i=s.length-1;i>0;i--){const j=r(i+1);[s[j],s[i]]=[s[i],s[j]]}return s
}
export function permutar33(filas,p){return filas.map(f=>p.map(i=>String(f[i])))}
export function numeros33(seed){
 const r=azar30(seed),fila=()=>Array.from({length:6},()=>200+r(50000));
 return {r,fila,p:mezclar33([0,1,2,3,4,5],r)}
}
