// Transferencia por acuerdo entre programas previos. No se selecciona por mayoría.
// Un ejemplo nuevo confirma una predicción solo si todos los compatibles la daban ANTES.
import {cards,run} from './genesis13.mjs';
import {integer,check} from './nucleo13.mjs';
const functions=Object.keys(cards).filter(k=>cards[k].rep==='binding'&&cards[k].run.kind==='integer');
const id=x=>x.join(','),same=(x,y)=>id(x)===id(y);
const output=(k,x)=>{try{return run(k,x).value}catch{return undefined}};
const applicable=(entry,rows)=>rows.every(({x,y})=>output(entry,x)===y);
function candidates(rows){
 return functions.filter(k=>cards[k].run.fields.length===rows[0].x.length&&applicable(k,rows))
}
function pool(width){
 const xs=[],seed=[0,1,2,3,5,7,11,-1,-2,12,24,31,32];
 for(let i=0;i<seed.length;i++)for(let j=0;j<seed.length;j++){
   const a=seed[i],b=seed[j];xs.push([a,b,seed[(i*3+j+1)%seed.length],seed[(j*5+i+2)%seed.length]].slice(0,width))
 }
 return xs
}
function probe(keys,rows){
 const examples=new Set(rows.map(e=>id(e.x))),varied=new Set(rows.map(e=>e.y)).size>1;
 const targets=pool(rows[0].x.length).filter(x=>!examples.has(id(x)));
 const unique=new Map();
 for(const k of keys){
   const sig=JSON.stringify(targets.map(x=>output(k,x)??null));
   if(!unique.has(sig))unique.set(sig,JSON.parse(sig))
 }
 let best=-1,query=null,spread=0;
 for(const [i,x]of targets.entries()){
   const ys=[...unique.values()].map(a=>a[i]);if(!ys.length||ys.includes(null))continue;
   if(!varied)ys.push(rows[0].y);
   const counts=new Map();for(const y of ys)counts.set(y,(counts.get(y)||0)+1);
   const score=ys.length**2-[...counts.values()].reduce((s,n)=>s+n*n,0);
   if(score>best){best=score;query=x;spread=counts.size}
 }
 return {query,spread}
}
function possible(keys,input){
 const ys=keys.map(k=>output(k,input));return ys.length&&!ys.includes(undefined)&&new Set(ys).size===1?ys[0]:undefined
}
function challenge(name,t){
 if(t.blocked)return 'Hay dos resultados distintos para la misma entrada. Suspendí '+name+'. Corrige el caso con /corrige '+name+' seguido de los valores y la salida.';
 const keys=candidates(t.rows),n=t.rows.length;
 const lead=name+' · '+n+' ejemplos únicos · '+keys.length+' de '+functions.length+' programas numéricos compatibles · '+t.hits+' comprobaciones consecutivas · '+t.retired+' retiradas.';
 if(!keys.length)return lead+'\nNingún programa reproduce todos los datos. Revisa los ejemplos o usa «ejemplos» para intentar deducir otra fórmula con dos entradas.';
 const {query,spread}=probe(keys,t.rows);
 const clue=spread>1?'Esa entrada separa '+spread+' predicciones.':'Así comprobaré si la relación se mantiene.';
 return lead+'\n'+(t.hits>=3?'Haré predicciones provisionales donde haya acuerdo. ':'Necesito '+(3-t.hits)+' comprobaciones nuevas con acuerdo previo. ')+(query?'¿Qué resultado obtienes para '+query.join(' ')+'? '+clue+'\n/reto '+name+' '+query.join(' ')+' RESULTADO':'Sin otra entrada común en el conjunto de prueba.')+
 '\nReferencias · '+keys.slice(0,3).join(' · ')+(keys.length>3?' …':'')
}
function teach(t,x,y){
 if(t.blocked)throw Error('Hay un conflicto. Revisa /reto y el nombre.');
 const found=t.rows.find(r=>same(r.x,x));
 if(found){if(found.y!==y){t.blocked=true;t.hits=0;t.retired++;t.conflict=x}return}
 check(t.rows.length<48,'Límite de 48 ejemplos por reto.');
 if(t.rows.length>=3&&new Set(t.rows.map(r=>r.y)).size>=2){
   const before=candidates(t.rows),expected=possible(before,x);
   if(expected!==undefined&&expected===y)t.hits++;
   else{
     if(t.hits>=3||expected!==undefined)t.retired++;
     t.hits=0
   }
 }
 t.rows.push({x,y})
}
export function challengeText(bank,q,paused=false){
 const m=q.match(/^\/(reto|predecir|corrige|olvidar-reto)\s+([a-z][a-z0-9_-]{0,18})(?:\s+(.+))?$/i);
 if(!m)return null;
 const [,action,tag,data]=m,op=action.toLowerCase(),name=tag.toLowerCase(),key='r_'+name,old=bank[key];
 if(!data&&op==='reto')return old?challenge(name,old):'Enséñame casos de 2 a 4 entradas. Termina cada fila con su resultado. Ejemplo · /reto eco 1 1 2; 2 2 4; 3 3 6';
 if(op==='predecir'){
   check(old&&data,'Falta el reto o la entrada.');
   const x=data.split(/\s+/);check(x.length===old.rows[0].x.length&&x.every(a=>/^-?\d+$/.test(a)));
   const values=x.map(a=>integer(+a,-32,32));
   if(old.blocked)return challenge(name,old);
   const row=old.rows.find(r=>same(r.x,values));if(row)return 'Ya me diste ese caso · '+row.y+'. No cuenta como predicción nueva.';
   const keys=candidates(old.rows),y=possible(keys,values);
   if(y===undefined||old.hits<3)return 'Me abstengo hasta tener acuerdo y tres comprobaciones.\n'+challenge(name,old);
   return name+' → '+y+' · Coinciden los '+keys.length+' programas compatibles con tus datos. Predicción provisional.'
 }
 if(paused)return 'El aprendizaje está en pausa.';
 if(op==='olvidar-reto'){check(old&&data==='confirmar','Para retirar un reto existente escribe /olvidar-reto '+name+' confirmar');delete bank[key];return 'Retiré el reto '+name+'.'}
 check(old||Object.keys(bank).length<24,'Hay 24 retos. Puedes retirar uno.');
 check(data&&/^[\d,; =-]+$/.test(data),'Usa filas de enteros separadas por punto y coma.');
 const rows=data.split(';').map(s=>s.trim().split(/[,\s=]+/));
 const width=old?.rows[0]?.x.length??rows[0].length-1;
 check(rows.length<=16&&width>=2&&width<=4&&rows.every(a=>a.length===width+1&&a.every(n=>/^-?\d{1,8}$/.test(n))),'Cada fila lleva de dos a cuatro entradas y una salida.');
 const t=old?structuredClone(old):{rows:[],hits:0,retired:0};
 for(const row of rows){
   const x=row.slice(0,-1).map(n=>integer(+n,-32,32)),y=integer(+row.at(-1),-1048576,1048576);
   if(op==='corrige'){
     const r=t.rows.find(a=>same(x,a.x));check(r&&rows.length===1&&(!t.blocked||same(t.conflict,x)),'Corrige solo el caso en conflicto o una entrada conocida.');
     r.y=y;t.hits=0;t.blocked=false;delete t.conflict
   }else teach(t,x,y);
   if(t.blocked)break
 }
 const response=challenge(name,t);bank[key]=t;return response
}
