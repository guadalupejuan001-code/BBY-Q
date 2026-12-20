// Generador externo al programa. La verdad de referencia solo la conoce esta prueba.
import {cargar37,franky37} from '../app/franky37.mjs';
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
const semilla=Number(process.argv[2]??randomBytes(4).readUInt32LE());
let z=semilla;
function azar(n){z=(Math.imul(1664525,z)+1013904223)>>>0;return Math.floor(n*z/4294967296)}
const r={semilla,episodios:0,pendientes:0,transferencias:0,refutadas:0,predicciones:0,duplicados:0,premiosIndebidos:0};
for(let i=0;i<128;i++){
 const n=3+azar(6),k=2+azar(Math.min(n-1,5)-1);
 const perm=Array.from({length:n},(_,j)=>j);
 for(let j=n-1;j;j--){const u=azar(j+1);[perm[j],perm[u]]=[perm[u],perm[j]]}
 const reales=perm.slice(0,k),inactivo=perm[k],pareja=reales[azar(k)];
 const evaluar=x=>reales.reduce((s,j)=>s+x[j],0);
 function filas(m,ambiguas=false){
  return Array.from({length:m},()=>{
   const x=Array.from({length:n},()=>1+azar(499));
   if(ambiguas)x[inactivo]=x[pareja];
   return [evaluar(x),...x]
  })
 }
 const a={ajuste:filas(8,true),control:filas(6)},b={ajuste:filas(8),control:filas(6)};
 const falsar=i%4===3;
 if(falsar)a.control[azar(6)][0]+=1;
 let reloj=500000+i,ia=franky37({reloj:()=>reloj}),p=cargar37({topics:{},tasks:{}});
 const q=t=>ia.turno(t,p,{},()=>{}),tabla=datos=>q('/tabla '+JSON.stringify(datos));
 q('/idea Proyecto '+(1+azar(10000)));tabla(a);
 assert.equal(p.cuaderno36.ideas[0].estudios[0].estado,'pendiente');r.pendientes++;
 assert.equal(p.flujo35.puntos,0);
 p=cargar37(JSON.parse(JSON.stringify(p)));ia=franky37({reloj:()=>reloj});reloj+=1234;
 q('/idea Proyecto '+(1+azar(10000)));tabla(b);
 const e=p.cuaderno36.ideas[0].estudios[0];
 assert.deepEqual(e.regla.indices,reales.map(j=>j+1).sort((a,b)=>a-b));
 assert.equal(e.estado,falsar?'refutada':'verificada');assert.equal(e.origen,'idea 2.1');
 if(falsar)r.refutadas++;
 else{
  r.transferencias++;q('/retomar-idea 1');
  for(const [esperado,...x] of filas(10)){
   const y=q('/predecir-idea '+JSON.stringify(x));assert.equal(Number(y.split(' · ')[1]),esperado);r.predicciones++
  }
 }
 if(p.flujo35.puntos!==(falsar?1:2))r.premiosIndebidos++;
 const f=structuredClone(p.flujo35);reloj+=2000;
 q('/idea Repetición');tabla({ajuste:b.ajuste.reverse(),control:b.control.reverse().map(r=>r.map(String))});
 assert.deepEqual(p.flujo35,f);r.duplicados++;r.episodios++
}
assert.equal(r.premiosIndebidos,0);console.log(JSON.stringify(r,null,2))
