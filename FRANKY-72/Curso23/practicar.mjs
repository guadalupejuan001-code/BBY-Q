import {readFileSync as read} from 'node:fs';
import {makeReverse11} from '../codigo37/app/conversacion.mjs';
import {conversador23} from '../codigo37/app/dialogo23.mjs';
import {fileURLToPath} from 'node:url';
const get=k=>JSON.parse(read(new URL('../codigo37/app/datos/'+k+'.json',import.meta.url)));
const cursos=['06','07','08','09','10'].map(s=>get('curso'+s));
export function crear(v=23){
 const base=makeReverse11(...cursos);
 return v===22?base:conversador23(base,get('voz23'),cursos[0].topics,get('temas23'))
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const model=crear(Number(process.argv[2]||23));
 const memoria=[];
 let state={};
 for(const q of read(0,'utf8').trim().split('\n')){
   if(!q){state={};console.log('');continue}
   const r=model.answer({q,state,memoria});state=r.state;
   console.log(q,'→',r.result.text);
 }
}
