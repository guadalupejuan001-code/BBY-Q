import {azar30} from './ejercicios30.mjs';
import {juegos31,marco31,medir31} from './juegos31.mjs';
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const tope=(x,m)=>Math.max(0,Math.min(m,x));
const ordenado=(x,r)=>{for(let i=x.length-1;i>0;i--){let b=r(i+1);[x[i],x[b]]=[x[b],x[i]]}return x};
const tope31=24;
export function generador31(e,metodo,seed){
 const {j,k,base,min,max,color}=e,opciones=juegos31[j].metodos;
 if(!opciones.includes(metodo))throw Error('Técnica ajena a este ejercicio.');
 const r=azar30((seed^Math.imul(j+17,7919)^Math.imul(opciones.indexOf(metodo)+1,7741))>>>0);
 const alAzar=()=>serie(min+r(max-min+1),()=>r(base)),elige=a=>a[r(a.length)],azarColor=()=>r(2);
 const banco=[],vistos=new Set(),poblacion=[],pendientes=[],explorados=new Set();
 const altura=(z)=>{const lo=Math.max(0,Math.ceil((z-base+1)/2)),hi=Math.min(base-1,Math.floor(z/2)),b=lo+r(hi-lo+1);return [z-2*b,b]};
 function especial(i){
  if(j===0){
   const p=r(k+1),q=r(k-p+1),u=r(Math.floor(k/2)+1);
   return ordenado([ [p,q,k-p-q],[0,p,k-p],[u,u,k-2*u],alAzar()][i%4],r)
  }
  if(j===1){
   // Solución entera de roja + 2 azul = T, para los bordes de cada intervalo.
   const z=(1+Math.floor(i/3)%11)*k+[0,-1,1][i%3];return altura(z)
  }
  if(j===2){
   const x=serie(3+r(5),()=>elige([0,1,k-1,k,k+1,2*k]));
   if(i%3===0)x[1]=x[0];return x
  }
  if(j===3){
   const p=azarColor(),n=1+i%5,m=1+r(5),a=Array(n).fill(p),b=Array(m).fill(1-p);
   const x=i%3===1?ordenado(a.concat(b),r):a.concat(b);
   while(x.length<min)x.push(azarColor());return x
  }
  if(j===4){
   const bloque=serie(1+i%3,()=>r(3));
   if(i%4===3)return serie(3+r(6),()=>bloque[0]).concat(serie(1+r(2),()=>r(3))).reverse();
   if(i%4===2)return serie(2+r(6),()=>r(3)).concat(Array(1+r(3)).fill(r(3)));
   return serie(5+r(6),p=>bloque[p%bloque.length])
  }
  if(j===5){
   const lado=3*azarColor(),a=ordenado([0,1,2],r).map(t=>lado+t),b=ordenado([0,1,2],r).map(t=>3-lado+t);
   return [a.concat(a[0],a[2]),[a[0],b[0],b[1]],ordenado(a.concat(b.slice(0,2)),r),a,[a[1],a[1],b[1],b[2]],[a[0],a[1],b[2]],ordenado(a.slice(0,2).concat(b.slice(0,2)),r)][i%7]
  }
  if(j===6||j===7){
   const a=azarColor(),b=1-a,episodios=[[a,2],[a,2,b,2],[b,2,a],[b,2,a,a],[a,b,2,b],[a,2,b,2,a,2,b]];
   const x=episodios[i%episodios.length].slice();x.push(3);if(r(3)===0)x.push(3);return x
  }
  if(j===8){
   const a=r(base),b=tope(2*k-a+[0,-1,1,2][i%4],base-1);
   return r(2)?[a,b]:[b,a]
  }
  if(j===9){
   const a=r(990),u=(10-a%10+[5,4,6,5][i%4])%10;return [a,r(100)*10+u]
  }
  // Población de seis jardines, selección por torneo y supervivencia de los mejores.
  if(poblacion.length<6)return alAzar();
  const torneo=()=>[elige(poblacion),elige(poblacion),elige(poblacion)].sort((a,b)=>b.p-a.p)[0].x;
  const a=torneo(),b=torneo(),hijo=a.map((v,t)=>r(2)?v:b[t]);
  if(metodo==='hibrido'){
   for(let i=0;i<hijo.length;i++){
    const ejemplo=banco.find(u=>u.marcas.includes('flor'+i));
    if(ejemplo)hijo[i]=ejemplo.x[i];else hijo[i]=r(4)
   }
   return hijo
  }
  const t=r(color.length);hijo[t]=(hijo[t]+1+r(3))%4;
  if(r(4)===0)hijo[r(color.length)]=r(4);
  return hijo
 }
 function cobertura(){
  if(!banco.length||!r(6))return alAzar();
  const x=elige(banco).x.slice(),n=r(x.length);
  if(x.length>min&&!r(4))x.splice(n,1);
  else if(x.length<max&&!r(3))x.splice(n,0,x[n]);
  else x[n]=r(base);
  return x
 }
 function siguiente(i){
  if(metodo==='azar')return alAzar();
  if(metodo==='cobertura')return cobertura();
  if(metodo==='concolico'||metodo==='hibrido'&&j===1&&i%2===0){
   // Partir de un par concreto y cambiar una de las decisiones de su ruta observada.
   if(!pendientes.length)return alAzar();
   return altura(pendientes.shift())
  }
  if(metodo==='hibrido')return i%3===1?cobertura():especial(Math.floor(2*i/3));
  return especial(i)
 }
 function observar(x,{huellas,aptitud,ruta}){
  const nuevas=huellas.filter(m=>!vistos.has(m));
  if(nuevas.length)banco.push({x,marcas:nuevas});
  for(const h of nuevas)vistos.add(h);
  if(j===10&&!poblacion.some(a=>a.x.join()===x.join())){
   poblacion.push({p:aptitud,x});poblacion.sort((a,b)=>b.p-a.p);poblacion.length=Math.min(6,poblacion.length)
  }
  if(j===1){
   for(const {t,sube} of [...ruta].reverse()){
    const z=sube?t-1:t;
    if(!explorados.has(z)){pendientes.push(z);explorados.add(z);if(!sube&&t<12*k)pendientes.push(z+1)}
   }
  }
  return nuevas
 }
 return {siguiente,observar}
}
export function ensayo31(j,v,seed,metodo,detallar=false,recuerdos=[]){
 if(!Array.isArray(recuerdos)||recuerdos.length>4)throw Error("Banco de ejemplos incompatible.");
 const e=marco31(j,seed),g=generador31(e,metodo,seed),pasos=[];let n=0,cobertura=0,caso=null;
 for(;n<tope31;){
  const recordado=n<recuerdos.length;
  const x=recordado?recuerdos[n]:g.siguiente(n-recuerdos.length),o=medir31(e,v,x);
  const nuevas=recordado?[]:g.observar(x,o);n++;
  cobertura+=nuevas.length;
  if(detallar)pasos.push({x,...(recordado?{recordado:true}:{}),nuevas,fallo:o.fallo,...(j===1?{ruta:o.ruta}:{}),...(j===10?{aciertos:o.aptitud}:{})});
  if(o.fallo){caso={x,o};break}
 }
 return {j,seed,metodo,n,cobertura,hallado:!!caso,caso,pasos}
}
// Bandido contextual con la mesa como contexto y una recompensa observable de un solo paso.
// No se transmite el número de variante, ni el resultado de las demás acciones.
export function inicio31(){
 return {ciclos:0,entradas:0,tabla:juegos31.map(a=>a.metodos.map(m=>({m,n:0,p:0,exitos:0})))}
}
export function elegir31(perfil,j,explorar=false){
 const fila=perfil.tabla[j],n=fila.reduce((s,a)=>s+a.n,0);
 const valor=a=>a.n?a.p/(48*a.n)+(explorar?Math.sqrt(2*Math.log(n+1)/a.n):0):explorar?Infinity:0;
 return fila.slice().sort((a,b)=>valor(b)-valor(a))[0].m
}
export function aprender31(base,cantidad){
 if(!Number.isInteger(cantidad)||cantidad<0||cantidad>1024||base.ciclos+cantidad>1024)throw Error('Cantidad de ciclos inválida.');
 const perfil=JSON.parse(JSON.stringify(base));
 for(let i=0;i<cantidad;i++){
  const it=perfil.ciclos++,r=azar30(310001+it);
  for(const {j}of juegos31){
   const m=elegir31(perfil,j,true),fila=perfil.tabla[j].find(a=>a.m===m);
   const resultado=ensayo31(j,1+r(3),31000000+it,m);
   fila.n++;perfil.entradas+=resultado.n;
   if(resultado.hallado){fila.exitos++;fila.p+=49-resultado.n}
  }
 }
 return perfil
}
export function clasificacion31(perfil,j){
 return perfil.tabla[j].map(({m,n,exitos,p})=>({metodo:m,ensayos:n,exitos,puntos:n?+(p/(48*n)).toFixed(4):0})).sort((a,b)=>b.puntos-a.puntos)
}

