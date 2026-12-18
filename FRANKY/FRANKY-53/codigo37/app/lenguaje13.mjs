// Gramáticas con segmentos variables recuperadas de las lecciones I15 e I17.
// Las conversaciones incompletas solo ocupan el turno en curso.
import {answer,abstain} from './nucleo13.mjs';
const fold=s=>s.toLowerCase().replace(/[áéíóú]/gu,c=>'aeiou'['áéíóú'.indexOf(c)]);
const valid=t=>typeof t==='string'&&t.trim()&&t.length<=600&&!/[\p{C}\p{Zl}\p{Zp}]/u.test(t);
const spokenNumber=/^(?:0|[1-9]\d{0,4})$/;
const spokenWord=/^\p{L}+(?:[-']\p{L}+)*$/u;
const tokenWord=/^\p{L}[\p{L}\p{N}_]*$/u,tokenNum=/^(?:0|-?[1-9]\d{0,5})$/;
const get=(d,k)=>Object.hasOwn(d,k)?d[k]:undefined;
function readPattern(rule,words){
 const {pattern,types,vocabulary}=rule,cache=new Map();
 function match(i,j,k){
   if(i===pattern.length)return j===words.length?[[]]:[];
   if(j===words.length)return [];
   const id=i*128+j;
   if(cache.has(id))return cache.get(id);
   const result=[];cache.set(id,result);
   if(pattern[i]!==null){
     if(pattern[i].toLowerCase()===words[j].toLowerCase())result.push(...match(i+1,j+1,k));
     return result
   }
   const num=types[k]==='n',vocab=vocabulary[k];
   if(vocab&&!vocab.includes(words[j]))return [];
   for(let end=j+1;end<=Math.min(words.length,j+(num||vocab?1:12));end++){
     if(!(num?tokenNum:tokenWord).test(words[end-1]))break;
     for(const suffix of match(i+1,end,k+1)){
       result.push([words.slice(j,end).join(' '),...suffix]);if(result.length>1)return result
     }
   }
   return result
 }
 return match(0,0,0)
}
export function phrase15(m,x){
 if(!valid(x))return abstain();
 const words=x.normalize('NFC').match(/-?[0-9]+|[\p{L}_][\p{L}\p{N}_]*|[^\s\p{L}\p{N}_]/gu)??[];
 if(!words.length||words.length>96||words.some(w=>w.length>64))return abstain();
 const hits=m.rules.flatMap(rule=>readPattern(rule,words).map(f=>[rule,f]));
 if(hits.length!==1)return abstain();
 const [r,f]=hits[0];
 for(const [j,n,i,w]of r.agreements)if((f[j]===n)!==(f[i]===w))return abstain();
 let out='';
 for(const [op,a,b,c,d,e]of r.program){
   const first=f[a],second=f[b],u=+first,v=+second;
   let token;
   if(op===0)token=a;
   else if(op===1)token=first;
   else if(op===2)token=get(b,first);
   else if(op===3){
     if(first.includes(' ')||!first.endsWith(b)||first.length<=b.length)return abstain();
     token=first.slice(0,first.length-b.length)+c
   }
   else if(op===7)token=u<v?c:u===v?d:e;
   else if(op===9)token=first===second?d:c;
   else token=({4:u+v,5:u-v,6:u*v,8:Math.abs(u-v)})[op];
   if(token==null)return abstain();
   if(out&&!',.;:!?)'.includes(String(token))&&!'¿¡('.includes(out.at(-1)))out+=' ';
   out+=token
 }
 return answer(out)
}
function turns(input){
 const raw=Array.isArray(input)?input:[input],res=[];
 if(raw.length>8||!raw.every(valid))return [];
 for(const t of raw){
    for(const piece of t.normalize('NFC').split(/[.?!¿¡;|]+/)){
      const sentence=piece.trim().replace(/^(?:oye|hola|por favor), +/i,'');
      if(!sentence)continue;
      const value=sentence.replace(/^(?:corrijo|rectifico|corrección|correccion|mejor dicho)\s*[:,]?\s+/i,'');
      const words=value.trim().split(/[,\s]+/).filter(Boolean);
      if(!words.length||words.length>48||words.some(w=>w.length>60||!(spokenWord.test(w)||spokenNumber.test(w))))return [];
      res.push([words,sentence!==value])
    }
 }
 return res.length<=8?res:[]
}
function fields(m,parts){
 const result={};if(!parts.length)return null;
 for(const [words,correction] of parts){
   const hits=new Map();
   for(const p of m.patterns){
     function tryNext(i,j,data){
       if(hits.size>1)return;
       if(i===p.length){
         if(j===words.length)hits.set(JSON.stringify(Object.keys(data).sort().map(k=>[k,data[k]])),data);
         return
       }
       if(j>=words.length)return;
       if(typeof p[i]==='string'){
         if(p[i]===fold(words[j]))tryNext(i+1,j+1,data);return
       }
       const key=p[i][0],num=m.numbers.includes(key);
       for(let stop=j+1;stop<=Math.min(words.length-p.length+i+1,j+(num?3:12));stop++){
          const span=words.slice(j,stop);let value=span.join(' ');
          if(num&&!spokenNumber.test(value)){value=get(m.spoken,fold(value));if(value==null)continue}
          if(!num&&!span.every(w=>spokenWord.test(w)))continue;
          tryNext(i+1,stop,{...data,[key]:value})
       }
     }
     tryNext(0,0,{});
     if(hits.size>1)return null
   }
   if(!hits.size)return null;
   const update=[...hits.values()][0],keys=Object.keys(update),repeated=keys.filter(k=>Object.hasOwn(result,k));
   if(correction&&!repeated.length)return null;
   if(!correction&&repeated.some(k=>fold(result[k])!==fold(update[k])))return null;
   Object.assign(result,update)
 }
 for(const [k,values]of Object.entries(m.closed))if(result[k]&&!values.includes(fold(result[k])))return null;
 if(['hora','otra_hora'].some(k=>m.numbers.includes(k)&&Number(result[k])>23))return null;
 return {data:result,missing:m.fields.filter(k=>result[k]==null)}
}
function decode(m,parts){
 if(parts.length===1&&!parts[0][1]){
   const words=parts[0][0],good=[];
   for(let i=1;i<words.length-1;i++)if(['y','pero'].includes(fold(words[i]))){
      const t=fields(m,[[words.slice(0,i),false],[words.slice(i+1),false]]);
      if(t&&!t.missing.length)good.push(t)
   }
   if(good.length)return good.length===1?good[0]:null
 }
 return fields(m,parts)
}
const refer=s=>fold(s).replace(/^(el|la|los|las) (mismo|misma|mismos|mismas) /,(_,art,adj)=>({el:'mismo',la:'misma',los:'mismos',las:'mismas'}[art]===adj?art+' ':_));
function say(m,values){
 const f=m.fields.map(k=>values[k]);let reply='';
 for(const [op,a,b,c,d,e]of m.program){
   const x=f[a],y=f[b],u=+x,v=+y;let token;
   if(op===0)token=a;
   else if(op===1)token=x;
   else if(op===2)token=get(b,fold(x));
   else if(op===8)token=u<v?c:u===v?d:e;
   else if(op===9)token=refer(x)===refer(y)?d:c;
   else if(op===10)token=f[get(b,fold(x))];
   else token=({3:u+v,4:u-v,5:Math.min(u,v),6:Math.max(u,v),7:Math.abs(u-v)})[op];
   if(token==null)return abstain();
   reply+=token
 }
 return answer(reply)
}
export function dialogue(m,x){
 const parsed=decode(m,turns(x));
 return parsed&&!parsed.missing.length?say(m,parsed.data):abstain('Revisa las dos frases y los datos de la conversación.')
}
export function dialogueDesk(cards){
 const all=Object.values(cards),models=all.filter(c=>c.rep==='dialogue'&&c.run).map(c=>c.run),phrases=all.filter(c=>c.rep==='phrase'&&c.run).map(c=>c.run);
 let pending;
 function reset(){pending=null}
 function read(q){
    const active=pending;reset();
    if(!valid(q)||q.startsWith('/'))return null;
    const input=turns(q);
    if(active&&input.length){
       const {m,parts,parsed}=active,answering=decode(m,[...parts,...input]);
       if(answering&&!answering.missing.length)return say(m,answering.data).value??null;
       if(parsed.missing.length===1){
          const k=parsed.missing[0],v=q.replace(/[.?!¿¡]+/g,'').trim();
          if(m.closed[k]?.includes(fold(v)))return say(m,{...parsed.data,[k]:v}).value??null
       }
    }
    if(input.length){
       const matches=[];
       for(const m of models){
         const parsed=decode(m,input);
         if(parsed)matches.push({m,parts:input,parsed})
       }
       const complete=matches.filter(t=>!t.parsed.missing.length);
       if(complete.length===1)return say(complete[0].m,complete[0].parsed.data).value??null;
       if(!complete.length&&matches.length===1&&input.length===1){
          const hit=matches[0],question=hit.m.questions[hit.parsed.missing[0]];
          if(question){pending=hit;return question}
       }
    }
    const found=phrases.map(m=>phrase15(m,q)).filter(t=>t.status==='answer');
    return found.length===1?found[0].value:null
 }
 return {read,reset}
}
