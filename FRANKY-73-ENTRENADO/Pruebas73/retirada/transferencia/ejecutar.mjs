import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const [etiqueta,ruta]=process.argv.slice(2);
if(!((etiqueta==='A'&&ruta)||(etiqueta==='B'&&!ruta)))throw Error('node ejecutar.mjs B | A <ruta>');
const local=s=>new URL(s,import.meta.url);
const {inducir72,predecir72,transferir72,sugerir72,actualizar72}=await import(ruta?pathToFileURL(resolve(ruta)):local('../../../codigo37/app/induccion72.mjs'));
const {casos,ambiguos}=JSON.parse(readFileSync(local('datos.json')));
const errores=[];
function medir(lugar,fn){
 try{return fn()}catch(e){errores.push({lugar,tipo:e.name,mensaje:e.message});return null}
}
const induce=pares=>inducir72(structuredClone(pares));
function pred(m,x,lugar){
 return medir(lugar,()=>{
   const {estado,valor,confianza,pregunta,motivo}=predecir72(m,x);
   return {estado,valor,confianza,pregunta,motivo};
 })??{valor:null,estado:'error'};
}
const principal=[];
for(const c of casos){
 const fila={id:c.id};
 for(const brazo of ['transferencia','solo','distractor']){
  const key=c.id+'-'+brazo;
  const m=medir(key,()=>brazo==='solo'?induce(c.destino):transferir72(induce(brazo==='transferencia'?c.origen:c.control),structuredClone(c.destino)));
  fila[brazo]=c.oraculo.map(([x])=>m==null?{valor:null,estado:'error'}:pred(m,x,key+'-'+x));
 }
 principal.push(fila);
}
const preguntas=[];
for(const c of ambiguos){
 const key='amb-'+c.id;
 const pregunta=medir(key,()=>sugerir72(induce(c.destino),c.opciones.map(([x])=>x)));
 const par=c.opciones.find(([x])=>x===pregunta);
 const ramas=[1,2].map(j=>{
   const m=medir(key+'-'+j,()=>par?actualizar72(induce(c.destino),pregunta,par[j]):induce(c.destino));
   return c.oraculo.map(([x])=>m==null?{valor:null,estado:'error'}:pred(m,x,key+'-'+j+'-'+x));
 });
 preguntas.push({id:c.id,pregunta:pregunta??null,valida:!!par,discrimina:!!par&&par[1]!==par[2],ramas});
}
writeFileSync(local(etiqueta+'.json'),JSON.stringify({principal,preguntas,errores},null,2)+'\n');
