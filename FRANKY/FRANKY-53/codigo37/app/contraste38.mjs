// Contraste entre hipótesis de complejidad comparable. El detector no recibe las
// respuestas del examen final. Las entradas de ese examen solo evitan repeticiones.
import {atributos29,computar29,forma29,huella29,rasgos29} from './formula29.mjs';

function* contrastes(longitud){
 // Para un problema de dos columnas solo se hacen preguntas de dos columnas.
 // En ese dominio «suma» y «primero + último» no se pueden distinguir.
 const motivos=[[2,1,3],[2,3,1],[1,-1,0],[0,-2,1],[0,-2,-2],[2,3,3,1],[-1,0,2],[0,0,0],[1,1,-1],[-2,3,3]];
 for(const m of motivos)yield Array.from({length:longitud},(_,i)=>m[i%m.length]);
 for(let n=1;n<=32;n++)yield Array.from({length:longitud},(_,i)=>(n*7+11*i+i*i+n*i)%67-33)
}

// El resultado elegido ya coincide con el ajuste y la parte auxiliar.
// Contrástalo también cuando venga de memoria o del cuaderno.
export function contraste38(regla,aprendizaje,reservadas,extras=[]){
 const muestras=aprendizaje.map(([x,y])=>({x,y,f:rasgos29(x)}));
 const anchuras=[...new Set(muestras.map(v=>v.x.length))].sort((a,b)=>a-b);
 const usadas=new Set([...muestras.map(v=>huella29(v.x)),...reservadas.map(huella29)]);
 const candidatas=new Map();
 const agregar=a=>candidatas.set(huella29(a),{formula:forma29(a),predecir:(x,f)=>computar29(a,x,f)});
 agregar(regla);
 for(const a of extras)agregar(a);
 const transformada=['afin','cuad','abs'].includes(regla[0])&&regla[1][0]==='f';
 for(let i=0;i<atributos29.length;i++){
  if(muestras.every(v=>v.f[i]===v.y))agregar(['f',i]);
  if(transformada){
   const otra=[regla[0],['f',i],...regla.slice(2)];
   try{if(muestras.every(v=>computar29(otra,v.x,v.f)===v.y))agregar(otra)}catch{continue}
  }
 }
 const valor=muestras[0].y;
 if(muestras.every(v=>v.y===valor))candidatas.set('constante',{formula:'constante',predecir:()=>valor});
 if(candidatas.size<2)return null;
 let mejor=null;
 for(const ancho of anchuras)for(const x of contrastes(ancho)){
  if(usadas.has(huella29(x)))continue;
  const f=rasgos29(x),salidas=new Map();
  try{
   for(const {formula,predecir}of candidatas.values()){
    const y=predecir(x,f);
    if(!salidas.has(y))salidas.set(y,{formula,prediccion:y})
   }
  }catch{continue}
  if(salidas.size<2||salidas.size<=(mejor?.opciones.length??0))continue;
  mejor={entrada:x,opciones:[...salidas.values()]};
  if(salidas.size===candidatas.size)return mejor
 }
 return mejor
}
export function preguntar38({entrada,opciones}){
 const diferencias=opciones.map(({formula,prediccion})=>'Con «'+formula+'» obtendría '+prediccion+'.').join(' ');
 return '¿Qué resultado observas para '+JSON.stringify(entrada)+'? '+diferencias+' Añade ese par al ajuste (hasta 16 ejemplos) y vuelve a probar con los controles reservados.'
}
