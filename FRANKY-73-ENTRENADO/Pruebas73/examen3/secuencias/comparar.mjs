import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const carga=f=>JSON.parse(readFileSync(f+'.json','utf8'));
const guardar=(f,x)=>writeFileSync(f+'.json',JSON.stringify(x,null,2)+'\n');
const B=carga('B'), entradas=carga('entradas'), oraculos=carga('oraculos'), controles=carga('controles');
assert.equal(B.length,oraculos.length+controles.length);
const fila=()=>({n:0,aciertos:0,abstenciones:0,errores:0,erroresAltaConfianza:0,excepciones:0});
const total={leyes:0,completas:0,...fila()}, familias={}, grupos={}, unidades={}, leyes=[], fallos=[];
const alta=r=>typeof r.confianza==='number'&&r.confianza>=0.8;
for(const [i,{id,familia,unidad,descripcion,respuestas}] of oraculos.entries()){
 assert.equal(entradas[i].id,id);assert.equal(B[i].id,id);assert.equal(B[i].respuestas.length,respuestas.length);
 const ley={id,descripcion,...fila()};
 const fam=familias[familia]??={leyes:0,completas:0,...fila()};
 for(const [j,{y,grupo}] of respuestas.entries()){
  const r=B[i].respuestas[j];
  const resultado=r.error?'excepciones':r.valor===null?'abstenciones':r.valor===y?'aciertos':'errores';
  for(const filaActual of [total,ley,fam,grupos[grupo]??=fila(),unidades[unidad]??=fila()]){
   filaActual.n++;filaActual[resultado]++;
   if(resultado==='errores'&&alta(r))filaActual.erroresAltaConfianza++;
  }
  if(resultado!=='aciertos')fallos.push({id,grupo,x:entradas[i].pruebas[j],esperado:y,...r,resultado});
 }
 ley.completa=ley.n===ley.aciertos;
 for(const t of [total,fam]){t.leyes++;t.completas+=+ley.completa}
 leyes.push(ley);
}
const diagnostico={};
for(const {id,tipo,pruebas} of controles){
 const tabla=diagnostico[tipo]??={consultas:0,abstenciones:0,emitidas:0,emitidasAltaConfianza:0,excepciones:0};
 const resp=B.find(b=>b.id===id).respuestas;
 assert.equal(resp.length,pruebas.length);
 for(const r of resp){
  tabla.consultas++;
  if(r.error)tabla.excepciones++;
  else if(r.valor===null)tabla.abstenciones++;
  else{tabla.emitidas++;if(alta(r))tabla.emitidasAltaConfianza++}
 }
}
assert.equal(total.n,864);assert.equal(fallos.length,total.n-total.aciertos);
guardar('comparacion',{modelo:'B',umbralAltaConfianza:0.8,total,familias,grupos,unidades,diagnostico,leyes});guardar('fallos',fallos);
console.log({total,diagnostico});
