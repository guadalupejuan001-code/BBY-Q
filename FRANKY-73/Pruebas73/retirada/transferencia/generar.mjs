import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
let seed=0x63fc12d9;
const r=(a,b)=>a+((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%(b-a+1));
const mod=(x,k)=>((x%k)+k)%k, q=Math.floor, a=Math.abs;
const dig=x=>[...String(a(x))].reduce((s,c)=>s+Number(c),0);
const mul=x=>x*(x+1)/2, tooth=(x,k)=>a(mod(x,2*k)-k);
const reglas=[
 ['recta',x=>7*x-4],
 ['parabola',x=>2*x*x-11*x+1],
 ['codo',x=>a(x-9)],
 ['escalera',x=>q((x+3)/7)],
 ['residuo',x=>mod(x+4,13)],
 ['cubica',x=>x**3-7*x],
 ['alternancia',x=>x*(1-2*mod(x,2))],
 ['suma_digital',dig],
 ['doble_borde',x=>3*a(x-30)-2*a(x+27)+x],
 ['terrazas_inclinadas',x=>2*x-7*q((x+2)/5)],
 ['rastrillo',x=>a(x+8)+4*mod(x,3)],
 ['reloj_espejo',x=>tooth(x+4,9)+2*mod(x,2)],
 ['cambio_carril',x=>mod(x,3)===2?4*x+2:-x+8],
 ['escalones_de_abanico',x=>mul(q((x-1)/6))],
 ['cajon',x=>q(x/9)*(2+mod(x,9))],
 ['trama',x=>3*mod(x,5)-2*mod(x+1,7)],
 ['carga_decimal',x=>x+dig(x)*mod(x,4)],
 ['reflejo_por_bandas',x=>a(x-10)*(1-2*mod(q(x/4),2))],
 ['flecha_truncada',x=>x+2*Math.min(37,a(x-8))],
 ['pendiente_dentada',x=>x*tooth(x,5)+3*x],
 ['marea',x=>q((3*x+1)/8)+q((x-1)/3)],
 ['parabolas_entrelazadas',x=>x**2+(1-2*mod(x,2))*(x+5)],
 ['costura',x=>x<=-14?x+20:x>16?2*x-5:q((x+14)/3)+6],
 ['sombra_de_cifras',x=>dig(x)*dig(x+1)-2*mod(a(x),10)]
];
const casos=[], usados=new Set();
function nuevo(lo,hi,ocupados,prueba=false){
 for(let i=0;i<5000;i++){
   let x=r(lo,hi);
   if(!ocupados.has(x)&&(!prueba||!usados.has(x))){
     ocupados.add(x); if(prueba)usados.add(x); return x;
   }
 }
 throw Error('agotado');
}
function validar(pares){
 assert.equal(new Set(pares.map(p=>p[0])).size,pares.length);
 for(let [x,y] of pares) assert(Number.isSafeInteger(x)&&Number.isSafeInteger(y)&&a(x)<=1e6&&a(y)<=1e12);
}
for(const modo of ['salida','entrada_y_salida'])for(let i=0;i<reglas.length;i++){
 const [nombre,f]=reglas[i], bloque=i<8?'ordinaria':'compuesta';
 const d=modo==='salida'?0:((i%2)?-1:1)*r(3,9);
 const g=x=>(modo==='salida'?3:-2)*f(x+d)+(modo==='salida'?17:11);
 const ocupados=new Set(), base=Array.from({length:24},(_,i)=>i-11);
 base.forEach(x=>ocupados.add(x));
 for(let j=0;j<12;j++)base.push(nuevo(-132+j*10,-123+j*10,ocupados),nuevo(13+j*10,22+j*10,ocupados));
 const dst=Array.from({length:10},(_,j)=>nuevo(-120+j*24,-97+j*24,ocupados));
 const test=[];
 for(const [lo,hi] of [[-115,-1],[1,115],[-345,-150],[150,345],[-897,-371],[371,897]])
  for(let j=0;j<2;j++)test.push(nuevo(lo,hi,ocupados,true));
 const distr=(i+11)%reglas.length;
 const pares=(xs,F)=>xs.map(x=>[x,F(x)]);
 const origen=pares(base,f),control=pares(base,reglas[distr][1]),destino=pares(dst,g),oraculo=pares(test,g);
 [origen,control,destino,oraculo].forEach(validar);
 assert(new Set(destino.map(p=>p[1])).size>1);
 casos.push({id:casos.length+1,bloque,nombre,modo,d,distractor:reglas[distr][0],origen,control,destino,oraculo});
}
const ambiguos=[];
for(let i=0;i<8;i++){
 const t=1500+i*150, h=2+i;
 const f=x=>h*(x-t)+7, g=x=>h*a(x-t)+7;
 const destino=Array.from({length:10},(_,j)=>[t+j*2,f(t+j*2)]);
 const opciones=[t+9,t-4,t+31,t+5,t-11,t+8];
 for(let j=opciones.length-1;j>0;j--){let k=r(0,j);[opciones[k],opciones[j]]=[opciones[j],opciones[k]];}
 assert(destino.every(([x,y])=>g(x)===y));
 ambiguos.push({id:i+1,destino,opciones:opciones.map(x=>[x,f(x),g(x)]),oraculo:[-16,-9,-1,27].map(j=>[t+j,f(t+j),g(t+j)])});
}
assert.equal(usados.size,576);
writeFileSync(new URL('datos.json',import.meta.url),JSON.stringify({casos,ambiguos})+'\n');
