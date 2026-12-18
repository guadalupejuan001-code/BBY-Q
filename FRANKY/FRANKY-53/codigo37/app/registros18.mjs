import {readFileSync} from 'node:fs';
import {predecir18} from './palabras18.mjs';
export const dic18=JSON.parse(readFileSync(new URL('datos/palabras18.json',import.meta.url),'utf8'));
export const nombres18={cantidad:'Contar filas',suma:'Sumar',media:'Calcular la media de',mediana:'Calcular la mediana de',min:'Tomar el mínimo de',max:'Tomar el máximo de',rango:'Medir el rango de',cambio:'Restar el primer valor al último de',avance:'Medir el avance sin retrocesos de',primero:'Tomar el primer valor de',ultimo:'Tomar el último valor de',lista:'Extraer',unicos:'Extraer sin repetir'};
const esNum=n=>Number.isSafeInteger(n);
const escalar=x=>x===null||typeof x==='boolean'||esNum(x)||typeof x==='string'&&x.length<=2048;
function exigir(v,s){if(!v)throw Error(s)}
function ruta18(path){
 exigir(/^[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*){0,5}$/.test(path)&&path.length<=120,'Usa nombres de campo como [monto] o [io.bytes].');
 return path;
}
function planSeguro(p){
 exigir(p&&Object.hasOwn(nombres18,p.op),'Operación desconocida.');
 if(p.op==='cantidad')exigir(p.campo==null,'Para contar usa «cuenta filas».');else ruta18(p.campo||'');
 for(const k of ['grupo','orden'])if(p[k]!=null)ruta18(p[k]);
 if(p.filtro){
  const {ruta,cmp,valor}=p.filtro;ruta18(ruta);
  exigir(['=','!=','<','>','>=','<='].includes(cmp)&&escalar(valor)&&(cmp==='='||cmp==='!='||esNum(valor)),'Compara números enteros. Para un texto o booleano usa = o !=.');
 }
 return p;
}
export function plan18(encargo,m=dic18){
 exigir(typeof encargo==='string'&&encargo.length<=600,'Usa hasta 600 caracteres.');
 const raw=encargo.trim().replace(/[?!.]+$/,'');
 const sep=raw.search(/\[|\s+(?:por|donde|en orden de)\s+\[/i);
 const titulo=(sep===-1?raw:raw.slice(0,sep)).trim();
 let rest=sep===-1?'':raw.slice(sep).trim();
 const op=predecir18(m,titulo);
 exigir(op,'Explica una operación. Prueba «suma [importe] por [sucursal]» o «cuenta filas».');
 const p={op};
 const head=rest.match(/^\[([^\]]+)\]/);
 if(head){p.campo=ruta18(head[1]);rest=rest.slice(head[0].length).trim()}
 else exigir(op==='cantidad','Indica el campo entre corchetes, por ejemplo [datos.importe].');
 while(rest){
   const c=rest.match(/^(por|donde|en orden de)\s+\[([^\]]+)\]/i);
   exigir(c,'Después del campo usa por [grupo], donde [campo] = "texto" o en orden de [tiempo].');
   rest=rest.slice(c[0].length).trim();
   const k=({'por':'grupo','donde':'filtro','en orden de':'orden'})[c[1].toLowerCase()];
   exigir(!p[k],'Cada cláusula se usa una vez.');
   const ruta=ruta18(c[2]);
   if(k==='filtro'){
      const v=rest.match(/^(<=|>=|!=|==|=|>|<)\s*("(?:[^"\\]|\\.)*"|-?(?:0|[1-9]\d*)|true|false|null)(?=\s|$)/);
      exigir(v,'Falta la comparación. Escribe los textos entre comillas dobles.');
      p.filtro={ruta,cmp:v[1]==='=='?'=':v[1],valor:JSON.parse(v[2])};
      rest=rest.slice(v[0].length).trim();
   }else p[k]=ruta;
 }
 return planSeguro(p);
}
export function describir18(p){
 planSeguro(p);
 const f=p.filtro;
 return nombres18[p.op]+(p.campo?' ['+p.campo+']':'')+(p.grupo?' por ['+p.grupo+']':'')+(f?' donde ['+f.ruta+'] '+f.cmp+' '+JSON.stringify(f.valor):'')+(p.orden?' en orden de ['+p.orden+']':'')+'.';
}
function campo18(o,path){
 for(const k of path.split('.')){
   exigir(o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.hasOwn(o,k),'Falta ['+path+'].');
   o=o[k];
 }
 exigir(escalar(o),'Se esperaba un valor simple en ['+path+'].');return o;
}
function entero(x){exigir(esNum(x),'El cálculo requiere enteros exactos dentro del rango seguro.');return x}
function acepta(v,{valor,cmp}){
 if(cmp==='='||cmp==='!=')return cmp==='='?v===valor:v!==valor;
 entero(v);return cmp==='>'?v>valor:cmp==='<'?v<valor:cmp==='>='?v>=valor:v<=valor;
}
function resumir(op,values){
 const n=values.length;
 if(op==='cantidad')return n;
 if(op==='lista')return values;
 if(op==='unicos')return [...new Set(values)];
 if(!n)return op==='suma'?0:null;
 if(op==='primero')return values[0];
 if(op==='ultimo')return values[n-1];
 values.forEach(entero);
 if(op==='avance'||op==='cambio'){
   if(op==='avance'&&values.some((x,i)=>i&&x<values[i-1]))throw Error('El contador retrocedió. Separa las sesiones.');
   return entero(values[n-1]-values[0]);
 }
 if(op==='suma'||op==='media'){
  const total=values.reduce((n,x)=>entero(n+x),0);
  return op==='suma'?total:total/n;
 }
 const ordenados=values.slice().sort((a,b)=>a-b);
 if(op==='min')return ordenados[0];
 if(op==='max')return ordenados[n-1];
 if(op==='rango')return entero(ordenados[n-1]-ordenados[0]);
 const i=Math.floor(n/2);
 return n%2?ordenados[i]:entero(ordenados[i-1]+ordenados[i])/2;
}
export function resolverDatos18(plan,datos){
 const p=planSeguro(plan);exigir(Array.isArray(datos)&&datos.length<=10000,'Usa una lista con un máximo de 10 000 filas.');
 const rows=[];
 for(const row of datos){
  exigir(row&&typeof row==='object'&&!Array.isArray(row),'Cada fila debe ser un objeto.');
  if(p.filtro&&!acepta(campo18(row,p.filtro.ruta),p.filtro))continue;
  rows.push({k:p.grupo?campo18(row,p.grupo):null,o:p.orden?entero(campo18(row,p.orden)):0,v:p.campo?campo18(row,p.campo):1});
 }
 if(p.orden)rows.sort((a,b)=>a.o-b.o);
 if(!p.grupo)return resumir(p.op,rows.map(r=>r.v));
 const acc=new Map();
 for(const row of rows){
  if(!acc.has(row.k))acc.set(row.k,[]);
  acc.get(row.k).push(row.v)
 }
 return Array.from(acc,([grupo,xs])=>({grupo,resultado:resumir(p.op,xs)}));
}
