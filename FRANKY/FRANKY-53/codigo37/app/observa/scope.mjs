import {readFileSync,realpathSync} from 'node:fs';
import {makeCollector,sender} from './collector.mjs';
export function scope(here) {
  const e=process.env;
  try{
    if(e.BBYQ_OBSERVE!=='1'||!e.BBYQ_OBSERVE_PROJECT||!here)return;
    const root=realpathSync(e.BBYQ_OBSERVE_PROJECT);
    const same=p=>{try{return !!p&&realpathSync(p)===root}catch{return false}};
    if(!same(here))return;
    const start=Number(e.BBYQ_OBSERVE_FROM),port=Number(e.BBYQ_OBSERVE_PORT);
    const token=readFileSync(e.BBYQ_OBSERVER_TOKEN_FILE,'utf8').trim();
    if(!Number.isSafeInteger(port)||port<1024||port>65535||!Number.isSafeInteger(start)||start<=0||!/^[a-f0-9]{64}$/.test(token))return;
    const send=sender(token,port);
    const allowed=(s,id,p)=>s?.id===id && !s.parentID && !s.fork && !s.forkedFrom && same(p) && Number.isFinite(s.time?.created)&&s.time.created>=start;
    return {root,same,allowed,make:(load,normalize)=>makeCollector({load,normalize:(rows,id)=>normalize(rows,id,true),send,warn:()=>console.warn('REVERSE · No se pudo guardar un turno. Se reintentará en el siguiente evento.')})};
  }catch{return}
}
