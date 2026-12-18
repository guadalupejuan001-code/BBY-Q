// Composiciones con dos rasgos y una constante. Sólo se consultan los pares de ajuste.
import {rasgos40,nombres40,operar40,binarios40,conmutativos40,validar40} from './lenguaje40.mjs';
import {pares40,patron40} from './inventar40.mjs';

const escala=[0,...Array.from({length:32},(_,i)=>i+1),64,128,256,512,1024]
 .flatMap(k=>k?[k,-k]:[0]);
const raices=[['+',false],['-',false],['-',true],['*',false],['^',false]];
const completo=64;

// Agrupar por forma y conservar también los literales aprendidos fuera de escala.
function esquemas(memoria,capacidad){
 const grupos=new Map();
 for(const original of memoria.slice(0,capacidad)){
  const a=validar40(original);
  let nf=0,nk=0,k;
  function contar(t){
   if(t[0]==='f'){nf++;return}
   if(t[0]==='k'){nk++;k=t[1];return}
   contar(t[1]);if(t[2])contar(t[2])
  }
  contar(a);
  if(nf!==2||nk!==1)continue;
  const p=patron40(a);
  if(!grupos.has(p))grupos.set(p,{a,otras:new Set()});
  if(!escala.includes(k))grupos.get(p).otras.add(k)
 }
 return grupos
}

// Para cada raíz, deducir el valor de la otra rama en el primer ejemplo.
// Los productos 0*z=0 se comprueban aparte, pues no fijan z. El XOR puede
// aceptar dos representaciones de la misma palabra con el bit superior a uno.
function invertir(F,y){
 const indice=new Map(),libres=[];
 for(const f of F){
  const x=f.v[0];
  function poner(z,id){
   if(!Number.isSafeInteger(z))return;
   if(!indice.has(z))indice.set(z,[]);
   indice.get(z).push({f,id})
  }
  poner(y-x,0);poner(x-y,1);poner(y+x,2);
  if(x===0){if(y===0)libres.push({f,id:3})}
  else if(y%x===0)poner(y/x,3);
  if((y|0)===y&&x>=-2147483648&&x<=4294967295){
   const z=x^y;
   poner(z,4);if(z<0)poner(z>>>0,4)
  }
 }
 return {indice,libres}
}

export function recombinar40(ajuste,{memoria=[],capacidad=6}={}){
 pares40(ajuste);
 if(!Array.isArray(memoria)||memoria.length>512||!Number.isInteger(capacidad)||capacidad<1||capacidad>64)
  throw Error('Configuración de búsqueda inválida.');
 const grupos=esquemas(memoria,capacidad);
 const n=ajuste.length,parte=n-Math.min(3,Math.floor(n/3));
 const pares=ajuste.slice(0,parte).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).concat(ajuste.slice(parte));
 const X=pares.map(([x])=>rasgos40(x)),Y=pares.map(([,y])=>y);
 const F=nombres40.map((_,i)=>({a:['f',i],v:X.map(f=>f[i])}));
 const literal=k=>({a:['k',k],v:Array(n).fill(k)});
 const K=escala.map(literal);
 const candidatas=[];
 let propuestas=0,refutadas=0;
 const resultado=()=>({candidatas,propuestas,refutadas});

 // Se construye un árbol independiente sólo si pasó entrenamiento y contraste.
 function probar(op,u,v,exteriores,via){
  propuestas++;
  for(let i=0;i<n;i++){
   let y=operar40(op,u.v[i],v.v[i]);
   if(exteriores)for(const ext of exteriores)y=operar40(ext,y);
   if(y!==Y[i]){if(i>=parte)refutadas++;return}
  }
  let a=[op,u.a,v.a];
  if(exteriores)for(const ext of exteriores)a=[ext,a];
  candidatas.push({a:validar40(a),via})
 }

 // Cada rama tiene a lo sumo dos hojas. Las envolturas unarias se aplican
 // en su posición original y se reutilizan los vectores de las subexpresiones.
 function expandir(t,literales){
  const op=t[0];
  if(op==='f')return F;
  if(op==='k')return literales;
  const izquierda=expandir(t[1],literales),derecha=t[2]?expandir(t[2],literales):[null];
  const ramas=[];
  for(const u of izquierda)for(const v of derecha){
   const w=Array(n);
   let i=0;
   for(;i<n;i++){
    w[i]=operar40(op,u.v[i],v?.v[i]);
    if(i<parte&&!Number.isSafeInteger(w[i]))break
   }
   if(i===n)ramas.push({a:v?[op,u.a,v.a]:[op,u.a],v:w})
  }
  return ramas
 }
 for(const {a,otras} of grupos.values()){
  const literales=otras.size?K.concat(Array.from(otras,literal)):K;
  const exteriores=[];
  let t=a;
  while(t.length===2){exteriores.unshift(t[0]);t=t[1]}
  const izquierda=expandir(t[1],literales),derecha=expandir(t[2],literales);
  for(const u of izquierda)for(const v of derecha){
   probar(t[0],u,v,exteriores.length?exteriores:null,'transferencia');
   if(candidatas.length===completo)return resultado()
  }
 }

 // Búsqueda sin plantilla. El índice contiene sólo rasgos, no las combinaciones
 // de los tres operandos. Un vector temporal sirve para todas las ramas B(F,K).
 const {indice,libres}=invertir(F,Y[0]),rama={a:null,v:Array(n)};
 for(const op of binarios40)for(const invertirRama of conmutativos40.has(op)?[false]:[false,true]){
  const izquierda=invertirRama?K:F,derecha=invertirRama?F:K;
  const ejemplo=[op,izquierda[0].a,derecha[0].a];
  const repetida=raices.map(([r,inversa])=>grupos.has(patron40(inversa?[r,ejemplo,F[0].a]:[r,F[0].a,ejemplo])));
  for(const u of izquierda)for(const v of derecha){
   propuestas++;
   const z=operar40(op,u.v[0],v.v[0]);
   if(!Number.isSafeInteger(z))continue;
   const opciones=indice.get(z);
   if(!opciones&&!libres.length)continue;
   rama.v[0]=z;
   for(let i=1;i<n;i++)rama.v[i]=operar40(op,u.v[i],v.v[i]);
   rama.a=[op,u.a,v.a];
   for(const lista of [opciones,libres]){
    if(!lista)continue;
    for(const {f,id} of lista){
     if(repetida[id])continue;
     const [r,inversa]=raices[id];
     probar(r,inversa?rama:f,inversa?f:rama,null,'recombinación');
     if(candidatas.length===completo)return resultado()
    }
   }
  }
 }
 return resultado()
}
