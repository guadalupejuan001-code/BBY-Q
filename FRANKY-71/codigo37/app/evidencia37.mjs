// Las etiquetas y los resultados de control quedan fuera de la elección de regla.
import {leer,descubrir36,verificar36,ejes,revisarWindows36} from './estudio36.mjs';
import {arbol29,computar29,forma29} from './formula29.mjs';
import {win16} from './windows16.mjs';
const exigir=(b,m='Estudio incompatible. Conservé la memoria anterior.')=>{if(!b)throw Error(m)};
export const llave=r=>r.slice(1).join(',');
export const loteClave=([y,...x])=>[y,...x].every(v=>Number.isSafeInteger(Number(v)))?
 ['lote',[x.map(Number),Number(y)]]:['exacto',x,y];
export const esWindows=f=>f.notas.some(n=>n.tipo==='resultado'&&n.texto==='windows');
export const columnas=ejes(win16.recorridos['128'].frames[0]);
const fila=f=>[f.steps,...columnas.map(k=>f[k])].map(String);
export const archivo=['128','129'].flatMap(n=>win16.recorridos[n].frames.map(fila));
const archivadas=new Set(archivo.map(llave));
export const delArchivo=r=>archivadas.has(llave(r));
export function datos37(o){
 exigir(o&&Array.isArray(o.ajuste)&&Array.isArray(o.control),'Indica ajuste y control. La primera columna es el resultado.');
 exigir(o.ajuste.length>=4&&o.ajuste.length<=32&&o.control.length>=3&&o.control.length<=16,'En el cuaderno usa 4 a 32 filas de ajuste y 3 a 16 de control. Para explorar tablas mayores usa /analizar-tabla JSON.');
 const filas=leer([...o.ajuste,...o.control]).map(r=>r.map(String));
 exigir(new Set(filas.map(llave)).size===filas.length,'Cada entrada debe ser distinta. Separa las filas de ajuste y de control, incluso si cambias el resultado.');
 const ajuste=filas.slice(0,o.ajuste.length),control=filas.slice(o.ajuste.length);
 return {ajuste,control}
}
export const suma=indices=>({tipo:'suma',indices:indices.slice()});
const operadores={
 '+':(x,y)=>x+y,'×':(x,y)=>x*y,'dist':(x,y)=>x>y?x-y:y-x,
 min:(x,y)=>x<y?x:y,max:(x,y)=>x>y?x:y
};
export function formula(r){
 if(r.tipo==='suma')return r.indices.map(i=>'C'+i).join(' + ');
 if(r.tipo==='expresion')return forma29(r.a);
 const [a,b]=r.partes.map(formula);
 return ['+','×'].includes(r.op)?'('+a+') '+r.op+' ('+b+')':r.op+'('+a+', '+b+')'
}
export function evaluar37(regla,entradas){
 if(regla.tipo==='combinacion'){
  const [a,b]=regla.partes.map(t=>BigInt(evaluar37(t,entradas)));
  return String(operadores[regla.op](a,b))
 }
 if(regla.tipo==='suma')return String(regla.indices.reduce((s,i)=>s+BigInt(entradas[i-1]),0n));
 return String(computar29(regla.a,entradas.map(Number)))
}
export function prueba37(regla,filas){
 if(regla.tipo==='suma')return verificar36({estado:'propuesta',ancho:filas[0].length,indices:regla.indices},filas);
 let aciertos=0,fallo=null;
 for(const [i,[y,...x]] of filas.entries()){
  let obtenido;
  try{obtenido=evaluar37(regla,x)}catch{obtenido='fuera de dominio'}
  if(obtenido===y)aciertos++;else fallo??={fila:i,esperado:y,obtenido}
 }
 return {estado:fallo?'refutada':'coincide',fallo,aciertos,total:filas.length}
}
export function hipotesis37(ajuste){
 const m=descubrir36(ajuste);
 if(m.estado==='propuesta')return {regla:suma(m.indices),origen:'ajuste'};
 return {motivo:m.estado}
}
export function validarEstudios37(f){
 if(f.estudios===undefined)return;
 exigir(Array.isArray(f.estudios)&&f.estudios.length<=8);
 for(const e of f.estudios){
  const {ajuste,control}=datos37(e),n=ajuste[0].length;
  exigir(JSON.stringify(ajuste)===JSON.stringify(e.ajuste)&&JSON.stringify(control)===JSON.stringify(e.control));
  if(e.estado==='pendiente'){
   exigir(!e.regla&&!e.origen&&['ambigua','insuficiente','sin ajuste'].includes(e.motivo));
   continue
  }
  const r=e.regla;
  const validar=(r,origen)=>{
   exigir(r&&['suma','expresion'].includes(r.tipo)&&typeof origen==='string'&&/^(?:ajuste|idea [1-9]\d{0,15}\.[1-8]|lote [a-z][a-z0-9_-]{1,23}|trazas 128 y 129)$/.test(origen));
   exigir(origen.startsWith('lote ')===(r.tipo==='expresion'));
   if(r.tipo==='suma')exigir(Array.isArray(r.indices)&&r.indices.length>0&&r.indices.length<=6&&r.indices.every((v,i,a)=>Number.isInteger(v)&&v>0&&v<n&&(!i||a[i-1]<v)));
   else arbol29(r.a)
  };
  if(e.origen==='flow'||e.origen==='composicion'){
   exigir(r?.tipo==='combinacion'&&typeof r.op==='string'&&Object.hasOwn(operadores,r.op)&&Array.isArray(r.partes)&&r.partes.length===2&&Array.isArray(e.fuentes)&&e.fuentes.length===2);
   r.partes.forEach((v,i)=>{exigir(e.fuentes[i]!=='ajuste');validar(v,e.fuentes[i])});
  }else{
   validar(r,e.origen);
   if(e.origen==='ajuste')exigir(JSON.stringify(hipotesis37(ajuste).regla?.indices)===JSON.stringify(r.indices))
  }
  const t=prueba37(r,control);
  exigir(prueba37(r,ajuste).estado==='coincide'&&e.aciertos===t.aciertos&&e.estado===(t.fallo?'refutada':'verificada'));
 }
}
let traza;
export function reglaWindows37(){
 if(traza)return traza;
 const r=revisarWindows36();
 if(r.estado!=='contrastada'||!r.inicial.fallo||r.vuelta.estado!=='coincide'||r.revision.control.total<3||r.revision.control.estado!=='coincide')return null;
 const regla=suma(r.revision.modelo.indices);
 exigir(prueba37(regla,archivo).estado==='coincide');
 traza={r,regla};return traza
}

