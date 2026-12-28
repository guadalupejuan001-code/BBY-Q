import {juegos31,marco31,medir31} from './juegos31.mjs';
import {azar30} from './ejercicios30.mjs';
import {ensayo31,elegir31} from './practica31.mjs';
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const decisiones={
 incompleto:['indeterminada','Faltan observaciones. Pide una segunda medición antes de concluir.'],
 integridad:['alta','El registro y su copia no coinciden. Conserva ambos por separado y pide revisión.'],
 referencia:['indeterminada','También falló el control. Aparta esta comparación y revisa la referencia.'],
 inestable:['indeterminada','La diferencia no se repitió igual. Conserva las dos lecturas y pide repetición independiente.'],
 limitado:['sin señal','No apareció una diferencia en esta muestra. Quedan otras entradas por explorar.'],
 confirmado:['media','Separé el ejemplo y reproduje la diferencia. Revisa el caso reducido antes de decidir.'],
 perdida:['alta','La diferencia afecta al estado que se esperaba recuperar. Revisa la copia y ambas salidas.'],
 exceso:['alta','Se rebasó el presupuesto de movimientos. Revisa los recuentos antes de ampliar el ensayo.']
};
export function decidir31(x){
 function informe(codigo){
  const [prioridad,accion]=decisiones[codigo],confirmado=['confirmado','perdida','exceso'].includes(codigo);
  return {codigo,prioridad,accion,confirmado,revision:codigo!=='limitado',automatico:false}
 }
 if(!x||!['datos','cálculo','tiempo','orden','recursos','integridad','estado','decisión'].includes(x.impacto)||['copia','control','repetible','desvio'].some(k=>typeof x[k]!=='boolean'))return informe('incompleto');
 if(!x.copia)return informe('integridad');
 if(!x.control)return informe('referencia');
 if(!x.repetible)return informe('inestable');
 if(!x.desvio)return informe('limitado');
 return informe(x.impacto==='integridad'?'perdida':x.impacto==='recursos'?'exceso':'confirmado')
}
// Reducción y contraste de una sola intervención sobre la mesa de fichas.
// Se evita clasificar como causa raíz una correlación observada en una secuencia.
function reducir(e,v,x){
 let y=x.slice(),pruebas=0,contraste=null;
 const pasos=[y];let completo=false;
 while(pruebas<96){
  let cambio=false;contraste=null;
  const opciones=[];
  if(y.length>e.min)for(let i=0;i<y.length;i++)opciones.push([y.filter((_,t)=>t!==i),'quitar la posición '+(i+1)]);
  for(const [i,t]of y.entries())for(const n of new Set([0,1,Math.floor(t/2),t-1])){
   if(n>=0&&n<t)opciones.push([y.map((z,b)=>b===i?n:z),'cambiar la posición '+(i+1)+' de '+t+' a '+n])
  }
  for(const [z,operacion] of opciones){
   if(pruebas>=96)break;
   const m=medir31(e,v,z);pruebas++;
   if(m.fallo){y=z;pasos.push(y);cambio=true;break}
   if(!contraste)contraste={x:z,operacion,debe:m.debe,da:m.da}
  }
  if(!cambio){completo=pruebas<96;break}
 }
 if(!contraste)for(let i=0;i<y.length&&pruebas<96;i++){
  const z=y.slice();z[i]=(z[i]+1)%e.base;
  const m=medir31(e,v,z);pruebas++;
  if(!m.fallo){contraste={x:z,operacion:'variar la posición '+(i+1),debe:m.debe,da:m.da};break}
 }
 return {y,pruebas,pasos,contraste,completo}
}
export function analizar31(r,v){
 const {j,seed,caso}=r,e=marco31(j,seed),impacto=juegos31[j].impacto;
 const x=caso?.x??r.pasos.at(-1)?.x;
 if(!x)return {decision:decidir31(null)};
 const registro=caso?.o??medir31(e,v,x);
 const copia=JSON.parse(JSON.stringify(x));
 const original=medir31(e,v,copia);
 const reducida=r.hallado?reducir(e,v,copia):{y:copia,pruebas:0,pasos:[copia],contraste:null,completo:false};
 const c=medir31(e,v,reducida.y);
 const replica=medir31(marco31(j,seed),v,reducida.y.slice());
 const control=medir31(marco31(j,seed),0,reducida.y.slice());
 const protocolo={impacto,copia:igual(x,copia)&&igual(registro,original)&&r.hallado===registro.fallo,
  control:!control.fallo,repetible:igual(c,replica)&&c.fallo===original.fallo,desvio:c.fallo};
 return {decision:decidir31(protocolo),protocolo,reducida,aislado:c,control,replica}
}
export function episodio31(j,v,seed,m,recuerdos=[]){
 const r=ensayo31(j,v,seed,m,true,recuerdos);
 return {...r,...analizar31(r,v)}
}
export function ronda31(politica,seed){
 const r=azar30(seed),orden=juegos31.map(t=>t.j);
 for(let i=orden.length-1;i>0;i--){const t=r(i+1);[orden[i],orden[t]]=[orden[t],orden[i]]}
 const filas=orden.map((j,i)=>{
  const m=elegir31(politica,j),s=r(4294967296),v=i<3?0:1+r(4);
  const caso=episodio31(j,v,s,m);
  return {...caso,v}
 }).sort((a,b)=>a.j-b.j);
 return {seed,filas,...balance31(filas)}
}
export function balance31(filas){
 return {detectados:filas.filter(f=>f.v&&f.decision.confirmado).length,defectos:filas.filter(f=>f.v).length,
 controles:filas.filter(f=>!f.v).length,falsas:filas.filter(f=>!f.v&&f.decision.confirmado).length,
 intentos:filas.reduce((a,f)=>a+f.n,0),revision:filas.filter(f=>f.decision.revision).length}
}
const mediana=x=>{const y=x.slice().sort((a,b)=>a-b),n=y.length;return (y[n>>1]+y[(n-1)>>1])/2};
export const simulacros31=['normal','pico','persistente','incompleto','inestable','copia','referencia','perdida'];
export function vigilar31(base,lecturas){
 if(!Array.isArray(base)||base.length!==15||!Array.isArray(lecturas)||lecturas.length!==3||![...base,...lecturas].every(x=>Number.isInteger(x)&&x>=0&&x<=1000))return null;
 const centro=mediana(base),mad=mediana(base.map(x=>Math.abs(x-centro))),umbral=centro+Math.max(4,4*mad);
 const fuera=lecturas.map(t=>t>umbral);
 return {centro,mad,umbral,fuera,sostenido:fuera[1]&&fuera[2],pico:fuera.some(Boolean)}
}
export function incidente31(tipo,seed){
 if(!simulacros31.includes(tipo))throw Error('Simulacro desconocido.');
 const r=azar30(seed),centro=18+r(31),mide=()=>centro+r(5)-2;
 const base=Array.from({length:15},mide),lecturas=[mide(),mide(),mide()];
 if(['pico','persistente','inestable','incompleto','referencia'].includes(tipo))lecturas[1]=centro+16;
 if(['persistente','incompleto','referencia'].includes(tipo))lecturas[2]=centro+16;
 if(tipo==='incompleto')lecturas[2]=null;
 const recurso=vigilar31(base,lecturas),registro=[1,0,2],copia=registro.slice();
 if(tipo==='copia')copia[0]=2;
 const mural=tipo==='perdida'?[1,0]:registro.slice();
 const control=tipo==='referencia'?[2,1]:registro.slice();
 const repeticiones=[lecturas[1],tipo==='inestable'?centro:lecturas[1]];
 const evidencia={copia:igual(registro,copia),control:igual(control,registro),repetible:igual(...repeticiones),
 impacto:igual(registro,mural)?'recursos':'integridad',desvio:recurso?recurso.sostenido||!igual(registro,mural):null};
 const decision=decidir31(evidencia);
 return {tipo,seed,base,lecturas,recurso,registro,copia,mural,control,repeticiones,evidencia,decision}
}

