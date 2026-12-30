import {readFile,writeFile} from 'node:fs/promises';
import {examen} from './mundos.mjs';
import {decidir,verificar,caracterizar} from './juez.mjs';
verificar(examen);
const leer=async n=>{
  const r=JSON.parse(await readFile(new URL(n+'.json',import.meta.url),'utf8'));
  if(r.length!==examen.length||r.some((x,i)=>x.id!==examen[i].id||JSON.stringify(x.turnos)!==JSON.stringify(examen[i].turnos)||x.acierto!==decidir(examen[i],x.respuesta)))throw Error('Registro inválido '+n);
  return r;
};
const cuenta=(xs,p)=>xs.filter(p).length;
function resumen(x){
  const ids=[...new Set(x.map(t=>t.familia))];
  const familias=ids.map(id=>x.filter(t=>t.familia===id));
  const variables=x.filter(t=>t.clase==='V');
  const metricas=t=>({total:t.length,aciertos:cuenta(t,e=>e.acierto)});
  const pares=familias.filter(f=>f[0].acierto&&f[1].acierto);
  return {total:metricas(x),variantes:metricas(variables),pares:{total:ids.length,aciertos:pares.length},trios:{total:ids.length,aciertos:cuenta(pares,f=>f[2].acierto)},controles:metricas(x.filter(t=>t.clase!=='V')),insuficiencia:metricas(x.filter(t=>t.clase==='I')),contradiccion:metricas(x.filter(t=>t.clase==='C')),conConfianza:cuenta(x,t=>t.confianza!==null),conConfianzaOriginal:cuenta(x,t=>t.confianzaOriginal!==null)};
}
function analizar(x){
  const errores=x.flatMap((t,i)=>{
    if(t.acierto)return [];
    const alternativa=examen.find(e=>e.familia===t.familia&&e.clase==='V'&&e.id!==t.id&&decidir(e,t.respuesta));
    return [{id:t.id,esperado:t.esperado,respuesta:t.respuesta,motivo:alternativa?'otra_variante':caracterizar(t.respuesta)}];
  });
  return {...resumen(x),porEnlaces:Object.fromEntries([2,3,4,5].map(n=>[n,resumen(x.filter(t=>t.enlaces===n))])),porError:Object.fromEntries([...new Set(errores.map(t=>t.motivo))].sort().map(m=>[m,cuenta(errores,e=>e.motivo===m)])),errores};
}
const a=await leer('A'),b=await leer('B');
const cambio=(x,y)=>x.filter((t,i)=>t.acierto&&!y[i].acierto).map(t=>t.id);
const salida={A:analizar(a),B:analizar(b),mejoran:cambio(b,a),empeoran:cambio(a,b),cambianRespuesta:b.filter((t,i)=>t.respuesta!==a[i].respuesta).map(t=>t.id)};
await writeFile(new URL('comparacion.json',import.meta.url),JSON.stringify(salida,null,2)+'\n');
console.log(JSON.stringify({A:resumen(a),B:resumen(b),mejoran:salida.mejoran,empeoran:salida.empeoran}));
