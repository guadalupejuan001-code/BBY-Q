import {idioma29} from './idioma29.mjs';
export const temas36=['archivo','energia','conexion','equipo','rendimiento','modelo'];
export const normal36=t=>idioma29(t).replace(/\b(?:xd+|jaj+a+)\b/g,' ').replace(/\s+/g,' ').trim();
const vacias=new Set('de del la los las una unas un unos por para desde durante cada dia dias semana semanas mes meses travesia viaje mis nos con mi sus este que tal cual entre ser ver como tengo necesito hacer quisiera me quiero saber tanto hace esta debe interesa calcular sea barco taller equipo quiero deseo puedo estudiar medir proyecto idea seria tiempo falta podemos alguna quiero comprobar todo lograr esto cuando'.split(' '));
function extraer(t){
 const base=normal36(t).match(/[a-z]+/g)??[];
 const f=new Map();
 const poner=(s,w)=>f.set(s,Math.max(f.get(s)||0,w));
 for(const p of base){
  if(vacias.has(p)||p.length<3)continue;
  const k=p.length>4?p.replace(/(?:es|s)$/,''):p;
  poner('w'+k,1);
  if(k.length>=5)poner('r'+k.slice(0,5),.76);
  for(let j=0;j+4<=k.length;j++)poner('g'+k.slice(j,j+4),.34)
 }
 return f
}
function unitario(map){
 const norma=Math.hypot(...map.values())||1;
 return [...map].map(([s,w])=>[s,w/norma])
}
const dot=(xs,ys)=>xs.reduce((n,[k,w])=>n+w*(ys.get(k)||0),0);
export function entrenar36(base){
 const casos=temas36.flatMap(k=>base[k].map(q=>[k,extraer(q)]));
 const df=new Map();
 for(const [,v] of casos)for(const k of v.keys())df.set(k,(df.get(k)||0)+1);
 const idf=Object.fromEntries([...df].map(([k,n])=>[k,+(1+Math.log((casos.length+1)/(1+n))).toFixed(6)]));
 const peso=v=>unitario(new Map([...v].map(([k,w])=>[k,w*idf[k]])));
 const centroides=Object.fromEntries(temas36.map(k=>[k,new Map()]));
 const ejemplos=casos.map(([t,v])=>{
  const xs=peso(v);
  for(const [k,w]of xs)centroides[t].set(k,(centroides[t].get(k)||0)+w);
  return [t,xs]
 });
 return {idf,centros:temas36.map(k=>[k,unitario(centroides[k])]),ejemplos}
}
export function clasificar36(modelo,texto,memoria=[],limites={min:.205,margen:.049}){
 const v=extraer(texto),q=new Map(unitario(new Map([...v].map(([k,w])=>[k,w*(modelo.idf[k]??4.8)]))));
 const rank=Object.fromEntries(modelo.centros.map(([t,xs])=>[t,{tema:t,centro:dot(xs,q),vecino:0}]));
 for(const [t,xs] of modelo.ejemplos)rank[t].vecino=Math.max(rank[t].vecino,dot(xs,q));
 // Una corrección local se compara por semejanza. Al borrar su idea desaparece su efecto.
 const ejemplos=memoria.map(m=>({tema:m.tema,valor:dot(unitario(extraer(m.texto)),new Map(unitario(v)))})).sort((a,b)=>b.valor-a.valor);
 const a=ejemplos[0],conflicto=a&&ejemplos.some(x=>x.tema!==a.tema&&a.valor-x.valor<.1);
 const puntuaciones=Object.values(rank).map(t=>({tema:t.tema,valor:+(.4*t.centro+.6*t.vecino).toFixed(4)})).sort((a,b)=>b.valor-a.valor);
 const [uno,dos]=puntuaciones;
 if(a?.valor>=.68)return {tema:conflicto?'abierta':a.tema,origen:conflicto?'correcciones incompatibles':'corrección local',puntuaciones};
 const claro=uno.valor>=limites.min&&uno.valor-dos.valor>=limites.margen;
 return {tema:claro?uno.tema:'abierta',origen:claro?'ejemplos de práctica':'faltan datos',puntuaciones}
}
