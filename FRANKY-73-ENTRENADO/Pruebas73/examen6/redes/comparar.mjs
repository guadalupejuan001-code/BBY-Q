import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {casos,id,hash} from './generar.mjs';
const B=readFileSync('B.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x));
const resultado={version:'B',huella:hash(B.map(x=>x.huella)),total:B.length,porTipo:{},porFamilia:{},porPuente:{},porEstado:{},cruce:{},ejemplos:{}};
const sumar=(o,k)=>o[k]=(o[k]??0)+1;
const ficha=(o,k)=>o[k]??={n:0,aciertos:0,errores:0,sinValor:0,fallos:0,pares:0,ambos:0,estados:{}};
const pares=new Map(),duplas=new Map();
let n=0;
for(const c of casos()){
  const r=B[n++];
  assert.equal(r.id,id(c));assert.equal(r.huella,hash(c));
  const amb=c.correctas.length>1,clase=amb?'control':'regla';
  const k=c.tipo+'/'+clase, f=c.tipo+'/'+c.f;
  const ver=r.error?'fallos':r.valor===null?'sinValor':c.correctas.includes(r.valor)?(amb?'compatibles':'aciertos'):(amb?'ajenos':'errores');
  const registro=[ficha(resultado.porTipo,k),ficha(resultado.porFamilia,f)];
  if(c.tipo==='transferencia'&&!amb)registro.push(ficha(resultado.porPuente,c.i%2?'tresRolesIgualesEnFrecuencia':'cuatroFrecuenciasDistintas'));
  const previo=pares.get(f+'/'+c.i);
  for(const g of registro){
    g.n++; sumar(g,ver);sumar(g.estados,r.estado??'fallo');
    if(c.j===1){g.pares++;if(ver==='aciertos'&&previo==='aciertos')g.ambos++}
    if(amb){g.compatibles??=0;g.ajenos??=0;delete g.aciertos;delete g.errores;delete g.pares;delete g.ambos}
  }
  sumar(resultado.porEstado,k+'/'+(r.estado??'fallo')+'/'+ver);
  if(c.j!==undefined){
    pares.set(f+'/'+c.i,ver);
    const key=[c.f,c.i,c.j].join('/');
    if(c.tipo==='induccion')duplas.set(key,ver);
    else sumar(resultado.cruce,duplas.get(key)+'/'+ver);
  }
  resultado.ejemplos[k+'/'+ver]??={id:r.id,estado:r.estado,valor:r.valor,oraculo:c.correctas};
}
assert.equal(n,B.length);
writeFileSync('comparacion.json',JSON.stringify(resultado,null,2)+'\n');
console.log(resultado.porTipo,resultado.cruce);
