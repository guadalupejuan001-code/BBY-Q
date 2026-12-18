// Operaciones puras sobre vectores, grafos, números y palabras de ejemplo.
import {integer,record,phrase,check,gcd,answer,ask,abstain,foundation} from './nucleo13.mjs';
const order=(a,b)=>a-b, sorted=a=>[...a].sort(order), uniq=a=>sorted(new Set(a));
const pairs=a=>[...a].sort(([x,y],[z,w])=>x-z||y-w);
function groups(a){
 const m=new Map();
 for(const [x,y]of a){if(!m.has(x))m.set(x,[]);m.get(x).push(y)}
 return [...m].sort(([a],[b])=>a-b)
}
function reach(p,start,omit){
 const seen=new Set(),todo=[start];
 while(todo.length){const i=todo.pop();if(i===omit||seen.has(i))continue;seen.add(i);for(const [x,y]of p)if(x===i)todo.push(y)}
 return seen
}
const sum=a=>a.reduce((s,x)=>s+x,0);
function cumulative(a){let n=0;return a.map(x=>n+=x)}
function calc(r,[a,b,c,d]){
 const idx=fn=>a.flatMap((x,i)=>fn(x,i)?[i]:[]);
 const diff=()=>idx((x,i)=>x!==b[i]);
 const maxAt=x=>x.indexOf(Math.max(...x));
 const base=()=>a.map((x,i)=>[x,b[i]]);
 const abs=()=>a.map((x,i)=>Math.abs(x-b[i]));
 const flip=()=>a.map(([x,y])=>[y,x]);
 const count=()=>groups(a.map(x=>[x,1])).map(([x,y])=>[x,y.length]);
 const common=()=>uniq(a.filter(x=>b.includes(x)));
 const uni=()=>uniq([...a,...b]);
 switch(r){
 case 'desvio':check(a<=b&&b&&c<=1000);return Math.abs(c-Math.floor(1000*a/b));
 case 'primer_cambio':return diff()[0]??-1;
 case 'maxima_brecha':return maxAt(abs());
 case 'grupos':return groups(a);
 case 'diferencias':return b===undefined?a.slice(1).map((x,i)=>x-a[i]):diff();
 case 'producto_cartesiano':return uniq(a).flatMap(x=>uniq(b).map(y=>[x,y]));
 case 'prefijo_testigo':return a.slice(0,1+(diff()[0]??-1));
 case 'comunes':return common();
 case 'maximo_producto':return maxAt(a.map((x,i)=>x*b[i]));
 case 'orden16':check(Math.max(a,b)<=255);return [a+b*256,b+a*256];
 case 'complemento8':check(a<=255);return a<128?a:a-256;
 case 'descomponer3':check(a<=255);return [a&1,(a>>1)&1,(a>>2)&1];
 case 'alinear':check(b);return (b-a%b)%b;
 case 'medidas':return [[...a].length,Buffer.byteLength(a)];
 case 'ieee':check(a<=255);return a===255?(b?'NaN':'infinito'):'finito';
 case 'fijo':check(b);return Math.floor(1000*a/b);
 case 'finales':return cumulative(a);
 case 'histograma':return count();
 case 'ausentes':return uniq(a.filter(x=>!b.includes(x)));
 case 'salientes':return uniq(a.filter(x=>x[0]===b).map(x=>x[1]));
 case 'distintos':return uniq(a);
 case 'alcance':case 'antecedentes':return sorted(reach(r==='alcance'?a:flip(),b)).filter(x=>x!==b);
 case 'banderas8':{check(Math.max(a,b)<=255);const y=(a+b)&255;return [y,+(y===0),+(a+b>255),+!!((a^y)&(b^y)&128)]}
 case 'inicios':return [0,...cumulative(a).slice(0,-1)];
 case 'reemplazo8':check(a<=65535&&b<=255);return (a&~255)|b;
 case 'sumas':return a.map((x,i)=>x+b[i]);
 case 'transiciones':return a.slice(1).map((x,i)=>[a[i],x]);
 case 'ciclos':return uniq(a.filter(([x,y])=>reach(a,y).has(x)).map(([x])=>x));
 case 'obligatorios':{const s=reach(a,b);return s.has(c)?sorted(s).filter(x=>!reach(a,b,x).has(c)):[]}
 case 'ramas':return groups(a).filter(([,v])=>uniq(v).length>=2).map(([k])=>k);
 case 'conectado':return +reach(a,b).has(c);
 case 'unicos':return pairs([...new Map(a.map(x=>[x.join(),x])).values()]);
 case 'constantes':return idx((x,i)=>x===b[i]);
 case 'doble':return uniq(a.filter(([x,y])=>a.some(([i,j])=>i===y&&j===x)).map(([x])=>x));
 case 'incrementos':return a.map((x,i)=>a.slice(0,i+1).filter(v=>v===x).length);
 case 'indice':check(b<a.length);return a[b];
 case 'union':return uni();
 case 'salto':return a.slice(1).reduce((g,x,i)=>gcd(g,Math.abs(x-a[i])),0);
 case 'division':check(b);return [Math.floor(a/b),a%b];
 case 'total_distinto':return diff().length;
 case 'proporcion':return Math.floor(1000*common().length/uni().length);
 case 'cambio':return a.findIndex(x=>x!==a[0]);
 case 'producto8':return (a*b)&255;
 case 'inverso':return [...a].reverse();
 case 'profundidad':return cumulative(a.map(x=>x%2?-1:1));
 case 'fisica':check(c);return b*c+a%c;
 case 'cadena':{const m=new Map();for(const [x,y]of pairs(a))if(y>x)m.set(y,Math.max(m.get(y)??0,1+(m.get(x)??0)));return Math.max(0,...m.values())}
 case 'suma':return sum(a);
 case 'cronologia':return pairs(a);
 case 'secuencia':return pairs(a).map(x=>x[1]);
 case 'prefijo':return a.slice(0,diff()[0]??a.length);
 case 'varint':check(a.length<=5&&Math.max(...a)<128);return a.reduceRight((v,x)=>v*128+x,0);
 case 'tramos':{const z=[];for(const v of a)if(z.at(-1)?.[0]===v)z.at(-1)[1]++;else z.push([v,1]);return z}
 case 'duplicados':return groups(a).filter(([,v])=>v.length>1).map(([k])=>k);
 case 'cardinalidad':return groups(a).map(([k,v])=>[k,uniq(v).length]);
 case 'ultimos':return pairs(new Map(a));
 case 'orden_unico':return [...new Set(a)];
 case 'pulso':{const p=a+b;check(p);return [p,Math.floor(1e6/p),Math.floor(a*1000/p)]}
 case 'alias':check(c);return +((a-b)%c===0||(a+b)%c===0);
 case 'pico':return maxAt(a);
 case 'fase':{const z=a.map((_,j)=>sum(a.map((x,i)=>x*b[(i+j)%a.length])));return idx((_,i)=>z[i]===Math.max(...z))}
 case 'cuantizar':check(b);return Math.min(c,Math.floor(a/b));
 case 'componentes':{const z=[],s=new Set();for(const x of uniq(a.flat()))if(!s.has(x)){const e=sorted(reach([...a,...flip()],x));z.push(e);e.forEach(k=>s.add(k))}return z}
 case 'anchura':return Math.max(...a)?Math.max(...a).toString(2).length:0;
 case 'posicion_superior':return a.findIndex(x=>x>b);
 case 'envolvente':return [Math.min(...a),Math.max(...a),Math.floor(sum(a)/a.length)];
 case 'fronteras':return idx((x,i)=>i===0||a[i-1]!==x);
 case 'espejo':return idx((x,i)=>x!==a[a.length-1-i]);
 case 'frontera':return groups(a).filter(([,v])=>uniq(v).length!==2).map(([k])=>k);
 case 'cuadrados':return sum(abs().map(x=>x*x));
 case 'determinante':return a*d-b*c;
 case 'mediana':{const z=sorted(a),i=Math.floor(z.length/2);return z.length%2?z[i]:Math.floor((z[i-1]+z[i])/2)}
 case 'distancias':return abs();
 case 'pendiente':check(a!==b);return Math.floor(1000*(d-c)/(b-a));
 case 'desplazamiento':return a.map((x,i)=>b[i]-x);
 case 'balance':check(d&&Math.max(a,b,c)<=d);return [2*a-d,2*b-d,2*c-d,d];
 case 'densidad':check(d);return +(a+b===d&&a*b>=c*c);
 case 'sigma':check(b&&a<=b);return Math.floor(Math.sqrt(Number(BigInt(a)*BigInt(b-a)*1000000n/BigInt(b)**3n)));
 default:throw Error('Operación sin adaptar.')
 }
}
export function inverse(m,row){
 const cfg=m.program;
 if(!['operacion','vocabulario'].includes(cfg.mode))return foundation(cfg,row);
 const cols=cfg.keys;record(row,cols);
 const lengths=new Set();
 for(const k of cols){
   const v=row[k],type=cfg.fields[k];if(v==null)continue;
   if(type==='entero')integer(v);
   else if(type==='texto')phrase(v);
   else{
     check(Array.isArray(v)&&v.length>=1&&v.length<=64);
     if(type==='vector')lengths.add(v.length);
     for(const z of v)if(type==='pares'){check(Array.isArray(z)&&z.length===2);z.forEach(i=>integer(i))}
     else integer(z)
   }
 }
 check(lengths.size<=1,'Los vectores deben tener la misma longitud.');
 const missing=cols.filter(k=>row[k]==null);if(missing.length)return ask(missing);
 const data=cols.map(k=>row[k]);
 if(m.bounds==='count')check(data[1]&&data[0]<=data[1]);if(m.bounds==='byte')check(data.every(x=>x<=255));
 if(cfg.mode==='vocabulario'){
   const words=data[0].trim().split(/\s+/),s=words.length===1?words[0]:cfg.rule==='medio'?(words.length===3?words[1]:null):cfg.rule==='prefijo'?words[0]:words.at(-1);
   return s&&Object.hasOwn(cfg.table,s)?answer(cfg.table[s]):abstain()
 }
 return answer(calc(cfg.rule,data))
}
