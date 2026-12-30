import {appendFileSync,writeFileSync} from 'node:fs';
import {casos,id,hash} from './generar.mjs';
import {inducirRed73,predecirRed73} from '../../../codigo37/app/inducirRed73.mjs';
import {analogiaRed73,transferirRed73} from '../../../codigo37/app/analogiaRed73.mjs';
if(process.argv[2]!=='B')throw Error('Usar node ejecutar.mjs B');
function ejecutar({tipo,origen,destino,foco,consulta,ej}){
  if(tipo==='analogia')return analogiaRed73({origen,destino,foco});
  const modelo=inducirRed73(ej);
  return tipo==='induccion'?predecirRed73(modelo,consulta):transferirRed73(modelo,{origen,destino,consulta});
}
writeFileSync('B.jsonl','');
let n=0;
for(const c of casos()){
  const fila={id:id(c),huella:hash(c)};
  try{
    const {estado,valor}=ejecutar(structuredClone(c));
    fila.estado=estado;fila.valor=valor;
    if(typeof estado!=='string'||(typeof valor!=='string'&&valor!==null))fila.error='contrato';
  }catch(e){fila.error=String(e.message).slice(0,140)}
  appendFileSync('B.jsonl',JSON.stringify(fila)+'\n');
  if(++n%100===0)console.log(n);
}
console.log(n,'casos');
