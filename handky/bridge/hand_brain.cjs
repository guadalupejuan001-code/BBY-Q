'use strict';
// Each process loads the actual Franky 88 conversation engine, with distinct HOME.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),readline=require('node:readline');
const motor=require('./motor88/chat.cjs');
const emit=x=>process.stdout.write(JSON.stringify(x)+'\n');
const clip=(v,n=500)=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,n);
const idFor=job=>'c'+(BigInt('0x'+crypto.createHash('sha256').update(job).digest('hex').slice(0,16))%1000000000000000000n).toString().padStart(18,'0');
(async()=>{
 await motor.preparar();emit({event:'brain_ready',pid:process.pid,version:88,profile:process.env.HOME});
 const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
 let chat,contract;
 for await(const line of rl){
  let p;try{
   p=JSON.parse(line);
   if(p.op==='contract'){
    contract=p.contract;chat=idFor(p.job);
    const mission=clip(contract.mission,400);
    const peers=clip(contract.peers.join('; '),220);
    const a=await motor.responder('Objetivo: '+mission,chat,'think');
    const b=await motor.responder('Restricción: '+clip(contract.constraint,350)+' Otras manos: '+peers,chat,'think');
    const recall=await motor.responder('¿Cuál es mi objetivo?',chat,'think');
    emit({event:'brain_contract',pid:process.pid,chat,objective_reply:a,restriction_reply:b,recall});
   }else if(p.op==='evidence'&&chat){
    const a=await motor.responder('Dato: '+clip(p.evidence,700),chat,'think');
    const b=await motor.responder('¿En qué quedamos?',chat,'think');
    emit({event:'brain_review',pid:process.pid,chat,evidence_reply:a,review:b});
   }else if(p.op==='close')break;
   else throw Error('Protocolo inválido');
  }catch(e){emit({event:'brain_error',pid:process.pid,error:String(e.message).slice(0,200)})}
 }
 rl.close();process.exit(0);
})().catch(e=>{emit({event:'brain_error',pid:process.pid,error:String(e.message).slice(0,200)});process.exit(1)});
