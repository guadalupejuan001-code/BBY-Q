import {openAudit,inventoryText,inventoryAudit,retireAudit,saveAudit} from './memoria-auto.mjs';
import {createAudit,auditText} from './autocritica.mjs';
import {readReply,reportReading,readingExamples,readingExperiments,readingRules,teachReading,installReading,explainLesson,rejectionTest} from './lectura.mjs';
import {reviewPrompt,promptText,historyOfPrompts} from './prompt.mjs';
import {renameSync,readdirSync,readFileSync,writeFileSync,existsSync,lstatSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import {digest} from './c0.mjs';
import {normalize} from './observer-normalize.mjs';
import {analyze,tidy} from './analisis.mjs';
import {demo} from './ejemplos.mjs';
import {report,answer,labText} from './voz.mjs';
import {discover,reportPatterns} from './patrones.mjs';
import {train} from './aprender.mjs';
import {brain} from './xi.mjs';
const scopes=['sintaxis','pruebas'];
export function loadPolicies(base){
  const policies=[];
  for(const scope of scopes){
    const p=join(base,'verificar-'+scope+'.json');
    if(!existsSync(p))continue;
    const st=lstatSync(p);
    if(!st.isFile()||st.size>18000)throw Error('Memoria de verificación ilegible.');
    const stored=JSON.parse(readFileSync(p,'utf8'));
    const expected=train({path:'control',checks:[{path:'control',code:1}],expected:0,scope},brain([]),true);
    if(!expected.passed||stored.version!==1||stored.scope!==scope||!/^[a-f0-9]{64}$/.test(stored.receipt)||
      JSON.stringify(stored.tree)!==JSON.stringify(expected.tree))throw Error('La regla guardada no coincide con el programa verificado.');
    policies.push({scope,tree:expected.tree});
  }
  return policies;
}
export function persist(base,r,rows){
  const t=r.training;
  if(!t||!t.passed||t.gate!=='incorporar'||!scopes.includes(t.scope))return false;
  const p=join(base,'verificar-'+t.scope+'.json');
  const entry={version:1,scope:t.scope,tree:t.tree,receipt:digest(JSON.stringify(rows)),
    total:t.score.total,baseline:t.score.before,correct:t.score.after};
  writeFileSync(p,JSON.stringify(entry,null,2)+'\n',{flag:'wx',mode:0o600});
  if(!loadPolicies(base).some(x=>x.scope===t.scope))throw Error('No se pudo verificar la memoria.');
  return true;
}
export function group(records){
  const map=new Map();
  for(const row of records){
    if(digest(row.payload)!==row.id)throw Error('La huella de una observación cambió.');
    const e=normalize(JSON.parse(row.payload));
    if(!e)throw Error('Hay un evento que no supera la validación.');
    const item=map.get(e.session)??{id:e.session,start:row.n,turns:[]};
    let t=item.turns.at(-1);
    if(!t||(e.role==='user'&&(t[0]?.message!==e.message||t.some(x=>x.role==='assistant')))){
      t=[];item.turns.push(t);
    }
    t.push(e);
    item.end=row.n;map.set(e.session,item);
  }
  return [...map.values()].sort((a,b)=>a.start-b.start);
}
async function recent(dbfile,withDatabase){
  if(!existsSync(dbfile))return [];
  return withDatabase(dbfile,db=>{
    const records=db.prepare('SELECT rowid AS n,id,payload FROM experience ORDER BY rowid DESC LIMIT 4096').all().reverse();
    return group(records);
  });
}
function resolveTurn(sessions,selector){
  const [id,num,...extra]=(selector||'').split('#');
  if(extra.length||num!==undefined&&!/^[1-9]\d{0,3}$/.test(num))throw Error('Usa ID o ID#n con el número de turno.');
  const item=id?sessions.find(x=>x.id===id):sessions.slice().sort((a,b)=>b.end-a.end)[0];
  if(!item)throw Error('No encontré ese turno en el taller. Usa --sesiones o prueba --demo sin OpenCode.');
  const turn=num?Number(num):item.turns.length;
  const events=item.turns[turn-1];if(!events)throw Error('Ese turno no está en la sesión seleccionada.');
  return {events,previous:item.turns[turn-2]??[],ref:item.id+'#'+turn};
}
function compare(a,b){
  return ['REVERSE · Contraste descriptivo entre dos turnos',
    ...[a,b].map((r,i)=>['',i?'B · '+r.session:'A · '+r.session,'Modelo · '+r.authors.join(', '),
      'Pedido · '+r.goal,promptText(r.prompt),r.idea,r.result,r.limit].join('\n')),
    '',a.goal===b.goal?'El pedido visible coincide. El entorno y el estado inicial pueden diferir.':'Los pedidos visibles difieren. No hay una comparación controlada.',
    'Para comparar el método, usaría la misma entrada y herramientas, y comprobaría el resultado con una prueba independiente.'].join('\n');
}
async function talk(r){
  const {createInterface}=await import('node:readline');
  const rl=createInterface({input:process.stdin,output:process.stdout,terminal:!!process.stdin.isTTY});
  console.log('REVERSE · '+r.session+'\n'+r.idea+'\nEscribe «qué dijo», «qué quedó pendiente», «mi prompt», «evidencia», «qué aprendiste», «alternativa», «habilidades» o «salir».');
  rl.setPrompt('X › ');rl.prompt();
  try{
    for await(const q of rl){
      if(/^(?:fin|salir|exit|q)$/i.test(q.trim()))break;
      console.log('\nREVERSE › '+answer(r,q)+'\n');rl.prompt();
    }
  }finally{rl.close()}
}
function loadReadings(base){
  for(const file of readdirSync(base).sort()){
    if(!/^lectura-[a-f0-9]{64}\.json$/.test(file))continue;
    const path=join(base,file),st=lstatSync(path);
    if(!st.isFile()||st.size>512)throw Error('Memoria de lenguaje ilegible.');
    const entry=JSON.parse(readFileSync(path,'utf8'));
    const rule={prefix:entry.prefix,target:entry.target};
    if('lectura-'+digest(JSON.stringify(rule))+'.json'!==file)throw Error('Cambió la huella de una corrección.');
    if(!readingRules().some(x=>x.target===rule.target&&x.prefix===rule.prefix))installReading(rule);
  }
}
async function lessonInput(json){
  const {createInterface}=await import('node:readline');
  const rl=createInterface({input:process.stdin,output:process.stdout,terminal:!!process.stdin.isTTY});
  const questions=['Lectura correcta de las tres frases (hipotesis, plan, pendiente o explicacion)','Primera frase mal interpretada','Segunda frase con el mismo inicio','Otra frase para comprobar la corrección'];
  const lines=[];
  const show=()=>{if(process.stdin.isTTY&&!json)process.stdout.write(questions[lines.length]+' › ')};
  if(process.stdin.isTTY&&!json)console.log('Usa ejemplos sin datos privados. Con --guardar se conserva el inicio común y su categoría.');
  try{
    show();
    for await(const line of rl){
      if(line.length>320)throw Error('El máximo por frase es 320 caracteres.');
      lines.push(line.trim());if(lines.length===4)break;show();
    }
  }finally{rl.close()}
  if(lines.length!==4)throw Error('Introduce una categoría, dos errores y una prueba nueva, cada uno en una línea.');
  const [name,first,second,test]=lines;
  const target=name.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
  if([first,second,test].some(text=>!normalize({v:1,source:'opencode',session:'local',message:'leccion',part:'p',role:'user',kind:'dialogue',text})))
    throw Error('Usa frases no vacías sin posibles datos sensibles.');
  return {target,first,second,test};
}
export const commands=['--conectar','--progreso','--desactivar-auto','--practicar-auto','--mis-errores','--desactivar-lectura','--aprender-lectura','--leer','--deepseek','--lenguaje','--prompt','--promt','--ver-prompt','--mis-prompts','--demo','--explicar','--sesiones','--entrenar','--dialogar','--preguntar','--comparar','--patrones','--contraejemplo','--memoria'];
export async function interpret(args,{home,base,real,withDatabase,liveEnd=false}){
  const json=args.includes('--json');
  const [mode,...rest]=args.filter(s=>s!=='--json');
  const out=(obj,body)=>console.log(json?JSON.stringify(obj,null,2):body);
  if(mode==='--desactivar-auto'){
    if(rest.length!==1)throw Error('Elige matiz, recuento o nombre.');
    retireAudit(base,rest[0]);return out({disabled:rest[0]},'Aparté la lección. Se puede volver a aprender en un entrenamiento posterior.');
  }
  loadReadings(base);
  const engine=openAudit(base);
  if(mode==='--conectar'){
    if(json||rest.length>1||rest.length===1&&rest[0]!=='--una')throw Error('Usa --conectar, opcionalmente con --una para un solo turno.');
    const {connectLive}=await import('./sesion-abierta.mjs');
    return connectLive({home,base,engine,once:rest[0]==='--una'});
  }
  if(mode==='--progreso')return out(inventoryAudit(engine),inventoryText(engine));
  if(mode==='--practicar-auto'){
    if(rest.length)throw Error('Usa --practicar-auto sin otros argumentos.');
    const lesson=analyze(demo('autocritica'),{audit:engine});
    const saved=saveAudit(base,engine);
    return out({saved,active:inventoryAudit(engine),trial:lesson.language},'Ejercicio sintético local · sin abrir OpenCode\n'+auditText(lesson.language)+'\n\nGuardadas ahora · '+saved.length+'\n'+inventoryText(engine));
  }
  if(mode==='--mis-errores'){
    const cases=readingExamples.map((lesson,i)=>({lesson,trial:readingExperiments[i]}));
    const mine=readingRules().slice(cases.length);
    const rejected=rejectionTest();
    return out({cases,rejected,mine,automatic:inventoryAudit(engine)},[inventoryText(engine),'REVERSE · Mis errores de lectura · ejercicios revisados',
      ...cases.map(({lesson,trial})=>explainLesson(lesson,trial)),
      'Control negativo · etiqueta equivocada a propósito. La regla no se incorporó.\n'+explainLesson(rejected.lesson,rejected.trial),
      'Correcciones personales guardadas · '+mine.length,...mine.map(x=>'«'+x.prefix+'» → '+x.target)].join('\n\n'));
  }
  if(mode==='--desactivar-lectura'){
    const prefix=rest.join(' ').trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ');
    const rule=readingRules().slice(readingExamples.length).find(x=>x.prefix===prefix);
    if(!rule)throw Error('Indica el inicio exacto de una corrección personal. Consulta --mis-errores.');
    const file=join(base,'lectura-'+digest(JSON.stringify(rule))+'.json');
    renameSync(file,file+'.inactiva-'+Date.now());
    return out({disabled:rule},'Desactivé «'+rule.prefix+'». Desde la siguiente consulta vuelvo a evaluar esas frases sin la regla.');
  }
  if(mode==='--aprender-lectura'){
    if(rest.length>1||rest.length&&rest[0]!=='--guardar')throw Error('Usa --aprender-lectura con la opción --guardar si quieres conservar la corrección.');
    const permission=rest[0]==='--guardar',lesson=await lessonInput(json);
    const trial=teachReading(lesson,readingRules(),permission);
    let saved=false;
    if(trial.valid&&trial.gate==='incorporar'&&permission){
      installReading(trial.rule);
      const body=JSON.stringify(trial.rule);
      writeFileSync(join(base,'lectura-'+digest(body)+'.json'),body+'\n',{flag:'wx',mode:0o600});
      saved=true;
    }
    return out({trial,saved},explainLesson(lesson,trial)+'\n'+(saved?'Guardé solo el inicio y su categoría.':trial.valid?'Ensayo sin guardar. Usa --aprender-lectura --guardar para conservarla.':'La memoria sigue igual.'));
  }
  if(mode==='--leer'||mode==='--deepseek'){
    const commit=rest.length===1&&rest[0]==='--aprender';
    let raw=commit?'':rest.join(' ');
    if(!raw&&process.stdin.isTTY){
      const {createInterface}=await import('node:readline');
      const rl=createInterface({input:process.stdin,output:process.stdout,terminal:true});
      console.log('Pega el mensaje visible sin datos privados. Escribe /fin en una línea para analizarlo.');
      try{
        for await(const line of rl){
          if(line.trim()==='/fin')break;
          raw+=line+'\n';
          if(raw.length>48000)throw Error('Divide el mensaje en fragmentos de hasta 48.000 caracteres.');
        }
      }finally{rl.close()}
    }else if(!raw){
      process.stdin.setEncoding('utf8');
      for await(const chunk of process.stdin){
        raw+=chunk;
        if(raw.length>48000)throw Error('Divide el mensaje en fragmentos de hasta 48.000 caracteres.');
      }
    }
    const data=readReply(raw,'',readingRules(),engine);
    const added=commit?saveAudit(base,engine):[];
    const detail=reportReading(data,false);
    const saved=commit?'Aprendizajes guardados ahora · '+added.length:'Lectura local sin guardar';
    return out({...data,saved:added},'REVERSE · '+saved+'\n'+detail);
  }
  if(mode==='--prompt'||mode==='--promt'){
    let raw=rest.join(' ');
    if(!raw&&process.stdin.isTTY){
      const {createInterface}=await import('node:readline/promises');
      const rl=createInterface({input:process.stdin,output:process.stdout});
      try{raw=await rl.question('Pega el pedido en una línea y pulsa Intro › ')}finally{rl.close()}
    }else if(!raw){
      process.stdin.setEncoding('utf8');
      for await(const chunk of process.stdin){
        raw+=chunk;
        if(raw.length>16000)throw Error('Usa un pedido de hasta 16.000 caracteres.');
      }
    }
    if(!raw.trim())throw Error('Introduce el pedido que quieres revisar.');
    if(!normalize({v:1,source:'opencode',session:'local',message:'texto',part:'p',role:'user',kind:'dialogue',text:raw}))throw Error('Revisa el tamaño del texto o retira posibles datos sensibles. El pedido quedó fuera del análisis.');
    const p=reviewPrompt(raw);
    return out(p,'REVERSE · Revisión local del pedido\n'+promptText(p));
  }
  if(mode==='--contraejemplo'){
    const {lab}=await import('./ensayo-datos.mjs');return out(lab,labText());
  }
  const policies=loadPolicies(base),folder=join(home,'REVERSE-Taller');
  const root=existsSync(folder)?realpathSync(folder):folder;
  if(mode==='--memoria')return out(policies,policies.length?'Reglas activas · '+policies.map(x=>x.scope).join(', '):'No hay reglas de verificación activas.');
  if(mode==='--demo'&&rest.length>1)throw Error('Elige un solo ejemplo.');
  const selector=mode==='--demo'?'demo-'+(rest[0]||'sintaxis'):mode==='--preguntar'?rest[1]:rest[0];
  const makeExample=id=>id==='demo'||id?.startsWith('demo-');
  const simulated=makeExample(selector);
  if(simulated&&mode==='--entrenar')throw Error('Las demostraciones no se incorporan. Elige una sesión real del taller.');
  const sessions=simulated&&mode!=='--comparar'?[]:await recent(real,withDatabase);
  if(mode==='--sesiones'){
    const items=sessions.slice().sort((a,b)=>b.end-a.end).slice(0,20).map(s=>({id:s.id,turnos:s.turns.length,
      pedido:tidy(s.turns.at(-1)[0].role==='user'?s.turns.at(-1)[0].text:'',82)}));
    return out(items,items.map(s=>s.id+' · '+s.turnos+' turno(s) · '+s.pedido).join('\n')||'Aún no hay sesiones del taller.');
  }
  if(mode==='--mis-prompts'){
    const summary=historyOfPrompts(sessions);
    const view=summary.issues.map(x=>'• '+x.title+' · '+x.count+' de '+summary.total+' sesiones');
    return out(summary,['REVERSE · Revisión de tus pedidos',...view,'Sesiones revisadas · '+summary.total,'Cada señal cuenta una vez por sesión. No indica qué causó un fallo.'].join('\n'));
  }
  if(mode==='--patrones'){
    const data=discover(sessions,root);return out(data,reportPatterns(data));
  }
  function read(id,permission=false){
    const sample=makeExample(id);
    const {events,ref,previous}=sample?{events:demo(id==='demo'?'sintaxis':id.slice(5)),ref:id}:resolveTurn(sessions,id);
    const r=analyze(events,{root,permission,previous,audit:sample?createAudit():engine,policies:sample?[]:policies});
    return {events,r:{...r,turn:ref,synthetic:sample}};
  }
  if(mode==='--comparar'){
    if(rest.length!==2)throw Error('Selecciona dos turnos. Ejemplo · --comparar demo-sintaxis demo-otro');
    const a=read(rest[0]).r,b=read(rest[1]).r;return out([a,b],compare(a,b));
  }
  if(rest.length>(mode==='--preguntar'?2:1))throw Error('Pon la pregunta entre comillas e indica un solo turno opcional.');
  const {r,events}=read(selector,mode==='--entrenar');
  if(mode==='--lenguaje')return out(r.language,reportReading(r.language));
  if(mode==='--ver-prompt')return out(r.prompt,promptText(r.prompt));
  if(mode==='--dialogar')return talk(r);
  if(mode==='--preguntar')return out({turn:r.turn,answer:answer(r,rest[0])},answer(r,rest[0]));
  let footer='';
  if(liveEnd&&!simulated&&mode==='--explicar')footer='\nAprendizajes de lectura guardados ahora · '+saveAudit(base,engine).length;
  if(mode==='--entrenar'){
    r.saved=persist(base,r,events);
    footer=r.saved?'\nGuardé la regla de '+r.training.scope+' y comprobé que se puede reabrir.':'\nLa memoria activa quedó intacta.';
  }else if(r.training?.passed&&!simulated)footer+='\nPara incorporar esta regla tras revisarla usa --entrenar '+r.turn;
  if(simulated)footer+='\nPuedes conversar sobre este caso con --dialogar '+selector;
  out(r,(simulated?'Ejercicio local con tutor programado · sin conexión ni guardado de reglas\n':'')+report(r)+'\n'+footer);
}
