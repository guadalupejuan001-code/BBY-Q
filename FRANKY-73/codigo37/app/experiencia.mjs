/* Evidencia previa a cada resultado. Los pronósticos se puntúan antes de
 * actualizar y el contenido de los mensajes nunca se ejecuta como código. */
import {createHash} from 'node:crypto';
import {interpretCheck} from './observa/analisis.mjs';
export const hash=s=>createHash('sha256').update(s).digest('hex');
export const initial=()=>({n:0,scored:0,correct:0,retired:0,seen:[],patterns:{},last:null});
const normal=s=>String(s||'').replace(/^\.\//,'');
function pathOf(s,root){
 if(typeof s!=='string'||!s||s.includes('..'))return '';
 return normal(s.startsWith(root+'/')?s.slice(root.length+1):s)
}
function recognized(c,e){
 if(!c||e.status!=='completed'||![0,1].includes(c.code)||typeof e.output!=='string')return false;
 if(/\b(not found|permission denied|no such file|no tests (?:ran|collected)|cannot find module|module not found|killed|timeout|timed out|interrupted|not installed|not recognized|command failed to start)\b/i.test(e.output))return false;
 if(c.scope==='sintaxis')return c.code===0?!/syntaxerror|syntax error/i.test(e.output):/syntaxerror|syntax error|invalid syntax/i.test(e.output);
 if(c.scope!=='pruebas')return false;
 const m=e.output.match(/(?:#\s*|ℹ\s*)pass\s+(\d+)\b/i)||e.output.match(/\b(\d+)\s+passed\b/i);
 const f=e.output.match(/(?:#\s*|ℹ\s*)fail\s+(\d+)\b/i)||e.output.match(/\b(\d+)\s+failed\b/i);
 if(/\b[1-9]\d*\s+(?:skipped|errors?|deselected)\b|(?:#\s*|ℹ\s*)skipped\s+[1-9]/i.test(e.output))return false;
 return c.code===0?Number(m?.[1])>0&&!Number(f?.[1]):Number(f?.[1])>0
}
function classify(net,features,y){
 const key=features.join('|');
 const z=net.patterns[key]??={run:0,previous:null,forecast:null,hits:0,errors:0};
 const prior=z.forecast;
 net.n++;
 if(prior!==null){
   net.scored++;
   if(prior===y){net.correct++;z.hits++}
   else{net.retired++;z.errors++;z.forecast=null}
 }
 z.run=y===z.previous?Math.min(z.run+1,9999):1;z.previous=y;
 if(z.run>=3)z.forecast=y;
 return {features,prior,outcome:y,after:z.forecast,retracted:prior!==null&&prior!==y,created:prior===null&&z.forecast!==null}
}
export function observe(net,events,root,report){
 if(!events?.length||events.some(e=>e.kind==='gap')||report?.prompt?.action?.verdict==='limite_excedido'||report?.prompt?.code==='contradiccion')return [];
 const id=hash(JSON.stringify([events[0].session,events[0].message]));
 if(net.seen.includes(id))return [];
 const toolEvents=events.filter(e=>e.kind==='tool');
 if(!toolEvents.length||toolEvents.some(e=>e.status!=='completed'||!['read','edit','write','bash'].includes(e.tool)))return [];
 const steps=[];const targets=new Set(),edits=new Map(),previous=new Map();
 const requested=Array.from(new Set((events[0].text||'').match(/[\w./-]+\.(?:js|cjs|mjs|py|sh|rb|ts)\b/g)||[])).map(t=>pathOf(t,root));
 if(requested.length>1)return [];
 for(const e of toolEvents){
   if(e.tool==='read')continue;
   if(e.tool==='write'||e.tool==='edit'){
     const p=pathOf(e.input?.filePath,root);if(!p||e.tool==='edit'&&e.input.oldString===e.input.newString)return [];
     edits.set(p,e.tool);targets.add(p);continue
   }
   const c=interpretCheck(e,root);
   if(!recognized(c,e)||!c.path||!/^[-_a-zA-Z0-9./]+$/.test(c.path))return [];
   targets.add(c.path);
   if(targets.size!==1||requested.length&&requested[0]!==c.path)return [];
   const before=previous.get(c.key);
   const state=before===undefined?'inicio':before===0?'tras_acierto':'tras_fallo';
   const change=edits.get(c.path)||'sin_edicion';
   const family=c.scope==='sintaxis'?c.language:c.command.startsWith('node')?'Node':'Python';
   const features=[family,c.scope,change,state];
   if(!steps.some(z=>z.features.join()===features.join()))steps.push({features,y:c.code===0});
   previous.set(c.key,c.code);edits.delete(c.path)
 }
 if(targets.size!==1||edits.size||!steps.length)return [];
 net.seen.push(id);if(net.seen.length>512)net.seen.shift();
 const results=steps.map(x=>classify(net,x.features,x.y));
 net.last=results.at(-1);return results
}
const outcome=x=>x?'salida favorable':'fallo';
export function explainEvent(t){
 const place=t.features.join(' · ').replaceAll('_',' ');
 const msg=t.retracted?'Mi pronóstico falló. Lo retiré.':t.created?'Tras tres casos seguidos, propongo provisionalmente '+outcome(t.after)+' para este contexto.':t.prior!==null?'Coincidió con mi pronóstico previo.':'Aún necesito más casos.';
 return place+' → '+outcome(t.outcome)+'. '+msg
}
export function summarize(net){
 const active=Object.values(net.patterns).filter(z=>z.forecast!==null);
 return 'OpenCode · '+net.n+' comprobaciones admitidas, '+active.length+' patrones provisionales, '+net.correct+' aciertos en '+net.scored+' pronósticos previos y '+net.retired+' retirados.'+(net.last?'\nÚltima comprobación · '+explainEvent(net.last):'')
}
/* Tareas nuevas identificadas por el usuario. Se deduce una relación con
 * coeficientes enteros. La tercera fila debe identificar la hipótesis junto
 * a las demás, nunca se usan ejemplos de confirmación para reparar la misma versión. */
const terms=[['a',(a,b)=>a],['b',(a,b)=>b],['a×b',(a,b)=>a*b],['a²',a=>a*a],['b²',(a,b)=>b*b],
 ['|a−b|',(a,b)=>Math.abs(a-b)],['mínimo',(a,b)=>Math.min(a,b)],['máximo',(a,b)=>Math.max(a,b)]];
function value(m,a,b){return m.c+m.x*terms[m.u][1](a,b)+m.y*terms[m.v][1](a,b)}
const integer=n=>Number.isSafeInteger(n)&&Math.abs(n)<=10000000;
function allowed(a,b){return [a,b].every(n=>Number.isInteger(n)&&Math.abs(n)<=100)}
function formula(m){
 return [[m.x,terms[m.u][0]],[m.y,terms[m.v][0]],[m.c,'']].filter(([n])=>n).map(([n,name])=>(n<0?'− ':'+ ')+(Math.abs(n)===1&&name?'':String(Math.abs(n))+(name?'·':''))+name).join(' ').replace(/^\+ /,'')||'0'
}
const witness=[[-100,11],[1,2],[3,5],[8,4],[0,0],[0,3],[-1,-8],[3,3],[9,0],[7,-1],[0,-3],[100,100]];
function candidatesFor(rows){
 const candidates=new Map();
 for(let u=0;u<terms.length;u++)for(let v=u+1;v<terms.length;v++){
   const points=rows.map(([a,b,t])=>[terms[u][1](a,b),terms[v][1](a,b),t]);
   const [a,b,t]=points[0];let m=null;
   // El primer desplazamiento no nulo basta como pivote. Si todos los
   // demás son paralelos, ninguna otra pareja puede identificar la regla.
   const i=points.findIndex(([x,y])=>x!==a||y!==b);
   if(i<0)continue;
   const [x,y,z]=points[i].map((k,p)=>k-points[0][p]);
   for(let j=i+1;j<points.length&&!m;j++){
      const [r,s,h]=points[j].map((k,p)=>k-points[0][p]);
      const det=x*s-y*r;if(!det)continue;
      const l=(z*s-h*y)/det,w=(x*h-r*z)/det;
      m={u,v,x:l,y:w,c:t-l*a-w*b}
   }
   if(!m||![m.x,m.y,m.c].every(v=>Number.isInteger(v)&&Math.abs(v)<=999))continue;
   if(rows.some(([a,b,t])=>value(m,a,b)!==t))continue;
   const shape=witness.map(([a,b])=>value(m,a,b)).join(',');
   const other=candidates.get(shape);
   if(!other||formula(m).length<formula(other).length)candidates.set(shape,m)
 }
 return candidates
}
function induce(rows){
 const candidates=candidatesFor(rows);
 if(candidates.size!==1)return null;
 const m=[...candidates.values()][0];return {...m,formula:formula(m)}
}

// Una regla c + x·U + y·V requiere tres puntos no alineados en el plano
// (U,V). Si faltan, aún no podemos enumerar sus coeficientes. Conservamos
// las proyecciones incompletas para puntuar entradas que añadan información.
function missingDirections35(rows){
 const features=([a,b])=>terms.map(([,f])=>f(a,b));
 const [origin,...points]=rows.map(features),gaps=[];
 for(let u=0;u<terms.length;u++)for(let v=u+1;v<terms.length;v++){
   let x=0,y=0,full=false;
   for(const p of points){
     const dx=p[u]-origin[u],dy=p[v]-origin[v];
     if(!x&&!y){x=dx;y=dy}
     else if(x*dy!==y*dx){full=true;break}
   }
   if(!full)gaps.push({u,v,x,y})
 }
 return (a,b)=>{
   if(!gaps.length)return 0;
   const p=features([a,b]);let gain=0;
   for(const {u,v,x,y} of gaps){
     const dx=p[u]-origin[u],dy=p[v]-origin[v];
     if((x||y)?x*dy!==y*dx:dx||dy)gain++
   }
   return gain
 }
}
const axis35=[0,1,-1,2,-2,3,-3,4,-4,5,-5];
function better35(score,best){
 if(!best)return true;
 for(let i=0;i<score.length;i++)if(score[i]!==best[i])return score[i]<best[i];
 return false
}
// Consulta pura. Las respuestas solo entran por task(), nunca por la propia
// predicción. Los grupos comparan las reglas ajustables del motor existente.
export function preguntar35(t){
 if(!t||t.active!==false||t.disputed||!Array.isArray(t.train)||!t.train.length||
    !Array.isArray(t.test)||t.test.length>=3||t.train.length+t.test.length>=64||
    !Number.isSafeInteger(t.revisions)||t.revisions<0)return null;
 const rows=[...t.train,...t.test],seen=new Set(),outputs=new Set();
 const signs=[new Set(),new Set(),new Set()];
 for(const row of rows){
   if(!Array.isArray(row)||row.length!==3)return null;
   const [a,b,y]=row;
   if(!allowed(a,b)||!integer(y)||seen.has(a+','+b))return null;
   seen.add(a+','+b);outputs.add(y);
   signs[0].add(Math.sign(a));signs[1].add(Math.sign(b));signs[2].add(Math.sign(a-b))
 }
 const fits=t.train.length<3?[]:[...candidatesFor(t.train).values()];
 const model=t.train.length>=5&&fits.length===1?fits[0]:null;
 if(model){
   if(!t.model||['u','v','x','y','c'].some(k=>model[k]!==t.model[k])||
      t.model.formula!==formula(model)||t.test.some(([a,b,y])=>value(model,a,b)!==y))return null
 }else if(t.model!==null||t.test.length)return null;
 const gain=missingDirections35(rows);
 let best=null,question=null;
 // Las 121 sondas cubren entradas positivas, negativas, nulas e iguales.
 // Siempre quedan pares libres porque cada tarea admite como máximo 64.
 for(const a of axis35)for(const b of axis35){
   if(seen.has(a+','+b))continue;
   const groups=new Map();
   for(const fit of fits){
     const y=value(fit,a,b);groups.set(y,(groups.get(y)||0)+1)
   }
   const sizes=[...groups.values()],worst=sizes.length?Math.max(...sizes):0;
   const prediction=model?(value(model,a,b)||0):null;
   const novelty=[a,b,a-b].filter((v,i)=>!signs[i].has(Math.sign(v))).length;
   // Primero separar en el peor caso. Si hay empate, minimizar el grupo
   // esperado, ampliar el rango del ajuste y variar las condiciones.
   const score=[worst,sizes.reduce((s,n)=>s+n*n,0),-gain(a,b),-novelty,
     Number(outputs.has(prediction)),Math.abs(a)+Math.abs(b),Math.max(Math.abs(a),Math.abs(b))];
   if(!better35(score,best))continue;
   best=score;
   const split=groups.size>1;
   question={a,b,tipo:model?'contrastar':split?'separar':'explorar',
     grupos:fits.length,peor:worst,prediccion:prediction,
     alternativas:split?[...groups.keys()].slice(0,4):[]}
 }
 return question
}
export function task(bank,text,paused=false){
 const q=String(text).normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
 const m=q.match(/^(ejemplo|ejemplos|calcula|estado|olvida) ([a-z][a-z0-9_-]{0,18})(?:\s+(.+))?$/);
 if(!m)return null;
 const [,op,tag,data]=m,k='t_'+tag;
 const old=bank[k];
 if(op==='estado'||op==='olvida'){
   if(!old||data)return null;
   if(op==='olvida'){if(paused)return 'El aprendizaje está en pausa.';delete bank[k];return 'Olvidé la tarea '+tag+'.'}
   return describe(tag,old)
 }
 if(op==='calcula'){
   if(!old)return null;
   const match=data?.match(/^(-?\d+)\s+(-?\d+)$/);
   if(!match||!allowed(+match[1],+match[2]))return 'Necesito dos enteros entre −100 y 100.';
   if(!old.active)return 'Para '+tag+' aún no tengo una regla confirmada. '+describe(tag,old);
   return tag+' · '+value(old.model,+match[1],+match[2])+' según la regla provisional '+old.model.formula+'.'
 }
 if(!data||!/^[-\d]/.test(data))return null;
 if(paused)return 'El aprendizaje está en pausa.';
 if(!old&&Object.keys(bank).length>=32)return 'Hay 32 tareas. Puedes retirar una con «olvida NOMBRE».';
 const examples=data.split(/\s*;\s*/).map(s=>s.trim().split(/[,\s=]+/));
 if(examples.length>16||examples.some(a=>a.length!==3||a.some(v=>!/^[-]?\d{1,8}$/.test(v))||!allowed(+a[0],+a[1])||!integer(+a[2])))
   return 'Usa «ejemplo nombre a b resultado» con dos enteros entre −100 y 100.';
 const t=old?JSON.parse(JSON.stringify(old)):{train:[],test:[],revisions:0,model:null,active:false};
 if(t.train.length+t.test.length+examples.length>64)return 'Límite de 64 casos en esa tarea. Se conserva la versión anterior.';
 let revised=false;
 for(const triple of examples){
    const [a,b,y]=triple.map(Number),prior=[...t.train,...t.test].find(r=>r[0]===a&&r[1]===b);
    if(prior&&prior[2]===y)continue;
    if(prior){t.disputed=true;t.active=false;bank[k]=t;return 'Conflicto en '+tag+'. Suspendí la regla. Revisa los datos y usa «olvida '+tag+'» para reiniciar esa tarea.'}
    if(t.disputed)return 'Tarea en conflicto. Revisa sus datos antes de empezar de nuevo.';
    if(t.model&&value(t.model,a,b)===y){t.test.push([a,b,y]);t.active=t.test.length>=3;continue}
    if(t.model){t.train.push(...t.test);t.test=[];t.model=null;t.active=false;t.revisions++;revised=true}
    t.train.push([a,b,y]);if(t.train.length>=5)t.model=induce(t.train)
 }
 bank[k]=t;return (revised?'La predicción falló. Retiré la regla anterior y volví a contrastar los datos. ':'')+describe(tag,t)
}
function describe(tag,t){
 return tag+' · '+(t.disputed?'suspendida por datos incompatibles':t.active?'regla provisional '+t.model.formula:t.model?'en contraste':'buscando una relación única')+'. '+t.train.length+' casos de ajuste y '+t.test.length+(t.test.length===1?' comprobación posterior. Revisiones · ':' comprobaciones posteriores. Revisiones · ')+t.revisions+'.'
}
