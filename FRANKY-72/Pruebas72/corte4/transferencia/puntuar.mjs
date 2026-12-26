import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {grupos,dudas}=JSON.parse(readFileSync('datos.json','utf8'));
const modos=['correcto','solo','distractor'];
const leer=nombre=>readFileSync(nombre,'utf8');
const cubre=r=>Number.isFinite(r.respuesta?.valor);
const acierta=r=>cubre(r)&&r.respuesta.valor===r.y;
const alta=r=>cubre(r)&&Number.isFinite(r.respuesta.confianza)&&r.respuesta.confianza>=0.8;
function contar(filas){
  const ids=[...new Set(filas.map(r=>r.id))];
  const aciertos=filas.filter(acierta).length, cobertura=filas.filter(cubre).length;
  return {n:filas.length,aciertos,cobertura,errores:cobertura-aciertos,sinValor:filas.length-cobertura,
    alta:filas.filter(alta).length,erroresAlta:filas.filter(r=>alta(r)&&!acierta(r)).length,
    fallosAPI:filas.filter(r=>r.respuesta?.error).length,
    grupos:ids.length,completos:ids.filter(id=>filas.filter(r=>r.id===id).every(acierta)).length};
}
function comparar(nuevas,base){
  assert.equal(nuevas.length,base.length);
  const cambios=new Map();
  let mejoras=0,regresiones=0;
  nuevas.forEach((r,i)=>{
    const b=base[i];
    assert.deepEqual([r.id,r.x,r.y],[b.id,b.x,b.y]);
    const cambio=Number(acierta(r))-Number(acierta(b));
    mejoras+=Number(cambio>0);
    regresiones+=Number(cambio<0);
    cambios.set(r.id,(cambios.get(r.id)??0)+cambio);
  });
  const g=[...cambios.values()];
  return {mejoras,regresiones,neto:mejoras-regresiones,gruposMejoran:g.filter(v=>v>0).length,
    gruposEmpeoran:g.filter(v=>v<0).length,gruposIgual:g.filter(v=>v===0).length};
}
function seleccionar(rows,modo){return rows.filter(r=>r.modo===modo);}
function panel(rows){
  const [correcto,solo,distractor]=modos.map(m=>seleccionar(rows,m));
  return {correcto:contar(correcto),solo:contar(solo),distractor:contar(distractor),
    frenteSolo:comparar(correcto,solo),frenteDistractor:comparar(correcto,distractor)};
}
function version(v){
  const filas=leer('salidas-'+v+'.jsonl').trim().split('\n').map(s=>JSON.parse(s));
  let i=0;
  for(const caso of grupos)for(const m of modos)for(const [x,y,zona] of caso.pruebas){
    const r=filas[i++];
    assert.deepEqual([r.id,r.modo,r.x,r.y,r.zona,r.familia,r.tipo,r.codigo],
      [caso.id,m,x,y,zona,caso.familia,caso.tipo,caso.codigo]);
  }
  assert.equal(filas.length,i);
  const preguntas=JSON.parse(leer('preguntas-'+v+'.json'));
  assert.equal(preguntas.length,dudas.length);
  const ramas=preguntas.flatMap(p=>p.ramas.flatMap(r=>r.consultas));
  const informe={total:panel(filas),ambiguas:{n:dudas.length,validas:preguntas.filter(r=>r.valida).length,
    distinguen:preguntas.filter(r=>r.distingue).length,fallosAPI:preguntas.filter(r=>r.error).length,
    nPosteriores:dudas.length*8,observadas:ramas.length,aciertosPosteriores:ramas.filter(acierta).length}};
  for(const campo of ['tipo','codigo','familia','zona','id']){
    informe[campo]=Object.fromEntries([...new Set(filas.map(r=>r[campo]))].map(t=>[t,panel(filas.filter(r=>r[campo]===t))]));
  }
  writeFileSync('fallos-'+v+'.jsonl',filas.filter(r=>!acierta(r)).map(r=>JSON.stringify(r)).join('\n')+'\n');
  writeFileSync('resumen-'+v+'.json',JSON.stringify(informe,null,2)+'\n');
  console.log(v,informe.total,informe.ambiguas);
  return filas;
}
const B=version('B'), A=version('A');
function transiciones(b,a){return Object.fromEntries(modos.map(m=>[m,comparar(seleccionar(b,m),seleccionar(a,m))]));}
const comparacion={total:transiciones(B,A)};
for(const campo of ['tipo','codigo','familia','zona','id']){
  comparacion[campo]=Object.fromEntries([...new Set(B.map(r=>r[campo]))].map(t=>
    [t,transiciones(B.filter(r=>r[campo]===t),A.filter(r=>r[campo]===t))]));
}
writeFileSync('comparacion.json',JSON.stringify(comparacion,null,2)+'\n');
console.log('B frente a A',comparacion.total);
