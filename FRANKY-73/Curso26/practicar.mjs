import {readFileSync as read} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {makeReverse11} from '../codigo37/app/conversacion.mjs';
import {conversador23} from '../codigo37/app/dialogo23.mjs';
import {conversador24} from '../codigo37/app/dialogo24.mjs';
const get=k=>JSON.parse(read(new URL('../codigo37/app/datos/'+k+'.json',import.meta.url)));
const cursos=['06','07','08','09','10'].map(s=>get('curso'+s)),temas=get('temas23'),voz=get('voz23'),actos=get('actos24');
export function crear(v=24){
 const base=makeReverse11(...cursos);
 if(v===22)return base;
 const viejo=conversador23(base,voz,cursos[0].topics,temas);
 return v===23?viejo:conversador24(viejo,v===0?null:actos,[])
}
export function charla(v=24){
 const model=crear(v),memoria=[],archivo=[];let state={};
 return q=>{if(q==='/nuevo')state={};else{const r=model.answer({q,state,memoria,archivo});state=r.state;return r}}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const modelo=charla(Number(process.argv[2]??24));
 for(const q of read(0,'utf8').trim().split('\n')){
  if(!q){modelo('/nuevo');console.log('');continue}
  const r=modelo(q);console.log(q,'→',r.result.text,'·',r.result.action,r.result.intent)
 }
}
