// Diseña un contraste entre hipótesis. Desconoce la respuesta a la sonda.
// La decisión sobre su validez en el dominio corresponde a quien mida.
import {aplicar41} from './eventos41.mjs';
import {muestra41} from './fabricar41.mjs';

function* explorar(x,turno,pares){
 const n=x.length,m=x[0].length,k=turno%m;
 // Si dos canales marcan los límites de cada intervalo, conservar su duración
 // y variar la separación. Los demás canales permanecen alineados por fila.
 for(const [i,j]of pares){
  if(!x.every((f,p)=>f[i]<f[j]&&(!p||x[p-1][i]<=f[i])))continue;
  for(const hueco of [0,1,-1]){
   let t=x[0][i];
   const salida=x.map(f=>{
    const z=f.slice();z[i]=t;z[j]=t+f[j]-f[i];t=z[j]+hueco;return z
   });
   if(salida.at(-1)[j]<=1000000)yield salida
  }
 }
 // Selecciones que conservan el orden y eliminan parte de las dependencias.
 if(n>=8)yield x.filter((_,i)=>i%2===turno%2);
 if(n>=5)yield x.filter((_,i)=>i!==1+turno%(n-2));
 yield x.slice().reverse();
 yield [...x.slice(1),x[0]];
 const columna=f=>x.map((fila,p)=>fila.map((v,i)=>i===k?f(v,p):v));
 yield columna((v,p)=>p===turno%n?0:v);
 yield columna((v,p)=>x[(p+1)%n][k]);
 yield columna(v=>-v);
 yield columna(v=>v===1000000?v-1:v+1);
 yield columna((v,p)=>p%2?x[p-1][k]:v);
 yield x.map(f=>f.map(v=>Math.sign(v)));
 yield x.map(f=>f.map(v=>Math.trunc(v/2)));
 yield x.map((f,p)=>f.map((v,i)=>((p+1)*(i+3)+turno)%9-4))
}

// Deducir restricciones del dominio sin etiquetas: signo, tendencias y
// desigualdades estrictas recurrentes. No convertir correlaciones exactas
// en leyes: importa poder separar dos canales previamente idénticos.
export function coherente41(datos){
 const columnas=datos[0][0][0].length,reglas=[]
 const todas=p=>datos.every(([x])=>x.every((f,i)=>p(f,i,x)))
 function incorporar(p){if(todas(p))reglas.push(p)}
 for(let c=0;c<columnas;c++){
  incorporar(f=>f[c]>=0);incorporar(f=>f[c]<=0)
  incorporar((f,i,x)=>!i||f[c]>=x[i-1][c])
  incorporar((f,i,x)=>!i||f[c]<=x[i-1][c])
  for(let d=0;d<columnas;d++)if(c!==d)incorporar(f=>f[c]<f[d])
 }
 return x=>x.every((f,i)=>reglas.every(p=>p(f,i,x)))
}

export function refutar41(ajuste,candidatas,{coherencia=false}={}){
 if(!Array.isArray(candidatas)||candidatas.length>40)throw TypeError('Se admiten hasta 40 hipótesis.');
 const datos=muestra41(ajuste);
 const admisible=coherencia?coherente41(datos):()=>true;
 const programas=[...new Map(candidatas.map(a=>[JSON.stringify(a),a])).values()];
 if(programas.length<2)return null;
 const usados=new Set(datos.map(([x])=>JSON.stringify(x)));
 const pares=new Map();
 for(const a of programas)if(a?.tipo==='barrido')pares.set(a.i+','+a.j,[a.i,a.j]);
 const limite=64;
 let intentos=0,mejor=null,coste=Infinity;
 // El máximo de salidas distintas es el criterio principal. En empate,
 // minimizar la suma de cuadrados favorece grupos de tamaños similares.
 busqueda:for(let turno=0;turno<Math.min(8,datos.length);turno++){
  const [x]=datos[Math.floor(turno*datos.length/Math.min(8,datos.length))];
  for(const sonda of explorar(x,turno,pares.values())){
   const clave=JSON.stringify(sonda);
   if(usados.has(clave)||!admisible(sonda))continue;
   usados.add(clave);intentos++;
   const frecuencias=new Map();
   try{
    for(const a of programas){
     const y=aplicar41(a,sonda);
     if(!Number.isSafeInteger(y))throw Error();
     frecuencias.set(y,1+(frecuencias.get(y)??0))
    }
   }catch{frecuencias.clear()}
   const opciones=frecuencias.size;
   if(opciones>=2){
    let suma=0;
    for(const cantidad of frecuencias.values())suma+=cantidad*cantidad;
    if(!mejor||opciones>mejor.opciones||opciones===mejor.opciones&&suma<coste){
     mejor={x:sonda,opciones};coste=suma
    }
    if(opciones===programas.length)break busqueda
   }
   if(intentos===limite)break busqueda
  }
 }
 return mejor?{...mejor,intentos}:null
}
