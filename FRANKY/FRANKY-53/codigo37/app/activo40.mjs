// Una sola fuente de evidencia externa, medir(x). La rutina no carga documentos,
// etiquetas, nombres de familias ni calificadores. Solo genera listas de enteros.
import {createHash} from 'node:crypto';
import {operar40,rasgos40,computar40,validar40} from './lenguaje40.mjs';
const serial=JSON.stringify;
const entero=Number.isSafeInteger;
export const reservada=Symbol('entrada reservada');
function afirmar(b,msg){if(!b)throw TypeError(msg)}
function dominio(ajuste){
 afirmar(Array.isArray(ajuste)&&ajuste.length>=6&&ajuste.length<=32,'Usa de 6 a 32 ejemplos');
 const vistas=new Set(),X=[],Y=[];
 for(const e of ajuste){
  afirmar(Array.isArray(e)&&e.length===2&&entero(e[1]),'Ejemplo incorrecto');
  const v=rasgos40(e[0]),k=serial(e[0]);afirmar(!vistas.has(k),'Entrada repetida');
  vistas.add(k);X.push(v);Y.push(e[1]);
 }
 return {vistas,X,Y}
}
function valor(a,x){
 if(a[0]==='f')return x[a[1]];
 if(a[0]==='k')return a[1];
 return operar40(a[0],valor(a[1],x),a.length===3?valor(a[2],x):undefined)
}
function construir(){
 let sem=0xf40b011;
 const alea=n=>{sem=(Math.imul(1664525,sem)+1013904223)>>>0;return (sem>>>6)%n};
 const porClave=new Map();
 function agregar(x){porClave.set(serial(x),x)}
 // Fronteras, mesetas, rampas, cambios de signo y secuencias con rarezas.
 for(let n=1;n<=64;n++){
  for(const k of [0,1,-1])agregar(Array(n).fill(k));
  agregar(Array.from({length:n},(_,i)=>i%2===0?-1:1));
  agregar(Array.from({length:n},(_,i)=>i+1));
  agregar(Array.from({length:n},(_,i)=>n-i));
 }
 for(let i=0;i<440;i++){
  const n=1+alea(64),r=[1,3,17,41,117,512][i%6];
  const x=Array.from({length:n},()=>alea(2*r+1)-r);
  if(i%7===0)x.fill(0,0,alea(n));
  if(i%7===1)x.fill(x[0],0,alea(n));
  if(i%7===2)x.sort((a,b)=>a-b);
  if(i%7===3)x.sort((a,b)=>b-a);
  if(i%7===4)x[alea(n)]=alea(2)?512:-512;
  if(i%7===5)for(let j=1;j<n;j++)if(alea(3))x[j]=x[j-1];
  agregar(x)
 }
 for(const n of [1,2,3,4,6,8,11,16,27,42,55,64])for(const k of [-512,-71,73,512]){
  const x=Array(n).fill(0);x[alea(n)]=k;agregar(x);
 }
 const orden=x=>x.length*1024+Math.max(...x.map(Math.abs));
 return Array.from(porClave.values()).sort((a,b)=>orden(a)-orden(b));
}
// Si la lista de candidatas previa alcanzó su tope se completa el espacio
// de operandos del árbol observado. La raíz y sus operadores se conservan.
function completar(a,X,Y,nombres,agregar){
 const slots=[];
 function base(t){
  if(t[0]==='f'||t[0]==='k'){slots.push(t);return}
  base(t[1]);if(t.length===3)base(t[2])
 }
 const molde=validar40(a);base(molde);
 if(slots.length!==3||slots.filter(p=>p[0]==='k').length!==1)return;
 const K=[0,...Array.from({length:64},(_,i)=>i+1),128,256,512,1024].flatMap(n=>n?[n,-n]:[0]);
 const F=Array.from({length:X[0].length},(_,k)=>k);
 const L=slots.map(t=>t[0]==='f'?F:K);
 for(const p of L[0])for(const q of L[1])for(const r of L[2]){
  slots[0][1]=p;slots[1][1]=q;slots[2][1]=r;
  if(valor(molde,X[0])!==Y[0])continue;
  if(!X.every((x,i)=>valor(molde,x)===Y[i]))continue;
  const k=serial(molde);if(!nombres.has(k))agregar(molde)
 }
}
export function crearInvestigador({maximo=8}={}){
 afirmar(Number.isInteger(maximo)&&maximo>=1&&maximo<=8,'Límite de 1 a 8');
 const sondas=construir(),V=sondas.map(rasgos40),llaves=sondas.map(serial);
 const memo=new Map(),clases=new Map();
 function indice(a,k){
  let r=memo.get(k);
  if(r)return r;
  // Tras el filtro de huella comparamos todas las predicciones,
  // incluidos los valores no definidos. Agrupar los programas
  // no equivale a una prueba de identidad matemática.
  const pred=Float64Array.from(V,v=>{const y=valor(a,v);return y===0?0:y});
  const firma=createHash('sha256').update(Buffer.from(pred.buffer)).digest('hex');
  const conjunto=clases.get(firma)??[];
  let g=conjunto.find(g=>g.pred.every((y,i)=>Object.is(y,pred[i])||y===pred[i]));
  if(!g){g={pred};conjunto.push(g);clases.set(firma,conjunto)}
  r={g,a,k};memo.set(k,r);

  return r
 }
 function resolver({ajuste,arboles},medir){
  afirmar(medir==null||typeof medir==='function','La medición necesita una función');
  if(memo.size>32000){memo.clear();clases.clear()}
  afirmar(Array.isArray(arboles)&&arboles.length>0&&arboles.length<=4096,'Faltan los árboles de programa');
  const {vistas,X,Y}=dominio(ajuste),nombres=new Set(),grupos=new Map();
  function agregar(entrada){
   const a=validar40(entrada),k=serial(a);
   if(nombres.has(k)||!X.every((x,i)=>valor(a,x)===Y[i]))return;
   const p=indice(a,k);
   nombres.add(p.k);
   const actual=grupos.get(p.g);
   if(!actual||p.k.length<actual.k.length||p.k.length===actual.k.length&&p.k<actual.k)grupos.set(p.g,p)
  }
  for(const a of arboles)agregar(a);
  const previas=nombres.size;
  if(arboles.length===512)completar(arboles[0],X,Y,nombres,agregar);
  let candidatas=[...grupos.values()];
  const iniciales=candidatas.length,pasos=[],experimentos=[];
  let excluidas=0;
  function fin(estado,a=null,pregunta=null){
   return {estado,a:a?validar40(a):null,experimentos,pasos,iniciales,restantes:candidatas.length,
    ampliadas:nombres.size-previas,excluidas,pregunta}
  }
  while(candidatas.length>1){
   if(experimentos.length>=maximo)return fin('limite');
   const N=candidatas.length;
   let mejor=-1,coste=N*N;
   // Minimizamos la suma de cuadrados de los tamaños de cada partición.
   // Cuanto menor sea, menos hipótesis sobreviven en promedio con prior uniforme.
   const cuentas=new Map();
   for(let i=0;i<sondas.length;i++){
    if(vistas.has(llaves[i]))continue;
    cuentas.clear();
    let c=0;
    for(const p of candidatas){
     const y=p.g.pred[i];
     if(!entero(y)){c=Infinity;break}
     const n=cuentas.get(y)??0;cuentas.set(y,n+1);c+=2*n+1;
     if(c>=coste)break
    }
    if(c<coste){mejor=i;coste=c;if(c===N)break}
   }
   if(mejor<0)return fin('sin_evidencia');
   const x=sondas[mejor].slice();vistas.add(llaves[mejor]);
   const y=medir?medir(x.slice()):null;
   if(y===reservada){if(++excluidas>128)return fin('sin_evidencia');continue}
   if(y==null)return fin('sin_evidencia',null,x);
   afirmar(entero(y),'La medición debe ser un entero exacto');
   candidatas=candidatas.filter(p=>p.g.pred[mejor]===y);
   experimentos.push({x,y});pasos.push({antes:N,despues:candidatas.length,x,y})
  }
  if(!candidatas.length)return fin('contradiccion');
  const a=candidatas[0].a;
  for(const {x,y} of experimentos)afirmar(computar40(a,x)===y,'Inconsistencia al comprobar');
  return fin('propuesta',a)
 }
 return {resolver,numeroSondas:sondas.length}
}
