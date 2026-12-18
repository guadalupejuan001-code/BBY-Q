// Índice invertido de Genesis y clasificador supervisado de intenciones técnicas.
import {cards,codes,titles} from './genesis13.mjs';
export const normal26=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/(\d)([a-z])/g,'$1 $2').replace(/[^a-z0-9%/.,+-]+/g,' ').replace(/\s+/g,' ').trim();
const omite=new Set('el la los las al un una unos unas que cual como me se para por cada hay sin con desde y de del le lo todo todo tienen tiene dos tres cuatro una son una ambos mas pueden puede hace calcula dan deja necesito tengo del a este esta estan cual cuanta cuanto cuantos cuantas resulta dame tres antes despues su tambien cada entre uno todo sobre pero menos durante instante tanto eso ambas otros otro cual total fue valor si hay numero queda quedan caso quiero segundo segundos ms minuto minutos'.split(' '));
function raiz(s){
 return s.length>4?s.replace(/(amientos?|aciones?)$/,'a').replace(/(?:os|as|es|s)$/,'').slice(0,7):s;
}
export function rasgos26(s){
 const w=normal26(s).split(/[^a-z]+/).filter(x=>x.length>1&&!omite.has(x)).map(raiz);
 const f=Object.create(null);
 for(let i=0;i<w.length;i++){
  const t=w[i];f['w'+t]=1;
  if(t.length>=5)f['p'+t.slice(0,4)]=0.55;
  if(i)f['b'+w[i-1]+'_'+t]=0.7;
 }
 return f;
}
function coseno(r){
 const n=Math.sqrt(Object.values(r).reduce((z,v)=>z+v*v,0))||1;
 return Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v/n]));
}
let datos;
export function catalogo26(){
 if(datos)return datos;
 const grupos={},idx=new Map(),ids=Object.keys(codes);
 for(const [clave,c] of Object.entries(cards)){
  const id=clave.split(':')[1];if(Object.hasOwn(codes,id))(grupos[id]??=[]).push(c);
 }
 for(const id of ids){
  const lista=grupos[id]||[cards[codes[id]]];
  const meta=rasgos26(lista.map(c=>[c.domain,c.scope,c.question].filter(Boolean).join(' ')).join(' '));
  for(const [t,n] of Object.entries(rasgos26(titles[id])))meta[t]=2*n;
  for(const [t,n] of Object.entries(coseno(meta))){
   if(!idx.has(t))idx.set(t,[]);
   idx.get(t).push([id,n])
  }
 }
 const extras=ids.filter(i=>/^[OR]\d\d$/.test(i)).length;
 datos={ids,idx,habilidades:ids.length-extras,especialidades:extras};return datos;
}
export function buscar26(q,n=6){
 const {ids,idx}=catalogo26(),r=new Map();
 const dato=String(q).trim().toUpperCase();if(Object.hasOwn(codes,dato))r.set(dato,1e3);
 for(const [k,w] of Object.entries(rasgos26(q))){
  const l=idx.get(k);if(!l)continue;
  const idf=Math.log((ids.length+1)/(l.length+1));
  for(const [id,v] of l)r.set(id,(r.get(id)||0)+v*w*idf)
 }
 return [...r].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([id,peso])=>({id,nombre:titles[id],peso:+peso.toFixed(3)}))
}
export function puntuar26(m,q){
 const f=coseno(rasgos26(q));
 return m.ids.map((id,i)=>{
  const p=m.pesos[i];let valor=0;
  for(const [k,v] of Object.entries(f))valor+=v*(p[k]||0);
  return {id,valor:+valor.toFixed(6)};
 }).sort((a,b)=>b.valor-a.valor)
}
export function ajustar26(ejemplos,pasos){
 const ids=[...new Set(ejemplos.map(v=>v.id))],pesos=ids.map(()=>Object.create(null));
 const filas=ejemplos.map(({id,texto})=>[ids.indexOf(id),coseno(rasgos26(texto))]);
 const curva=[];
 for(let t=0;t<pasos;t++){
  let errores=0;
  for(let i=0;i<filas.length;i++){
   const [y,x]=filas[(i+t*17)%filas.length];
   const p=pesos.map(w=>Object.entries(x).reduce((s,[k,n])=>s+n*(w[k]||0),0));
   let j=y===0?1:0;
   for(let k=0;k<ids.length;k++)if(k!==y&&p[k]>p[j])j=k;
   if(p[y]<=p[j])errores++;
   // Paso de margen multiclase sobre la representación normalizada.
   const eta=Math.min(0.65,Math.max(0,(1-p[y]+p[j])/2));
   if(eta>0)for(const [k,n] of Object.entries(x)){
    pesos[y][k]=(pesos[y][k]||0)+eta*n;
    pesos[j][k]=(pesos[j][k]||0)-eta*n;
   }
  }
  curva.push(errores);
 }
 const limpio=pesos.map(w=>Object.fromEntries(Object.entries(w).filter(([,v])=>Math.abs(v)>.001).map(([k,v])=>[k,+v.toFixed(5)])));
 return {ids,pesos:limpio,curva};
}
