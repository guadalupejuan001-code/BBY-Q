import {readFileSync} from 'node:fs';
import {sintesis17,componerCpp17} from './componer17.mjs';
import {emitirAlu17} from './reglas17.mjs';
import {alu17} from './maquinas17.mjs';
export const ejercicios17=JSON.parse(readFileSync(new URL('datos/secuencias17.json',import.meta.url),'utf8'));
let motor;
const nombre=ops=>ops.map(([op,b])=>op+' AL, '+b).join(' → ');
export function resolver17(filas){
 motor??=sintesis17(alu17.modelos);
 const r=motor.inferir(filas);
 const lineas=['Programas compatibles · '+r.cortes.join(' → ')];
 let cpp='';
 if(r.estado==='incompatible')lineas.push('Ningún programa coincide. Comprueba los datos, el ancho y si tu programa pertenece a esta familia.');
 else if(r.siguiente)lineas.push('Todavía hay conductas diferentes. Mide AL='+r.siguiente[0]+' con CF='+r.siguiente[1]+' y añade la fila con las dos salidas.');
 else{
  lineas.push((r.estado==='único'?'Única solución de la familia · ':'Una solución equivalente · ')+nombre(r.programa));
  if(r.alternativa)lineas.push('También encaja '+nombre(r.alternativa)+'. Las '+r.compatibles+' opciones dan el mismo AL y las mismas seis banderas en las 512 entradas. Esos datos no identifican el código original.');
  cpp=emitirAlu17(alu17.modelos)+'\nnamespace reverse17 {\n'+componerCpp17(r,'reconstruida')+'}\n';
 }
 return {r,cpp,texto:lineas.join('\n')};
}
export function ejercicio17(k=1,limite){
 const d=ejercicios17.ejemplos[k-1];
 if(!Number.isInteger(k)||!d)throw Error('Elige del 1 al '+ejercicios17.ejemplos.length+' o usa /reconstruye-vm con filas en JSON.');
 const n=limite??d.historia.length;
 if(!Number.isInteger(n)||n<0||n>d.historia.length)throw Error('Elige de 0 a '+d.historia.length+' observaciones para este caso.');
 // Se proporcionan únicamente los cuatro enteros de cada observación.
 const filas=d.historia.slice(0,n),v=resolver17(filas);
 let nota='Caso '+k+' · '+n+' de '+d.historia.length+' observaciones\n'+JSON.stringify(filas)+'\n'+v.texto;
 if(v.cpp)nota+='\nReferencia de Mundo X · '+nombre(d.real)+'\nC++ cotejado en las 512 entradas. Para ver el código usa /programa-vm '+k+'.';
 return {...v,filas,n,total:d.historia.length,texto:nota};
}
export function ordenReconstruir17(cmd,args){
 if(!['/reconstruye-vm','/programa-vm'].includes(cmd))return null;
 let v;
 if(args[0]?.startsWith('[')){
  let p;try{p=JSON.parse(args.join(' '))}catch{throw Error('Escribe una lista JSON de filas [AL inicial, CF inicial, AL final, máscara].')}
  v=resolver17(p);
 }else{
  if(args.length>2)throw Error('Usa /reconstruye-vm 1 2 o /reconstruye-vm [[0,1,1,0]].');
  v=ejercicio17(Number(args[0]??1),args.length===2?Number(args[1]):undefined);
 }
 if(cmd==='/programa-vm'){
  if(!v.cpp)throw Error('No genero código mientras la conducta sea incierta. '+v.texto);
  return v.cpp;
 }
 return v.texto+'\nFamilia · una o dos instrucciones sobre AL. ADD, ADC, SUB, SBB o CMP con 0, 1, 2, 3, 7, 15, 31 o 127. Cada fila contiene AL y CF iniciales, AL final y máscara de CF, OF, AF, ZF, SF, PF desde el bit 0.';
}
