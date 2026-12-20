// Compilador de los programas numéricos aprendidos por Genesis.
import {cards,resolveId,run} from './genesis13.mjs';
import {exigir} from './deduccion14.mjs';
export const programables=Object.keys(cards).filter(k=>{
 const c=cards[k];return ['expression','i1','iq'].includes(c.rep)||c.rep==='binding'&&c.run.kind==='integer'
});
const valid=new Set(programables);
export function buscarPrograma(k){
 exigir(typeof k==='string'&&k.length<=100,'Usa el código de una ficha.');
 const key=resolveId(k);exigir(valid.has(key),'No puedo traducir esa ficha. Usa /programables para buscar una compatible.');
 return key
}
export function meta(k){
 const key=buscarPrograma(k),c=cards[key],binary=['i1','iq'].includes(c.rep);
 const campos=binary?Array.from({length:8},(_,i)=>'bit'+i):c.run.fields||['x0','x1','x2','x3'];
 return {key,nombre:c.name,campos,min:binary?0:c.rep==='expression'||c.run.signed?-32:0,max:binary?1:32,condicion:c.run.valid||null}
}
export function genesisValor(k,x){
 const m=meta(k);exigir(Array.isArray(x)&&x.length===m.campos.length,'Se esperan estos campos en orden · '+m.campos.join(', '));return run(m.key,x).value
}
export function genesisCasos(k){
 const v=meta(k),xs=[cards[v.key].example],seen=new Set(),out=[];
 let s=13159;
 for(let n=0;n<2048&&out.length<10;n++){
   const x=n===0?xs[0]:v.campos.map(()=>{s=(s*48271)%2147483647;return v.min+s%(v.max-v.min+1)});
   if(!Array.isArray(x)||seen.has(String(x)))continue;
   try{out.push([x,genesisValor(k,x)]);seen.add(String(x))}catch{}
 }
 exigir(out.length>0,'No obtuve ejemplos válidos.');return out
}
const symbol=['','+','-','*','min','max','eq','lt','absdiff','ne'];
function calculus(c,lang){
 const py=lang==='python',cc=lang==='c',eq=lang==='js'?'===':'==';
 const arg=i=>'datos['+i+']';
 const ternary=(a,b,d)=>py?'('+b+' if '+a+' else '+d+')':'('+a+' ? '+b+' : '+d+')';
 const floor=(a,b)=>py?'('+a+' // '+b+')':cc?'(('+a+' / '+b+') - (('+a+' % '+b+' != 0) && (('+a+' < 0) != ('+b+' < 0))))':'Math.floor('+a+' / '+b+')';
 function bin(op,a,b){
   if(op==='')return a;
   if(op==='+'&&b==='0'||op==='-'&&b==='0'||op==='*'&&b==='1')return a;
   if(op==='+'&&a==='0'||op==='*'&&a==='1')return b;
   if(['+','-','*'].includes(op))return '('+a+' '+op+' '+b+')';
   if(op==='min'||op==='max')return cc?ternary(a+(op==='min'?' < ':' > ')+b,a,b):(py?'':'Math.')+op+'('+a+', '+b+')';
   if(op==='absdiff')return cc?ternary(a+' < '+b,b+' - '+a,a+' - '+b):(py?'abs(':'Math.abs(')+a+' - '+b+')';
   if(['eq','ne','lt'].includes(op))return ternary(a+' '+(op==='eq'?eq:op==='lt'?'<':lang==='js'?'!==':'!=')+' '+b,'1','0');
   throw Error('Operación binaria no reconocida.')
 }
 const term=([op,i,j,k])=>{
   const a=arg(i),b=arg(j);
   if(op==='x')return a;
   if(op==='k')return '('+Number(i)+')';
   if(op==='and'||op==='xor')return '('+a+(op==='and'?' & ':' ^ ')+b+')';
   if(op==='balance')return '('+a+' + '+b+' - '+arg(k)+')';
   if(op==='shift')return '('+a+' + ('+Number(j)+'))';
   if(op==='half_sum'||op==='half_diff')return floor(bin(op==='half_sum'?'+':'-',a,b),'2');
   if(op==='div'||op==='mod')return ternary(b+' '+eq+' 0','0',op==='div'?floor(a,b):'('+a+' - '+b+' * '+floor(a,b)+')');
   return bin(op,a,b)
 };
 if(c.rep==='i1'||c.rep==='iq'){
   const truth=Array.from(c.run.bits,Number);
   for(let mask=1;mask<256;mask*=2)for(let i=0;i<256;i++)if(i&mask)truth[i]^=truth[i^mask];
   const terms=truth.flatMap((v,i)=>v?[i?'('+Array.from({length:8},(_,j)=>j).filter(j=>i&(1<<(7-j))).map(arg).join(' & ')+')':'1']:[]);
   return terms.join(' ^ ')||'0'
 }
 const f=c.rep==='expression'?c.run:c.run.function;
 if(f.mode==='pair')return bin(symbol[f.heads[0][2]],term(f.terms[0]),term(f.terms[2]));
 let id=f.code,second=0,right=0;
 const operands=[0,1,2,3].map(i=>i<(c.run.fields?.length??4)?arg(i):'0').concat(['0','1','(-1)','2']);
 if(id<8)return operands[id];
 id-=8;if(id>=576){id-=576;right=id%8;id=Math.floor(id/8);second=id%9+1;id=Math.floor(id/9)}
 const lhs=bin(symbol[1+Math.floor(id/64)],operands[Math.floor(id/8)%8],operands[id%8]);
 return second?bin(symbol[second],lhs,operands[right]):lhs
}
function condicion(s,lang){
 if(!s)return null;
 const allowed=['a>0','a>=1','a>=b','a>=b+c','b*c<=a','b<=a','b>0','c+d==24','c<=a*b','a*b>=c','c<=a+b','c<=b','c<=min(a,b)','c<b','c>0','min(a,b)>0'];
 exigir(allowed.includes(s),'Restricción desconocida.');
 const and=lang==='python'?' and ':' && ';
 if(s==='min(a,b)>0')return 'datos[0] > 0'+and+'datos[1] > 0';
 if(s==='c<=min(a,b)')return 'datos[2] <= datos[0]'+and+'datos[2] <= datos[1]';
 return s.replace(/[abcd]/g,k=>'datos['+'abcd'.indexOf(k)+']').replace('==',lang==='js'?'===':'==')
}
export function compilarGenesis(k,lang){
 const {key,campos,min,max,condicion:pred}=meta(k),c=cards[key],expr=calculus(c,lang),test=condicion(pred,lang);
 const n=campos.length,comment='Genesis '+key+' | '+campos.join(', ');
 if(lang==='python')return ['# '+comment,'def resolver(datos):','    if not isinstance(datos, (list, tuple)) or len(datos) != '+n+':',"        raise ValueError('Longitud incorrecta')",'    if any(type(x) is not int or x < '+min+' or x > '+max+' for x in datos):',"        raise ValueError('Valor fuera de dominio')",...(test?['    if not ('+test+'):','        raise ValueError("Condición de Genesis incumplida")']:[]),'    return '+expr,''].join('\n');
 if(lang==='js')return ['// '+comment,'export function resolver(datos) {',"  if (!Array.isArray(datos) || datos.length !== "+n+") throw new RangeError('Longitud incorrecta');","  for (const x of datos) if (!Number.isSafeInteger(x) || x < "+min+" || x > "+max+") throw new RangeError('Valor fuera de dominio');",...(test?['  if (!('+test+')) throw new RangeError("Condición de Genesis incumplida");']:[]),'  return '+expr+';','}',''].join('\n');
 return ['// '+comment,'#include <stdint.h>','#include <stddef.h>','','int resolver(const int64_t *datos, size_t n, int64_t *salida, size_t capacidad, size_t *escritos) {','    if (!datos || n != '+n+' || !salida || !capacidad || !escritos) return 0;','    for (size_t i = 0; i < n; ++i) if (datos[i] < '+min+' || datos[i] > '+max+') return 0;',...(test?['    if (!('+test+')) return 0;']:[]),'    salida[0] = '+expr+';','    *escritos = 1;','    return 1;','}',''].join('\n')
}
