import {readFileSync,writeFileSync} from 'node:fs';
import {casos,evaluar} from './oraculo.mjs';
import assert from 'node:assert/strict';
const leer=m=>{
  const fs=JSON.parse(readFileSync(new URL(m+'.json',import.meta.url)));
  assert.equal(fs.length,casos.length);
  fs.forEach((f,i)=>{
    assert.equal(f.id,casos[i].id);
    assert.deepEqual(f.turnos,casos[i].turnos);
    for(const [k,v] of Object.entries(evaluar(casos[i],f.respuesta))) assert.equal(f[k],v);
  });
  return fs;
};
const A=leer('A'),B=leer('B');
const cuenta=(xs,k)=>xs.filter(x=>x[k]).length;
const media=xs=>xs.length?Number((xs.reduce((a,b)=>a+b,0)/xs.length).toFixed(6)):null;
const calibrar=(xs,k)=>{
  const fs=xs.filter(f=>Number.isFinite(f[k]) && f[k]>=0 && f[k]<=1);
  const resumen=gs=>({n:gs.length,aciertos:cuenta(gs,'acierto'),media:media(gs.map(f=>f[k])),fraccion:media(gs.map(f=>+f.acierto)),brier:media(gs.map(f=>(f[k]-Number(f.acierto))**2))});
  return {...resumen(fs),sinDato:xs.filter(f=>f[k]===null).length,fueraEscala:xs.length-xs.filter(f=>f[k]===null).length-fs.length,
    intervalos:Object.fromEntries([[0,.5],[.5,.8],[.8,1]].map(([a,b])=>['['+a+','+b+(b===1?']':')'),resumen(fs.filter(f=>f[k]>=a && (b===1 || f[k]<b)))]))};
};
const resumen=fs=>{
  const rs=fs.filter(f=>!f.control),us=fs.filter(f=>f.control);
  const grupos=Object.values(Object.groupBy(fs,f=>f.familia));
  return {total:fs.length,aciertos:cuenta(fs,'acierto'),resolubles:rs.length,aciertosResolubles:cuenta(rs,'acierto'),familias:grupos.length,
    pares:grupos.filter(gs=>gs[0].acierto && gs[1].acierto).length,trios:grupos.filter(gs=>gs.every(f=>f.acierto)).length,
    controles:us.length,aciertosControles:cuenta(us,'acierto'),porTipo:Object.fromEntries(Object.entries(Object.groupBy(us,f=>f.tipo)).map(([t,gs])=>[t,{n:gs.length,aciertos:cuenta(gs,'acierto')}])),
    contradicciones:cuenta(rs,'contradiccion'),eleccionesSinFundamento:us.filter(f=>f.motivo==='elección no fundada').length,
    abstencionesEnResolubles:cuenta(rs,'abstencion'),confianza:calibrar(fs,'confianza'),confianzaOriginal:calibrar(fs,'confianzaOriginal')};
};
const mejoran=B.filter((f,i)=>f.acierto&&!A[i].acierto).map(f=>f.id);
const empeoran=B.filter((f,i)=>!f.acierto&&A[i].acierto).map(f=>f.id);
const iguales=B.filter((f,i)=>f.respuesta===A[i].respuesta).length;
const r={A:resumen(A),B:resumen(B),diferencia:mejoran.length-empeoran.length,mejoran,empeoran,respuestasIdenticas:iguales};
writeFileSync(new URL('comparacion.json',import.meta.url),JSON.stringify(r,null,2)+'\n');
console.log(JSON.stringify(r,null,2));
