import {azar30} from './ejercicios30.mjs';
import {marco31,juegos31,medir31} from './juegos31.mjs';
import {generador31} from './practica31.mjs';
import {analizar31} from './revision31.mjs';
import {clave31,codificar31,prueba31,repaso31} from './memoria31.mjs';
// Solo existen las once mesas matemáticas y de fichas. Todas las entradas son vectores acotados.
const igual=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const repetir=(n,f)=>Array.from({length:n},(_,i)=>f(i));
export function tecnicas32(j){return ['estructura',...juegos31[j].metodos]}
// Variar una dimensión y mantener las demás. Las fronteras proceden del contrato público.
function estructura(e,seed){
 const {j,k,base,color}=e,r=azar30((seed^((j+1)*312971))>>>0);
 const rotar=x=>{const p=r(x.length);return x.slice(p).concat(x.slice(0,p))};
 const escoger=x=>x[r(x.length)];
 const cortar=x=>Math.min(base-1,Math.max(0,x));
 function siguiente(i){
  if(j===0){
   const total=k+[0,-1,1,-2,2,0][i%6],a=Math.min(k,r(total+1));
   const b=Math.max(total-a-k,Math.min(k,r(total-a+1)));
   return rotar([a,b,total-a-b])
  }
  if(j===1){
   const z=k*(1+i%10)+[0,-1,1,0,2,-2][Math.floor(i/10)%6];
   const min=Math.max(0,Math.ceil((z-4*k)/2)),max=Math.min(4*k,Math.floor(z/2)),b=min+r(max-min+1);
   return [z-2*b,b]
  }
  if(j===2){
   const t=[0,1,k-1,k,k+1,2*k],x=t[i%6],y=t[Math.floor(i/6)%6];
   return [x,y,x,0,1,k,k+1].slice(0,3+r(5))
  }
  if(j===3){
   const a=i%2,b=1-a,n=1+Math.floor(i/2)%5;
   return [repetir(n,()=>a).concat([b,b,a]),[a,b,a,b,b,a],repetir(8,t=>Math.floor(t/n)%2)][Math.floor(i/10)%3]
  }
  if(j===4){
   const a=i%3,b=(a+1)%3,c=(b+1)%3,n=2+Math.floor(i/3)%6;
   return [repetir(n,()=>a).concat([b,c]),[a,b,c,a,b,c,a,b,c],[b,a,b,a,a,a],repetir(n+1,()=>a)][i%4]
  }
  if(j===5){
   const a=i%3,b=(a+1)%3,c=(a+2)%3,t=Math.floor(i/3)%2;
   const grupo=[[a,b,a],[a,3+b,a],[a,3+c,b],[a,3+a,3+b,3+c],[a,b,3+c,3+a],[a,b,c,b,3+b]][Math.floor(i/2)%6];
   return grupo.map(z=>(z+t*3)%6)
  }
  if(j===6||j===7){
   const a=i%2,b=1-a;
   const prefijos=[[a],[a,2],[a,2,b],[a,2,b,2],[a,2,b,2,a],[a,2,3,b],[2,a,2,b],[a,b,2],[a,2,b,b],[a,2,b,2,2],[a,2,b,2,a,2,b],[a,2,b,2,3,b]];
   const p=prefijos[Math.floor(i/2)%prefijos.length];return p.concat(p.length<2||r(3)===1?[3,3]:[3])
  }
  if(j===8){
   const a=i%2?r(base):Math.min(base-1,k+1+Math.floor(i/2)%k);
   return [a,cortar(2*k-a+escoger([0,0,0,1,-1]))]
  }
  if(j===9){
   const a=r(98)*10+(i%10),resto=escoger([4,5,5,6,0,9]),b=r(98)*10+(10+resto-i%10)%10;
   return i%2?[a,b]:[b,a]
  }
  // Se recorren distancias de Hamming al jardín indicado, desplazando el punto de inicio.
  const n=[0,8,4,2,6,3,5,1,7][i%9],paso=escoger([1,3,5,7]),p=r(8);
  return repetir(8,t=>(p+paso*t)%8<n?color[t]:(color[t]+1+r(3))%4)
 }
 return {siguiente,observar(){return []}}
}
export function fichas32(e,nombre,seed){
 return nombre==='estructura'?estructura(e,seed):generador31(e,nombre,seed)
}
export function claves32(e,datos,local){
 const clave=clave31(e),res=[];
 const agregar=a=>{if(!res.some(u=>igual(u,a)))res.push(a)};
 for(const x of datos.casos[clave]??[])agregar(x);
 for(const f of local)if(f.clave===clave)agregar(f.x);
 return res.slice(0,datos.consolidada?41:9).map(x=>e.j===10?x.map((z,i)=>(z+e.color[i])%4):x.slice())
}
function elegir(e,plan,usos,paso){
 const ms=tecnicas32(e.j);
 // Alternancia inicial. A partir de ahí se pondera el éxito observado, la novedad y el uso.
 if(paso<ms.length)return plan[e.j][paso].m;
 let top=-Infinity,elegido=null;
 for(const {m,valor}of plan[e.j]){
  const a=usos.get(m);
  const p=(.2+valor+Math.min(.25,a.novedades*.05/a.n))/(1+a.n*.35)+(a.secos>=3?-.03:0);
  if(p>top){top=p;elegido=m}
 }
 return elegido
}
// Completa clases de equivalencia públicas que las elecciones estocásticas pueden omitir.
function matriz(e){
 const {j,k,color}=e,filas=[];
 if(j===0){
  for(let a=0;a<=Math.floor(k/2);a++){const b=k-a*2;filas.push([a,b,a],[a,a,b],[b,a,a])}
 }
 if(j===1){
  // Primera fila de cada residuo interno, seguida de los niveles y sus vecinos.
  for(let d=2;d<k-1;d++){
   const z=(1+d%4)*k+d,b=Math.min(4*k,Math.floor(z/3));
   filas.push([z-2*b,b])
  }
  for(const d of [0,1,-1])for(let t=1;t<=12;t++){
   const z=t*k+d;if(z>12*k)continue;
   const lo=Math.max(0,Math.ceil((z-4*k)/2)),hi=Math.min(4*k,Math.floor(z/2));
   const b=hi-lo>=2&&d===0?hi-1:Math.floor((lo+hi)/2);
   filas.push([z-2*b,b])
  }
 }
 if(j===4){
  for(const n of [3,5,7])for(let t=0;t<3;t++)filas.push(Array(n).fill(t).concat((t+1)%3,(t+2)%3))
 }
 if(j===6||j===7){
  // Cubrir los dos colores antes y después de guardar y tras un cambio sin confirmar.
  for(const x of [0,1])for(const y of [0,1])for(const z of [0,1])filas.push([x,2,y,2,z,3]);
  for(const x of [0,1])filas.push([x,3,3],[x,2,3],[x,2,1-x,3,3]);
 }
 if(j===9){
  for(const n of [4,5,6])for(const a of [0,3,6,9]){
   const b=(n-a+10)%10;filas.push([100+a,500+b],[500+b,100+a])
  }
 }
 if(j===10){
  // Ventanas de distinto ancho y cada pareja de posiciones, incluso las no contiguas.
  for(const [n,inicios] of [[3,[0,3,5]],[5,[0,1,2,3,4,5,6,7]]]){
   for(const t of inicios)filas.push(color.map((c,i)=>(i+8-t)%8<n?c:(c+1+t%3)%4))
  }
  for(let a=0;a<8;a++)for(let b=a+1;b<8;b++){
   filas.push(color.map((c,i)=>i===a||i===b?c:(c+1+(a+b+i)%3)%4))
  }
 }
 return filas
}
export function explorar32(datos,local,j,v,seed,limite=48){
 if(![24,48].includes(limite))throw Error('Presupuesto fuera de rango.');
 const e=marco31(j,seed),mem=claves32(e,datos,local),traza=[],marcas=new Set(),vistos=new Set(),usos=new Map();
 for(const m of tecnicas32(j))usos.set(m,{n:0,indice:0,novedades:0,secos:0,g:fichas32(e,m,seed)});
 let caso=null,turnos=0;const panel=matriz(e);
 for(let i=0;i<limite;i++){
  let m,x;
  if(i<mem.length){m='memoria';x=mem[i]}
  else if(panel.length&&(j===1||j===10&&i>=9||i>=24)){
   m='matriz';x=panel.shift()
  }else{
   m=elegir(e,datos.plan,usos,turnos++);
   const a=usos.get(m);
   for(let intento=0;intento<5;intento++){
    x=a.g.siguiente(a.indice++);if(!vistos.has(x.join()))break
   }
   a.n++
  }
  vistos.add(x.join());
  const o=medir31(e,v,x);
  const nuevas=o.huellas.filter(t=>!marcas.has(t));nuevas.forEach(t=>marcas.add(t));
  if(usos.has(m)){
   const a=usos.get(m);
   a.g.observar(x,{huellas:o.huellas,aptitud:o.aptitud,ruta:o.ruta});
   a.novedades+=nuevas.length;a.secos=nuevas.length?0:a.secos+1
  }
  traza.push({x,m,nuevas,fallo:o.fallo});
  if(o.fallo){caso={x,o};break}
 }
 const r={j,seed,metodo:traza.at(-1).m,n:traza.length,hallado:!!caso,caso,pasos:traza,cobertura:marcas.size};
 const analisis=analizar31(r,v);
 return {...r,...analisis,v,segunda:r.n>24,evocados:traza.filter(t=>t.m==='memoria').length,
  sugerencia:analisis.decision.confirmado&&r.metodo!=='memoria'?{clave:clave31(e),x:codificar31(e,analisis.reducida.y)}:null}
}
export function recordar32(actual,filas){
 const lista=actual.slice();
 for(const f of filas){
  const t=f.sugerencia;if(!t||!f.decision.confirmado||lista.some(a=>a.clave===t.clave&&igual(a.x,t.x)))continue;
  const i=lista.findIndex(a=>a.clave===t.clave);
  if(i>=0&&lista.filter(a=>a.clave===t.clave).length>=3)lista.splice(i,1);
  lista.push(t)
 }
 return lista.slice(-24)
}
// Ante un resultado sin señal conserva las dos oportunidades de la edición 31.
// El segundo selector no sabe si el ensayo es un control. No hay acceso a objetivos externos.
export function completar32(datos,local,j,v,seed){
 const nuevo=explorar32(datos,local,j,v,seed,48);
 if(nuevo.hallado)return {...nuevo,reserva:false};
 const {politica,banco}=datos.anterior;
 const a=prueba31(politica,banco,j,v,seed),b=repaso31(a),fin=b??a;
 const pasos=nuevo.pasos.slice();
 for(const r of [a,b])if(r)for(const t of r.pasos)pasos.push({...t,m:'31 · '+(t.recordado?'memoria':r.metodo)});
 const sugerencia=fin.decision.confirmado?{clave:clave31(marco31(j,seed)),x:codificar31(marco31(j,seed),fin.reducida.y)}:null;
 return {...fin,v,metodo:'31 · '+fin.metodo,evocados:nuevo.evocados+a.evocados,segunda:true,reserva:true,n:pasos.length,pasos,sugerencia}
}
export function ciclo32(datos,local,seed,ciega=false){
 const r=azar30(seed),orden=juegos31.map(t=>t.j);
 for(let i=10;i>0;i--){const b=r(i+1);[orden[b],orden[i]]=[orden[i],orden[b]]}
 const filas=orden.map((j,i)=>completar32(datos,local,j,i<3?0:ciega?10:1+r(9),r(4294967296))).sort((a,b)=>a.j-b.j);
 return {seed,filas,media:filas.filter(f=>f.v&&f.decision.confirmado&&!f.reserva).length,detectados:filas.filter(f=>f.v&&f.decision.confirmado).length,primera:filas.filter(f=>f.v&&f.decision.confirmado&&!f.segunda).length,
  alarmas:filas.filter(f=>!f.v&&f.decision.confirmado).length,intentos:filas.reduce((s,t)=>s+t.n,0)}
}

