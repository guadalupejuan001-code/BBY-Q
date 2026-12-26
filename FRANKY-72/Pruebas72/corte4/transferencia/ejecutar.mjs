import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const [, ,version,ruta]=process.argv;
assert.ok(['A','B'].includes(version));
assert.equal(process.versions.node.split('.')[0],'24');
const url=ruta?pathToFileURL(resolve(ruta)):new URL('../../../codigo37/app/induccion72.mjs',import.meta.url);
const {inducir72,predecir72,transferir72,sugerir72,actualizar72}=await import(url);
const {grupos,dudas}=JSON.parse(readFileSync('datos.json','utf8'));
const salidas=[], preguntas=[];
const error=e=>({error:String(e)});
function crear(caso,modo='correcto'){
  const pares=structuredClone(caso.destino);
  if(modo==='solo')return inducir72(pares);
  const origen=inducir72(structuredClone(modo==='distractor'?caso.distractor:caso.origen));
  return transferir72(origen,pares);
}
function predecir(modelo,x){
  try{return structuredClone(predecir72(modelo,x))??{error:'sin respuesta'};}
  catch(e){return error(e);}
}
for(const caso of grupos)for(const modo of ['correcto','solo','distractor']){
  let modelo,fallo;
  try{modelo=crear(caso,modo);}catch(e){fallo=error(e);}
  for(const [x,y,zona] of caso.pruebas){
    const respuesta=fallo??predecir(modelo,x);
    salidas.push({id:caso.id,tipo:caso.tipo,familia:caso.familia,codigo:caso.codigo,modo,zona,x,y,respuesta});
  }
}
writeFileSync('salidas-'+version+'.jsonl',salidas.map(v=>JSON.stringify(v)).join('\n')+'\n');
for(const caso of dudas){
  const fila={id:caso.id,elegida:null,valida:false,distingue:false,ramas:[]};
  try{
    fila.elegida=sugerir72(crear(caso),caso.candidatos.map(([x])=>x))??null;
    const elegido=caso.candidatos.find(([x])=>x===fila.elegida);
    fila.valida=!!elegido;
    if(elegido){
      fila.distingue=elegido[1]!==elegido[2];
      for(const indice of [1,2]){
        let modelo,fallo;
        try{modelo=actualizar72(crear(caso),fila.elegida,elegido[indice]);}
        catch(e){fallo=error(e);}
        fila.ramas.push({y:elegido[indice],consultas:caso.consultas.map(par=>({
          x:par[0],y:par[indice],respuesta:fallo??predecir(modelo,par[0])
        }))});
      }
    }
  }catch(e){Object.assign(fila,error(e));}
  preguntas.push(fila);
}
writeFileSync('preguntas-'+version+'.json',JSON.stringify(preguntas,null,2)+'\n');
console.log({version,node:process.version,salidas:salidas.length,preguntas:preguntas.length});
