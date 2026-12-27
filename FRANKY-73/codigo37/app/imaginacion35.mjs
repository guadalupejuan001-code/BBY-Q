import {cards,resolveId,run} from './genesis13.mjs';

// El índice selecciona el dominio permitido. El ensayo solo ve las salidas.
export const fichas35=Object.freeze(Object.keys(cards).filter(id=>cards[id].rep==='expression'&&cards[id].run));
const indices=[0,1,2,3];
// Cada fila contiene un contexto y cuatro valores alternativos. En cada
// intervención se sustituye solo una coordenada del contexto original.
const observacion=[
 [[0,0,0,0],[2,2,2,2]],[[1,1,1,1],[-1,-1,-1,-1]],
 [[2,-2,3,-3],[-3,3,-4,4]],[[-3,2,-1,4],[3,-2,4,-4]]
];
const replica=[
 [[-1,-1,-1,-1],[0,0,0,0]],[[2,2,2,2],[1,1,1,1]],
 [[5,-5,-7,7],[-11,11,13,-13]],[[-8,4,6,-2],[9,-11,-12,8]]
];
const mostrar=x=>'['+x.join(', ')+']';
const posiciones=xs=>(xs.length===1?'la posición ':'las posiciones ')+xs.map(i=>i+1).join(', ').replace(/, (\d)$/,' y $1');
const ejemplo=({base,otra,inicial,final})=>mostrar(base)+' dio '+inicial+' y '+mostrar(otra)+' dio '+final;

export function investigar35(id,medirOpcional){
 const key=typeof id==='string'?resolveId(id):null;
 if(!fichas35.includes(key))throw new RangeError('Elige una expresión de Genesis que reciba cuatro enteros.');
 const medir=medirOpcional===undefined?x=>run(key,x).value:medirOpcional;
 if(typeof medir!=='function')throw new TypeError('La medición debe ser una función.');
 let consultas=0,error='';
 const muestras=[];
 function leer(x,previo){
   consultas++;
   let y;
   try{y=medir(x.slice())}catch{error='Falló la medición de '+mostrar(x)+'.';return}
   if(!Number.isSafeInteger(y))error='La salida de '+mostrar(x)+' no fue un entero exacto.';
   else if(previo!==undefined&&previo!==y)error='La misma entrada '+mostrar(x)+' dio '+previo+' y después '+y+'.';
   return y
 }
 function medirDos(x){
   const y=leer(x);
   if(!error)leer(x,y);
   muestras.push([x,y]);
   return y
 }
 function probar(lote){
   const efectos=new Map();
   for(const [base,alternativas] of lote){
     if(error||efectos.size===indices.length)break;
     const inicial=medirDos(base);
     for(const i of indices){
       if(error)break;
       if(efectos.has(i))continue;
       const otra=base.slice();otra[i]=alternativas[i];
       const final=medirDos(otra);
       if(!error&&final!==inicial)efectos.set(i,{base,otra,inicial,final})
     }
   }
   return efectos
 }
 const primera=probar(observacion),segunda=probar(replica);
 // Un control diferido en orden inverso también detecta cambios entre lotes.
 // Dos lotes × cuatro contextos × cinco vectores × tres lecturas como máximo.
 for(let i=muestras.length-1;i>=0&&!error;i--)leer(...muestras[i]);
 if(error)return {
   texto:key+' · '+error+' Detuve la investigación sin atribuir efectos. ¿Se puede repetir esa medición en condiciones estables?',
   cambios:[],inestable:true,consultas
 };
 const cambios=indices.filter(i=>primera.has(i)&&segunda.has(i));
 const aislados=indices.filter(i=>primera.has(i)!==segunda.has(i));
 const pendientes=indices.filter(i=>!cambios.includes(i));
 const lineas=[key+' · ¿Qué posiciones pueden cambiar el resultado por sí solas?'];
 if(cambios.length){
   const i=cambios[0];
   lineas.push('Al variar '+posiciones(cambios)+(cambios.length>1?' de una en una':'')+' con las demás fijas, observé cambios en ambos lotes.');
   lineas.push('Para la posición '+(i+1)+', '+ejemplo(primera.get(i))+'. En otro contexto, '+ejemplo(segunda.get(i))+'.')
 }else if(muestras.every(([,y])=>y===muestras[0][1])){
   lineas.push('La salida fue siempre '+muestras[0][1]+' en los '+muestras.length+' vectores distintos que probé.')
 }else lineas.push('Ninguna posición mostró un cambio en ambos lotes.');
 if(aislados.length)lineas.push('Solo vi indicios en uno de los dos lotes para '+posiciones(aislados)+'.');
 lineas.push('Estas observaciones se limitan a los casos probados.');
 if(pendientes.length){
   const i=aislados[0]??pendientes[0];
   lineas.push('¿Cambiará el resultado si pruebo −32, 0 y 32 en la posición '+(i+1)+' y dejo las demás en 3?')
 }else lineas.push('¿Cambia el efecto de la posición 1 al fijar la posición 2 primero en −8 y después en 8?');
 return {texto:lineas.join('\n'),cambios,inestable:false,consultas}
}
