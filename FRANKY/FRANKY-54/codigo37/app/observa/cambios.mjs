// Ensayo experimental independiente del grafo. Solo se extrae un símbolo del cambio.
// El verificador de Node recibe exclusivamente los ejercicios internos de este módulo.
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {digest} from './c0.mjs';
export function changes(db){
  const prev=new Map(),out=[];
  for(const row of db.prepare("SELECT id,payload FROM experience ORDER BY rowid DESC LIMIT 5000").all().reverse()){
    if(digest(row.payload)!==row.id)throw Error('Registro alterado.');
    const v=JSON.parse(row.payload);
    if(v.role==='user'||v.kind==='gap'){prev.delete(v.session);continue}
    if(v.kind!=='tool')continue;
    const key=v.session;
    if(!prev.has(key))prev.set(key,[]);
    const events=prev.get(key);
    events.push({...v,id:row.id});if(events.length>3)events.shift();
    if(events.length!==3)continue;
    const [a,e,b]=events;
    if(a.tool!=='bash'||e.tool!=='edit'||b.tool!=='bash'||e.status!=='completed'||b.status!=='completed')continue;
    if(a.exitCode!==1||b.exitCode!==0||!a.output.includes('SyntaxError')||a.input.command!==b.input.command||a.input.workdir!==b.input.workdir)continue;
    const file=/^node\s+--check\s+([a-zA-Z0-9_-]+\.[cm]?js)$/.exec(a.input.command)?.[1];
    if(!file||![file,'./'+file,join(homedir(),'REVERSE','memoria','observa','taller',file)].includes(e.input.filePath))continue;
    if(a.input.workdir&&a.input.workdir!=='.'&&a.input.workdir!==join(homedir(),'REVERSE','memoria','observa','taller'))continue;
    if(!a.model||!a.provider||a.model!==e.model||e.model!==b.model||a.provider!==e.provider||a.provider!==b.provider)continue;
    const id=digest(a.id+e.id+b.id);
    out.push({id,file,receipts:[a.id,e.id,b.id],before:e.input.oldString,after:e.input.newString});
  }
  return out;
}
const tokens=s=>[...s.matchAll(/[A-Za-z_$][\w$]*|\d+|[^\s]/g)].map(x=>({s:x[0],i:x.index}));
const marker=s=>/^[A-Za-z_$][\w$]*$/.test(s)?'nombre':/^\d+$/.test(s)?'número':s;
function context(t,i){
  const stack=[];
  for(const p of t.slice(0,i)){
    if('([{'.includes(p.s))stack.push(p.s);
    if(')]}'.includes(p.s)){
      if('([{'.indexOf(stack.at(-1))!==')]}'.indexOf(p.s))return null;
      stack.pop();
    }
  }
  if(!stack.length)return null;
  return {prefix:t[0]?.s,open:stack.at(-1),left:marker(t[i-1].s),right:marker(t[i].s)};
}
function derive({before,after}){
  if(typeof before!=='string'||typeof after!=='string'||before.length>512||after.length!==before.length+1)throw Error('El ensayo admite la inserción de un solo signo.');
  let at=0;while(at<before.length&&before[at]===after[at])at++;
  const insertion=after[at],t=tokens(before),index=t.findIndex(w=>w.i>=at);
  if(!')]}'.includes(insertion)||before!==after.slice(0,at)+after.slice(at+1)||index<1||t[0].s!=='function')throw Error('Cambio fuera de la práctica de cierres.');
  const ctx=context(t,index);
  if(!ctx||!['{',',',';'].includes(ctx.right)||ctx.left!=='nombre')throw Error('Contexto de cambio no cubierto.');
  return {...ctx,insertion};
}
export function suggest(rule,line){
  if(typeof line!=='string'||line.length>512||/[^\w$ ,(){}+*;=\t-]/.test(line))return null;
  const t=tokens(line);
  for(let i=1;i<t.length;i++){
    const c=context(t,i);
    if(c&&['prefix','left','open','right'].every(k=>c[k]===rule[k])){
      const at=t[i-1].i+t[i-1].s.length;
      return line.slice(0,at)+rule.insertion+line.slice(at);
    }
  }
  return null;
}
function check(input){
  const proc=spawnSync(process.execPath,['--check','--input-type=commonjs'],{input,encoding:'utf8',timeout:8000,env:{LANG:'C',PATH:process.env.PATH||'',...(process.env.PREFIX?{PREFIX:process.env.PREFIX}:{})}});
  if(proc.status===0)return true;
  if(proc.status===1&&proc.stderr.includes('SyntaxError'))return false;
  throw Error('No se pudo comprobar la sintaxis de un ejercicio interno.');
}
export function rehearse(item){
  const rule=derive(item);
  const cases=['doble(x','media(total, cantidad','tres(p,q,r','monto(base, tasa, cuota','sumar(valor,delta','ancho(lado','mover(x, y, z, eje','primero(valor, alterno','guardar(_x','volumen(alto, ancho, fondo','copia(original','restar(inicial, cambio'];
  const controls=['let contador = 1;','const valor = { total: 3 };','if (uno) { dos(); }','function otra() { return 0; }','function otra(n) { return (n + 2; }','function noCubierta( { return 0; }'];
  const evidence=[];
  for(const [i,head] of cases.entries()){
    const sample='function '+head+(i%2?' ':'')+'{ return '+i+'; }';
    const wanted=sample.slice(0,9+head.length)+')'+sample.slice(9+head.length);
    const fixed=suggest(rule,sample);
    // Solo el texto generado localmente y su referencia fija pueden llegar a --check.
    if(fixed!==wanted||check(sample)||!check(wanted))throw Error('La regla no superó todos los ejercicios. Se descarta.');
    if(suggest(rule,wanted)!==null)throw Error('La regla altera una función válida.');
    evidence.push({sample,fixed});controls.push(wanted);
  }
  if(controls.some(line=>suggest(rule,line)!==null))throw Error('Hubo un cambio no solicitado en un control.');
  return {record:item.id,refs:item.receipts,rule,passed:evidence.length,controls:controls.length,evidence};
}
