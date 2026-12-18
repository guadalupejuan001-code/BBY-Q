// El sintetizador sólo recibe los enunciados. Los resultados de referencia quedan en Python.
import {encargo} from '../app/coding15.mjs';
import {readFileSync as read} from 'node:fs';
const tasks=JSON.parse(read(0,'utf8'));
console.log(JSON.stringify(tasks.map(q=>{
 try{
   const out={};
   for(const l of ['python','js','c']){
     const r=encargo(l+' '+q);
     out[l]=r.codigo;out.ops=r.programa.ops
   }
   return out
 }catch(e){return {error:e.message}}
})))
