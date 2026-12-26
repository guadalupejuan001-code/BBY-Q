import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const semilla=0x09af5281;
let s=semilla;
function entero(n) {
  s=(Math.imul(s,1664525)+1013904223)>>>0;
  return Math.floor(s*n/4294967296);
}
const rango=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const elegir=a=>a[entero(a.length)];
function barajar(a) {
  a=[...a];
  for(let i=a.length-1;i>0;--i) {
    const j=entero(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
const mod=(x,p)=>((x%p)+p)%p;
const div=(x,p)=>Math.floor(x/p);
const vistos=new Set(), grupos=[], dudas=[];
const familias=[
  ['recta',1],['cuadrática',1],['escalera',1],['calendario',11],
  ['dos rectas',2],['suma decimal',1],
  ['dorso',10],['relé',9],['trenza',7],['timón',5],
  ['esclusa',6],['islas',5],['zigzag',12],['estela',8]
];
const codigos=['misma','salida','entrada','ambas'];
for (let c=0;c<4;c++) for (const [k,[familia,p]] of familias.entries()) {
  const id=grupos.length+1;
  const centro=((id+c)%2?1:-1)*421*(id-1);
  const a=elegir([-5,-4,-3,-2,2,3,4,5]), b=elegir([-23,-17,-11,13,19,29]);
  const t=barajar(rango(-28,28)).slice(0,12);
  const reglas=[
    x=>a*x+b,
    x=>a*x*x+b*x+t[0],
    x=>div(a*x+b,7),
    x=>t[mod(x,11)],
    x=>mod(x,2)?a*x+b:-a*x+t[0],
    x=>a*[...String(Math.abs(x))].reduce((v,d)=>v+Number(d),0)+b,
    x=>b+(mod(div(x,5),2)?-1:1)*t[mod(x,5)],
    x=>t[mod(x,3)]+t[3+mod(div(x,3)+t[mod(x,3)],3)],
    x=>a*x+b+t[mod(x,7)]-t[mod(3*x+1,7)],
    x=>(mod(x,5)%2?-a:a)*div(x,5)+t[mod(x,5)],
    x=>a*x+b*div(x+mod(t[mod(x,3)],6),6),
    x=>x*x+a*x+b+(mod(x,5)-2)*t[mod(x,5)],
    x=>t[mod(x,3)]*(mod(x,4)<2?-1:1)+t[3+mod(x,4)],
    x=>t[mod(x,8)]**2+t[mod(x-1,8)]*t[mod(x+1,8)]+a*div(x,4)
  ];
  const f=reglas[k];
  const h=c&2?elegir([-3,-2,-1,1,2,3]):0;
  const u=c&1?elegir([-3,-2,2,3]):1, v=c&1?elegir([-37,-21,15,41]):0;
  const g=x=>u*f(x+h)+v;
  const zona=rango(centro-38,centro+38);
  const muestra=barajar(zona).slice(0,14);
  const fuera=barajar(rango(79,185)).slice(0,6).map((x,i)=>centro+(i%2?-x:x));
  const ocultar=new Set([...muestra,...muestra.map(x=>x+h)]);
  const aptos=zona.filter(x=>!ocultar.has(x));
  let xs=[];
  for (let j=0;j<5000;j++){
    xs=barajar(aptos).slice(0,36);
    if (rango(0,p-1).every(r=>xs.filter(x=>mod(x,p)===r).length>=Math.min(2,div(18,p)))) break;
    assert.ok(j<4999);
  }
  const origen=xs.map(x=>[x,f(x)]);
  const destino=muestra.slice(0,8).map(x=>[x,g(x)]);
  const pruebas=[...muestra.slice(8),...fuera].map((x,i)=>[x,g(x),i<6?'cerca':'lejos']);
  let ruido;
  do ruido=barajar(origen.map(([,y])=>y)); while(ruido.filter((y,i)=>origen[i][1]!==y).length<24);
  const distractor=xs.map((x,i)=>[x,ruido[i]]);
  for(const [x,y] of [...origen,...destino,...pruebas]){
    assert.ok(!vistos.has(x)&&Math.abs(x)<=1e6&&Number.isSafeInteger(y)&&Math.abs(y)<=1e12);
    vistos.add(x);
  }
  assert.equal(xs.length,36);
  assert.ok(pruebas.every(([x])=>!xs.includes(x+h)));
  grupos.push({id,familia,tipo:k<6?'convencional':'inventada',codigo:codigos[c],origen,distractor,destino,pruebas});
}
// Dos hipótesis coinciden en todos los ejemplos y en seis de ocho candidatos.
for(let i=0;i<8;i++){
  const p=i+3,r=entero(p), z=31000+250*i;
  const a=elegir([-5,-3,2,6]), b=elegir([-19,31]);
  const f=x=>a*x+b;
  const g=x=>f(x)+(mod(x,p)===r?17:0);
  const base=barajar(rango(z,z+180));
  const iguales=base.filter(x=>f(x)===g(x)), distintos=base.filter(x=>f(x)!==g(x));
  const origen=iguales.slice(0,36).map(x=>[x,f(x)]);
  const destino=iguales.slice(36,44).map(x=>[x,f(x)]);
  const candidatos=barajar([...iguales.slice(44,50),...distintos.slice(0,2)]);
  const consultas=barajar([...iguales.slice(50,52),...distintos.slice(2,4)]);
  for(const x of [...origen,...destino].map(([x])=>x).concat(candidatos,consultas)){
    assert.ok(!vistos.has(x));
    vistos.add(x);
  }
  dudas.push({id:i+1,origen,destino,candidatos:candidatos.map(x=>[x,f(x),g(x)]),consultas:consultas.map(x=>[x,f(x),g(x)])});
}
writeFileSync('datos.json',JSON.stringify({semilla,grupos,dudas})+'\n');
console.log(grupos.length,dudas.length,vistos.size);
