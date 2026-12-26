export function normal27(q){
 return q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!,.:;/()]+/g,' ').replace(/\b(?:bro|oye|xd+|porfa|por favor|pz|pues|jaja+)\b/g,' ').replace(/\b(?:q|k)\b/g,'que').replace(/\s+/g,' ').trim()
}
function rasgos(q){
 const t=normal27(q).replace(/\b\d+\b/g,'numero').split(' '),f=new Map();
 const pon=(k,v)=>f.set(k,(f.get(k)||0)+v);
 for(let i=0;i<t.length;i++){
  const w=t[i];if(i)pon(t[i-1]+'_'+w,0.8);
  if(w.length<2)continue;
  pon('='+w,1);
  if(w.length>=4){pon('^'+w.slice(0,4),.74);for(let j=0;j<=w.length-3;j++)pon('~'+w.slice(j,j+3),.35)}
 }
 return f
}
function vector(m,q){
 const pares=[];let norm=0;
 for(const [k,v]of rasgos(q)){const i=m.indice[k];if(Number.isInteger(i)){const a=v*m.pesos[i];pares.push([i,a]);norm+=a*a}}
 return pares.map(([i,v])=>[i,v/Math.sqrt(norm)])
}
function predecir(m,v){
 const s=m.W.map(w=>v.reduce((z,[j,a])=>z+w[j]*a,0)),orden=m.clases.map((k,i)=>i).sort((i,j)=>s[j]-s[i]);
 return {id:orden[0],clase:m.clases[orden[0]],margen:s[orden[0]]-s[orden[1]],puntos:s[orden[0]]}
}
export function intencion27(m,q){return predecir(m,vector(m,q))}
export function entrenar27(datos){
 const clases=Object.keys(datos),filas=Object.values(datos).flatMap((arr,id)=>arr.map(q=>({q,id})));
 const df=new Map();
 for(const {q} of filas)for(const k of rasgos(q).keys())df.set(k,(df.get(k)||0)+1);
 const indice=Object.fromEntries([...df.keys()].map((k,i)=>[k,i])),pesos=[...df.values()].map(n=>1+Math.log((filas.length+1)/(n+1)));
 const m={clases,indice,pesos,W:clases.map(()=>pesos.map(()=>0))},historia=[];
 const X=filas.map(r=>({...r,v:vector(m,r.q)}));
 for(let paso=0;paso<10;paso++){
  let errores=0;
  for(let i=0;i<X.length;i++){
   const {v,id}=X[(i*47+paso*13)%X.length],p=predecir(m,v);
   if(p.id!==id)errores++;
   if(p.id!==id||p.margen<.45){
    let rival=p.id;
    if(id===rival)rival=m.W.map((w,j)=>[j,j===id?-Infinity:v.reduce((s,[k,a])=>s+w[k]*a,0)]).sort((a,b)=>b[1]-a[1])[0][0];
    for(const [k,a]of v){m.W[id][k]+=a;m.W[rival][k]-=a}
   }
  }
  historia.push(errores)
 }
 m.W=m.W.map(w=>w.map(v=>+v.toFixed(6)));m.pesos=m.pesos.map(v=>+v.toFixed(6));
 return {m,resumen:{ejemplos:X.length,clases,rasgos:pesos.length,erroresAntesDeCorregir:historia,aciertosAjuste:X.filter(({q,id})=>intencion27(m,q).id===id).length}}
}
