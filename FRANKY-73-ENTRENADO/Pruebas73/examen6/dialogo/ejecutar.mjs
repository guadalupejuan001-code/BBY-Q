import {fileURLToPath} from 'node:url';
import {writeFileSync} from 'node:fs';
import {isAbsolute} from 'node:path';
import assert from 'node:assert/strict';
import {correr} from '../../../Laboratorio60/lotes.mjs';
import {casos,evaluar} from './oraculo.mjs';
const [motor,rutaA]=process.argv.slice(2);
if(!['A','B'].includes(motor) || (motor==='A' && (!rutaA || !isAbsolute(rutaA)))) throw Error('Usa node ejecutar.mjs B o node ejecutar.mjs A /ruta/absoluta/reverse.mjs');
const ruta=motor==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):rutaA;
const salidas=await correr(ruta,casos.map(c=>[...c.turnos]),{lote:36,paralelo:1});
assert.equal(salidas.length,casos.length);
const filas=casos.map((c,i)=>{
  const mensajes=salidas[i];
  assert.equal(mensajes.length,c.turnos.length,c.id);
  const respuesta=mensajes.at(-2);
  assert.equal(typeof respuesta,'string');
  let ev;
  try{ev=JSON.parse(mensajes.at(-1))}catch{}
  const anclada=ev?.valor!=null && typeof ev.texto==='string' && ev.texto.trim()===respuesta.trim();
  const num=k=>anclada && Number.isFinite(ev[k])?ev[k]:null;
  const {id,turnos,familia,tipo,control}=c;
  return {id,turnos,respuesta,...evaluar(c,respuesta),confianza:num('confianza'),confianzaOriginal:num('confianzaOriginal'),familia,tipo,control};
});
writeFileSync(new URL(motor+'.json',import.meta.url),JSON.stringify(filas,null,2)+'\n');
