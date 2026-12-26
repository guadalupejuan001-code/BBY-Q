import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {crearSemantica72} from '../../../codigo37/app/semantica72.mjs';
process.chdir(import.meta.dirname);
assert.equal(process.versions.node.split('.')[0],'24');
for(const linea of readFileSync('SELLO.sha256','utf8').trim().split('\n')){
  const [suma,archivo]=linea.split('  ');
  assert.equal(createHash('sha256').update(readFileSync(archivo)).digest('hex'),suma,archivo);
}
const casos=readFileSync('casos.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s));
const definidos=new Set(['afirmado','refutado','conocido']);
const filas=casos.map(c=>{
  let respuesta=null,error=null;
  try {
    const g=crearSemantica72();
    for(const h of c.hechos) g.hecho(...h);
    respuesta=g.consulta(...c.pregunta)??null;
  }catch(e){error=String(e)}
  const acierto=respuesta?.estado===c.esperado.estado && respuesta.valor===c.esperado.valor;
  const alta=Number.isFinite(respuesta?.confianza)&&respuesta.confianza>=0.8;
  return {...c,respuesta,error,acierto,alta};
});
const guardar=(nombre,datos)=>writeFileSync(nombre+'.jsonl',datos.map(x=>JSON.stringify(x)+'\n').join(''));
guardar('resultados',filas);
guardar('fallos',filas.filter(f=>!f.acierto));
const contar=(fs,fn)=>fs.filter(fn).length;
const dividir=(a,b)=>b?a/b:null;
const agrupar=(fs,clave,funcion)=>Object.fromEntries(Object.entries(Object.groupBy(fs,clave)).map(([k,xs])=>[k,funcion(xs)]));
function matriz(fs,objetivo){
  let VP=0,FP=0,VN=0,FN=0;
  for(const {esperado,respuesta} of fs){
    if(esperado.estado===objetivo){
      if(respuesta?.estado===objetivo) VP++; else FN++;
    }else if(respuesta?.estado===objetivo) FP++; else VN++;
  }
  return {VP,FP,VN,FN,precision:dividir(VP,VP+FP),recobrado:dividir(VP,VP+FN),tasaFP:dividir(FP,FP+VN)};
}
function resumen(fs){
  const n=fs.length,aciertos=contar(fs,x=>x.acierto),altas=contar(fs,x=>x.alta);
  const fallosAltos=contar(fs,x=>x.alta&&!x.acierto);
  const resolubles=fs.filter(x=>definidos.has(x.esperado.estado));
  const intentos=contar(resolubles,x=>definidos.has(x.respuesta?.estado));
  const aciertosResolubles=contar(resolubles,x=>x.acierto);
  const indeterminadas=fs.filter(x=>!definidos.has(x.esperado.estado));
  const pares=Object.values(Object.groupBy(fs,x=>x.par)).filter(xs=>xs.length===2);
  return {n,aciertos,exactitud:dividir(aciertos,n),excepciones:contar(fs,x=>x.error!==null),
    sinConfianza:contar(fs,x=>!Number.isFinite(x.respuesta?.confianza)),
    altas,fallosAltos,errorEntreAltas:dividir(fallosAltos,altas),fallosAltosSobreTotal:dividir(fallosAltos,n),
    resolubles:resolubles.length,intentos,cobertura:dividir(intentos,resolubles.length),
    aciertosResolubles,exactitudAlIntentar:dividir(aciertosResolubles,intentos),
    indeterminadas:indeterminadas.length,respuestasTajantes:contar(indeterminadas,x=>definidos.has(x.respuesta?.estado)),
    pares:pares.length,paresCorrectos:contar(pares,xs=>xs.every(x=>x.acierto)),
    contradiccion:matriz(fs,'contradiccion'),afirmado:matriz(fs,'afirmado'),ambiguo:matriz(fs,'ambiguo'),
    confusion:agrupar(fs,x=>x.esperado.estado,xs=>agrupar(xs,x=>x.respuesta?.estado??'sin_respuesta',ys=>ys.length))};
}
const bloques=agrupar(filas,x=>x.bloque,fs=>({
  total:resumen(fs),
  pruebas:agrupar(fs,x=>x.prueba,resumen),
  conflictosPorTipo:agrupar(fs.filter(x=>x.prueba==='contradiccion'),x=>x.nivel,resumen),
  familias:agrupar(fs,x=>x.familia,resumen)
}));
const informe={node:process.version,global:resumen(filas),pruebas:agrupar(filas,x=>x.prueba,resumen),bloques};
writeFileSync('metricas.json',JSON.stringify(informe,null,2)+'\n');
console.log(informe.global);
for(const [b,s] of Object.entries(bloques)){
  console.log(b,s.total);
  for(const [p,d] of Object.entries(s.pruebas)) console.log(p,d.aciertos,d.n,d[p==='contradiccion'?p:p==='ambiguedad'?'ambiguo':'afirmado']);
  console.table(Object.fromEntries(Object.entries(s.familias).map(([f,d])=>[f,{aciertos:d.aciertos,n:d.n,fallosAltos:d.fallosAltos}])));
}
