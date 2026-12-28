import {readFileSync,writeFileSync,lstatSync,existsSync,renameSync} from 'node:fs';
import {join} from 'node:path';
import {digest} from './c0.mjs';
import {buildTrial,createAudit,auditNames} from './autocritica.mjs';
import {initialReading} from './lectura.mjs';

const fileOf=(base,family)=>{
  if(!Object.hasOwn(auditNames,family))throw Error('Elige matiz, recuento o nombre.');
  return join(base,'auto-'+family+'.json');
};
function proof(trial){
  const {family,trees,score}=trial;
  if(score.after!==score.held||score.before>=score.after||score.declines)throw Error('El aprendizaje no superó los controles.');
  return {version:1,family,trees,score,exam:digest(JSON.stringify(trial.evidence))};
}
export function openAudit(base){
  const engine=createAudit();
  for(const family of Object.keys(auditNames)){
    const path=fileOf(base,family);
    if(!existsSync(path))continue;
    const st=lstatSync(path);
    if(!st.isFile()||st.size>12000)throw Error('No se pudo verificar la memoria de '+family+'.');
    const entry=JSON.parse(readFileSync(path,'utf8'));
    const result=buildTrial(family,initialReading);
    if(JSON.stringify(entry)!==JSON.stringify(proof(result)))throw Error('La memoria de '+family+' no reproduce el examen. Usa --desactivar-auto '+family+' antes de reentrenarla.');
    engine.active.add(family);
    engine.cache.set(family,{...result,trees:entry.trees});
  }
  return engine;
}
export function saveAudit(base,engine){
  const added=[];
  for(const family of engine.learned){
    const path=fileOf(base,family),record=JSON.stringify(proof(engine.cache.get(family)))+'\n';
    try{
      writeFileSync(path,record,{flag:'wx',mode:0o600});added.push(family);
    }catch(e){
      if(e.code!=='EEXIST'||!lstatSync(path).isFile()||lstatSync(path).size>12000||readFileSync(path,'utf8')!==record)throw e;
    }
  }
  engine.learned.clear();return added;
}
export function retireAudit(base,family){
  const path=fileOf(base,family);
  if(!existsSync(path)||!lstatSync(path).isFile())throw Error('La regla no está activa.');
  renameSync(path,path+'.inactiva-'+Date.now());
}
export function inventoryAudit(engine){
  return [...engine.active].map(family=>({family,name:auditNames[family],score:engine.cache.get(family).score}));
}
export function inventoryText(engine){
  const list=inventoryAudit(engine);
  return ['REVERSE · Lecciones autónomas activas · '+list.length,...list.map(({family,name,score:s})=>'• '+name+' ('+family+') · '+s.before+' → '+s.after+' de '+s.held+' en el examen interno. '+s.changed+' controles alterados.'),
   list.length?'Cada lección se verifica de nuevo al cargarla. Para apartarla usa --desactivar-auto y su nombre corto.':'Usa --practicar-auto para entrenar con ejercicios locales o --conectar para escuchar un chat elegido.'].join('\n');
}
