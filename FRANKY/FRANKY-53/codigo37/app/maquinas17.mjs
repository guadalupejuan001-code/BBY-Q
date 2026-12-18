import {readFileSync} from 'node:fs';
import {generar17,simular17,separar17} from './automatas17.mjs';
import {aprenderAlu17,evaluarAlu17,banderas17,emitirAlu17} from './reglas17.mjs';
export const maquinas17=JSON.parse(readFileSync(new URL('datos/maquinas17.json',import.meta.url),'utf8'));
export const alu17=JSON.parse(readFileSync(new URL('datos/alu17.json',import.meta.url),'utf8'));
const lista=Object.keys(maquinas17);
function equipo(id){
 if(!lista.includes(id))throw Error('Elige un modelo · '+lista.join(', '));
 return maquinas17[id];
}
const descifrar=(m,seq)=>[...seq].map(x=>m.acciones[m.alfabeto.indexOf(x)]).join(' ')||'inicio vacío';
function letra(m,nombre){
 const ix=m.acciones.indexOf((nombre||'').toLowerCase());
 if(ix<0)throw Error('Acción desconocida. Usa '+m.acciones.join(', '));
 return m.alfabeto[ix];
}
export function ensayo17(id,words=''){
 const m=equipo(id),s=(words.trim()||m.demo).split(/[\s,]+/);
 if(s.length>256)throw Error('Usa hasta 256 acciones.');
 const path=s.map(a=>letra(m,a)).join(''),r=simular17(m,path);
 const traza=r.traza.map(([q,a,y,d],i)=>String(i+1).padStart(2)+' · '+descifrar(m,a)+' · '+q+' → '+d+' · salida '+y);
 return {...r,texto:[m.nombre+' · estado inicial 0',...traza,m.nota,'Modelo de '+m.tabla.length+' estados para estas acciones. Cada ensayo comienza desde cero.'].join('\n')};
}
export function error17(id,n=1){
 const m=equipo(id),cs=m.ajuste.correcciones;
 if(!cs.length)return 'No hubo contraejemplos durante el ajuste de '+m.nombre+'. La prueba posterior cubrió '+m.prueba.secuencias+' secuencias nuevas.';
 const z=cs[n-1];if(!Number.isInteger(n)||!z)throw Error('Elige una corrección del 1 al '+cs.length);
 const ahora=simular17(m,z.secuencia).salidas.at(-1);
 return [m.nombre+' · corrección '+n+' de '+cs.length,
 'En la ronda '+z.ronda+' agrupé «'+descifrar(m,z.antes)+'» y «'+descifrar(m,z.otro)+'».',
 'La continuación «'+descifrar(m,z.prueba)+'» permite distinguirlas.',
 'Predije '+z.predicho+' en el último paso. La implementación original devolvió '+z.observado+'. La tabla ajustada devuelve '+ahora+'.',
 'Reprodúcelo con /simula-vm '+id+' '+descifrar(m,z.secuencia),
 'Fuente · '+m.archivo].join('\n');
}
export function cpp17(id){
 if(id==='alu')return emitirAlu17(alu17.modelos);
 const m=equipo(id);return generar17(m,id);
}
export function aluTexto17(op,n,a,b,c=0){
 const id=String(op).toUpperCase();
 if(!Object.hasOwn(alu17.modelos,id))throw Error('Prueba /alu ADD 8 127 1 o /alu SBB 16 0 1 1.');
 const h=aprenderAlu17(alu17.muestras[id]),r=evaluarAlu17(h,n,a,b,c);
 const sign=h.signo===1?' + ':' − ',q=h.entrada?sign+c:'',hex='0x'+r.r.toString(16).toUpperCase().padStart(n/4,'0');
 const flag=i=>(r.flags>>i)&1;
 return [id+' · '+n+' bits · '+hex+' · registro '+r.registro,
 'Sin signo · '+a+sign+b+q+' = '+r.total+' → '+r.r,
 'Con signo · ('+r.sa+')'+sign+'('+r.sb+')'+q+' = '+r.firmado+' → '+r.interpretado,
 banderas17.map((v,j)=>v+'='+flag(j)).join('  '),
 (flag(0)?h.signo===1?'Hay acarreo.':'Hay préstamo.':'El resultado sin signo cabe en el ancho.')+' '+(flag(1)?'El resultado matemático con signo queda fuera de rango.':'El resultado con signo cabe en el rango.'),
 (!h.escribe?'La comparación conserva el acumulador y actualiza las banderas. ':!h.entrada&&c?'Esta operación ignora el CF de entrada. ':'')+
 'AF comprueba el acarreo o préstamo del bit 3, ZF el cero, SF el signo y PF la paridad par del byte bajo.',
 'Regla ajustada con '+h.ejemplos+' ejemplos de 8 bits. /cpp-vm alu muestra el C++ generado.'].join('\n');
}
export function orden17(cmd,args){
 const [id,...rest]=args;
 if(cmd==='/maquinas-vm')return Object.values(maquinas17).map(m=>m.nombre+' · '+m.tabla.length+' estados\n/simula-vm '+m.id+' '+m.demo+'\n'+m.acciones.map((a,i)=>i+' '+a).join(' · ')).join('\n\n');
 if(cmd==='/simula-vm')return ensayo17(id,rest.join(' ')).texto;
 if(cmd==='/errores-vm')return error17(id,Number(rest[0]||1));
 if(cmd==='/cpp-vm')return cpp17(id);
 if(cmd==='/contraste-vm'){
  const m=equipo(id),i=Number(rest[0]),j=m.alfabeto.indexOf(letra(m,rest[1]));
  if(rest.length!==2||!Number.isInteger(i)||i<0||i>=m.tabla.length)throw Error('Usa /contraste-vm '+id+' ESTADO ACCIÓN. Estados disponibles de 0 a '+(m.tabla.length-1));
  const b=JSON.parse(JSON.stringify(m));b.tabla[i][j][1]++;
  const e=separar17(m,b);
  return e?'En una copia aumenté en uno la salida de «'+rest[1]+'» en el estado '+i+'.\nSecuencia mínima · '+descifrar(m,e.palabra)+'\nOriginal '+e.primera+' · copia alterada '+e.segunda+'.\nComparación exacta de las dos tablas para su alfabeto.':'No hay diferencia observable entre estas tablas desde el estado inicial.';
 }
 if(cmd==='/alu'){
  if(![3,4].includes(rest.length)||rest.some(x=>!/^(?:0x[0-9a-f]+|\d+)$/i.test(x)))throw Error('Usa /alu ADD 8 127 1 o /alu ADC 16 0xFFFF 0 1.');
  return aluTexto17(id,...rest.map(Number));
 }
 if(cmd==='/deduce-alu'){
  if(!args.length)return 'Usa filas [bits,A,B,CF de entrada,registro final,máscara]. La máscara empaca CF, OF, AF, ZF, SF y PF desde el bit 0. Ejemplo completo\n/deduce-alu '+JSON.stringify(alu17.muestras.ADC);
  let rows;try{rows=JSON.parse(args.join(' '))}catch{throw Error('Envía un arreglo JSON. Consulta /deduce-alu para ver un ejemplo.')}
  if(!Array.isArray(rows)||!rows.length||rows.length>256||rows.some(r=>!Array.isArray(r)||r.length!==6||!r.every(Number.isInteger)||![8,16,32].includes(r[0])||[r[1],r[2],r[4]].some(x=>x<0||x>=2**r[0])||![0,1].includes(r[3])||r[5]<0||r[5]>63))throw Error('Revisa el ancho, los registros y las banderas. Usa /deduce-alu para ver el formato.');
  const h=aprenderAlu17(rows);
  return h.compatibles===1?('Una regla compatible. '+(h.signo===1?'Suma':'Resta')+(h.entrada?' con CF. ':' sin CF. ')+(h.escribe?'Escribe el registro.':'Conserva el registro.')+'\n'+banderas17.map((f,j)=>f+' · '+h.predicados[j]).join('\n')+'\nValida la regla con otras entradas.'):h.compatibles?'Hay '+h.compatibles+' reglas compatibles. Añade casos límite y cambia el acarreo inicial.':'Ninguna regla compatible en esta familia. Revisa las mediciones y las hipótesis.';
 }
 return null;
}
