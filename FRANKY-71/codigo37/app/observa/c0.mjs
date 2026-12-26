// Intérprete limitado al programa original cognition.xi de Genesis. Se detecta
// una modificación antes de decodificar. Las observaciones solo aportan enteros.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const source=readFileSync(new URL('cognition.xi',import.meta.url));
export const digest=x=>createHash('sha256').update(x).digest('hex');
if(digest(source)!=='5faba248f78c1ec3698c9d1a0360adcc7119020b53557a8d30a28799ba729d3d')throw Error('Programa C0 diferente.');
const ops=[],labels=new Map();
for(let line of source.toString().split('\n')){
  line=line.split('#')[0].trim();
  if(!line)continue;
  const w=line.split(/\s+/);
  if(w[0]==='label')labels.set(w[1],ops.length);else ops.push(w);
}
const base=8700000000000000000n;
const family=['','suma','diferencia','producto','distancia absoluta','mínimo','máximo','suma de cuadrados'];
function integer(v,limit){if(!Number.isSafeInteger(v)||Math.abs(v)>limit)throw Error('Dato fuera del dominio entero.');return v}
function machine(){
  const ram=new Map(),reg=Array(16).fill(0n);
  const idx=s=>Number(s.slice(1));
  const get=s=>s[0]==='r'?reg[idx(s)]:s[0]==='$'?reg[Number(s.slice(2))]:BigInt(s);
  const put=(off,vals)=>vals.forEach((n,i)=>ram.set(base+BigInt(off+i*8),BigInt(n)));
  const read=off=>Number(ram.get(base+BigInt(off))??0n);
  function run(label){
    let pc=labels.get(label),cmp=0n,budget=250000;
    const stack=[];
    while(--budget>0){
      const [o,a,b]=ops[pc++];
      switch(o){
        case 'mov':case 'set':reg[idx(a)]=get(b);break;
        case 'add':reg[idx(a)]+=get(b);break;
        case 'sub':reg[idx(a)]-=get(b);break;
        case 'mul':reg[idx(a)]*=get(b);break;
        case 'div':reg[idx(a)]/=get(b);break;
        case 'mod':reg[idx(a)]%=get(b);break;
        case 'load64':reg[idx(a)]=ram.get(get(b))??0n;break;
        case 'store64':ram.set(get(a),get(b));break;
        case 'cmp':cmp=get(a)-get(b);break;
        case 'call':stack.push(pc);pc=labels.get(a);break;
        case 'ret':if(!stack.length)return;pc=stack.pop();break;
        case 'jmp':case 'je':case 'jne':case 'jge':case 'jle':case 'jgt':case 'jlt':
          if(o==='jmp'||o==='je'&&cmp===0n||o==='jne'&&cmp!==0n||o==='jge'&&cmp>=0n||o==='jle'&&cmp<=0n||o==='jgt'&&cmp>0n||o==='jlt'&&cmp<0n)pc=labels.get(a);
          break;
        default:throw Error('Instrucción ajena al laboratorio.');
      }
    }
    throw Error('C0 alcanzó el límite de pasos.');
  }
  function predict(rule,a,b){
    reg[0]=BigInt(rule.family);reg[1]=BigInt(integer(a,20));reg[2]=BigInt(integer(b,20));run('c_feature');
    return integer(rule.scale,16)*Number(reg[3])+integer(rule.bias,128);
  }
  return {put,read,run,predict};
}
export function predict(rule,a,b){
  if(!Number.isInteger(rule.family)||!family[rule.family])throw Error('Familia desconocida.');
  return machine().predict(rule,a,b);
}
export function study(rows,exam,transfer){
  const seen=new Set();
  for(const [part,lo,hi] of [[rows,8,40],[exam,4,64],[transfer,4,128]]){
    if(!Array.isArray(part)||part.length<lo||part.length>hi)throw Error('Se necesitan de 8 a 40 ejemplos, de 4 a 64 casos de examen y de 4 a 128 de transferencia.');
    for(const t of part){
      if(!Array.isArray(t)||t.length!==3)throw Error('Cada fila requiere tres enteros.');
      integer(t[0],20);integer(t[1],20);integer(t[2],20000);
      const k=t[0]+','+t[1];if(seen.has(k))throw Error('Hay entradas repetidas entre los ejemplos o las pruebas.');
      seen.add(k);
    }
  }
  const m=machine(),known=rows.slice(0,8),pool=rows.slice(8),queries=[];
  for(;;){
    m.put(0,[known.length,pool.length]);m.put(10000,known.flat());m.put(20000,pool.flatMap(([a,b])=>[a,b]));
    m.run('c_fit');m.run('c_suggest');
    if(m.read(16)===1&&m.read(24)===0)break;
    const k=m.read(64);
    if(k<0||k>=pool.length)throw Error('La evidencia no identifica una regla única.');
    const next=pool.splice(k,1)[0];known.push(next);queries.push(next);
  }
  const rule={family:m.read(32),scale:m.read(40),bias:m.read(48)};
  const pass=set=>set.filter(([a,b,y])=>m.predict(rule,a,b)===y).length;
  if(pass(rows)!==rows.length||pass(exam)!==exam.length||pass(transfer)!==transfer.length)throw Error('Regla descartada. Algún ejemplo o caso independiente falló.');
  m.put(80,[rule.family,1]);m.run('c_feedback');
  if(m.read(1000+8*rule.family)!==1)throw Error('Falta la comprobación final de C0.');
  return {rule,name:family[rule.family],examples:rows.length,queries,exam:exam.length,transfer:transfer.length,xi:digest(source)};
}
