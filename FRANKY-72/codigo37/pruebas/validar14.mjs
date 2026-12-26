import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {isDeepStrictEqual as eq} from 'node:util';
import {run,cards} from '../app/genesis13.mjs';
import {run as old} from '../../codigo/app/genesis13.mjs';
const data=JSON.parse(gunzipSync(readFileSync(new URL('contraste14.json.gz',import.meta.url))));
const totals={},detail={},errors=[],diff=[];
for(const [k,cases]of Object.entries(data)){
 if(k==='R48')continue;
 const r=detail[k]={n:0,errors:0,disagree:0};
 for(const [part,x,y]of cases){
  const p=totals[part]??={n:0,errors:0,oldErrors:0};
  const a=(()=>{try{return run(k,x)}catch(e){return {status:'err',value:e.message}}})()
  const b=(()=>{try{return old(k,x)}catch(e){return {status:'err',value:e.message}}})()
  r.n++;p.n++;if(!eq(a.value,b.value)){r.disagree++;if(diff.length<6)diff.push({k,x,left:b.value,right:a.value,y})}
  if(a.status!=='answer'||!eq(a.value,y)){r.errors++;p.errors++;if(errors.length<8)errors.push({k,x,y,a})}
  if(b.status!=='answer'||!eq(b.value,y))p.oldErrors++;
 }
}
const n=Object.values(detail).reduce((s,a)=>s+a.n,0),bad=Object.values(detail).filter(a=>a.errors).length;
console.log(JSON.stringify({n,bad,totals,errors,diff,detail},null,2));
if(bad||Object.keys(detail).length!==487)process.exitCode=1
