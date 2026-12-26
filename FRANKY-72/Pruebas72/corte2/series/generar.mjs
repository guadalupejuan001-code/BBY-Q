import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
let estado=206731955; 
function azar(n){estado=(Math.imul(1664525,estado)+1013904223)>>>0; return Math.floor(estado*n/4294967296)}
function barajar(a){let v=[...a];for(let i=v.length-1;i>0;i--){let j=azar(i+1); [v[i],v[j]]=[v[j],v[i]]}return v}
const m=(x,n)=>((x%n)+n)%n, q=(x,n)=>Math.floor(x/n), abs=Math.abs;
const pob=x=>Math.abs(x).toString(2).split('1').length-1;
const diam=(x,n)=>Math.min(m(x,2*n),m(-x,2*n));
const familias=[
 ['tarifa fija y por unidad', (x,a,b,c,d)=>a*x+b],
 ['devolución por unidad',(x,a,b,c,d)=>b-a*x],
 ['área con borde',(x,a,b,c,d)=>a*x*x+c*x+b],
 ['volumen con merma',(x,a,b,c,d)=>a*x**3-c*x+b],
 ['lotes cerrados',(x,a,b,c,d)=>a*q(x,d)+b],
 ['reloj de turnos',(x,a,b,c,d)=>m(x,d)],
 ['distancia a estación',(x,a,b,c,d)=>a*abs(x-c)+b],
 ['alternancia de turnos',(x,a,b,c,d)=>a*x+b+c*m(x,2)],
 ['dos engranajes',(x,a,b,c,d)=>a*m(x,d)+c*m(x+1,d+1)+b],
 ['balanza por lotes',(x,a,b,c,d)=>a*q(x,d)+c*diam(x+1,d)+b],
 ['carriles cuadráticos',(x,a,b,c,d)=>m(x,2)?a*x*x+b:c*x-b],
 ['retención por diente',(x,a,b,c,d)=>q(a*x*x+c*x,d)+b],
 ['fuelle escalonado',(x,a,b,c,d)=>a*abs(q(x,d)-c)+m(x,3)+b],
 ['crestas binarias',(x,a,b,c,d)=>a*pob(x+c)+b+c*q(x,d)],
 ['cruce de dos curvas',(x,a,b,c,d)=>Math.min(a*(x-c)**2, c*(x+c)+a)+b],
 ['memoria de ciclo',(x,a,b,c,d)=>b+a*q(x,d)*(1+m(x,d))+diam(x+c,3)]
];
const voces=['cuadernas de irol','pulsos de trun','celdas de velca','jornadas de siro','hebras de taril','rondas de cenar','gavillas de brol','vidrios de fena','pasos de calfe','sellos de bosa','grados de enra','micras de olpa','fichas de osbel','luces de meva','surcos de riel','varas de tevo'];
const formas=[
 (u,v)=>'Cada registro asocia el recuento de '+u+' con una lectura en '+v+'.',
 (u,v)=>'En la bitácora se mide primero en '+u+'. El resultado figura en '+v+'.',
 (u,v)=>'Al fijar la cantidad de '+u+', ¿qué valor marcará el visor de '+v+'?',
 (u,v)=>'Para cada dato en '+u+' se requiere la cifra correspondiente en '+v+'.'
];
const par=(v,f)=>v.map(x=>[x,f(x)]);
const nOrigen=[5,12,24], nDestino=[1,3,7,13], mundos=[], sondas=[];
const id=()=>createHash('sha256').update(String(azar(2147483647))).digest('hex').slice(0,10);
for(let r=0;r<5;r++){
 const base=[0,-18,1,-26,0][r], soporte=barajar(Array.from({length:52},(_,k)=>base+k));
 // Misma partición de entradas para todas las familias de una réplica.
 const src=soporte.slice(0,24), dst=soporte.slice(24,37), test=[...soporte.slice(37,40),base+55,base+67,base+89];
 const pars=[2+azar(6),azar(41)-20,4+azar(9),3+r], [a,b,c,d]=pars;
 for(let j=0;j<familias.length;j++){
  const f=x=>familias[j][1](x,...pars), h=x=>familias[(j+5)%familias.length][1](x,...pars);
  const falso=x=>h(x)-h(dst[0])+f(dst[0]);
  if(test.every(x=>f(x)===falso(x)))throw Error('falso indistinguible');
  const [u,v,w,z]=barajar(voces);
  mundos.push({id:id(),bloque:j<8?'ordinario':'exigente',familia:familias[j][0],replica:r+1,pars,
    contextoOrigen:formas[(r+j)%4](u,v),contextoDestino:formas[(r+j+1)%4](w,z),
    origen:par(src,f),distractor:par(src,falso),destino:par(dst,f),consultas:par(test,f),
    anclasFalsas:nDestino.map(n=>dst.slice(0,n).filter(x=>falso(x)!==f(x)).length)});
 }
}
for(let r=0;r<8;r++){
 const a=1+azar(5), b=azar(17)-8, k=5+azar(6), d=3+azar(4), f=x=>a*x+b;
 const estruct=[
  ['rama impar',[-4,-2,0,2,4,6],[-8,8,10,12,14,7],[1,3,11],x=>f(x)+k*m(x,2)],
  ['reflejo',[0,1,2,4,5,7],[9,12,20,25,38,-2],[-1,-4,-10],x=>f(abs(x))],
  ['tope', [0,1,2,3,4,5],[-3,-1,6,7,9,21],[11,14,33],x=>f(Math.min(x,10))],
  ['residuo',[-2*d,-d,0,d,2*d,3*d],[-4*d,-3*d,4*d,5*d,6*d,d+1],[1,2*d+1,7*d+2],x=>f(x)+m(x,d)]
 ];
 for(const [familia,obs,options,test,g] of estruct){
   if(obs.some(x=>f(x)!==g(x))||test.some(x=>f(x)===g(x))||options.filter(x=>f(x)!==g(x)).length!==1) throw Error('gemelos inválidos');
   const candidatos=barajar(options);
   sondas.push({id:id(),familia,replica:r+1,datos:par(obs,f),candidatos,alternativas:[f,g].map(h=>({sondeos:par(candidatos,h),consultas:par(test,h)}))});
 }
}
const datos={nOrigen,nDestino,mundos,sondas};
for(const mundo of mundos)for(const p of ['origen','distractor','destino','consultas'])for(const [x,y] of mundo[p])if(!Number.isSafeInteger(y)||Math.abs(y)>1e12||!Number.isSafeInteger(x)||Math.abs(x)>1e6)throw Error('rango');
writeFileSync('oraculos.json',JSON.stringify(datos)+'\n');
