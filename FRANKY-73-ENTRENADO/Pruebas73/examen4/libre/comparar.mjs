import datos from './entradas.mjs';
import {calificar} from './oraculos.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const file = f => new URL(f,import.meta.url);
const guardar=(f,d)=>writeFileSync(file(f),JSON.stringify(d,null,2)+'\n');
assert.equal(datos.length,66);
assert.equal(new Set(datos.map(d=>d.clave)).size,66);
const n = (rows,f) => rows.filter(f).length;
const filas = datos.map(({clave,tema,esperado,opciones})=>({clave,tema,esperado:esperado===null?null:opciones[esperado]}));
const resumen={};
for(const motor of ['A','B']){
  const salidas=JSON.parse(readFileSync(file(motor+'.json'),'utf8'));
  assert.deepEqual(salidas.map(x=>x.clave),datos.map(x=>x.clave));
  let fallos=[];
  for (const [i,d] of datos.entries()){
    const respuesta=salidas[i].respuestas.at(-1);
    const r=calificar(d,respuesta);
    filas[i][motor]=r;
    if(!r.acierto) fallos.push({...d,respuesta,...r});
  }
  guardar('fallos-'+motor+'.json',fallos);
}
const trios=filas.filter(x=>x.clave.endsWith('a')).map((x,i)=>{
  const [a,b,c]=filas.slice(i*3,3*i+3);
  const f=m=>{
    const par=a[m].acierto&&b[m].acierto;
    return {par,completo:par&&c[m].acierto,conAclaracion:par&&c[m].preguntaUtil};
  };
  return {id:x.clave.slice(0,2),tema:x.tema,A:f('A'),B:f('B')};
});
const claros=filas.filter(f=>f.esperado!==null);
const abiertos=filas.filter(f=>f.esperado===null);
for(const m of ['A','B']) resumen[m]={
  aciertos:n(filas,f=>f[m].acierto),
  determinados:n(claros,f=>f[m].acierto),
  abstenciones:n(abiertos,f=>f[m].abstiene),
  soloAbstencion:n(abiertos,f=>f[m].abstiene&&!f[m].preguntaUtil),
  preguntasUtiles:n(abiertos,f=>f[m].preguntaUtil),
  pares:n(trios,f=>f[m].par),
  trios:n(trios,f=>f[m].completo),
  triosConAclaracion:n(trios,f=>f[m].conAclaracion)
};
function pareada(xs,key='acierto'){
  return {n:xs.length,ambos:n(xs,f=>f.A[key]&&f.B[key]),soloA:n(xs,f=>f.A[key]&&!f.B[key]),soloB:n(xs,f=>!f.A[key]&&f.B[key]),ninguno:n(xs,f=>!f.A[key]&&!f.B[key])};
}
const pareadas={total:pareada(filas),determinados:pareada(claros),abstenciones:pareada(abiertos),preguntasUtiles:pareada(abiertos,'preguntaUtil'),pares:pareada(trios,'par'),trios:pareada(trios,'completo'),triosConAclaracion:pareada(trios,'conAclaracion')};
guardar('comparacion.json',{resumen,pareadas,trios,filas});
console.log(JSON.stringify({resumen,pareadas},null,2));
