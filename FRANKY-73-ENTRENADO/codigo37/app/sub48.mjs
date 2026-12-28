// Trabajador privado de tomografía. Solo recibe números, ejes y consultas del cálculo local.
import {createInterface} from 'node:readline';
import {run,cards} from './genesis13.mjs';
for await(const line of createInterface({input:process.stdin})){
 try{
   const [k,rows]=JSON.parse(line);
   if(!/^(?:ir:IR-43[4-9]|ir:IR-440|amp:tomografia|amp:correlacion)$/.test(k))throw Error();
   const keys=cards[k].run.program?.keys;
   const outputs=rows.map(point=>{
     const input=keys?Object.fromEntries(keys.map((name,i)=>[name,point[i]])):point;
     const a=run(k,input);if(a.status!=='answer')throw Error();return a.value
   });
   console.log(JSON.stringify(outputs))
 }catch{console.log('null')}
}
