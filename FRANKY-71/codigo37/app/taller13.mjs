import {conversacionIR} from './deduccion14.mjs';
import {practicar,consultarIR} from './curso14.mjs';
import {dialogueDesk} from './lenguaje13.mjs';
import {chain,chainCommand,matchFields,layout} from './combinacion13.mjs';
import {cards,resolveId,run,circuit,info} from './genesis13.mjs';
import {check} from './nucleo13.mjs';
import {challengeText} from './reto13.mjs';
import {reviewPrompt,promptText} from './observa/prompt.mjs';
import {answer as explain,sections} from './observa/voz.mjs';
import {readReply,reportReading} from './observa/lectura.mjs';
import {normalize} from './observa/observer-normalize.mjs';
import {inventoryText} from './observa/memoria-auto.mjs';
const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const token=s=>[...new Set(norm(s).split(' ').filter(w=>w.length>2&&!['por','los','una','que','las','con','del','mis','para','como','este','puedo','usar','sobre','quiero','cuanto','demuestra'].includes(w)).map(w=>w.length>4?w.replace(/s$/,''):w))];
let index;
function prepare(){
 if(index)return index;
 const counts=new Map(),docs=[];
 for(const [key,c]of Object.entries(cards)){
   const title=token(c.name),keywords=token([c.domain,c.scope,c.question,c.code,key].join(' ')),all=new Set([...title,...keywords]);
   for(const t of all)counts.set(t,(counts.get(t)||0)+1);
   docs.push({key,c,title:new Set(title),all})
 }
 index={docs,counts};return index
}
export function search(text,n=5){
 const direct=resolveId(text);if(direct)return [direct];
 const q=token(text),{docs,counts}=prepare(),results=[];
 for(const {key,c,title,all}of docs){
   let score=0;
   for(const w of q)if(all.has(w))score+=Math.log(1+docs.length/counts.get(w))*(title.has(w)?2:1);
   if(score)results.push([key,score*(c.run?1.08:1)*(c.run?.steps?1.12:1)])
 }
 return results.sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0])
}
const display=x=>typeof x==='string'?x.replaceAll('_',' '):JSON.stringify(x);
const heading=k=>k+' · '+cards[k].name+(cards[k].run?'':' · solo consulta');
const show=(x,max=900)=>{const s=display(x);return s.length>max?s.slice(0,max)+'…':s};
function results(text){
 const keys=search(text);return keys.length?keys.map(heading).join('\n')+'\nAbre una ficha con /ficha y su código. Para verla trabajar usa /ejemplo y el código.':'No encontré una coincidencia clara. Prueba /buscar interferencia o /buscar tareas concurrentes.'
}
export function details(k){
 const c=cards[k],m=c.run;
 const lines=[heading(k)];
 if(c.domain!==c.name)lines.push(c.domain);
 if(c.question||c.scope)lines.push(c.question||c.scope);
 if(c.group)lines.push('Familia · '+c.group);
 if(m){
   if(c.rep==='plan')lines.push('Hechos · '+m.facts.join(', '),'Acciones · '+m.actions.join(', '));
   if(m.alphabet)lines.push('Símbolos · '+m.alphabet.join(', '));
   const f=m.fields??m.program?.fields??m.inputs;
   // En diálogo, program es una lista y su método keys no es una lista de campos.
   if(f)lines.push('Campos · '+[m.keys,m.program?.keys,f,Object.keys(f)].find(Array.isArray).join(', '));
   if(layout(c).shape==='raw')lines.push('En /combina usa un argumento con la entrada completa, incluido su formato.');
   if(m.kind==='integer')lines.push('Enteros de '+(m.signed?'−32':'0')+' a 32'+(m.valid?' · '+m.valid:''));
   lines.push('Ejercicio de ejemplo\n/usa '+k+' '+JSON.stringify(c.example))
 }else lines.push(k==='specialty:R48'?'En FRANKY para Termux prueba /ejemplo R48. Requiere Python 3.10 o posterior.':'Componente histórico de conversación. La charla usa su propia entrada.');
 if(c.deps.length)lines.push('Depende de '+c.deps.length+' registros · '+c.deps.slice(0,6).join(', ')+(c.deps.length>6?' …':''));
 return lines.join('\n')
}
function parse(s,c){
 s=s.trim();
 if(!s)return {};
 if(c?.rep==='dialogue'&&!s.startsWith('[')&&!s.startsWith('"'))return s;
 if(c?.run?.kind==='text'&&!s.startsWith('\"'))return s;
 if(/^[\[{"-]|^\d+$/.test(s)&&!(/^-?\d+(?:\s+-?\d+)+$/.test(s))){
   try{return JSON.parse(s)}catch{throw Error('Revisa el formato JSON o usa campo=valor.')}
 }
 if(c?.run?.kind==='text')return s;
 if(/^(-?\d+)(?:\s+-?\d+)+$/.test(s))return s.split(/\s+/).map(Number);
 const obj=Object.create(null);
 for(const token of s.split(/\s+/)){
   const m=token.match(/^([\p{L}_][\p{L}_\d]*)=(.+)$/u);check(m&&!Object.hasOwn(obj,m[1]),'Usa valores como rama_b=16 o un objeto JSON.');
   const [,k,v]=m;
   obj[k]=/^-?\d+$/.test(v)?Number(v):/^(?:true|s[ií]|false|no)$/i.test(v)?/^(?:true|s[ií])$/i.test(v):v
 }
 return {...obj}
}
const structured=x=>x&&typeof x==='object'&&!Array.isArray(x);
function reply({k,result:r,example,prior,x},why=false){
 const prefix=k==='circuito'?'Simulación algebraica · '+x.n+(x.n===1?' cúbit':' cúbits'):k.startsWith('cadena:')?'Combinación · '+k.slice(7):heading(k);
 if(r.status==='ask')return prefix+'\nFalta · '+r.missing.join(', ')+(r.options?.length?'\nPosibles resultados · '+r.options.map(display).join(' / '):'')+'\nCompleta con /dato campo=valor o un objeto JSON.';
 if(r.status!=='answer')return prefix+'\n'+r.why;
 const lines=[prefix+(example?' · ejemplo del banco':'')];
 if(example||why)lines.push('Entrada · '+show(x));
 if(cards[k]?.rep==='plan'){
    const y=r.value;
    if(prior?.result.value?.coste!=null)lines.push('Coste anterior · '+prior.result.value.coste);
    if(y.situacion==='sin_ruta')lines.push('Sin ruta con estas condiciones. Prueba /volver o permite otra acción.');
    else if(y.situacion==='logrado')lines.push('La meta ya está cumplida. Coste 0.');
    else lines.push('Coste total · '+y.coste+' · '+y.acciones.length+' pasos',y.acciones.map((a,i)=>(i+1)+'. '+a.replaceAll('_',' ')+' (+'+y.costes[i]+')').join('\n'));
    if(why)lines.push('Estados · '+show(y.estados));
    if(y.acciones.length)lines.push('Prueba «¿Y si bloqueo '+y.acciones[0].replaceAll('_',' ')+'?»');
    return lines.join('\n')
 }
 if(prior?.result.status==='answer')lines.push('Antes · '+show(prior.result.value));
 if(r.steps?.length)for(const p of r.steps)lines.push('  '+p.label+' · '+p.key+' → '+show(p.value,135));
 if(r.signals&&why)lines.push('Señales · '+show(r.signals));
 if(r.basis?.length)lines.push('Deciden · '+r.basis.join(', '));
 lines.push('Resultado · '+show(r.outputs?Object.fromEntries(r.outputs.map((key,i)=>[key,r.value[i]])):r.value));
 if(k==='specialty:O06')lines.push('La rama más lenta tarda '+Math.max(x.rama_a,x.rama_b)+'. Con la barrera, el ciclo tarda '+r.signals.ciclo+'. Termina en '+(x.inicio+r.signals.ciclo)+' y el plazo es '+x.plazo+'.');
 if(k==='circuito')lines.push('Pesos · '+r.weights.join(' ')+' · norma '+r.norm);
 if(cards[k]?.rep==='proposito'&&!why)lines.push('Prueba /cambia peticion=escuchar o /cambia evidencia=contradictoria.');
 else if(structured(x)&&k!=='circuito'&&!why)lines.push('Prueba /cambia campo=valor o /limite campo.');
 return lines.join('\n')
}
function nearest(last,field){
 check(last?.result.status==='answer'&&structured(last.x)&&last.k!=='circuito','Primero resuelve un caso con campos.');
 const {x,k,result}=last;
 check(Object.hasOwn(x,field)&&['boolean','number'].includes(typeof x[field]),'Elige un campo numérico o lógico de este caso.');
 const y=x[field],delta=typeof y==='boolean'?[!y]:Array.from({length:128},(_,i)=>y+(i%2?1:-1)*(1+(i>>1)));
 let count=0;
 for(const v of delta){
    let r;try{r=last.spec?chain(last.spec,{...x,[field]:v}):run(k,{...x,[field]:v})}catch{continue}
    if(r.status!=='answer')continue;count++;
    if(JSON.stringify(r.value)!==JSON.stringify(result.value))return 'Al cambiar solo '+field+' de '+y+' a '+v+', el resultado pasa de «'+show(result.value,180)+'» a «'+show(r.value,180)+'». Es el cambio más cercano que encontré entre los valores válidos ensayados. Tu caso original sigue intacto.'
 }
 return 'No vi otro resultado en '+count+' alternativas válidas. Busqué hasta 64 unidades en cada dirección o el valor lógico opuesto.'
}
export const welcome='Prueba /practica R02, /inversa APK o /familias. Con /ayuda ves todas las opciones.';
export const help13=[
 'Taller de FRANKY',
 '/inversa TEMA · /familias · /practica R02',
 '/inferir 0,2 1,5 2,8 3,11 4,14 | 5,17 6,20 7,23',
 '/entrena NOMBRE PARES | PRUEBAS · /predice NOMBRE X · /leyes',
 '/ejemplo plan:mover · /ejemplo talk:metafora · /ejemplo compose:ruta-viajes',
 '/buscar TEMA · /ficha CÓDIGO · /ejemplo CÓDIGO · /usa CÓDIGO DATOS',
 '/dato campo=valor · /cambia campo=valor · /limite campo · /porqué · /volver',
 '/reto eco 1 1 1; 2 2 2; 3 3 3 · /predecir eco 9 4 · /corrige eco 1 1 1',
 '/resuelve campo=valor … · /combinaciones',
 '/combina calor XI-04 u q w | XI-15 @1.final s t',
 '/aplica calor u=40 q=15 w=11 s=3 t=4',
 '/combina equipo texto:equipo frase | III-15 @1 rotulo legible claro',
 '/aplica equipo {"frase":"equipo=Azul-Norte","rotulo":"Azul-Norte","legible":true,"claro":true}',
 '/bell · /circuito {"n":2,"puertas":[["H",0],["CX",0,1]]}',
 '/prompt PEDIDO · /leer RESPUESTA · /ultimo · /pregunta ¿Qué quedó pendiente?',
 '/lecciones · /aprende · /estado · /nuevo · /pausa · /reanuda · /salir'
].join('\n');
export function createDesk(){
 const language=dialogueDesk(cards);
 let last=null,history=[],report=null;
 function solve(k,x,example=false,compare=false,spec=null){
   const result=spec?chain(spec,x):k==='circuito'?circuit(x):run(k,x),prior=compare?last:null;
   const trial={k,x,example,result,spec};const msg=reply({...trial,prior});
   if(result.status!=='abstain'){
     if(last)history=[...history.slice(-6),last];last=trial
   }
   return msg
 }
 function update(changes){
   check(last&&structured(last.x)&&last.k!=='circuito','Primero abre un ejemplo con campos.');
   const x={...last.x};check(structured(changes));
   for(const [k,v] of Object.entries(changes)){
     check(!['constructor','__proto__','prototype'].includes(k));
     x[k]=structured(v)&&structured(x[k])?{...x[k],...v}:v
   }
   return solve(last.k,x,false,true,last.spec)
 }
 function talk(q,{profile,audit,policies,save,learn,prioridad=false}){
   const text=norm(q);if(q.startsWith('/'))language.reset();
   const ir=consultarIR(q)??conversacionIR(profile,q,save);if(ir!==null)return ir;
   const practice=q.match(/^(?:\/practica|practica|resuelve el caso)\s+(R\d{2})$/i);
   if(practice){
     const s=practicar(practice[1].toUpperCase());
     return [s.familia+' · '+s.nombre,s.origen+' · '+s.fuente,s.pregunta,solve(resolveId(s.id),s.entrada,true)].join('\n')
   }
   const combo=chainCommand(q,profile,save,parse,solve);if(combo!==null)return combo;
   const direct=q.match(/^(?:\/resuelve|resuelve|calcula con) (.+)$/i);
   if(direct&&(q.startsWith('/')||direct[1].includes('=')||direct[1].startsWith('{'))){
     const choices=matchFields(parse(direct[1]));
     if(choices.length===1)return solve(choices[0].key,choices[0].x);
     if(!choices.length)return 'No hay una ficha con esos campos exactos. Usa /buscar seguido del tema.';
     return 'Hay varias interpretaciones. Elige con /usa y el código.\n'+choices.slice(0,6).map(v=>heading(v.key)).join('\n')
   }
   if(q==='/nuevo'){last=null;history=[];report=null;return null}
   if(q==='/lecciones')return inventoryText(audit)+'\nReglas de verificación · '+(policies.map(p=>p.scope).join(', ')||'ninguna');
   if(q==='/aprende')return learn(report);
   if(q==='/ultimo'||/^que (observo|observaste|viste en opencode|dijo deepseek)$/.test(text)){
     if(!report)return 'Aún no recibí un turno público en esta sesión. Consulta /estado.';
     const s=sections(report);return [s.lenguaje,s.resultado,s.siguiente].join('\n')
   }
   if(q.startsWith('/pregunta ')||report&&/^(que quedo pendiente|que entendiste|que (aprendiste|usaste)|en que te basas|se contradijo|que pedi mal|lo pedi mal|que harias|que fallo|te equivocaste)$/.test(text))return report?explain(report,q.replace(/^\/pregunta /,'')):'No tengo un turno vinculado en este hilo.';
   if(q.startsWith('/leer ')||q.startsWith('/prompt ')){
     const isUser=q.startsWith('/prompt '),raw=q.slice(isUser?8:6);
     const e=normalize({v:1,source:'opencode',kind:'dialogue',session:'local',message:'local',part:'local',role:isUser?'user':'assistant',text:raw});
     check(e,'Omití datos privados o un texto no admitido.');
     return isUser?promptText(reviewPrompt(e.text)):reportReading(readReply(e.text),true)
   }
   if(q==='/banco')return info();
   if(q==='/bell'||/^(simula|crea) (un |el )?(estado|par) de bell$/.test(text))return solve('circuito',{n:2,puertas:[['H',0],['CX',0,1]]});
   if(q.startsWith('/circuito '))return solve('circuito',parse(q.slice(10)));
   if(q==='/volver'){check(history.length,'No hay un caso anterior.');last=history.pop();return reply(last,true)}
   if(q==='/porque'||q==='/porqué'||(last&&['por que','como llegaste a eso','como lo calculaste'].includes(text)))return last?reply(last,true):'Abre primero un caso.';
   if(q.startsWith('/limite '))return nearest(last,q.slice(8).trim());
   if(/^\/(cambia|dato) /.test(q))return update(parse(q.slice(q.indexOf(' ')+1)));
   if(last&&cards[last.k]?.rep==='plan'&&/^y si /.test(text)){
     const change=text.match(/^y si (?:tambien )?(bloqueo|desbloqueo) (.+)$/),price=text.match(/^y si (.+) cuesta (\d+)$/);
     if(change||price){
       const action=cards[last.k].run.actions.find(a=>norm(a)===(change?change[2]:price[1]));
       check(action,'Acciones posibles · '+cards[last.k].run.actions.join(', '));
       const banned=new Set(last.x.bloqueadas||[]),prices={...last.x.costes};
       if(change?.[1]==='bloqueo'){banned.add(action);delete prices[action]}
       else if(change)banned.delete(action);
       else{check(!banned.has(action),'Primero desbloquea esa acción.');prices[action]=Number(price[2])}
       return solve(last.k,{...last.x,bloqueadas:[...banned],costes:prices},false,true)
     }
   }
   if(last&&structured(last.x)&&/^y si /.test(text)){
     const m=q.match(/^¿?y si (?:la |el )?(.+?) (?:tarda|vale|es|mide|sube a|baja a|pasa a|fuera) (-?\d+|s[ií]|no|true|false)\??$/i);
     if(m){const k=Object.keys(last.x).find(k=>norm(k)===norm(m[1]));check(k,'Elige uno de estos campos · '+Object.keys(last.x).join(', '));return update(parse(k+'='+m[2]))}
   }
   const b=q.match(/^(?:\/buscar|busca(?: habilidades)?(?: para| de| sobre)?|qu[eé] sabes hacer (?:con|sobre))\s+(.+)/i);
   if(b)return results(b[1]);
   const a=q.match(/^(?:\/(ficha|ejemplo|usa)|(?:usa|ejecuta|prueba))\s+([A-Za-z0-9:_-]+)(?:\s+(.+))?$/i);
   if(a){
     const key=resolveId(a[2]);if(!key&&!a[1])return null;
     if(!key)return results(a[2]);
     const c=cards[key],op=a[1]?.toLowerCase();
     if(op==='ficha'||!c.run)return details(key);
     if(op==='ejemplo'||(!a[3]&&/^prueba /i.test(q)))return solve(key,c.example,true);
     if(!a[3]&&!structured(c.example))return details(key);
     return solve(key,parse(a[3]||'',c))
   }
   const exercise=challengeText(profile.retos,q,profile.topics.paused);
   if(exercise!==null){if(!profile.topics.paused)save();return exercise}
   // Las órdenes de práctica siguen accesibles. En charla el hilo mantiene
   // la elección, la nueva expresión o la petición de escucha entre turnos.
   if(prioridad){language.reset();return null}
   return language.read(q)
 }
 return {talk,setReport:r=>{report=r},reset:()=>{language.reset();last=null;history=[];report=null}}
}
