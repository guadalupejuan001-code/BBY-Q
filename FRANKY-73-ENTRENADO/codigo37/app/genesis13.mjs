import {early} from './primeros13.mjs';
import {stream,series,paths,choice,plan,compose} from './procesos13.mjs';
import {phrase15,dialogue} from './lenguaje13.mjs';
import {readFileSync} from 'node:fs';
import {answer,ask,abstain,integer,vector,check,record,expression,binding,page,tree,foundation,gcd} from './nucleo13.mjs';
import {inverse} from './inversas13.mjs';
import {specialty} from './especialidades13.mjs';
import {decidir49,peticiones49,evidencias49} from './proposito49.mjs';
export const {cards,codes,titles}=JSON.parse(readFileSync(new URL('datos/genesis13.json',import.meta.url),'utf8'));
// La ficha de propósito usa el mismo selector que el diálogo. Su alias no
// crea un código académico ni duplica los registros del banco histórico.
const nakama='proposito:nakama';
cards[nakama]={
 name:'Propósito de FRANKY · ser compañero y nakama de X',
 domain:'Elegir cómo acompañar a X según su petición y la evidencia disponible.',
 scope:'Petición · '+peticiones49.join(', ')+'\nEvidencia · '+evidencias49.join(', '),
 group:'',deps:[],rep:'proposito',run:{fields:['peticion','evidencia']},
 example:{peticion:'pensar',evidencia:'verificada'}
};
const idMap=new Map(Object.keys(cards).map(k=>[k.toLowerCase(),k]));
idMap.set('nakama',nakama);
export function resolveId(k){
 k=String(k).trim();return idMap.get(k.toLowerCase())??(Object.hasOwn(codes,k.toUpperCase())?codes[k.toUpperCase()]:null)
}
export const total=Object.keys(cards).length,portable=Object.values(cards).filter(c=>c.run).length;
export function info(){return 'Genesis · '+total+' registros consultables · '+portable+' programas portátiles · '+(total-portable)+' fuera del intérprete común.'}
function amp(key,x,checkState=true){
 const cfg=cards[key].run,name=key.slice(4);
 vector(x,cfg.anchor.length,-200000,200000);
 const nonzero=(...v)=>check(v.every(y=>y.some(z=>z!==0)),'Vector nulo.');
 if(checkState){
   if(['bloch','hadamard','separar','interferencia','medir','control','sindrome','difusion','codificar'].includes(name))nonzero(x);
   if(['solape','tensor','unitaria'].includes(name))nonzero(x.slice(0,4),x.slice(4));
   if(name==='giros')nonzero(x.slice(0,2),x.slice(2));
   if(['tomografia','correlacion','energia'].includes(name)){
     check(Math.min(...x.slice(0,name==='tomografia'?6:4))>=0);
     if(name==='tomografia')nonzero(x.slice(0,2),x.slice(2,4),x.slice(4));else nonzero(x.slice(0,4))
   }
   if(name==='ruido'){const [a,b,c,d,k,q]=x;check(a>=0&&d>=0&&a+d>0&&a*d>=b*b+c*c&&0<=k&&k<=q&&q>0)}
 }
 const v=[1,...x.map((a,i)=>a-cfg.anchor[i])];
 return cfg.terms.map(ts=>ts.reduce((s,[i,j,c])=>s+c*v[i]*v[j],0))
}
export function run(id,x){
 const key=resolveId(id);check(key,'No encontré esa ficha. Usa /buscar y unas palabras.');
 const c=cards[key],m=c.run;if(!m)return abstain('Registrada en Genesis. Su programa no está disponible en este intérprete móvil.');
 switch(c.rep){
 case 'proposito':{
   record(x,m.fields);
   check([Object.prototype,null].includes(Object.getPrototypeOf(x))&&Reflect.ownKeys(x).every(k=>m.fields.includes(k)));
   for(const [campo,opciones] of [['peticion',peticiones49],['evidencia',evidencias49]]){
     if(Object.hasOwn(x,campo))check(opciones.includes(Object.getOwnPropertyDescriptor(x,campo).value),'Revisa '+campo+' · '+opciones.join(', '));
   }
   const faltan=m.fields.filter(k=>!Object.hasOwn(x,k));
   return faltan.length?ask(faltan):answer(decidir49(x))
 }
 case 'stream':return stream(m,x);
 case 'series':return series(m,x);
 case 'paths':return paths(m,x);
 case 'choice':return choice(m,x);
 case 'plan':return plan(m,x);
 case 'phrase':return phrase15(m,x);
 case 'dialogue':return dialogue(m,x);
 case 'composition':return compose(m,x,cards,run);
 case 'i1':case 'iq':return answer(+m.bits[parseInt(vector(x,8,0,1).join(''),2)]);
 case 'expression':return answer(expression(m.code,vector(x,4,-32,32)));
 case 'probability':vector(x,4,-32,32);return answer(m.p[integer(x[0],0,3)]);
 case 'page':vector(x,8,-32,32);return answer(page(m,x,k=>run(k,k.startsWith('i2:')?x.slice(0,4):x).value));
 case 'amplitude':return answer(amp(key,x),{outputs:m.outputs});
 case 'binding':return binding(m,x);
 case 'evidence':return tree(m,x);
 case 'foundation':return foundation(m,x);
 case 'inverse':return inverse(m,x);
 case 'original_specialty':case 'inverse_specialty':return specialty(c,x,cards,run);
 default:return early(c,x,run)
 }
}
export function circuit(req){
 record(req,['n','estado','puertas']);
 const n=integer(req.n,1,6),size=2**n;
 let state=req.estado===undefined?[1,...Array(2*size-1).fill(0)]:vector(req.estado,2*size,-200000,200000);
 check(state.some(Boolean),'Estado nulo.');
 check(Array.isArray(req.puertas)&&req.puertas.length<=32,'Admito hasta 32 puertas.');
 const steps=[];
 for(const gate of req.puertas){
   check(Array.isArray(gate));const [name,...a]=gate;
   check(['H','U','CX','D'].includes(name)&&gate.length===({H:2,U:6,CX:3,D:3})[name],'Revisa el nombre y los parámetros de la puerta.');
   const bits=a.slice(0,['CX','D'].includes(name)?2:1).map(i=>1<<(n-1-integer(i,0,n-1)));
   check(new Set(bits).size===bits.length,'Se repite un cable.');
   const params=name==='U'?vector(a.slice(1),4,-100,100):[];
   if(params.length)check(params.some(Boolean),'Parámetros nulos.');
   const offsets=bits.reduce((m,b)=>m.flatMap(i=>[i,i+b]),[0]),mask=bits.reduce((a,b)=>a|b,0);
   const key='amp:'+({H:'hadamard',U:'unitaria',CX:'control',D:'difusion'})[name],next=Array(2*size).fill(0);
   for(let i=0;i<size;i++)if(!(i&mask)){
     const pos=offsets.map(y=>(i+y)*2),v=amp(key,[...pos.flatMap(p=>state.slice(p,p+2)),...params],false);
     pos.forEach((p,j)=>{next[p]=v[2*j];next[p+1]=v[2*j+1]})
   }
   const g=next.reduce(gcd,0);check(g,'Estado nulo.');
   state=vector(next.map(y=>y/g),2*size,-200000,200000);
   steps.push({key,label:gate.join(' '),value:state})
 }
 const weights=[];for(let i=0;i<state.length;i+=4)weights.push(...amp('amp:medir',state.slice(i,i+4),false));
 const norm=weights.reduce((a,b)=>a+b);check(norm>0);
 const result={probabilidades:Object.fromEntries(weights.flatMap((w,i)=>w?[[i.toString(2).padStart(n,'0'),w/norm]]:[]))};
 if(n===2)result.entrelazado=amp('amp:separar',state,false).some(Boolean);
 return answer(result,{steps,state,weights,norm})
}
