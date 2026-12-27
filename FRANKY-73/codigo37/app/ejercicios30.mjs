// Ocho ejercicios didácticos cerrados. Las entradas son listas cortas de fichas.
// No se acepta código, archivos, conexiones ni programas de destino.
export const mesas30=[
 {id:'cajas',titulo:'Repartir fichas',ley:'Las cajas deben bastar para todas las fichas y ha de sobrar menos de una caja.',oraculo:'propiedades',metodos:['azar','bordes','mutacion','exhaustivo']},
 {id:'sumas',titulo:'Sumar en dos órdenes',ley:'Sumar la misma lista al derecho y al revés debe dar la misma puntuación.',oraculo:'metamorfico',metodos:['azar','mutacion','cruce','bordes','diccionario']},
 {id:'pincel',titulo:'Deshacer un dibujo',ley:'Una acción deshecha se puede rehacer hasta que se crea un dibujo nuevo. Borrar también crea una edición.',oraculo:'modelo',metodos:['azar','estado','mutacion','cruce','cobertura']},
 {id:'musica',titulo:'Comprimir melodías',ley:'Al escribir notas y repeticiones y después expandirlas, se debe recuperar la melodía original.',oraculo:'vuelta',metodos:['azar','gramatica','mutacion','cruce','diccionario']},
 {id:'nombres',titulo:'Agrupar etiquetas',ley:'Las mayúsculas y las dos representaciones equivalentes de un acento cuentan como la misma etiqueta.',oraculo:'diferencial',metodos:['azar','diccionario','mutacion','cruce','bordes']},
 {id:'mosaico',titulo:'Puntuar un mosaico',ley:'Cada una de cuatro opciones aporta su propio valor a la suma de la ficha.',oraculo:'diferencial',metodos:['azar','pares','bordes','mutacion','cruce']},
 {id:'camino',titulo:'Completar un recorrido',ley:'Se gana un punto por cada aparición del dibujo de flechas, incluso si dos dibujos se solapan.',oraculo:'diferencial',metodos:['azar','cobertura','estado','mutacion','cruce']},
 {id:'collar',titulo:'Leer un collar',ley:'Un collar de cinco o más cuentas se considera simétrico cuando su lectura en ambos sentidos coincide.',oraculo:'diferencial',metodos:['azar','cruce','gramatica','mutacion','diccionario']}
];
export const generadores30=['azar','bordes','mutacion','cruce','gramatica','estado','pares','diccionario','cobertura','exhaustivo'];
export const etiquetas30=['té','café','limón','té'.normalize('NFD'),'café'.normalize('NFD'),'limón'.normalize('NFD'),'TÉ','CAFÉ','LIMÓN','TÉ'.normalize('NFD'),'CAFÉ'.normalize('NFD'),'LIMÓN'.normalize('NFD'),'sal','ajo','pan','uva','miel','arroz','pasta','nuez','agua','coco','kiwi','pera'];
const notas=['do','re','mi','fa'],pincel=['rojo','azul','borrar','deshacer','rehacer'],paso=['↑','→','↓','←'];
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const entero=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
export function azar30(seed){
 if(!entero(seed,4294967295))throw Error('La semilla debe ser un entero de 0 a 4294967295.');
 let s=seed>>>0;
 return n=>{s=(s+0x6d2b79f5)>>>0;let x=s;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return Math.floor(((x^x>>>14)>>>0)/4294967296*n)}
}
export function escenario30(j,seed){
 if(!entero(j,7))throw Error('Ejercicio desconocido.');
 const rnd=azar30((seed+Math.imul(j+1,9371))>>>0),k=4+rnd(5),patron=Array.from({length:5+rnd(3)},()=>rnd(4));
 const base=[k*4+1,11,5,4,etiquetas30.length,5,4,4][j];
 const min=[1,1,1,1,1,4,1,1][j],max=[1,12,14,16,10,4,14,12][j];
 const contexto=['Capacidad de cada caja · '+k,'Valores de 0 a 10','Dos colores, borrar, deshacer y rehacer','Cuatro notas · hasta 16 pulsos','Etiquetas de alimentos','Cuatro opciones de 0 a 4','Dibujo · '+patron.map(i=>paso[i]).join(' '),'Cuatro colores de cuenta'][j];
 return {j,k,patron,base,min,max,contexto}
}
export function ver30(j,x){
 const d=[null,null,pincel,notas,etiquetas30,null,paso,null][j];
 return d?x.map(t=>d[t]):x;
}
function dibujos(x,v,marcas){
 // El modelo usa un historial y un cursor. El ejercicio utiliza dos pilas.
 const versiones=['·'],atras=[],adelante=[];
 let pos=0, actual='·';
 for(const a of x){
  if(a<=2){
   const nuevo=['rojo','azul','·'][a];
   versiones.splice(pos+1);versiones.push(nuevo);pos++;
   if(adelante.length)marcas.add('rama-nueva');
   atras.push(actual);
   if(v!==1)adelante.length=0;
   if(v===2&&a===2&&actual!=='·')atras.pop();
   actual=nuevo;
  }else if(a===3){
   if(pos)pos--;
   if(atras.length){
    marcas.add('retroceso');adelante.push(actual);actual=atras.pop()
   }else marcas.add('inicio')
  }else{
   if(pos+1<versiones.length)pos++;
   if(adelante.length){
    marcas.add('restauración');atras.push(actual);actual=v===3&&adelante.length>=2?adelante.shift():adelante.pop()
   }else marcas.add('final')
  }
 }
 return [versiones[pos],actual]
}
function musica(x,v,marcas){
 const bloques=[];
 for(const z of x){
  if(bloques.at(-1)?.[0]===z)bloques.at(-1)[1]++;
  else bloques.push([z,1])
 }
 const y=[];
 for(const [i,[z,n]]of bloques.entries()){
  marcas.add('racha-'+Math.min(n,5));
  const veces=(v===1&&n===4)||(v===2&&n>=3&&i>0&&i+1<bloques.length)||(v===3&&i>0&&bloques[i-1][1]>=2&&n>=2)?n-1:n;
  for(let p=0;p<veces;p++)y.push(z)
 }
 return [ver30(3,x),ver30(3,y)]
}
export function medir30(e,v,x){
 const {j,k,base,min,max,patron}=e;
 if(!entero(v,3)||!Array.isArray(x)||x.length<min||x.length>max||!x.every(a=>entero(a,base-1)))throw Error('La fila sale del dominio de este ejercicio.');
 const marcas=new Set(['longitud-'+Math.min(5,x.length)]);let debe,da,nota='';
 if(j===0){
  const n=x[0],r=n%k;marcas.add(r===0?'múltiplo':'resto');
  da=Math.floor(n/k)+Number(r>0);
  if(v===1&&n>0&&!r)da++;
  if(v===2&&r===1&&n>k)da--;
  if(v===3&&r===k-1&&n>k)da++;
  debe=0;while(debe*k<n)debe++;
  const cumple=da*k>=n&&(da===0||(da-1)*k<n);
  if(cumple!==(da===debe))throw Error('El control aritmético no coincide.');
  nota='Fichas · '+n+'. Capacidad · '+k+'.'
 }else if(j===1){
  const sumar=a=>{
   let total=0;
   for(const [i,t] of a.entries()){
    if(i&&a[i-1]===t)marcas.add('igual');
    if(v===1&&t===10&&a[i-1]===0)continue;
    if(v===2&&t===5&&a[i-1]===5&&a[i-2]===1)continue;
    if(v===3&&i>1&&a[i-2]===0&&a[i-1]===10&&t===1)continue;
    total+=t
   }
   return total
  };
  da=sumar(x);debe=sumar([...x].reverse());nota='Comparo la suma en orden inverso con la suma en orden original. La diferencia indica incoherencia.'
 }else if(j===2){[debe,da]=dibujos(x,v,marcas)}
 else if(j===3){[debe,da]=musica(x,v,marcas)}
 else if(j===4){
  const canon=x.map(a=>etiquetas30[a].normalize('NFC').toLowerCase());
  debe=canon.filter((s,i)=>canon.indexOf(s)===i).length;
  const vistos=new Set();
  for(const a of x){
   const original=etiquetas30[a];let nombre=original;
   if(a<12)marcas.add('acento-'+Math.floor(a/3));
   if(v!==1||a<3||a>5)nombre=nombre.normalize('NFC');
   if(v!==2||a<6||a>8)nombre=nombre.toLowerCase();
   if(v===3&&a>=9&&a<12)nombre=original.toLowerCase();
   vistos.add(nombre)
  }
  da=vistos.size;nota='Índices de las fichas · '+JSON.stringify(x)+'. Las tildes pueden verse idénticas.'
 }else if(j===5){
  const [a,b,c,d]=x,t=k%5,u=(k+2)%5;
  debe=a+2*b+3*c+4*d;
  da=x.reduce((s,t,i)=>s+(i+1)*t,0);
  if(v===1&&a===t&&c===u)da-=1;
  if(v===2&&b===u&&d===t)da+=1;
  if(v===3&&a===u&&d===t)da+=2;
  for(let i=0;i<4;i++)for(let z=i+1;z<4;z++)marcas.add(i+'-'+z+'-'+x[i]+'-'+x[z])
 }else if(j===6){
  debe=0;da=0;
  for(let i=0;i+patron.length<=x.length;i++)debe+=Number(igual(patron,x.slice(i,i+patron.length)));
  let cola=[];
  for(const [i,t]of x.entries()){
   cola.push(t);if(cola.length>patron.length)cola.shift();
   for(let n=1;n<=cola.length;n++)if(igual(cola.slice(-n),patron.slice(0,n)))marcas.add('tramo-'+n);
   if(!igual(cola,patron))continue;
   if(v===1&&i===x.length-1||v===2&&i>=patron.length)continue;
   da+=v===3&&i<x.length-1?2:1
  }
  nota=e.contexto
 }else{
  let simetrico=true;
  for(let i=0;i<x.length>>1;i++)if(x[i]!==x[x.length-1-i])simetrico=false;
  debe=x.length>=5&&simetrico;
  da=x.length>=5&&igual([...x].reverse(),x);
  if(da)marcas.add('espejo');
  if(da&&(v===1&&x[0]!==x[1]&&x.length%2||v===2&&!(x.length%2)&&x[1]!==x[2]||v===3&&x.length>=7&&x[0]===x[1]&&x[1]!==x[2]))da=false
 }
 return {debe,da,nota,fallo:!igual(debe,da),marcas:[...marcas]}
}
