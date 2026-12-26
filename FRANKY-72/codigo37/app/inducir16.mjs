// Síntesis por ejemplos. Solo recibe ternas de enteros y un resultado por fila.
// La misma gramática compite para cualquier función. No interpreta texto ejecutable.
function* candidatos(m){
 for(let s=1;s<=24;s++){
  const k=2**s;
  yield ['x + y * '+k,(x,y)=>x+y*k];
  yield ['y + x * '+k,(x,y)=>y+x*k];
  for(const side of [0,1])yield ['y ? (x + y - '+side+') / '+k+' - x / '+k+' + 1 : 0',
     (x,y)=>y?Math.floor((x+y-side)/k)-Math.floor(x/k)+1:0];
 }
 for(const v of ['x','y','z'])for(let k=5;k<=14;k++){
  const n=2**k;
  yield ['static_cast<std::uint8_t>(std::clamp<I>('+v+', -'+n+', '+(n-1)+'))',
   (x,y,z)=>Math.max(-n,Math.min(n-1,v==='x'?x:v==='y'?y:z))&255];
 }
 const pos=m.filter(t=>t[3]===1);
 if(pos.length<2||!m.every(t=>t[3]===1||t[3]===0))return;
 const lo=Math.min(...pos.map(t=>t[0])),hi=Math.max(...pos.map(t=>t[0]))+1;
 yield ['x >= '+lo+'LL && x < '+hi+'LL',x=>+(x>=lo&&x<hi)];
 // Los ejemplos con longitud 1 fijan los dos extremos de una ventana.
 const single=pos.filter(t=>t[1]===1);
 if(single.length>=2){
  const a=Math.min(...single.map(t=>t[0])),b=Math.max(...single.map(t=>t[0]))+1;
  yield ['y > 0 && x < '+b+'LL && (x >= '+a+'LL || y > '+a+'LL - x)',(x,y)=>+(y>0&&x<b&&x+y>a)];
  for(const span of [2,4,8,16,32,64]){
   for(const size of [2,4,8,16]){
    if(size>span)continue;
    yield ['x >= '+a+' && x < '+b+' && y > 0 && y <= '+size+' && (y & (y - 1)) == 0 && y <= '+b+' - x && x % '+span+' + y <= '+span,
     (x,y)=>+(x>=a&&x<b&&y>0&&y<=size&&!(y&(y-1))&&x+y<=b&&x%span+y<=span)];
   }
  }
 }
 if(pos.some(t=>t[2]>0)){
  const X=hi-1,Y=Math.max(...pos.map(t=>t[1]));
  for(const b of [1,2,3,4,6,8])for(const a of [1,2,4,8,16,32,64])for(let k=16;k<=32;k++){
   const cap=2**k;
   yield ['x > 0 && x <= '+X+' && y > 0 && y <= '+Y+' && z >= '+b+' * x && z % '+a+' == 0 && std::uint64_t(z) * y <= '+cap+'ULL',
   (x,y,z)=>+(x>0&&x<=X&&y>0&&y<=Y&&z>=b*x&&z%a===0&&z*y<=cap)];
  }
 }
}
export function ajustar16(m){
 if(!Array.isArray(m)||m.length<3||m.length>6000||!m.every(r=>Array.isArray(r)&&r.length===4&&r.every(i=>Number.isSafeInteger(i)&&i>=-32767&&i<=4294967295)))throw Error('Usa entre 3 y 6000 filas [x,y,z,salida] con enteros del dominio.');
 let n=0,w=[];
 for(const [expr,f] of candidatos(m)){
  n++;if(m.every(([x,y,z,r])=>r===f(x,y,z)))w.push([expr,f]);
 }
 if(w.length!==1)return {estado:w.length?'ambiguo':'sin ajuste',candidatos:n,compatibles:w.length};
 return {estado:'ajuste único en la gramática',candidatos:n,compatibles:1,expr:w[0][0],calcular:w[0][1]};
}
export function emitir16(nombre,expr){
 if(!/^modulo_[0-9]+$/.test(nombre))throw Error('Identificador inválido');
 return 'inline I '+nombre+'(I x, I y, I z) {\n  return '+expr+';\n}';
}
export const cabecera16='#pragma once\n#include <algorithm>\n#include <array>\n#include <cstdint>\nusing I=std::int64_t;\n';
