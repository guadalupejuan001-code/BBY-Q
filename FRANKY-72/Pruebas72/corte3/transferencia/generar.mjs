import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const semilla=0xa4bf13d9;
let z=semilla;
const azar=n=>{z^=z<<13;z^=z>>>17;z^=z<<5;return (z>>>0)%n};
const permutar=a=>{a=[...a];for(let i=a.length-1;i>0;--i){let j=azar(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const rango=(min,max)=>Array.from({length:max-min+1},(_,i)=>i+min);
const mod=(t,n)=>((t%n)+n)%n, piso=(t,n)=>Math.floor(t/n), abs=Math.abs;
const H={
  recta:t=>t,
  cuadrado:t=>t*t,
  cubo:t=>t*t*t,
  absoluto:t=>abs(t),
  escalon:t=>3*t+piso(t,5),
  resto:t=>7*t+mod(t,5),
  estrias:t=>23*t+(1-2*mod(t,2))*mod(t*t+3*t,11),
  molino:t=>11*t+mod(3*piso(t,4)+2*mod(t,4),9),
  bisagra:t=>9*t+piso(abs(t+2),4)-2*piso(abs(t-8),7),
  corcho:t=>t**3+71*t+3*(mod(t,5)-2)*abs(t+4),
  eco:t=>27*t+(mod(t,3)-1)*(mod(piso(t,3),7)-3)**2,
  cremallera:t=>13*t+mod(abs(t-3),5)+mod(piso(abs(t+1),5),7)
};
const nombres=Object.keys(H);
const unica=a=>new Set(a).size===a.length;
function validar(pares){
  assert(pares.length<=256 && unica(pares.map(p=>p[0])) && unica(pares.map(p=>p[1])));
  for(const [x,y] of pares) assert(Number.isSafeInteger(x)&&abs(x)<=1e6&&Number.isSafeInteger(y)&&abs(y)<=1e12);
}
// Dos firmas son indistinguibles bajo cambio afín de y si todos los menores se anulan.
function identificables(ts){
  const series=Object.values(H).map(h=>ts.map(t=>BigInt(h(t))));
  return series.every((a,i)=>series.slice(i+1).every(b=>
    a.some((v,k)=>(v-a[0])*(b[1]-b[0])!==(b[k]-b[0])*(a[1]-a[0]))));
}
const grupos=[];
for(const [codigo,cod] of [['salida',t=>t],['ambos',t=>13-t]]){
 for(const n of [5,11]){
  let T,D,I,E;
  for(let k=0;;k++){
    assert(k<50000);
    const positivos=permutar(rango(1,36));
    T=[-positivos[0],positivos[1],...positivos.slice(2,n).map(t=>azar(2)?-t:t)];
    if(Math.min(...T)>-15||Math.max(...T)<15||!identificables(T))continue;
    I=permutar(rango(-14,14)).filter(t=>!T.map(abs).includes(abs(t))).slice(0,4);
    E=[-44-azar(25),44+azar(25),-102-azar(60),102+azar(60)];
    const tod=[...T,...I,...E];
    if(!unica(tod.map(abs)))continue;
    const yx=tod.map(cod);
    D=permutar(rango(1,83)).filter(t=>!tod.map(abs).includes(t))
        .map(t=>azar(2)?t:-t).filter(t=>!yx.includes(t)).slice(0,24);
    if(D.length===24&&identificables(D)&&Object.values(H).every(h=>unica(tod.map(h))&&unica(D.map(h))))break;
  }
  const A=permutar([-7,-4,-2,2,3,5,8]);
  const a=A[0], b=-200-azar(200), c=A[1], d=300+azar(200);
  const ds=1+azar(5);
  for(const [j,familia] of nombres.entries()){
    const falsa=nombres[Math.floor(j/6)*6+(j+ds)%6];
    const fuente=(nombre)=>D.map(x=>[x,a*H[nombre](x)+b]);
    const par=t=>[cod(t),c*H[familia](t)+d];
    const destino=T.map(par), interior=I.map(par), exterior=E.map(par);
    const correcta=fuente(familia), distractora=fuente(falsa);
    validar([...destino,...interior,...exterior]);validar(correcta);validar(distractora);
    assert(unica([...D,...[...T,...I,...E].map(cod)]));
    grupos.push({id:[codigo,n,familia].join('/'),tipo:j<6?'ordinaria':'inventada',
      familia,codigo,n,falsa,a,b,c,d,correcta,distractora,destino,interior,exterior});
  }
 }
}
assert.equal(grupos.length,48);

// Cada fila describe una pareja de reglas que coinciden en parte del dominio.
const mundos=[
 ['signo',t=>t,t=>abs(t)],
 ['umbral',t=>t,t=>t+Math.max(0,t-9)],
 ['salto',t=>t,t=>t+piso(t,13)],
 ['acarreo',t=>4*t+piso(t,7),t=>4*t+piso(t+1,7)],
 ['impares',t=>4*t,t=>4*t+mod(t,2)],
 ['multiplo',t=>t*t+3*t,t=>t*t+3*t+Number(mod(t,3)===0)],
 ['vuelta',t=>5*t+mod(t,5),t=>5*t+mod(t,10)],
 ['diente',t=>t*9+mod(t,8),t=>t*9+Math.min(mod(t,8),8-mod(t,8))],
 ['banda',t=>t*11,t=>t*11+mod(piso(t,3),2)],
 ['resonancia',t=>t**3+7*t,t=>t**3+7*t+Number(mod(t*t,7)===2)],
 ['plegado',t=>t*6+abs(t),t=>t*6+abs(t)+mod(piso(abs(t+3),4),3)],
 ['puerta',t=>9*t+mod(t,3),t=>9*t+mod(t,3)+Number(mod(2*t+piso(t,5),5)===1)]
];
const dilemas=[];
for(const [j,[id,f,g]] of mundos.entries()){
 const dominio=permutar(j===5?rango(1,70):rango(-50,50));
 const comunes=dominio.filter(t=>f(t)===g(t));
 const distintos=dominio.filter(t=>f(t)!==g(t)&&(j!==0||!comunes.slice(0,9).includes(-t)));
 const prueba=distintos[1], clave=distintos[0], opciones=comunes.slice(6,9);
 opciones.splice(j%4,0,clave);
 const base=comunes.slice(0,6).map(t=>[t,f(t)]);
 const respuestas=[f,g].map(h=>opciones.map(h)), verdad=[f(prueba),g(prueba)];
 assert.equal(opciones.length,4);assert.equal(base.length,6);
 assert.equal(opciones.filter(t=>f(t)!==g(t)).length,1);
 assert(verdad[0]!==verdad[1]);
 for(const h of [f,g]) validar([...base,...[...opciones,prueba].map(x=>[x,h(x)])]);
 dilemas.push({id,base,opciones,clave,respuestas,prueba,verdad});
}
writeFileSync('datos.json',JSON.stringify({semilla,grupos,dilemas},null,2)+'\n');
