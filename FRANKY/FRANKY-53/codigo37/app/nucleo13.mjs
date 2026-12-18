// Fórmulas, transformaciones y decisiones recuperadas de los modelos de Genesis.
// La entrada solo aporta datos. Las instrucciones provienen del banco incorporado.
export function check(ok,msg='Dato fuera del dominio de esta habilidad.'){if(!ok)throw Error(msg)}
export function integer(x,a=0,b=1e6){check(Number.isSafeInteger(x)&&x>=a&&x<=b,'Necesito enteros entre '+a+' y '+b+'.');return x}
export function record(x,keys){check(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k)),'Revisa los campos admitidos · '+keys.join(', '))}
export function vector(x,n,a,b){check(Array.isArray(x)&&x.length===n,'Se requieren '+n+' valores.');return x.map(v=>integer(v,a,b))}
export function phrase(x){check(typeof x==='string'&&[...x].length<=96&&x.trim()&&!/[\p{C}\p{Zl}\p{Zp}]/u.test(x),'Usa texto breve y legible.');return x.normalize('NFC').toLowerCase().replaceAll('ß','ss').trim().replace(/\s+/g,' ')}
export const answer=(value,meta={})=>({status:'answer',value,...meta}),ask=(missing,options=[])=>({status:'ask',missing,options}),abstain=(why='Fuera de los casos que aprendí.')=>({status:'abstain',why})
export const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const op=(n,a,b)=>[a,a+b,a-b,a*b,Math.min(a,b),Math.max(a,b),+(a===b),+(a<b),Math.abs(a-b),+(a!==b)][n];
export function expression(id,x){
 const raw=[...x,0,1,-1,2];if(id<8)return raw[id];
 let code=id-8,second=0,last=0;
 if(code>=576){code-=576;last=code%8;code=Math.floor(code/8);second=code%9+1;code=Math.floor(code/9)}
 const y=op(1+Math.floor(code/64),raw[Math.floor(code/8)%8],raw[code%8]);
 return second?op(second,y,raw[last]):y
}
export function page(cfg,x,get){
 const raw=[...x,0,1,-1,2];
 for(const [k,name]of Object.entries(cfg.layout))raw[12+Number(k)]=integer(get(name),-1048576,1048576);
 if(cfg.program){for(const [o,i,j] of cfg.program)raw.push(op(o,raw[i],raw[j]));return raw.at(-1)}
 const [o,i,j]=cfg.descriptor;
 return op(o,raw[i]??0,raw[j]??0)
}
function term([key,i,j,k],x){
 const a=x[i],b=x[j];
 switch(key){
 case 'x':return a;case 'k':return i;case 'div':return b?Math.floor(a/b):0;case 'mod':return b?a-b*Math.floor(a/b):0;
 case 'and':return a&b;case 'xor':return a^b;case 'balance':return a+b-x[k];case 'shift':return a+j;
 case 'half_diff':return Math.floor((a-b)/2);case 'half_sum':return Math.floor((a+b)/2);
 default:return op(['','+','-','*','min','max','eq','lt','absdiff','ne'].indexOf(key),a,b)
 }
}
function condition(k,[a,b,c,d]){
 return !k||({'a>0':a>0,'a>=1':a>=1,'a>=b':a>=b,'a>=b+c':a>=b+c,'b*c<=a':b*c<=a,'b<=a':b<=a,'b>0':b>0,
 'c+d==24':c+d===24,'c<=a*b':c<=a*b,'a*b>=c':a*b>=c,'c<=a+b':c<=a+b,'c<=b':c<=b,'c<=min(a,b)':c<=Math.min(a,b),
 'c<b':c<b,'c>0':c>0,'min(a,b)>0':Math.min(a,b)>0})[k]
}
export function binding(cfg,input){
 const f=cfg.function;
 if(f.mode==='sequence'){
   check(typeof input==='string'&&input.length<=800&&input.trim()===input&&!/\s\s/.test(input),'Usa una frase sin espacios dobles.');
   const x=input.split(' ');
   if(x.length!==f.domains.length||f.domains.some((d,i)=>d&&!d.includes(x[i])))return abstain();
   const cols=f.rules.map(r=>{if('copy'in r)return x[r.copy];const k=r.by.map(j=>x[j]).join(' ');return Object.hasOwn(r.table,k)?r.table[k]:null});
   if(cols.includes(null))return abstain();
   return answer(f.heads.map(([j])=>cols[j]).filter(Boolean).join(' '))
 }
 let x=input;
 if(!Array.isArray(x)){
   record(x,cfg.fields);const missing=cfg.fields.filter(k=>x[k]==null);if(missing.length)return ask(missing);
   x=cfg.fields.map(k=>input[k])
 }
 x=vector(x,cfg.fields.length,cfg.signed?-32:0,32);check(condition(cfg.valid,x),'La entrada debe cumplir '+cfg.valid+'.');
 if(f.mode==='i2')return answer(expression(f.code,[...x,0,0].slice(0,4)));
 const [left,,right]=f.terms;
 return answer(op(f.heads[0][2],term(left,x),term(right,x)))
}
function predicate([op,...ii],row){
 const vs=ii.map(i=>row[i]);if(vs.includes(null))return null;
 const [a,b,c,d]=vs;return [a===true,a===b,a<b,a+b===c,a+b<c,a+b>c,Math.abs(a-b)>c,a+b===c+d,a+b<c+d][op]
}
function combinations(values,n){
 if(!n)return [[]];return values.flatMap((v,j)=>combinations(values.slice(j+1),n-1).map(a=>[v,...a]))
}
export function tree(cfg,row){
 const fields=Object.keys(cfg.fields);record(row,fields);
 const vals=fields.map(k=>{const v=row[k];if(v==null)return null;
   if(cfg.fields[k]==='numero')return integer(v);
   if(cfg.fields[k]==='texto')return phrase(v);
   check(typeof v==='boolean','Indica true o false en '+k+'.');return v});
 const options=new Set(),weights=fields.map(()=>0),out=[];
 for(const {tests,label}of cfg.leaves){
   const need=new Set(),blocked=[];
   for(const [test,yes]of tests){
      const val=predicate(test,vals);
      if(val===null){for(const i of test.slice(1))if(vals[i]===null)need.add(i)}
      else if(val!==yes)blocked.push(test.slice(1))
   }
   if(blocked.length)out.push({label,blocked});
   else{options.add(label);for(const i of need)weights[i]++}
 }
 if(options.size>1)return ask(fields.map((_,i)=>i).filter(i=>weights[i]).sort((a,b)=>weights[b]-weights[a]||a-b).map(i=>fields[i]),[...options].sort());
 if(!options.size)return abstain();
 const result=[...options][0],other=out.filter(x=>x.label!==result),present=vals.map((_,i)=>i).filter(i=>vals[i]!==null);
 for(let n=0;n<=present.length;n++)for(const subset of combinations(present,n)){
    if(other.every(({blocked})=>blocked.some(b=>b.every(i=>subset.includes(i)))))return answer(result,{basis:subset.map(i=>fields[i])})
 }
 return abstain()
}
const choose=(a,n)=>n===0?1:n===1?a:n===2?a*(a-1)/2:a*(a-1)*(a-2)/6;
export function foundation(cfg,x){
 if(cfg.mode==='decision')return tree(cfg.tree,x);
 const keys=cfg.keys;record(x,keys);
 const vals=keys.map(k=>x[k]);for(const v of vals)if(v!=null)cfg.mode==='calculo'?integer(v,0,1000):phrase(v);
 const missing=keys.filter(k=>x[k]==null);if(missing.length)return ask(missing);
 const terms=cfg.mode==='calculo'?cfg.indices.map(p=>p.reduce((y,n,i)=>y*choose(vals[i],n),1)):[1,...keys.map((_,i)=>i+1)];
 const v=cfg.weights.map(w=>w.reduce((s,c,i)=>s+c*terms[i],0));
 check(v.every(Number.isSafeInteger));
 if(cfg.mode==='construccion')return answer(v.map(i=>i<0?cfg.literals[-i-1]:vals[i-1]).join(''));
 return answer(Object.fromEntries(cfg.names.map((name,i)=>[name,v[i]])))
}
