import {readFileSync as leer,writeFileSync as escribir} from 'node:fs';
import {createHash} from 'node:crypto';
const huella=f=>createHash('sha256').update(leer(f)).digest('hex');
for(const linea of leer('SELLO.sha256','utf8').trim().split('\n')){
 const [h,f]=linea.split('  ');if(h!==huella(f))throw Error(f+' ha cambiado');
}
const {mundos,sondas,nOrigen,nDestino}=JSON.parse(leer('oraculos.json'));
const {inducir72,transferir72,predecir72,sugerir72,actualizar72}=await import('../../../codigo37/app/induccion72.mjs');
const errores=[], registros=[], activos=[], grupos={};
const llamar=(fn,...args)=>{try{return fn(...args)}catch(e){errores.push([fn.name,e.message]);return null}};
function pronosticos(modelo,consultas){
 return consultas.map(([x,y])=>{
  const p=modelo&&llamar(predecir72,modelo,x);
  const v=Number.isFinite(p?.valor)?p.valor:null;
  return [x,y,v,p?.estado??null,p?.confianza??null,p?.pregunta??null];
 });
}
function contar(clave,P,permite=true){
 const g=grupos[clave]??={grupos:0,completos:0,total:0,evaluables:0,emitidas:0,aciertos:0,altas:0,erroresAltos:0,preguntas:0};
 g.grupos++;if(permite&&P.every(([,y,v])=>y===v))g.completos++;
 for(const [,y,v,,c,p] of P){
  g.total++;g.preguntas+=Number(!!p);
  if(v!==null){g.emitidas++;if(c>=0.8)g.altas++}
  if(!permite)continue;
  g.evaluables++;
  if(y===v)g.aciertos++;else if(v!==null&&c>=0.8)g.erroresAltos++;
 }
}
const estados={},pares={};
for(const M of mundos){
 const modelos={};
 for(const brazo of ['origen','distractor'])for(const n of nOrigen)modelos[brazo+n]=llamar(inducir72,structuredClone(M[brazo].slice(0,n)));
 for(const k of nDestino){
  const anclas=M.destino.slice(0,k), solo=pronosticos(llamar(inducir72,structuredClone(anclas)),M.consultas);
  for(const n of nOrigen){
   const r={id:M.id,n,k,solo};
   for(const brazo of ['origen','distractor']){
    const modelo=llamar(transferir72,structuredClone(modelos[brazo+n]),structuredClone(anclas));
    const estado=modelo?.transferencia??'sin estado';r[brazo]=pronosticos(modelo,M.consultas);r[brazo+'Estado']=estado;
    const clave=[M.bloque,brazo,k,estado].join('/');estados[clave]=(estados[clave]??0)+1;
   }
   registros.push(r);
   for(const brazo of ['origen','distractor','solo']){
    for(const grupo of ['global',M.bloque,M.bloque+'/'+n+'/'+k,'familia/'+M.familia,'replica/'+M.replica])contar(grupo+'/'+brazo,r[brazo]);
   }
   for(const control of ['solo','distractor'])for(const grupo of ['global',M.bloque,M.bloque+'/'+n+'/'+k]){
    const z=pares[grupo+'/'+control]??={gana:0,pierde:0,empata:0};
    r.origen.forEach(([,y,v],i)=>{const d=Number(y===v)-Number(y===r[control][i][2]);z[d>0?'gana':d<0?'pierde':'empata']++});
   }
  }
 }
}
let validas=0,informativas=0;
for(const S of sondas){
 const modelo=llamar(inducir72,structuredClone(S.datos));
 const propuesta=llamar(sugerir72,structuredClone(modelo),[...S.candidatos]);
 const h=S.candidatos.indexOf(propuesta), discrimina=i=>i>=0&&S.alternativas[0].sondeos[i][1]!==S.alternativas[1].sondeos[i][1];
 const ideal=S.candidatos.findIndex((_,i)=>discrimina(i));
 validas+=Number(h>=0);informativas+=Number(discrimina(h));
 const r={id:S.id,propuesta,ideal:S.candidatos[ideal],alternativas:[]};
 for(const A of S.alternativas){
  const antes=pronosticos(structuredClone(modelo),A.consultas), item={antes};
  contar('indagar/antes',antes,false);
  for(const [brazo,i] of [['sugerida',h],['ideal',ideal]]){
   const nuevo=i<0?null:llamar(actualizar72,structuredClone(modelo),...A.sondeos[i],{corregir:false});
   const P=i<0?antes:pronosticos(nuevo,A.consultas);
   item[brazo]=P;contar('indagar/'+brazo,P,discrimina(i));
   contar('indagar/'+brazo+'/'+(discrimina(i)?'resuelta':'abierta'),P,discrimina(i));
  }
  r.alternativas.push(item);
 }
 activos.push(r);
}
escribir('salidas.json',JSON.stringify({registros,activos,errores})+'\n');
escribir('resultados.json',JSON.stringify({sello:huella('SELLO.sha256'),salidas:huella('salidas.json'),errores:errores.length,casos:registros.length,sondas:sondas.length,validas,informativas,grupos,estados,pares},null,2)+'\n');
console.log('Casos',registros.length,'sondas',sondas.length,'errores',errores.length);
