import {azar30,mesas30,generadores30,medir30,escenario30} from './ejercicios30.mjs';
const repetir=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const tomar=(a,r)=>a[r(a.length)];
const copias=(t,n)=>Array(n).fill(t);
const cat=(a,b)=>a.concat(b);
const coste=x=>x.length*50+x.reduce((a,b)=>a+b,0);
export function fabricar30(e,metodo,semilla){
 const {j,base,min,max,k}=e;
 if(!mesas30[j].metodos.includes(metodo))throw Error('El método no corresponde a las fichas de esa mesa.');
 const r=azar30(semilla),generar=()=>repetir(min+r(max-min+1),()=>r(base));
 const inicio=r(base),vistas=new Set(),banco=[];
 const aceptar=x=>x.slice(0,max).concat(copias(0,Math.max(0,min-x.length)));
 const anterior=()=>banco.length?tomar(banco,r):generar();
 const diccionario=()=>{
  if(j===1)return tomar([[0,10],[10,0],[5,5],[0,1],[1,5],[0,0],[10,10],[1,1],[10,1]],r);
  if(j===3){const a=r(4);return tomar([[a,a],[0,1,2,3],[a,a,a,a],[1,3],[0,0,1,1]],r)}
  if(j===4){const a=r(3),t=r(4);return [a+3*t,a+3*((t+1+r(3))%4)]}
  const a=r(base),b=r(base);return tomar([[a,b,a],[a,a,b],[b,a,a],[a,b,b,a],[a,a]],r)
 };
 if(j===7){
  for(let i=0;i<6;i++){const mitad=generar().slice(0,3+r(3));banco.push(aceptar(mitad.concat([...mitad].reverse())))}
 }else if(j===1)banco.push([5,1,5],[10,1,0],[0,5,10]);
 else if(j===3)banco.push([1,2,1,2,1],[3,3,1,1],[0,1,2,2,2,3]);
 else if(j===4)banco.push([0,1,2],[3,4,5],[6,7,8],[9,10,11]);
 else if(j===2)banco.push([0,1,3,4],[0,3,1],[2,3,4]);
 for(let i=0;i<4;i++)banco.push(generar());
 function editar(a){
  const x=a.slice(),i=r(x.length),tipo=r(5);
  if(tipo===0)x.splice(i,1);
  if(tipo===1)x.splice(i,0,r(base));
  if(tipo===2)x[i]=r(base);
  if(tipo===3)x.splice(i,0,...x.slice(i,i+1+r(3)));
  if(tipo===4){const n=r(x.length);[x[n],x[i]]=[x[i],x[n]]}
  return aceptar(x)
 }
 function gramatica(prof){
  // partitura := nota{1..5} | partitura partitura | (partitura){2..3}
  const forma=prof?r(4):0;
  if(!forma)return copias(r(base),1+r(5));
  if(forma<=2)return cat(gramatica(prof-1),gramatica(prof-1)).slice(0,max);
  const a=gramatica(prof-1);return repetir(2+r(2),()=>a).flat().slice(0,max)
 }
 function secuencia(){
  if(j===6){
   const t=r(4),s=r(2)?1:-1;
   return repetir(5+r(10),i=>(t+s*i+16)%4)
  }
  let pasado=0,futuro=0;const x=[];
  for(let i=0,n=6+r(9);i<n;i++){
   const opciones=[0,1,2];if(pasado)opciones.push(3,3,3,3);if(futuro)opciones.push(4,4,4);
   const a=tomar(opciones,r);
   if(a<3){pasado++;futuro=0}else if(a===3){pasado--;futuro++}else{pasado++;futuro--}
   x.push(a);
   if(r(8)===0)x.push(r(2)?3:4)
  }
  return aceptar(x)
 }
 let mejor=[],largo=0,prueba=0,t=0;
 function dar(){
  const turno=t++;
  switch(metodo){
   case 'azar':return generar();
   case 'exhaustivo':return [(inicio+turno)%base];
   case 'bordes':{
    if(j===0){
     const cant=[0,1,base-1,k-1,k,k+1,2*k-1,2*k,2*k+1,base-2];
     return [cant[(inicio+turno)%cant.length]]
    }
    return repetir(turno%2?max:min,()=>tomar([0,1,base-2,base-1],r))
   }
   case 'mutacion':return editar(anterior());
   case 'cruce':{
    const a=anterior(),b=anterior();
    if(j===7&&turno%2===0){
     const mitad=a.slice(0,2+r(4)).concat(b.slice(0,1+r(2))).slice(0,5);
     return mitad.concat(r(2)?[r(base)]:[],[...mitad].reverse())
    }
    const i=1+r(a.length);return aceptar(a.slice(0,i).concat(b.slice(j===5?i:r(b.length))))
   }
   case 'gramatica':return gramatica(3);
   case 'estado':return secuencia();
   case 'pares':{
    // Las columnas del cuadrado latino cubren todos los pares de niveles en 25 filas.
    const a=turno%5,b=Math.floor(turno/5)%5;
    return [a,b,(a+b+inicio)%5,(a+2*b+inicio)%5]
   }
   case 'diccionario':return aceptar(repetir(1+r(3),diccionario).flat());
   case 'cobertura':{
    if(j===2)return editar(anterior());
    if(largo===e.patron.length)return aceptar([r(base),...mejor,r(base)]);
    const nuevo=(inicio+prueba++)%4;
    return aceptar(mejor.concat(nuevo))
   }
  }
  throw Error('Método no disponible.')
 }
 function observar(x,marcas){
  const nueva=marcas.some(z=>!vistas.has(z));for(const z of marcas)vistas.add(z);
  if(metodo==='cobertura'&&nueva){
   if(j===2){banco.unshift(x.slice());banco.length=Math.min(12,banco.length)}
   else{
    const n=Math.max(0,...marcas.filter(z=>z.startsWith('tramo-')).map(z=>+z.slice(6)));
    if(n>largo){mejor=x.slice(-n);largo=n;prueba=0}
   }
  }
 }
 return {dar,observar}
}
// Reducción local. Acorta o simplifica una sola ficha cada vez y vuelve a ejecutar el control.
export function vecinos30(e,x){
 const a=[];
 if(x.length>e.min)for(let i=0;i<x.length;i++)a.push(x.slice(0,i).concat(x.slice(i+1)));
 for(const [i,n]of x.entries())for(let v=0;v<n;v++){const y=x.slice();y[i]=v;a.push(y)}
 return a
}
export function reducir30(e,v,x){
 const original=medir30(e,v,x);
 if(!original.fallo)throw Error('La entrada es correcta.');
 let actual=x.slice(),consultas=0;const pasos=[actual];
 const probar=y=>{consultas++;return medir30(e,v,y).fallo};
 for(let n=Math.floor(actual.length/2);n>1;n=Math.floor(n/2)){
  for(let i=0;i+n<=actual.length&&actual.length-n>=e.min;i++){
   const y=actual.slice(0,i).concat(actual.slice(i+n));
   if(probar(y)){actual=y;pasos.push(y);i=-1}
  }
 }
 // El coste entero baja estrictamente. No se afirma minimalidad global.
 for(;;){
  const y=vecinos30(e,actual).find(probar);
  if(!y)break;
  if(coste(y)>=coste(actual))throw Error('Coste no decreciente.');
  pasos.push(y);actual=y
 }
 const evidencia=medir30(e,v,actual),otra=medir30(e,v,actual),limpia=medir30(e,0,actual);
 if(!evidencia.fallo||limpia.fallo||JSON.stringify(evidencia)!==JSON.stringify(otra))throw Error('Fallo no reproducido.');
 return {original:x,reducido:actual,pasos,consultas,evidencia,limpia,confirmado:true}
}
export function tabla30(){
 return mesas30.map(m=>Object.fromEntries(m.metodos.map(k=>[k,[0,0,0]])))
}
export function ranking30(tabla,j){
 return mesas30[j].metodos.map(m=>{
  const [rondas,hallazgos,puntos]=tabla[j][m];
  return {m,rondas,hallazgos,puntos,media:(puntos+1)/(rondas+2)}
 }).sort((a,b)=>b.media-a.media||generadores30.indexOf(a.m)-generadores30.indexOf(b.m))
}
function turno30(modo,orden,t){
 if(modo==='plan')return orden[t];
 if(modo==='rotacion')return orden[t%orden.length];
 if(modo==='aprendido'){
  if(t<12)return orden[0];
  if(t<18)return orden[1];
  if(t<24)return orden[2];
  if(t<28)return orden[3];
  return orden[(t-28)%orden.length]
 }
 return modo
}
export function ensayo30(j,v,seed,modo,tabla,limite=32,guardar=true){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Number.isInteger(limite)||limite<1||limite>48)throw Error('Ensayo fuera de rango.');
 const e=escenario30(j,seed),lista=mesas30[j].metodos;
 const orden=modo==='plan'?tabla[j]:modo==='aprendido'?ranking30(tabla,j).map(x=>x.m):lista;
 if(modo==='plan'&&(!Array.isArray(orden)||orden.length<limite))throw Error('Plan incompleto.');
 if(!['plan','aprendido','rotacion'].includes(modo)&&!lista.includes(modo))throw Error('Método no aplicable a la mesa.');
 const gen=new Map(),traza=[],marcas=new Set(),porMetodo=new Map();
 let caso=null,n=0;
 for(let t=0;t<limite;t++){
  const m=turno30(modo,orden,t);
  if(!gen.has(m))gen.set(m,fabricar30(e,m,(seed^Math.imul(j+1,67211)^Math.imul(1+generadores30.indexOf(m),0x9e3779b9))>>>0));
  const g=gen.get(m),x=g.dar(),obs=medir30(e,v,x);
  g.observar(x,obs.marcas);
  const nuevas=obs.marcas.filter(i=>!marcas.has(i));n++;for(const i of nuevas)marcas.add(i);
  if(guardar)traza.push({m,x,nuevas,fallo:obs.fallo});
  const prev=porMetodo.get(m)||0;porMetodo.set(m,prev+1);
  if(obs.fallo){
   caso={m,x};if(guardar)caso={m,...reducir30(e,v,x)};
   break
  }
 }
 return {j,seed,modo,limite,n,orden,primero:modo==='plan'||modo==='aprendido'||modo==='rotacion'?orden[0]:modo,hallado:!!caso,caso,marcas:marcas.size,porMetodo:Object.fromEntries(porMetodo),traza}
}
export function entrenar30(tabla,seed,variantes=[1,2]){
 // El selector no recibe la versión defectuosa. Practica el mismo presupuesto con cada método.
 const siguiente=JSON.parse(JSON.stringify(tabla));
 let intentos=0,retos=0,detecta=0;
 for(const [j,mesa]of mesas30.entries())for(const v of variantes)for(const m of mesa.metodos){
  const r=ensayo30(j,v,seed,m,null,12,false),a=siguiente[j][m];a[0]++;retos++;intentos+=r.n;
  if(r.hallado){a[1]++;a[2]+=13-r.n;detecta++}
 }
 return {tabla:siguiente,intentos,retos,detecta}
}

