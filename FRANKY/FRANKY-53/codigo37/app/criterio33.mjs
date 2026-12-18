import {decidir33 as decidirBase,revisar33 as revisarBase} from './series33.mjs';
// Fase final. Contraste de dos contratos matemáticos sobre informes ya generados.
export function exacto33(f,regla){
 const [a,b,c]=regla.c,x=BigInt(f[a]),y=BigInt(f[b]);
 if(x<=0n)return null;
 const n=2n*(y-x)*BigInt(regla.p[0])+x,d=2n*x;
 return String(n/d-(n<0n&&n%d!==0n?1n:0n))
}
export function evidencia33(filas,regla){
 const k=regla.c[2];return filas.filter(f=>exacto33(f,regla)===f[k]).length/filas.length
}
export function decidir33(m,filas){
 const plan=decidirBase(m,filas);
 for(const q of plan.elegidas)if(q.i===5){
  q.apoyoExacto=evidencia33(filas,q);
  q.contrastar=filas.length>=12&&q.apoyoExacto>=m.corte
 }
 return plan
}
export function revisar33(plan,filas,exacto=false){
 const r=revisarBase(plan,filas,exacto);
 r.firmes=r.errores;r.revisar=0;
 for(const q of r.resultados)if(q.i===5&&q.contrastar){
  const c=q.c[2];
  for(const [i,f]of filas.entries()){
   const x=exacto33(f,q);
   if(x===f[c]||q.errores.some(e=>e.fila===i+1))continue;
   q.errores.push({fila:i+1,esperado:x,obtenido:f[c],revision:true,motivo:'Compatible con redondeo de las entradas. Verificar su resolución original.'});
   r.revisar++;r.errores++
  }
 }
 if(!r.firmes&&r.revisar)r.estado='revisión';
 return r
}
