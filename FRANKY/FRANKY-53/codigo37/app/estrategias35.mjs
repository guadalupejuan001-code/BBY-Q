// Núcleo sin estado. Cada llamada recibe exclusivamente los pares de ajuste
// y un catálogo de expresiones puras del lenguaje de la edición 29.
import {
 atributos29,arbol29,datos29,rasgos29,computar29,operar29,complejidad29,huella29
} from './formula29.mjs';
import {inducir29} from './laboratorio29.mjs';

export const metodos35=Object.freeze(['directo','componer','inducir','transferir']);
const limite=16;
const comparar=(u,v)=>u.c-v.c||(u.clave<v.clave?-1:u.clave>v.clave?1:0);
const unarios=['cuad','abs'],binarios=['+','-','*','min','max','dist'];

function tamano(ast){
 let nodos=1,altura=0;
 for(const t of ast)if(Array.isArray(t)){
   const h=tamano(t);
   nodos+=h.nodos;altura=Math.max(altura,h.altura+1)
 }
 return {nodos,altura}
}

// La primera búsqueda usa la ventana inmediata. El rescate se limita a
// las 256 destrezas, 24 reglas personales y 256 fichas prácticas del perfil.
const maximoArchivo=256+24+256;
export function resolver35(metodo,ajuste,biblioteca=[],archivo=[]){
 if(!metodos35.includes(metodo))throw new RangeError('Método de búsqueda desconocido.');
 if(!Array.isArray(ajuste)||ajuste.length<3||ajuste.length>16)throw new RangeError('Usa de 3 a 16 pares de ajuste.');
 datos29(ajuste,3);
 for(const [x] of ajuste)for(const n of x)if(!Number.isSafeInteger(n))throw new Error('Se requiere una lista de enteros.');
 if(!Array.isArray(biblioteca)||biblioteca.length>24)throw new RangeError('La biblioteca admite hasta 24 expresiones.');
 if(!Array.isArray(archivo)||archivo.length+biblioteca.length>maximoArchivo||archivo.length&&metodo!=='transferir')throw new RangeError('Archivo de transferencia incompatible.');
 const memoria=new Map(),pendientes=new Set();
 for(const entrada of biblioteca){
   const ast=arbol29(entrada);memoria.set(huella29(ast),ast)
 }
 for(const entrada of archivo){
   const ast=arbol29(entrada),clave=huella29(ast);
   if(memoria.has(clave))continue;
   memoria.set(clave,ast);pendientes.add(clave)
 }
 if(metodo==='transferir'&&(!memoria.size||archivo.length&&!pendientes.size))return {candidatos:[],intentos:0};
 const rasgos=ajuste.map(([x])=>rasgos29(x)),meta=ajuste.map(([,y])=>y);
 const mejores=[];
 let intentos=0;
 function guardar(ast){
   const c=complejidad29(ast);
   if(mejores.length===limite&&c>mejores.at(-1).c)return;
   const clave=huella29(ast);
   if(mejores.some(k=>k.clave===clave))return;
   mejores.push({ast,c,clave});mejores.sort(comparar);
   if(mejores.length>limite)mejores.pop()
 }
 function coincide(v){return v.every((y,i)=>y===meta[i])}
 function valores(ast){
   try{return ajuste.map(([x],i)=>computar29(ast,x,rasgos[i]))}catch{return null}
 }
 function salida(){return {candidatos:mejores.map(k=>arbol29(k.ast)),intentos}}
 if(metodo==='inducir'){
   const r=inducir29(ajuste);
   intentos=r.intentos;
   for(const a of r.posibles){
     const v=valores(a);
     if(v&&coincide(v))guardar(a)
   }
   return salida()
 }

 // Cada hoja se evalúa una vez. Las operaciones posteriores trabajan sobre
 // columnas de hasta 16 enteros. Rechazamos la expansión antes de crear un
 // árbol si excedería la altura o el número de nodos admitido por arbol29.
 const transferir=metodo==='transferir',rescate=archivo.length>0;
 const nuevas=rescate?pendientes:memoria;
 const hojas=atributos29.map((_,i)=>{
   const ast=['f',i];
   return {ast,nodos:1,altura:0,v:rasgos.map(f=>f[i]),aprendida:transferir&&nuevas.has(huella29(ast))}
 });
 if(transferir)for(const ast of memoria.values()){
   if(ast[0]==='f')continue;
   const v=valores(ast);
   if(v)hojas.push({ast,v,...tamano(ast),aprendida:nuevas.has(huella29(ast))});
   else intentos++
 }
 function revisar(t){
   if(coincide(t.v)){guardar(t.ast);return}
   // Recalibrar una regla aprendida cuesta un único ajuste lineal. Exigimos
   // dos valores distintos y contrastamos de nuevo cada resultado entero.
   if(!transferir||t.altura>=7||t.nodos>=32)return;
   const v=t.v,k=v.findIndex(z=>z!==v[0]);
   if(k<0)return;
   const dy=meta[k]-meta[0],dx=v[k]-v[0];
   if(!Number.isSafeInteger(dy)||!Number.isSafeInteger(dx))return;
   const m=dy/dx;
   if(!Number.isInteger(m)||!m||Math.abs(m)>64||!Number.isSafeInteger(m*v[0]))return;
   const b=meta[0]-m*v[0];
   if(Math.abs(b)>10000||(m===1&&b===0))return;
   intentos++;
   if(v.every((z,i)=>Number.isSafeInteger(m*z)&&m*z+b===meta[i]))guardar(['afin',t.ast,m,b])
 }
 // En el rescate descartamos un cruce antes de crear su árbol o su
 // vector completo. Dos filas de ajuste con salidas distintas ya fijan la
 // única escala afín posible. Se incluyen los dos envoltorios del lenguaje.
 const pivote=meta.findIndex(y=>y!==meta[0]),k=pivote<0?1:pivote;
 function viable(x,y){
   if(x===meta[0]&&y===meta[k])return true;
   if(pivote<0||x===y)return false;
   const m=(meta[pivote]-meta[0])/(y-x);
   return Number.isInteger(m)&&m!==0&&Math.abs(m)<=64&&Math.abs(meta[0]-m*x)<=10000
 }
 function compatible(op,a,b){
   try{
    const x=operar29(op,a[0],b[0]),y=operar29(op,a[k],b[k]);
    return viable(x,y)||viable(Math.abs(x),Math.abs(y))||viable(x*x,y*y)
   }catch{return false}
 }
 function construir(op,l,r){
   const altura=1+Math.max(l.altura,r?.altura??0),nodos=1+l.nodos+(r?.nodos??0);
   if(altura>7||nodos>32)return null;
   intentos++;
   if(rescate&&r&&!compatible(op,l.v,r.v))return null;
   let v;
   try{v=l.v.map((z,i)=>operar29(op,z,r?.v[i]))}catch{return null}
   const t={ast:r?[op,l.ast,r.ast]:[op,l.ast],altura,nodos,v};
   revisar(t);
   return t
 }
 function envolver(t){if(t)for(const op of unarios)construir(op,t)}
 if(rescate)for(const h of hojas)h.coste=complejidad29(h.ast);
 for(const [i,a] of hojas.entries()){
   if(metodo==='directo'||a.aprendida){
     intentos++;revisar(a);envolver(a)
   }
   if(metodo==='directo')continue;
   for(let j=0;j<i;j++){
     const b=hojas[j];
     if(transferir&&!a.aprendida&&!b.aprendida)continue;
     if(rescate&&mejores.length===limite&&Math.min(a.coste+(1+b.coste),b.coste+(1+a.coste))>mejores.at(-1).c)continue;
     for(const op of binarios){
       envolver(construir(op,a,b));
       if(op==='-')envolver(construir(op,b,a))
     }
   }
 }
 return salida()
}
