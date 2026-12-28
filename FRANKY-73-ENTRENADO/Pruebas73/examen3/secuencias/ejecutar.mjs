import {readFileSync,writeFileSync} from 'node:fs';
import {inducirSecuencia73,resolverSecuencia73} from '../../../codigo37/app/secuencias73.mjs';
if(process.argv[2]!=='B')throw Error('Uso node ejecutar.mjs B');
const carga=f=>JSON.parse(readFileSync(f+'.json','utf8'));
const salida=[];
for(const {id,inicial,pruebas} of [...carga('entradas'),...carga('controles')]){
 let m,excepcion;
 try{m=inducirSecuencia73(structuredClone(inicial))}catch(e){excepcion=e.name??'Error'}
 const respuestas=pruebas.map(x=>{
  if(excepcion)return {error:'inducción '+excepcion};
  try{
   const r=resolverSecuencia73(m,x);
   if(!r||(r.valor!==null&&typeof r.valor!=='string'))return {error:'formato'};
   return {estado:r.estado,valor:r.valor,confianza:r.confianza??null};
  }catch(e){return {error:'consulta '+(e.name??'Error')}}
 });
 salida.push({id,respuestas});
}
writeFileSync('B.json',JSON.stringify(salida,null,2)+'\n');
