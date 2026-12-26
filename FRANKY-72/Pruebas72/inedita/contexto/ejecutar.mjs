import {correr} from '../../../Laboratorio60/lotes.mjs';
import {generar} from './historias.mjs';
import {puntuar} from './oraculo.mjs';
import {writeFileSync} from 'node:fs';
import {isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
const [ruta] = process.argv.slice(2);
if (ruta && !isAbsolute(ruta)) throw new Error('Pase la ruta absoluta del programa inicial');
const version = ruta ? 'A' : 'B';
const programa = ruta || fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url));
const historias = generar();
if(historias.length!==54 || historias.some(h=>h.turnos.length<2||h.turnos.length>5)) throw new Error('panel inválido');
const respuestas = await correr(programa,historias.map(h=>h.turnos),{lote:40,paralelo:1});
if(respuestas.length!==historias.length) throw new Error('respuestas incompletas');
const registro = historias.map((h,k)=>{
  const r = respuestas[k];
  if(r.length!==h.turnos.length) throw new Error(h.id+': turnos incompletos');
  const [acierto,motivo] = puntuar(h,r.at(-1));
  return {...h,respuestas:r,acierto,motivo};
});
for (const [tipo,datos] of [['salidas',registro],['fallos',registro.filter(x=>!x.acierto)]])
  writeFileSync(new URL(tipo+'-'+version+'.json',import.meta.url),JSON.stringify(datos,null,2)+'\n');
console.log(version,registro.filter(x=>x.acierto).length,'/',registro.length);
