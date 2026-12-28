import {correr} from '../../../Laboratorio60/lotes.mjs';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {isAbsolute} from 'node:path';
import datos from './entradas.mjs';
const [, , version, ruta] = process.argv;
if (!['A','B'].includes(version) || (version==='A' && !isAbsolute(ruta??'')) || (version==='B' && ruta)) throw Error('Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/a/reverse.mjs');
const motor = version==='B' ? fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)) : ruta;
const lotes = await correr(motor, datos.map(d=>d.historia), {lote:40, paralelo:1});
if (lotes.length!==datos.length) throw Error('Número inesperado de conversaciones');
const salidas = datos.map(({clave,historia},i)=>{
  const respuestas=lotes[i];
  if (!Array.isArray(respuestas) || respuestas.length!==historia.length || respuestas.some(r=>typeof r!=='string')) throw Error('Respuesta incompleta en '+clave);
  return {clave,respuestas};
});
await writeFile(new URL(version+'.json',import.meta.url), JSON.stringify(salidas,null,2)+'\n');
console.log(version, salidas.length,'historias completas');
