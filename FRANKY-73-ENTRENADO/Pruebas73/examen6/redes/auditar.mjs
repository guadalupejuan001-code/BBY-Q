import {casos,hash,id} from './generar.mjs';
import assert from 'node:assert/strict';
const ids=new Set(),problemas=new Set(),conjunto=[],pares=new Map();
let nodos=0,roles=0,hechos=0,controles=0;
for(const c of casos()){
  assert(!ids.has(id(c)));ids.add(id(c));
  const {tipo,f,i,j,correctas,...datos}=c;
  assert(!problemas.has(hash(datos)));problemas.add(hash(datos));
  assert(correctas.length&&new Set(correctas).size===correctas.length);
  if(correctas.length>1)controles++;
  function comprobar(h){
    let V=new Set(h.flatMap(([x,,y])=>[x,y])), P=new Set(h.map(t=>t[1]));
    assert(new Set(h.map(String)).size===h.length);
    assert(![...P].some(v=>V.has(v)));
    nodos=Math.max(nodos,V.size);roles=Math.max(roles,P.size);hechos=Math.max(hechos,h.length);
    return V;
  }
  if(c.origen)assert.equal(comprobar(c.origen).size,comprobar(c.destino).size);
  if(c.ej){
    assert(c.ej.length===8&&new Set(c.ej.map(hash)).size===8);
    for(let g of [...c.ej,c.consulta]){
      let V=comprobar(g.hechos);
      assert([g.entrada].flat().every(v=>V.has(v)));
      assert(Array.isArray(g.entrada)===Array.isArray(c.consulta.entrada));
      if(g.salida)assert(V.has(g.salida));
    }
  }
  assert(correctas.every(v=>comprobar(c.consulta?.hechos??c.destino).has(v)));
  if(j===0)pares.set([tipo,f,i].join(),c);
  if(j===1){
    let previo=pares.get([tipo,f,i].join());
    assert.deepEqual(c.consulta.entrada,previo.consulta.entrada);
    assert.notDeepEqual(c.correctas,previo.correctas);
    assert.notDeepEqual(c.consulta.hechos.map(String).sort(),previo.consulta.hechos.map(String).sort());
  }
  conjunto.push(hash(c));
}
assert(nodos<=30&&roles<=16&&hechos<=80);
console.log({casos:ids.size,controles,pares:pares.size,nodos,roles,hechos,huella:hash(conjunto)});
