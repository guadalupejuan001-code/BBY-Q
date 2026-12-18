import {idioma29} from './idioma29.mjs';
import {reservado24} from './aprender24.mjs';
const j=JSON.stringify,ok=(x,t='Formato de concepto inválido.')=>{if(!x)throw Error(t)};
const clave=x=>typeof x==='string'&&/^[a-z][a-z_0-9-]{0,23}$/.test(x)&&!['constructor','prototype','true','false'].includes(x)&&!reservado24(x);
const valor=x=>typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1e6||typeof x==='string'&&/^[\p{L}][\p{L} _-]{0,30}$/u.test(x)&&!reservado24(x);
function validarCasos(casos,etiquetas=null,min=4){
 ok(Array.isArray(casos)&&casos.length>=min&&casos.length<=40,'Necesito entre '+min+' y 40 observaciones etiquetadas.');
 const keys=etiquetas||Object.keys(casos[0]?.[0]??{}).sort(),m=new Set();
 ok(keys.length&&keys.length<=8&&keys.every(clave),'Usa de una a ocho propiedades sencillas en minúscula.');
 for(const fila of casos){
  ok(Array.isArray(fila)&&fila.length===2,'Cada caso necesita un objeto y su etiqueta 0 o 1.');
  const [x,y]=fila;ok(x&&typeof x==='object'&&!Array.isArray(x)&&j(Object.keys(x).sort())===j(keys)&&keys.every(k=>valor(x[k])&&typeof x[k]===typeof casos[0][0][k])&&(y===1||y===0),'Usa las mismas propiedades y tipos en todos los casos. Etiquetas 1 y 0.');
  const id=j(keys.map(k=>x[k]));ok(!m.has(id),'Hay entradas repetidas o contradicciones entre las etiquetas.');m.add(id)
 }
 ok(new Set(casos.map(a=>a[1])).size===2,'Incluye ejemplos positivos y negativos.');
 return {keys,vistos:m}
}
function decide(regla,x){
 const [k,op,v]=regla,a=x[k];return op==='='?a===v:a<=v
}
function firma(t){return Array.isArray(t)?1+firma(t[3])+firma(t[4]):0}
export function aprendeConcepto29(casos){
 const {keys}=validarCasos(casos);
 const opciones=[];
 for(const k of keys){
  const vs=[...new Set(casos.map(z=>z[0][k]))];
  if(typeof vs[0]==='number'){
   vs.sort((a,b)=>a-b);
   for(let i=1;i<vs.length;i++)opciones.push([k,'<=',(vs[i]+vs[i-1])/2])
  }else for(const v of vs)opciones.push([k,'=',v])
 }
 let presupuesto=15000;
 const cache=new Map();
 function buscar(rows,p){
  const y=casos[rows[0]][1];if(rows.every(i=>casos[i][1]===y))return y;
  if(p<=0)return null;const cod=p+'-'+rows.join(',');if(cache.has(cod))return cache.get(cod);
  let mejor=null,coste=Infinity;const vistos=new Set(),orden=[];
  for(const r of opciones){
   const u=[],v=[];for(const z of rows)(decide(r,casos[z][0])?u:v).push(z);
   if(!u.length||!v.length)continue;
   const key=(u.includes(rows[0])?u:v).join(',');if(vistos.has(key))continue;vistos.add(key);
   const error=a=>{const n=a.reduce((s,i)=>s+casos[i][1],0);return n*(a.length-n)/a.length};
   orden.push({u,v,r,c:error(u)+error(v)})
  }
  for(const {u,v,r}of orden.sort((a,b)=>a.c-b.c)){
   if(--presupuesto<0)break;
   const iz=buscar(u,p-1);if(iz==null)continue;
   const de=buscar(v,p-1);if(de==null)continue;
   const candidato=[...r,iz,de],tam=firma(candidato);
   if(tam<coste){mejor=candidato;coste=tam;if(coste===1)break}
  }
  cache.set(cod,mejor);return mejor
 }
 const t=buscar(casos.map((_,i)=>i),3);
 ok(t!==null,'No encontré una clasificación exacta con profundidad tres y el presupuesto disponible.');
 return {t,keys,tipos:keys.map(k=>typeof casos[0][0][k]),ajuste:casos.length}
}
export function clasificar29(a,x){
 ok(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>a.keys.includes(k)),'Revisa los nombres de las propiedades.');
 for(const [i,k]of a.keys.entries())if(Object.hasOwn(x,k))ok(typeof x[k]===a.tipos[i]&&valor(x[k]),'Revisa el valor de '+k+'.');
 const ruta=[];let t=a.t;
 while(Array.isArray(t)){
  const [k,op,v]=t;
  if(!Object.hasOwn(x,k))return {falta:k,ruta};
  const pasa=decide(t,x);ruta.push(k+' '+(pasa?op:op==='='?'≠':'>')+' '+v);t=t[pasa?3:4]
 }
 return {y:t,ruta}
}
function frase(t){
 if(!Array.isArray(t))return t?'sí':'no';
 return 'si '+t[0]+' '+t[1]+' '+t[2]+', entonces '+frase(t[3])+'. En caso contrario, '+frase(t[4])
}
export function leerConceptos29(arr=[]){
 ok(Array.isArray(arr)&&arr.length<=12&&new Set(arr.map(c=>c?.nombre)).size===arr.length);
 return arr.map(c=>{
  ok(c&&clave(c.nombre)&&Array.isArray(c.keys)&&c.keys.length>0&&c.keys.length<=8&&new Set(c.keys).size===c.keys.length&&c.keys.every(clave)&&Array.isArray(c.tipos)&&c.tipos.length===c.keys.length&&c.tipos.every(x=>['number','boolean','string'].includes(x))&&Number.isInteger(c.n)&&c.n>=3&&c.n<=40&&Number.isInteger(c.ajuste)&&c.ajuste>=4&&c.ajuste<=40);
  function arbol(t,n=0){
   if(t===0||t===1)return t;
   ok(n<3&&Array.isArray(t)&&t.length===5&&c.keys.includes(t[0])&&['<=','='].includes(t[1])&&valor(t[2])&&typeof t[2]===c.tipos[c.keys.indexOf(t[0])]&&(t[1]==='='||typeof t[2]==='number'));
   return [t[0],t[1],t[2],arbol(t[3],n+1),arbol(t[4],n+1)]
  }
  return {nombre:c.nombre,t:arbol(c.t),keys:[...c.keys],tipos:[...c.tipos],n:c.n,ajuste:c.ajuste}
 })
}
export function conceptos29(q,h,d,p){
 const n=idioma29(q),pausa=!!p.topics?.paused;
 if(n==='/conceptos')return ['conceptos',d.conceptos.map(c=>c.nombre+' · '+c.ajuste+' ejemplos y '+c.n+' controles').join('\n')||'Todavía no hay conceptos clasificados.'];
 let m=q.match(/^\/concepto\s+([a-z][a-z0-9_-]{0,23})\s+(.+)$/s);
 if(m){
  ok(!pausa,'El aprendizaje está en pausa.');ok(clave(m[1]));
  h.concepto=null;
  const data=JSON.parse(m[2]),a=aprendeConcepto29(data);
  h.concepto={...a,nombre:m[1],vistos:validarCasos(data).vistos};
  return ['concepto provisional','Propongo esta condición para «'+m[1]+'». '+frase(a.t)+'.\n\nPásame /confirmar-concepto con al menos tres controles nuevos y ambos resultados.','Busqué árboles de decisión de hasta tres niveles. Entre los que comprobé, conservé uno que usa pocos pasos y reproduce los ejemplos.']
 }
 if(q.startsWith('/confirmar-concepto ')){
  ok(!pausa,'El aprendizaje está en pausa.');const a=h.concepto;ok(a,'Primero aporta ejemplos con /concepto.');
  const b=JSON.parse(q.slice(q.indexOf(' ')+1)),v=validarCasos(b,a.keys,3);
  ok([...v.vistos].every(x=>!a.vistos.has(x)),'Usa controles que no hayan servido para el ajuste.');
  const i=b.findIndex(([x,y])=>clasificar29(a,x).y!==y);h.concepto=null;
  if(i>=0)return ['refutación','El control '+(i+1)+' contradice el árbol. Descarté la propuesta.'];
  ok(!d.conceptos.some(c=>c.nombre===a.nombre),'Ya existe un concepto con ese nombre. Usa otro nombre o retira el anterior.');
  d.conceptos=leerConceptos29([...d.conceptos,{...a,n:b.length}]);
  return ['concepto aprendido','Conservé «'+a.nombre+'» tras '+b.length+' controles distintos. Ahora puedo clasificar y explicar cada decisión.']
 }
 m=n.match(/^\/borrar-concepto ([\w-]+)$/);
 if(m){ok(!pausa,'El aprendizaje está en pausa.');const k=d.conceptos.length;d.conceptos=d.conceptos.filter(a=>a.nombre!==m[1]);h.consulta=null;return ['memoria',k===d.conceptos.length?'No había un concepto con ese nombre.':'Retiré el concepto.']}
 const cmd=q.match(/^\/clasifica\s+([\w-]+)\s+(.+)$/s);
 const natural=n.match(/^(?:es|seria|cumple|clasifica como|se considera) (?:un |una )?([\w-]+) (?:cuando |si |con )?(.+)$/);
 let nombre=cmd?.[1]||natural?.[1],x;
 const sigue=h.consulta&&/^(?:y si |ahora |en cambio |su )/.test(n);
 if(!nombre&&sigue)nombre=h.consulta.nombre;
 const c=d.conceptos.find(c=>c.nombre===nombre);
 if(!c)return cmd?['conceptos','No encuentro ese concepto en tu perfil.']:null;
 if(cmd)x=JSON.parse(cmd[2]);
 else{
  const parte=(natural?.[2]||n.replace(/^(?:y si |ahora |en cambio |su )/,'')).replace(/^(?:tiene |su )/,'');
  x=sigue?{...h.consulta.x}:{};
  for(const z of parte.split(/,\s*| y /)){
   const a=z.match(/^(\w+)\s*(?:=|es|vale|de|:)\s*(-?\d+(?:\.\d+)?|[a-z ]+)$/);
   if(!a)return ['consulta de concepto','Dame las propiedades de esta forma · '+c.keys.map(k=>k+' = valor').join(', ')+'.'];
   const [,k,t]=a;ok(c.keys.includes(k),'Conozco estas propiedades · '+c.keys.join(', '));
   x[k]=c.tipos[c.keys.indexOf(k)]==='number'?Number(t):c.tipos[c.keys.indexOf(k)]==='boolean'?(/^(?:true|si|verdadero)$/.test(t)?true:/^(?:false|no|falso)$/.test(t)?false:null):t
  }
 }
 const r=clasificar29(c,x);
 if(!sigue)h.consulta={x,nombre};
 return ['clasificación',r.falta?'Me falta «'+r.falta+'» para decidir.':(r.y?'Sí':'No')+', según los ejemplos de «'+c.nombre+'». '+r.ruta.join(' y ')+'.',r.ruta.join(' → ')+'. El criterio se dedujo de '+c.ajuste+' ejemplos y se comprobó con '+c.n+' controles.']
}
