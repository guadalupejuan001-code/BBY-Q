import { readFileSync, writeFileSync } from 'node:fs';
import { inducir72, predecir72, transferir72, sugerir72, actualizar72 } from '../../../codigo37/app/induccion72.mjs';
const {grupos,dilemas}=JSON.parse(readFileSync('datos.json','utf8'));
const guardar=(archivo,dato)=>writeFileSync(archivo,JSON.stringify(dato,null,2)+'\n');
const contar=(filas,p)=>filas.filter(p).length;
const errores=[];
function ejecutar(donde,fn){
  try{return fn()}catch(e){errores.push({donde,error:String(e)});return null}
}
const entrenar=pares=>inducir72(structuredClone(pares));
function consultar(m,x,ubicacion){
  return m==null?null:ejecutar(ubicacion,()=>structuredClone(predecir72(m,x)));
}
function puntuar(p,y){
  const responde=Number.isFinite(p?.valor), acierto=responde&&p.valor===y;
  const confianza=responde&&Number.isFinite(p?.confianza)&&p.confianza>=0&&p.confianza<=1?p.confianza:null;
  return {responde,acierto,confianza,alta:confianza!==null&&confianza>=0.8};
}
function metricas(filas){
  const consultas=filas.length, contestadas=contar(filas,r=>r.responde), exactas=contar(filas,r=>r.acierto);
  const seguras=contar(filas,r=>r.alta), fallosSeguros=contar(filas,r=>r.alta&&!r.acierto);
  const conP=filas.filter(r=>r.confianza!==null);
  const tasa=(n,d)=>d?n/d:null;
  const tramos=[[0,.5],[.5,.8],[.8,1]].map(([desde,hasta])=>{
    const l=conP.filter(r=>r.confianza>=desde&&(r.confianza<hasta||hasta===1));
    return {desde,hasta,n:l.length,exactas:contar(l,r=>r.acierto),media:tasa(l.reduce((s,r)=>s+r.confianza,0),l.length)};
  });
  return {consultas,contestadas,exactas,seguras,fallosSeguros,abstenciones:consultas-contestadas,
     exactitud:tasa(exactas,consultas),cobertura:tasa(contestadas,consultas),precision:tasa(exactas,contestadas),
     conConfianza:conP.length,brier:tasa(conP.reduce((s,r)=>s+(r.confianza-Number(r.acierto))**2,0),conP.length),tramos};
}
const condiciones=['solo','correcta','distractora'];
const registros=[];
for(const [i,g] of grupos.entries()){
  for(let j=0;j<3;j++){
    const condicion=condiciones[(i+j)%3];
    const paso=g.id+'/'+condicion;
    const m=ejecutar(paso,()=>condicion==='solo'?entrenar(g.destino):
        transferir72(entrenar(g[condicion]),structuredClone(g.destino)));
    for(const tramo of ['interior','exterior'])for(const [x,y] of g[tramo]){
      const salida=consultar(m,x,paso+'/'+x);
      registros.push({id:g.id,condicion,tramo,x,y,salida,...puntuar(salida,y)});
    }
  }
}
guardar('predicciones.json',registros);
function panel(gs,tramo){
  const ids=new Set(gs.map(g=>g.id));
  const filas=registros.filter(r=>ids.has(r.id)&&(!tramo||tramo===r.tramo));
  const brazos={},comparaciones={};
  const porGrupo={};
  for(const c of condiciones){
    const l=filas.filter(r=>r.condicion===c);
    porGrupo[c]=gs.map(g=>contar(l,r=>r.id===g.id&&r.acierto));
    brazos[c]={...metricas(l),grupos:gs.length,completos:contar(porGrupo[c],n=>n===(tramo?4:8))};
  }
  for(const c of ['solo','distractora']){
    const delta=porGrupo.correcta.map((n,i)=>n-porGrupo[c][i]);
    comparaciones[c]={gana:contar(delta,d=>d>0),empata:contar(delta,d=>d===0),pierde:contar(delta,d=>d<0),
      diferenciaExactas:brazos.correcta.exactas-brazos[c].exactas,
      diferenciaCompletos:brazos.correcta.completos-brazos[c].completos};
  }
  return {brazos,comparaciones};
}
const paneles={total:panel(grupos),interior:panel(grupos,'interior'),exterior:panel(grupos,'exterior')};
for(const campo of ['tipo','familia','codigo','n','id']) for(const v of new Set(grupos.map(g=>g[campo]))){
  const gs=grupos.filter(g=>g[campo]===v);
  paneles[campo+'='+v]=panel(gs);
}
const activas=[];
for(const d of dilemas){
  const {id,base,opciones,clave,prueba,verdad,respuestas}=d;
  const sugerida=ejecutar(id+'/sugerencia',()=>sugerir72(entrenar(base),[...opciones]));
  const valida=opciones.includes(sugerida), distingue=sugerida===clave;
  const lejos=opciones.map(t=>Math.min(...base.map(([x])=>Math.abs(t-x))));
  const distante=opciones[lejos.indexOf(Math.max(...lejos))];
  const antes=consultar(ejecutar(id+'/base',()=>entrenar(base)),prueba,id+'/antes');
  const ramas=[];
  for(const escenario of ['antes','elegida','forzada']){
    for(let mundo=0;mundo<2;mundo++){
      const paso=id+'/'+escenario+'/'+mundo;
      const x=escenario==='forzada'?clave:escenario==='elegida'&&valida?sugerida:null;
      const observado=x==null?null:respuestas[mundo][opciones.indexOf(x)];
      const m=x==null?null:ejecutar(paso,()=>actualizar72(entrenar(base),x,observado));
      const salida=x==null?antes:consultar(m,prueba,paso+'/pred');
      const y=verdad[mundo];
      ramas.push({id,escenario,mundo,x,observado,prueba,y,salida,...puntuar(salida,y)});
    }
  }
  activas.push({id,opciones,clave,sugerida,valida,distingue,distante,ramas});
}
guardar('observaciones.json',activas);
const activa={dilemas:activas.length,validas:contar(activas,d=>d.valida),distingue:contar(activas,d=>d.distingue),
  referenciaDistancia:contar(activas,d=>d.distante===d.clave),esperadasUniforme:activas.length/4};
for(const e of ['antes','elegida','forzada']){
 const casos=activas.flatMap(d=>d.ramas.filter(r=>r.escenario===e));
 const ambas=d=>d.ramas.filter(r=>r.escenario===e).every(r=>r.acierto);
 activa[e]={...metricas(casos),ambosMundos:contar(activas,ambas)};
 if(e==='elegida'){
   activa.resueltas=contar(activas,d=>d.distingue&&ambas(d));
   activa.trasDistinguir=metricas(activas.filter(d=>d.distingue).flatMap(d=>d.ramas.filter(r=>r.escenario===e)));
 }
}
guardar('fallos.json',{errores,transferencia:registros.filter(r=>!r.acierto),
    sugerencia:activas.filter(d=>!d.distingue).map(({ramas,...r})=>r),
    observacion:activas.flatMap(d=>d.ramas.filter(r=>!r.acierto))});
guardar('resultados.json',{paneles,activa,errores});
console.log(JSON.stringify({total:paneles.total,activa,errores:errores.length},null,2));
