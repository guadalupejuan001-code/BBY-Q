import {fileURLToPath} from 'node:url';
import {isAbsolute} from 'node:path';
import {writeFile} from 'node:fs/promises';
import {correr} from '../../../Laboratorio60/lotes.mjs';
import {examen} from './mundos.mjs';
import {decidir,verificar,caracterizar} from './juez.mjs';
const [nombre, ruta] = process.argv.slice(2);
if (!['A','B'].includes(nombre) || (nombre==='A' && !isAbsolute(ruta??''))) throw Error('Uso: node ejecutar.mjs A /ruta/absoluta/reverse.mjs o node ejecutar.mjs B');
const destino=nombre==='A'?ruta:fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url));
verificar(examen);
const salidas=await correr(destino,examen.map(e=>e.turnos),{lote:36,paralelo:1});
if(salidas.length!==examen.length)throw Error('Historias incompletas');
const serie=examen.map(({formas,...e},i)=>{
  const fila=salidas[i];
  if(!Array.isArray(fila)||fila.length!==2||fila.some(t=>typeof t!=='string'))throw Error('Salida inválida en '+e.id);
  const [respuesta,evidencia]=fila;
  let ev=null;
  try {ev=JSON.parse(evidencia.trim());} catch {}
  const aplica=ev?.valor!=null&&typeof ev.texto==='string'&&ev.texto.trim()===respuesta.trim();
  const leer=k=>aplica&&Number.isFinite(ev[k])?ev[k]:null;
  return {...e,respuesta,acierto:decidir({...e,formas},respuesta),confianza:leer('confianza'),confianzaOriginal:leer('confianzaOriginal'),tipoRespuesta:caracterizar(respuesta),evidencia:{valor:ev?.valor??null,texto:ev?.texto??null,confianza:ev?.confianza??null,confianzaOriginal:ev?.confianzaOriginal??null}};
});
await writeFile(new URL(nombre+'.json',import.meta.url),JSON.stringify(serie,null,2)+'\n');
