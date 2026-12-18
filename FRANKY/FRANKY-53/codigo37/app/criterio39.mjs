// Solo evidencia de lotes con examen íntegramente nuevo. Una refutación
// impide el atajo, no invalida una fórmula para cualquier otra tarea.
import {huella} from './registro37.mjs';
export const metodos39=['memoria','cuaderno','directo','componer','inducir','transferir'];
const correcto=ok=>{if(!ok)throw Error('Historial de métodos incompatible. Se conserva el perfil anterior.')};
export function leerCriterio39(c={metodos:{},alertas:[],revisiones:0}){
 const objeto=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const cantidad=x=>Number.isSafeInteger(x)&&x>=0&&x<=16384;
 correcto(objeto(c)&&Object.keys(c).length===3&&objeto(c.metodos)&&cantidad(c.revisiones));
 const metodos={};
 let total=0,fallos=0;
 for(const [m,d] of Object.entries(c.metodos)){
  correcto(metodos39.includes(m)&&objeto(d)&&Object.keys(d).length===2&&cantidad(d.aciertos)&&cantidad(d.fallos));
  total+=d.aciertos+d.fallos;fallos+=d.fallos;
  metodos[m]={aciertos:d.aciertos,fallos:d.fallos}
 }
 correcto(total<=16384&&c.revisiones<=total&&Array.isArray(c.alertas)&&c.alertas.length<=Math.min(64,fallos)&&
  new Set(c.alertas).size===c.alertas.length&&c.alertas.every(k=>typeof k==='string'&&/^[0-9a-f]{32}$/.test(k)));
 return {metodos,alertas:c.alertas.slice(),revisiones:c.revisiones}
}
export const bajoRevision39=(c,a)=>!!c?.alertas.includes(huella(a));
export function observar39(c,metodo,a,ok,revisada){
 const d=c.metodos[metodo]??={aciertos:0,fallos:0};
 d[ok?'aciertos':'fallos']++;
 if(revisada)c.revisiones++;
 const k=huella(a);
 c.alertas=c.alertas.filter(x=>x!==k);
 if(!ok)c.alertas.unshift(k);
 c.alertas.length=Math.min(64,c.alertas.length)
}
