// Solo interpreta el programa de evidencia XI incluido en genes.mjs.
// Los eventos aportan datos. No hay evaluación dinámica de instrucciones.
import {xi,genes} from './genes.mjs';
const baseXI=8930000000000000000n,ops=[],labels=new Map();
for(const s of xi.split('\n')){
  const w=s.split('#')[0].trim().split(/\s+/);
  if(!w[0])continue;
  if(w[0]==='label')labels.set(w[1],ops.length);else ops.push(w);
}
function run(label,n,words,rows){
  const mem=new Map(),r=Array(16).fill(0n);
  const put=(off,data)=>data.forEach((x,i)=>mem.set(baseXI+BigInt(off+8*i),BigInt(x)));
  put(0,[n]);put(1024,words);put(100000,rows);
  const get=a=>a[0]==='r'?r[+a.slice(1)]:a[0]==='$'?r[+a.slice(2)]:BigInt(a);
  let cmp=0n,pc=labels.get(label),budget=150000,out;
  while(--budget>0){
    const [o,a='',b]=ops[pc++],k=+a.slice(1);
    switch(o){
      case 'mov':case 'set':r[k]=get(b);break;
      case 'add':r[k]+=get(b);break;
      case 'sub':r[k]-=get(b);break;
      case 'mul':r[k]*=get(b);break;
      case 'load64':r[k]=mem.get(get(b))??0n;break;
      case 'cmp':cmp=get(a)-get(b);break;
      case 'print':out=Number(get(a));break;
      case 'ret':return out;
      case 'jmp':case 'je':case 'jne':case 'jge':case 'jle':case 'jgt':case 'jlt':
        if(o==='jmp'||o==='je'&&cmp===0n||o==='jne'&&cmp!==0n||o==='jge'&&cmp>=0n||o==='jle'&&cmp<=0n||o==='jgt'&&cmp>0n||o==='jlt'&&cmp<0n)pc=labels.get(a);
        break;
      default:throw Error('Operación XI desconocida.');
    }
  }
  throw Error('Se agotó el presupuesto XI.');
}
function encode(fields,row){
  const symbols=new Map();
  if(Object.keys(row).some(k=>!Object.hasOwn(fields,k)))throw Error('Campo ajeno al modelo.');
  const a=Object.entries(fields).map(([k,t])=>{
    const v=row[k];
    if(v==null)return -2000000000;
    if(t==='marca'&&typeof v==='boolean')return +v;
    if(t==='numero'&&Number.isInteger(v)&&v>=0&&v<=1000000)return v;
    if(t==='texto'&&typeof v==='string'&&v.trim()&&v.length<=96&&!/[\p{C}]/u.test(v)){
      const s=v.normalize('NFC').toLowerCase().replace(/ß/g,'ss').trim().replace(/\s+/g,' ');
      if(!symbols.has(s))symbols.set(s,symbols.size+1);
      return symbols.get(s);
    }
    throw Error('Tipo o rango de campo incorrecto · '+k);
  });
  return [...a,...Array(8-a.length).fill(0)];
}
export function infer(item,row){
  const data=encode(item.fields,row);
  if(item.weights){
    if(item.keys.some(k=>row[k]==null))return {value:null,options:[]};
    const value=item.weights.map(w=>{
      const i=w.reduce((s,v,j)=>s+v*(j||1),0);
      return i<0?item.literals[-i-1]:row[item.keys[i-1]];
    }).join('');
    return {value,options:[value]};
  }
  const mask=run('evidence_run',1,item.words,data);
  const options=[...new Set(item.labels.filter((_,i)=>mask&(1<<i)))];
  return {value:options.length===1?options[0]:null,options,mask};
}
export function brain(trace){
  return (key,row)=>{
    const id=key==='lectura-tecnica'?'conversation:lectura-tecnica':(key.includes('-')&&!key.startsWith('oc-')?'base:':'evidence:')+key;
    const item=genes[id];
    if(!item)throw Error('Habilidad no disponible · '+id);
    const result=infer(item,row);
    trace.push({id,row,...result,checkpoint:item.checkpoint});
    return result.value;
  };
}
// Programa original evidence_fit. Lotes pequeños de marcas binarias y dos clases.
export function induce(examples){
  if(!Array.isArray(examples)||examples.length<4||examples.length>128)throw Error('Lote inválido.');
  const keys=Object.keys(examples[0][0]).sort();
  if(keys.length>5||!keys.length||examples.some(([x,y])=>keys.some(k=>typeof x[k]!=='boolean')||typeof y!=='boolean'))throw Error('Ejercicio no binario.');
  const fields=Object.fromEntries(keys.map(k=>[k,'marca'])),leaves=[],splits=[];
  function fit(rows,path){
    const yes=rows.filter(x=>x[1]).length;
    if(!yes||yes===rows.length){
      if(rows.length<2||!path.length)throw Error('No hay suficiente evidencia en la hoja.');
      leaves.push({path,label:yes?'elegir':'descartar',n:rows.length});return;
    }
    const candidates=[],input=[];
    for(const [i,k] of keys.entries()){
      const lt=rows.filter(([x])=>!x[k]),rt=rows.filter(([x])=>x[k]);
      if(Math.min(lt.length,rt.length)<2)continue;
      const score=side=>{const n=side.filter(x=>x[1]).length;return n*n+(side.length-n)**2};
      input.push(lt.length,rt.length,score(lt),score(rt));candidates.push({i,lt,rt});
    }
    if(!candidates.length)throw Error('La evidencia no permite separar las acciones.');
    const winner=run('evidence_fit',candidates.length,[],input);
    const {i,lt,rt}=candidates[winner];splits.push(keys[i]);
    fit(lt,[...path,[i,0]]);fit(rt,[...path,[i,1]]);
  }
  fit(examples,[]);
  if(leaves.length>8)throw Error('Árbol demasiado grande.');
  const words=[leaves.length],labels=[];
  for(const {path,label}of leaves){
    words.push(path.length);labels.push(label);
    for(const [i,v]of path)words.push(0,8*i,8*i,8*i,8*i,v);
  }
  return {fields,words,labels,leaves,splits};
}
