// Síntesis inductiva sobre vectores. La interfaz no recibe identificador,
// enunciado, familia, función objetivo ni las entradas del examen externo.
import {rasgos40,nombres40,operar40,unarios40,binarios40,conmutativos40,validar40,computar40,forma40} from './lenguaje40.mjs';

const clave=JSON.stringify;
const hojas=nombres40.map((_,i)=>['f',i]);
const valores=[0,...Array.from({length:32},(_,i)=>i+1).flatMap(i=>[i,-i]),
 ...[64,128,256,512,1024].flatMap(i=>[i,-i])];
const constantes=valores.map(i=>['k',i]);
const base=hojas.concat(constantes);
export const patron40=a=>a[0]==='f'?'f':a[0]==='k'?'k':a[0]+'('+a.slice(1).map(patron40).join(',')+')';
const nodos=a=>a[0]==='f'||a[0]==='k'?1:1+a.slice(1).reduce((s,b)=>s+nodos(b),0);
const precio=a=>a[0]==='k'?1.1+.022*Math.log2(1+Math.abs(a[1]))+(a[1]<0?.04:0):a[0]==='f'?1:
  1+a.slice(1).reduce((v,b)=>v+precio(b),0);
export function pares40(pares,minimo=6,maximo=32){
 if(!Array.isArray(pares)||pares.length<minimo||pares.length>maximo)throw Error('Se necesitan de '+minimo+' a '+maximo+' pares [lista,resultado].');
 const vistas=new Set();
 for(const p of pares){
  if(!Array.isArray(p)||p.length!==2||!Number.isSafeInteger(p[1]))throw Error('Cada par debe asociar una lista a un entero exacto.');
  rasgos40(p[0]);
  const id=clave(p[0]);
  if(vistas.has(id))throw Error('Una entrada repetida no es un experimento independiente.');
  vistas.add(id)
 }
 return pares
}
function predecir(a,f){
 const op=a[0];
 if(op==='f')return f[a[1]];
 if(op==='k')return a[1];
 const x=predecir(a[1],f);
 if(!Number.isSafeInteger(x))return NaN;
 if(a.length===2)return operar40(op,x);
 const y=predecir(a[2],f);
 return Number.isSafeInteger(y)?operar40(op,x,y):NaN
}
const muestreo=[[],[0],[-3],[-1,2],[4,-2,0],[2,5,3,0],[2,2,1],[0,-1,5,6,2],[-8,0,-2,4,3,1],[31,17,-2,9],[-33,31,-17,-1,12,10],[11,6,7,-4,-3,-2,1]];
const sondas=muestreo.map(x=>rasgos40(x));
export function discriminar40(a,b,vistas=[]){
 const prev=new Set(vistas.map(clave));
 for(let i=0;i<sondas.length;i++){
  if(prev.has(clave(muestreo[i])))continue;
  const x=predecir(a,sondas[i]),y=predecir(b,sondas[i]);
  if(x!==y&&Number.isSafeInteger(x)&&Number.isSafeInteger(y))return {entrada:muestreo[i].slice(),predicciones:[x,y]}
 }
 return null
}
// Aplica la estructura de otro programa. Los operandos no se copian a ciegas:
// se sustituyen por rasgos de esta tarea o valores de una escala genérica.
function variar(a,fn){
 const raices=[];
 function andar(b){
  if(b[0]==='k'||b[0]==='f'){raices.push(b);return}
  andar(b[1]);if(b[2])andar(b[2])
 }
 const copia=structuredClone(a);andar(copia);
 for(const nodo of raices){
  const t=nodo[1];
  for(const x of nodo[0]==='f'?hojas:constantes)if(t!==x[1]){nodo[1]=x[1];fn(copia)}
  nodo[1]=t
 }
 if(raices.length===2&&raices.some(r=>r[0]==='k')){
  const [u,v]=raices;
  for(const a of u[0]==='f'?hojas:constantes)for(const b of v[0]==='f'?hojas:constantes){
   u[1]=a[1];v[1]=b[1];fn(copia)
  }
 }
}
const sumaPor=(a,fn)=>a.reduce((s,f)=>s+fn(f),0);
function consenso(a,apoyo){
 if(!apoyo)return 0;
 const patron=apoyo.patrones?.[patron40(a)]||0;
 const literal=apoyo.programas?.[clave(a)]||0;
 return Math.log2(1+patron)*.44+Math.log2(1+literal)*.32
}
export function ordenar40(candidatos,apoyo){
 return candidatos.map(d=>({...d,coste:precio(d.a)-consenso(d.a,apoyo)}))
 .sort((a,b)=>a.coste-b.coste||a.clave.localeCompare(b.clave))
}
export function inventar40(ajuste,{memoria=[],flow=true,apoyo=null,profundidad=2,limite=12,capacidad=24,forzar=false}={}){
 pares40(ajuste);
 if(!Array.isArray(memoria)||memoria.length>512||typeof flow!=='boolean'||![0,1,2,3].includes(profundidad)||
  !Number.isInteger(limite)||limite<1||limite>64||!Number.isInteger(capacidad)||capacidad<1||capacidad>64)throw Error('Configuración de búsqueda inválida.');
 const n=ajuste.length,parte=n-Math.min(3,Math.floor(n/3));
 const entrenamiento=ajuste.slice(0,parte).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
 // El contraste interno descarta hipótesis. Sigue siendo parte del ajuste.
 const pares=entrenamiento.concat(ajuste.slice(parte));
 const X=pares.map(([x])=>rasgos40(x)),Y=pares.map(([,y])=>y);
 const candidatos=new Map(),refutados=new Set();
 const fases=[],unica=Y.every(y=>y===Y[0]);
 let primerAjuste=null,superaPrimera=false;
 let propuestas=0,ampliaciones=0,excesos=0;
 const recordar=(a,via)=>{
  const k=clave(a);
  if(candidatos.has(k)||refutados.has(k))return;
  primerAjuste??=k;
  for(let m=parte;m<n;m++)if(predecir(a,X[m])!==Y[m]){refutados.add(k);return}
  if(candidatos.size>=256){excesos++;return}
  if(primerAjuste===k)superaPrimera=true;
  candidatos.set(k,{a:structuredClone(a),via,clave:k})
 };
 function ensayo(a,via){
  propuestas++;
  for(let i=0;i<parte;i++)if(predecir(a,X[i])!==Y[i])return;
  recordar(a,via)
 }
 if(unica)ensayo(['k',Y[0]],'constante');
 // Se examinan todos los rasgos, incluidos los geométricos.
 for(const f of hojas)ensayo(f,'rasgo');
 fases.push('observación');
 const ancho=flow?capacidad:Math.min(6,capacidad);
 const m=memoria.slice(0,ancho).map(a=>validar40(a));
 for(const a of m)ensayo(a,'memoria');
 if(m.length)fases.push('reutilización');
 const patrones=new Set();
 for(const a of m){
  const firma=patron40(a);
  if(patrones.has(firma)||a[0]==='f'||a[0]==='k')continue;
  patrones.add(firma);
  variar(a,b=>ensayo(b,'transferencia'));
  if(patrones.size>=Math.min(8,Math.ceil(ancho/3)))break
 }
 if(patrones.size)fases.push('transferencia')
 const lista=()=>ordenar40([...candidatos.values()],apoyo);
 const digna=()=>{
  if(forzar||!apoyo||!candidatos.size||unica)return false;
  const [a,b]=lista();
  return (apoyo.patrones?.[patron40(a.a)]??0)>=8&&(!b||b.coste-a.coste>.45||!discriminar40(a.a,b.a))
 };
 // Se comparan predicciones sobre los datos, nunca cadenas de código.
 // La primera discrepancia descarta la expresión completa.
 const vectores=hojas.map((_,i)=>X.map(f=>f[i])).concat(valores.map(v=>Array(n).fill(v)));
 function cruzar(op,u,vu,v,vv,via,exterior=''){
  propuestas++;
  for(let i=0;i<parte;i++){
   let y=operar40(op,vu[i],vv[i]);
   if(exterior)y=Number.isSafeInteger(y)?operar40(exterior,y):NaN;
   if(y!==Y[i])return
  }
  const a=[op,u,v];
  recordar(exterior?[exterior,a]:a,via)
 }
 function barrer(u,vu,desde,via,exterior=''){
  for(const op of binarios40){
   const con=conmutativos40.has(op);
   for(let k=con?desde:0;k<base.length;k++){
    cruzar(op,u,vu,base[k],vectores[k],via,exterior);
    if(!con&&(k>=hojas.length||desde===0&&via!=='combinación'))cruzar(op,base[k],vectores[k],u,vu,via,exterior)
   }
  }
 }
 const fuertes=digna();
 if(!fuertes){
  fases.push('enumeración');
  for(const op of unarios40)for(const f of hojas)ensayo([op,f],'transformación');
  for(let i=0;i<hojas.length;i++)barrer(hojas[i],vectores[i],i,'combinación')
 }
 const ampliar=()=>!candidatos.size||forzar&&profundidad===3;
 if(profundidad>=1&&ampliar()){
  ampliaciones++;fases.push('composición');
  for(const op of unarios40){
   for(let j=0;j<hojas.length;j++){
    const a=[op,hojas[j]],v=vectores[j].map(x=>operar40(op,x));
    if(!v.slice(0,parte).every(Number.isSafeInteger))continue;
    for(const otro of unarios40)ensayo([otro,a],'composición');
    barrer(a,v,0,'composición')
   }
  }
 }
 if(profundidad>=2&&ampliar()){
  ampliaciones++;fases.push('transformación externa');
  for(const ext of unarios40)for(let j=0;j<hojas.length;j++)barrer(hojas[j],vectores[j],j,'combinación',ext)
 }
 // Búsqueda por haz. Las subexpresiones compiten por coincidencias y
 // covariación; se eliminan programas con idéntica firma de entrenamiento.
 if(profundidad>=2&&ampliar()){
  fases.push('recombinación');ampliaciones++;
  let frontera=hojas.map((a,i)=>({a,v:vectores[i]}));
  const vistas=new Set();
  const ym=sumaPor(Y.slice(0,parte),v=>v)/parte,ys=sumaPor(Y.slice(0,parte),v=>(v-ym)**2);
  for(let paso=0;paso<(profundidad===3?3:2)&&frontera.length;paso++){
   const mejores=[];
   for(const {a,v} of frontera)for(const op of binarios40)for(let k=0;k<base.length;k++){
    propuestas++;
    let s=0,t=0,r=0,exactos=0;const w=[];
    for(let i=0;i<parte;i++){
     const q=operar40(op,v[i],vectores[k][i]);
     if(!Number.isSafeInteger(q))break;
     s+=q;t+=q*q;r+=q*(Y[i]-ym);w.push(q);if(q===Y[i])exactos++
    }
    if(w.length!==parte)continue;
    if(exactos===parte){recordar([op,a,base[k]],'recombinación');continue}
    const variacion=t-s*s/parte;
    if(variacion<=0)continue;
    const merito=exactos/parte+(ys?r*r/(ys*variacion):0);
    if(mejores.length>=ancho&&merito<=mejores.at(-1).merito)continue;
    const kfirma=w.join(',');
    if(vistas.has(kfirma))continue;
    vistas.add(kfirma);
    mejores.push({a:[op,a,base[k]],v:w,merito});
    mejores.sort((a,b)=>b.merito-a.merito);
    if(mejores.length>ancho)mejores.pop()
   }
   if(paso)for(const {a,v} of mejores)barrer(a,v,0,'recombinación');
   if(candidatos.size)break;
   frontera=mejores
  }
 }
 const favoritas=lista(),primera=favoritas[0];
 let contraste=null;
 if(primera){
  for(const b of favoritas.slice(1,limite)){
   contraste=discriminar40(primera.a,b.a,ajuste.map(p=>p[0]));
   if(contraste){contraste.alternativa=b.a;break}
  }
  if(!ajuste.every(([x,y])=>computar40(primera.a,x)===y))throw Error('El intérprete rechazó la hipótesis.');
 }
 return {a:primera?.a??null,via:primera?.via??null,estado:!primera?'sin hipótesis':contraste?'ambigua':'provisional',
   superaPrimera,forma:primera?forma40(primera.a):null,contraste,fases,propuestas,ampliaciones,refutadas:refutados.size,omitidas:excesos,
   exactas:candidatos.size,nodos:primera?nodos(primera.a):0,candidatas:favoritas.slice(0,limite).map(({a,via})=>({a,via}))}
}
