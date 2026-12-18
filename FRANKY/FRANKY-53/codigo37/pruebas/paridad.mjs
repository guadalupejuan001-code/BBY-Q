import {readFileSync}from 'node:fs';
import {isDeepStrictEqual}from 'node:util';
import {run,cards,portable,total}from '../app/genesis13.mjs';
const ref=JSON.parse(readFileSync(new URL('referencia.json',import.meta.url),'utf8'));
const nuevas=JSON.parse(readFileSync(new URL('referencia49.json',import.meta.url),'utf8'));
for(const [id,casos] of Object.entries(nuevas)){
 if(Object.hasOwn(ref,id))throw Error('Una referencia nueva sobrescribiría '+id);
 ref[id]=casos
}
const q12={samples:0,tolerance:1e-14,maximum:0,roundoff:0};
let n=0,errors=0,examples=0;const tally={},divergence={},shown=new Set();
for(const [k,c]of Object.entries(cards)){
 if(!c.run)continue;
 if(!ref[k]?.length)throw Error('Falta la referencia de '+k);
 for(const [x,[status,y]]of ref[k]){
   n++;tally[c.rep]=(tally[c.rep]||0)+1;
   try{
    const r=run(k,x),z=r.status==='answer'?r.value:r.missing??[];
    if(c.rep==='q12'&&r.status===status&&status==='answer'&&Number.isFinite(z)&&Number.isFinite(y)){
     const d=Math.abs(y-z);q12.samples++;q12.maximum=Math.max(q12.maximum,d);if(d>0)q12.roundoff++;
     if(d<=q12.tolerance)continue
   }
   if(r.status!==status||!(isDeepStrictEqual(z,y)||JSON.stringify(z)===JSON.stringify(y)))throw Error(JSON.stringify([r.status,z]));
   }catch(e){
     divergence[c.rep]=(divergence[c.rep]||0)+1;errors++;
     if(shown.size<20&&!shown.has(k)){console.error(k,JSON.stringify(x).slice(0,180),status,JSON.stringify(y).slice(0,100),e.message.slice(0,180));shown.add(k)}
   }
 }
 try{if(run(k,c.example).status==='answer')examples++}catch(e){console.error('Ejemplo inválido',k,e.message);errors++}
}
console.log(JSON.stringify({total,portable,examples,cases:n,errors,q12,tally,divergence},null,2));
if(errors||Object.keys(ref).length!==portable)process.exitCode=1;
