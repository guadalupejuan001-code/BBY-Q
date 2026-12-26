// Encadenamiento local sin código dinámico. Solo referencias a pasos anteriores.
// El perfil almacena esquemas con nombres de variables. Los valores duran un hilo.
import {cards,resolveId,run} from './genesis13.mjs';
import {ask,answer,abstain,check,record} from './nucleo13.mjs';
const name=/^[a-z][a-z0-9_]{0,23}$/;
const variable=k=>name.test(k)&&!['constructor','prototype','token','clave','password','secret','key','api_key'].includes(k);
// El adaptador de paso traslada un valor completo. No agrega una habilidad al banco.
const enlace={args:['entrada'],shape:'raw'};
function datoJSON(x){
 let nodos=0,caracteres=0;
 function visitar(v,nivel){
   check(nivel<=16&&++nodos<=65536,'Estructura demasiado grande para la combinación.');
   if(v===null||typeof v==='boolean'||Number.isFinite(v))return;
   if(typeof v==='string'){caracteres+=v.length;check(caracteres<=1048576);return}
   check(typeof v==='object','Se esperan datos JSON.');
   const lista=Array.isArray(v),proto=Object.getPrototypeOf(v);
   check(lista?proto===Array.prototype:proto===null||proto===Object.prototype,'Se esperan datos JSON simples.');
   const claves=Reflect.ownKeys(v);
   check(claves.length<=65536&&(!lista||claves.length===v.length+1),'Lista incompleta o demasiado grande.');
   for(const k of claves){
     if(lista&&k==='length')continue;
     check(typeof k==='string'&&!['__proto__','prototype','constructor'].includes(k),'Propiedad no admitida.');
     if(lista)check(/^(0|[1-9]\d*)$/.test(k)&&+k<v.length);
     const d=Object.getOwnPropertyDescriptor(v,k);
     check(d.enumerable&&Object.hasOwn(d,'value'),'Solo datos JSON sin accesores.');
     caracteres+=k.length;check(caracteres<=1048576);
     visitar(d.value,nivel+1)
   }
 }
 visitar(x,0)
}
export function layout(c){
 const cfg=c.run;if(!cfg)return null;
 if(c.rep==='binding'&&cfg.kind==='integer')return {args:cfg.fields,shape:'vec'};
 if(c.rep==='expression'||c.rep==='probability')return {args:['a','b','c','d'],shape:'vec'};
 if(c.rep==='amplitude')return {args:cfg.inputs,shape:'vec',names:cfg.outputs};
 if(c.rep==='proposito')return {args:cfg.fields,shape:'obj'};
 if(c.rep==='foundation')return {args:cfg.keys,shape:'obj',names:cfg.names};
 if(c.rep==='inverse')return {args:cfg.program.keys,shape:'obj',names:cfg.program.names};
 if(c.rep==='evidence')return {args:Object.keys(cfg.fields),shape:'obj'};
 if(c.rep==='original_specialty'||c.rep==='inverse_specialty')return {args:Object.keys(c.example),shape:'obj'};
 // Una frase, lista o estructura nativa viaja entera. Solo run conoce su dominio.
 return {args:['entrada'],shape:'raw'}
}
function parseChain(spec){
 check(spec.length<=800,'La combinación es demasiado larga.');
 const rows=spec.split('|');check(rows.length>=2&&rows.length<=8,'Une de 2 a 8 programas con |.');
 const vars=new Set(),steps=[];
 for(const line of rows){
   const [id,...args]=line.trim().split(/\s+/),key=id==='paso'?'paso':resolveId(id);
   check(key,'Revisa el código de cada paso.');
   const form=key==='paso'?enlace:layout(cards[key]);
   check(form,'Este programa necesita su propia entrada. Usa /ficha '+key+'.');
   check(args.length===form.args.length,key+' necesita estos argumentos en orden · '+form.args.join(', '));
   let linked=false;
   for(const a of args){
     const ref=a.match(/^@([1-7])(?:\.([\p{L}_][\p{L}0-9_]*))?$/u);
     if(!ref){check(variable(a),'Usa un nombre de variable o @ seguido del número de un paso anterior.');vars.add(a);continue}
     const prior=steps[+ref[1]-1];check(prior,'Solo se pueden usar resultados anteriores.');
     if(ref[2])check(prior.form.names?.includes(ref[2]),'Ese paso no produce el campo solicitado.');
     if(+ref[1]===steps.length)linked=true
   }
   check(!steps.length||linked,'Cada paso debe aprovechar el resultado del anterior.');
   steps.push({key,args,form})
 }
 check(steps.some(s=>s.key!=='paso'),'Incluye al menos una habilidad del banco.');
 check(vars.size<=32,'Máximo de 32 variables.');
 return {steps,fields:[...vars]}
}
export function chain(spec,x){
 const {fields,steps:program}=parseChain(spec);
 record(x,fields);
 if(program.some(s=>s.form.shape==='raw'))datoJSON(x);
 const missing=fields.filter(k=>!Object.hasOwn(x,k)||x[k]==null);if(missing.length)return ask(missing);
 const steps=[],outputs=[];
 for(const {args,key,form}of program){
   const values=args.map(a=>{
     if(!a.startsWith('@'))return x[a];
     const [n,k]=a.slice(1).split('.'),p=outputs[+n-1];
     if(!k)return p;check(p&&Object.hasOwn(p,k),'Falta el resultado intermedio '+a+'.');return p[k]
   });
   const input=form.shape==='raw'?values[0]:form.shape==='obj'?Object.fromEntries(form.args.map((k,i)=>[k,values[i]])):values;
   let r;try{r=key==='paso'?answer(input):run(key,input)}catch(e){throw Error('Paso '+(outputs.length+1)+' · '+key+' · '+e.message)}
   if(r.status!=='answer')return abstain('Falta una respuesta aplicable en '+key+'.');
   const value=cards[key]?.rep==='amplitude'?Object.fromEntries(form.names.map((k,i)=>[k,r.value[i]])):r.value;
   outputs.push(value);steps.push({key,label:'Paso '+outputs.length,value})
 }
 return answer(outputs.at(-1),{steps})
}
export function chainCommand(q,profile,save,parse,solve){
 const list=profile.chains??{},m=q.match(/^\/(combina|aplica|borrar-combinacion)\s+([a-z][a-z0-9_]{0,23})(?:\s+(.+))?$/);
 if(q==='/combinaciones')return Object.entries(list).map(([tag,s])=>tag.slice(2)+' · '+s).join('\n')||'Aún no hay combinaciones.';
 if(!m)return null;
 const [,op,name,data]=m,key='c_'+name;
 if(op==='aplica'){
   check(list[key],'No tengo esa combinación. Consulta /combinaciones.');
   return solve('cadena:'+name,parse(data||''),false,false,list[key])
 }
 if(profile.topics.paused)return 'El aprendizaje está en pausa.';
 if(op==='borrar-combinacion'){
   check(list[key]&&data==='confirmar','Usa /borrar-combinacion NOMBRE confirmar.');
   delete list[key];save();return 'Retiré la combinación '+name+'.'
 }
 check(!list[key]&&Object.keys(list).length<32&&data,'Elige un nombre nuevo y una combinación. Máximo de 32.');
 const {fields}=parseChain(data);profile.chains=list;list[key]=data;save();
 return 'Guardé la secuencia '+name+'. Está pendiente de probar con datos. Cada paso conserva sus límites.\n/aplica '+name+' '+fields.map(k=>k+'=?').join(' ')
}
export function matchFields(x){
 const given=Object.keys(x);check(given.length>=2,'Indica al menos dos campos.');const groups=[];
 const norm=k=>k.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
 const names=new Map(given.map(k=>[norm(k),k]));check(names.size===given.length,'Hay campos repetidos.');
 for(const [key,c]of Object.entries(cards)){
   if(!c.run||!['original_specialty','inverse_specialty','binding','inverse','foundation','evidence','proposito'].includes(c.rep))continue;
   const f=layout(c);if(!f||f.shape==='raw'||f.args.length!==given.length||!f.args.every(k=>names.has(norm(k))))continue;
   groups.push({key,x:Object.fromEntries(f.args.map(k=>[k,x[names.get(norm(k))]]))})
 }
 return groups
}