// El formato JSON ofrece una hipótesis distinta de la contabilidad de pasos.
// Fijamos el ahorro por registro en la primera mitad de la 128 y reservamos el resto y la 129.
let formato;
export function formato37(){
 if(formato)return formato;
 const medir=f=>{
  const corto=JSON.stringify(f),largo=JSON.stringify(f,null,2);
  return JSON.stringify(JSON.parse(largo))===corto?Buffer.byteLength(largo)-Buffer.byteLength(corto):NaN
 };
 const a=win16.recorridos['128'].frames.map(medir),b=win16.recorridos['129'].frames.map(medir),corte=Math.floor(a.length/2);
 const delta=a[0];
 if(!(delta>0&&corte>=4&&a.slice(0,corte).every(n=>n===delta)))return null;
 const reserva=a.slice(corte).concat(b);
 if(reserva.length<3||!reserva.every(n=>n===delta))return null;
 formato={delta,controles:reserva.length};return formato
}
// Solo se traduce una regla si cabe en el lenguaje numérico del lote y coincide el ancho.
// La transferencia no consulta los resultados que el lote reservó para el examen.
export function desdeCuaderno37(libro,t){
 const candidatas=new Map(),entradas=t.control.map(([x])=>x.join(',')),ancho=t.ajuste[0][0].length;
 if(!libro||!t.ajuste.concat(t.control).every(([x])=>x.length===ancho))return [];
 for(const f of libro.ideas)for(const e of f.estudios??[]){
  if(e.estado!=='verificada'||e.origen!=='ajuste'||e.ajuste[0].length!==ancho+1)continue;
  if(e.ajuste.concat(e.control).some(r=>entradas.includes(llave(r))))continue;
  const i=e.regla.indices;
  const r=i.length===ancho?['f',5]:
    i.length===1&&i[0]===1?['f',0]:i.length===1&&i[0]===ancho?['f',1]:
    i.length===2&&i[0]===1&&i[1]===ancho?['+',['f',0],['f',1]]:
    i.length===ancho-1&&i[0]===2?['-',['f',5],['f',0]]:
    i.length===ancho-1&&i.at(-1)===ancho-1?['-',['f',5],['f',1]]:null;
  if(r)candidatas.set(JSON.stringify(r),r)
 }
 return [...candidatas.values()]
}

// Solo recibe el ajuste y fuentes directas elegibles. Cada pieza debe variar.
// Si hay más de una composición compatible, se mantiene el examen cerrado.
export function componer37(ajuste,fuentes){
 if(new Set(ajuste.map(r=>r[0])).size<3)return null;
 const preparados=new Map(),objetivo=ajuste.map(r=>BigInt(r[0]));
 for(const {regla,origen} of fuentes){
  const clave=JSON.stringify(regla);
  if(preparados.has(clave))continue;
  let valores;
  try{valores=ajuste.map(r=>BigInt(evaluar37(regla,r.slice(1))))}catch{continue}
  if(new Set(valores).size<2)continue;
  preparados.set(clave,{regla,origen,valores});
 }
 let candidata=null;
 const lista=[...preparados.values()];
 for(const [i,a]of lista.entries())for(const b of lista.slice(i+1)){
  if(a.valores.every((x,j)=>x===b.valores[j]))continue;
  for(const [op,fn] of Object.entries(operadores)){
   if(!objetivo.every((y,j)=>fn(a.valores[j],b.valores[j])===y))continue;
   if(candidata)return null;
   candidata={origen:'composicion',fuentes:[a.origen,b.origen],regla:{tipo:'combinacion',op,partes:[a.regla,b.regla]}}
  }
 }
 return candidata
}

// Intervención sintética que separa dos hipótesis. Nunca inventa la respuesta
// ni usa los valores esperados en las filas de control.
export function distinguir37(e,numero){
 if(e.motivo!=='ambigua')return '';
 const m=descubrir36(e.ajuste);
 if(m.estado!=='ambigua')return '';
 const [a,b]=m.alternativas.map(suma),k=a.indices.find(x=>!b.indices.includes(x));
 const usadas=new Set(e.ajuste.concat(e.control).map(llave));
 const x=e.ajuste[0].slice(1);
 for(let v=0;v<=50;v++){
  x[k-1]=String(v);
  if(usadas.has(x.join(',')))continue;
  const u=evaluar37(a,x),w=evaluar37(b,x);
  if(u!==w)return 'Prueba ['+x.join(',')+']. '+formula(a)+' daría '+u+' y '+formula(b)+' daría '+w+'. ¿Qué total observas? Escríbelo en lugar de TOTAL en /contraste-idea '+numero+' [TOTAL,'+x.join(',')+']'
 }
 return ''
}
