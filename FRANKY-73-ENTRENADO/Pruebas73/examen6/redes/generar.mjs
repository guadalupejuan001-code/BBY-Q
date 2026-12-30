import assert from 'node:assert/strict';
import {serie as seq, orbita, resolver, itinerarios} from './oraculos.mjs';
import {createHash} from 'node:crypto';
export const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
let s=0;
const seed=id=>{s=parseInt(hash(['bruma73',id]).slice(0,8),16)||1};
function pick(n){s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%n}
function mezclar(lista){
  const a=lista.slice();
  for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
let vistos=new Set();
function nombres(n){
  return seq(n).map(()=>{let z;do{z='g'+pick(36**5).toString(36).padStart(5,'0')}while(vistos.has(z));vistos.add(z);return z});
}
const agregar=(h,a,p,b)=>{if(a!==b&&!h.some(t=>t[0]===a&&t[1]===p&&t[2]===b))h.push([a,p,b])};
function ruido(h,n,p,num,fuentes=seq(n),sumideros=seq(n)){
  let m=h.length;while(h.length<m+num)agregar(h,fuentes[pick(fuentes.length)],p,sumideros[pick(sumideros.length)]);
}
function ciclo(h,n,p){
  const q=mezclar(seq(n));
  q.forEach((v,i)=>agregar(h,v,p,q[(i+1)%n]));
}
const cambiar=(h,p,u,v,idx=0)=>h.map(t=>t.map((z,i)=>t[1]===p&&i===idx?(z===u?v:z===v?u:z):z));
function ruta(h,vs,p=0){vs.slice(1).forEach((v,i)=>agregar(h,vs[i],p,v))}
const familias=[...Object.keys(itinerarios),'cruce','reciproco','triangulo','vacio','maximo','impar','interruptor','terminal','atajo','centro','aduana'];
function construir(f,test=false){
 for(let intento=0;intento<200;intento++){
  let n=test?16+pick(3):11+pick(4), h=[], e=[0], b;
  const V=seq(n);
  ciclo(h,n,3);
  ruido(h,n,2,(test?n:4)+pick(4));
  if(itinerarios[f]){
    ciclo(h,n,0); ciclo(h,n,1);
    let u=pick(n),v=pick(n);
    if(u===v)continue;
    b=cambiar(h,Math.abs(itinerarios[f].at(-1))-1,u,v);
    if(b.some(([x,,y])=>x===y))continue;
  }else if(f==='cruce'){
    e=[0,1];
    for(const i of [2,3,4,...(test?[5,10]:[])])agregar(h,0,0,i);
    for(const i of [2,6,7,...(test?[8,9]:[])])agregar(h,i,1,1);
    ruido(h,n,0,n-3,V.slice(1));
    ruido(h,n,1,n-3,V,V.filter(i=>i!==1));
    b=h.map(([x,p,y])=>[p===1&&x===2&&y===1?3:x,p,y]);
  }else if(f==='reciproco'){
    for(const i of [2,3,4,...(test?[6,7]:[])])agregar(h,0,0,i);
    ruido(h,n,0,n,V.slice(1),V.slice(1));
    ruido(h,n,1,n);
    agregar(h,2,0,0);
    b=h.map(([x,p,y])=>[p===0&&y===0?3:x,p,y]);
  }else if(f==='triangulo'){
    for(const i of [2,3,4])agregar(h,0,0,i);
    ruido(h,n,0,n-3,V.slice(1));
    ruta(h,[2,6,7,2],1);ruta(h,[3,8,9,10,3],1);ruta(h,[4,5,4],1);
    if(test){agregar(h,0,0,11);ruta(h,[11,12,13,14,15,11],1)}
    b=h.map(([x,p,y])=>[x,p,p===1?({7:10,9:3,10:2}[x]??y):y]);
  }else if(['vacio','maximo','impar'].includes(f)){
    const k=test?5:4;
    let ds=f==='impar'?[1+2*pick(4),...mezclar([0,2,4,6]).slice(0,k-1)]:
      f==='maximo'?[5+pick(3),...mezclar([0,1,2,3,4]).slice(0,k-1)]:
      [0,...mezclar([1,2,3,4,5]).slice(0,k-1)];
    ds.forEach((num,i)=>{
      agregar(h,0,0,i+1);
      for(const j of mezclar([0,...V.slice(k+1)]).slice(0,num))agregar(h,i+1,1,j);
    });
    ruido(h,n,0,n-5,V.slice(1));ruido(h,n,1,4,V.slice(k+1));
    b=cambiar(h,1,1,2);
  }else if(f==='interruptor'){
    e=[0,1]; ciclo(h,n,0);
    ruido(h,n,1,n,V.slice(2));
    agregar(h,0,1,1);b=h.map(([x,p,y])=>p===1&&x===0?[1,1,0]:[x,p,y]);
  }else{
    ruido(h,n,1,n-1);
    e=[0,1];
    if(f==='terminal'){
      e=[0]; const k=test?8+pick(4):2+pick(4);
      ruta(h,seq(k+1)); ruta(h,V.slice(k+1).reverse());
      b=cambiar(h,0,k,k+1,2);
    }else if(f==='centro'){
      const k=test?4+pick(2):2+pick(2);
      let path=[0,...V.slice(2,2*k+1),1];
      ruta(h,path); ruta(h,[path[1],...V.slice(2*k+1)]);
      b=cambiar(cambiar(h,0,path[k],path[k+1]),0,path[k],path[k+1],2);
    }else if(f==='atajo'){
      let j=5;
      const d=test?2+pick(2):1+pick(2);
      [d-1,d,d+pick(2)].forEach((num,i)=>{ruta(h,[0,i+2,...V.slice(j,j+num),1]);j+=num});
      if(j<n)ruta(h,[0,...V.slice(j)]);
      b=cambiar(h,0,2,3);
    }else if(f==='aduana'){
      for(let i of [2,3,...(test?[4]:[])])ruta(h,[0,i,5]);
      for(let i of [7,8,...(test?[9,10]:[])])ruta(h,[5,i,1]);
      ruta(h,[0,6,...V.slice(11)]);
      b=h.map(([x,p,y])=>p===0?[x===5?6:x,p,y===5?6:y===6&&x===0?5:y]:[x,p,y]);
    }else throw Error(f);
  }
  let par=[h,b].map(h=>({n,e,h}));
  const vals=par.map(g=>resolver(f,g));
  if(vals[0]!==vals[1]&&!vals.some(v=>e.includes(v)))return par;
 }
 throw Error(f);
}
function presentar({n,h,e},P,V=nombres(n),salida){
  assert(n<=30&&P.length<=16&&h.length<=80&&new Set(h.map(String)).size===h.length);
  assert.equal(new Set(h.flatMap(([a,p,b])=>[a,b])).size,n);
  const hechos=mezclar(h.map(([a,p,b])=>[V[a],P[p],V[b]]));
  assert(hechos.flat().every(z=>typeof z==='string'&&/^[a-z0-9]+$/.test(z)));
  if(!e)return hechos;
  const entrada=e.length===1?V[e[0]]:e.map(i=>V[i]);
  assert([entrada].flat().every(z=>V.includes(z)));
  return salida===undefined?{hechos,entrada}:{hechos,entrada,salida:V[salida]};
}
function puente(i,ambiguo=false){
  const n=7+pick(4),h=[];
  if(ambiguo){
    ruta(h,seq(n),2);ruta(h,[0,2,4],0);ruta(h,[0,2,4],1);agregar(h,1,3,0);
  }else if(i%2===0){
    for(let p of seq(4))ruta(h,seq(p+2).map(v=>(v+p)%n),p);
    ruta(h,seq(n).slice(4),3);
  }else{
    ruta(h,seq(n),3);
    for(let p of seq(3))ruta(h,[p,p+2,p+4],p);
  }
  const g={n,h};
  for(let k of (ambiguo?[0]:[0,1]))assert.deepEqual(orbita(g,k,true),ambiguo?[0,1]:[k]);
  return g;
}
function ejemplos(f,P,coinciden=false){
  return seq(8).map(i=>{
    const g=construir(f)[(i+pick(2))%2];
    if(coinciden)g.h=[...g.h.filter(t=>t[1]!==1),...g.h.filter(t=>!t[1]).map(([x,,y])=>[x,1,y])];
    return presentar(g,P,nombres(g.n),resolver(f,g));
  });
}
function* normas(f,i){
  seed([f,i]); const P=nombres(4),Q=nombres(4), ej=ejemplos(f,P);
  const g=puente(i),origen=presentar(g,P),destino=presentar(g,Q);
  const par=construir(f,true),V=nombres(par[0].n), W=nombres(par[0].n);
  for(const [j,q] of par.entries()){
    const sol=resolver(f,q);
    yield {tipo:'induccion',f,i,j,ej,consulta:presentar(q,P,V),correctas:[V[sol]]};
    yield {tipo:'transferencia',f,i,j,ej,origen,destino,consulta:presentar(q,Q,W),correctas:[W[sol]]};
  }
}
const analogias=['cadena','malla','roles','frucht','regular','raiz','gemelos','anillo'];
function analogia(f,i){
  seed([f,i]);let n=8+pick(8),h=[],a=0;
  if(f==='cadena'){n=9+i;ruta(h,seq(n));a=pick(n)}
  if(f==='malla'){
    ruta(h,seq(n));ruido(h,n,1,n+2);ruido(h,n,2,7);ruido(h,n,3,4);a=pick(n);
  }
  if(f==='roles'){
    n=8+pick(9); ruta(h,seq(n),3);
    for(let p=0;p<3;p++)ruta(h,[p,p+3,p+1],p);
    a=pick(n);
  }
  if(f==='frucht'){
    n=12; a=i; ruta(h,[...seq(7),0]);
    for(let [x,y] of [[0,7],[1,7],[2,8],[3,9],[4,9],[5,10],[6,10],[7,11],[8,11],[8,9],[10,11]])agregar(h,x,0,y);
    for(let [x,p,y] of h.slice())agregar(h,y,p,x);
  }
  if(f==='regular'){
    n=9+pick(4);a=pick(n);
    do{h=[];ciclo(h,n,0);ciclo(h,n,0)}while(h.length!==2*n||orbita({n,h},a).length!==1);
  }
  if(f==='gemelos'||f==='raiz'){
    ruta(h,seq(n-2));agregar(h,n-3,1,n-2);agregar(h,n-3,1,n-1);
    a=f==='gemelos'?n-1:pick(n-2);
  }
  if(f==='anillo'){n=5+i;ciclo(h,n,0);a=pick(n)}
  let g={n,h},op=orbita(g,a);
  assert.equal(op.length,f==='gemelos'?2:f==='anillo'?n:1);
  const r=Math.max(...h.map(t=>t[1]))+1,V=nombres(n),W=nombres(n);
  return {tipo:'analogia',f,i,origen:presentar(g,nombres(r),V),destino:presentar(g,nombres(r),W),foco:V[a],correctas:op.map(v=>W[v])};
}
function incierto(f,i){
  seed([f,i]);const P=nombres(4),Q=nombres(4),ej=ejemplos('salto',P,f==='empate');
  if(f==='doble'){
    const n=8+pick(6),h=[[0,0,1],[0,0,2]];
    for(let p=1;p<4;p++)ruta(h,mezclar([0,...seq(n).slice(3)]).slice(0,p===1?n-2:p+1),p);
    const g={n,h,e:[0]},V=nombres(n);
    // Automorfismo conocido que intercambia las dos únicas salidas y fija la entrada.
    return {tipo:'induccion',f,i,ej,consulta:presentar(g,P,V),correctas:[V[1],V[2]]};
  }
  let q,r;
  do{
    q=construir('salto',true)[0];
    r=[resolver('salto',q),q.h.find(([x,p])=>x===0&&p===1)[2]];
  }while(r[0]===r[1]);
  const V=nombres(q.n),correctas=r.map(z=>V[z]);
  if(f==='empate')return {tipo:'induccion',f,i,ej,consulta:presentar(q,P,V),correctas};
  const g=puente(i,true);
  return {tipo:'transferencia',f,i,ej,origen:presentar(g,P),destino:presentar(g,Q),consulta:presentar(q,Q,V),correctas};
}
export function* casos(){
  vistos.clear();
  for(let f of familias)for(let i=0;i<12;i++)yield* normas(f,i);
  for(let f of ['doble','empate','puente'])for(let i=0;i<12;i++)yield incierto(f,i);
  for(let f of analogias)for(let i=0;i<(f==='frucht'?12:18);i++)yield analogia(f,i);
}
export const id=c=>[c.tipo,c.f,c.i,c.j??'u'].join('/');
