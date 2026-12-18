import {normal23} from './intencion23.mjs';
// El modelo recibe exclusivamente texto y el acto anterior. Nunca ve la ficha del ejercicio.
export function rasgos24(q,antes){
 const t=normal23(q).replace(/\b\d+(?:\.\d+)?\b/g,'numero'),w=t.split(' ').slice(0,68),f=new Map();
 const put=(k,v)=>f.set(k,v);
 for(let i=0;i<w.length;i++){
  const x=w[i];
  put('w '+x,1);if(i<2)put('i'+i+' '+x,.77);
  if(i)put('b '+w[i-1]+' '+x,1.02);
  if(x.length>3){
   put('r '+x.slice(0,4),.56);
   for(let j=0;j+3<=x.length;j++)put('t '+x.slice(j,j+3),.29)
  }
 }
 if(antes&&antes!=='inicio'){
  put('a '+antes,.62);put('x '+antes+' '+w[0],.68)
 }
 if(/[?¿]/.test(q))put('?',.81);
 if(q.includes('«')||q.includes('"'))put('cita',.4);
 return f
}
export function vector24(q,antes,indice){
 let total=0,c=0;const v=[];
 for(const [k,x] of rasgos24(q,antes)){
  total+=x*x;if(!Object.hasOwn(indice,k))continue;
  v.push([indice[k],x]);c+=x*x
 }
 return {cobertura:c/(total||1),v:v.map(([i,x])=>[i,x/(Math.sqrt(c)||1)])}
}
export function decidir24(q,antes,b){
 const {v,cobertura}=vector24(q,antes,b.indice),m=b.clases.map(()=>0);
 for(const [i,x]of v)for(const [j,w] of b.pesos[i])m[j]+=x*w/10000;
 const rank=m.map((v,k)=>[v,k]).sort((a,b)=>b[0]-a[0]);
 const [p,j]=rank[0],margen=p-rank[1][0];
 return {acto:b.clases[j],margen,cobertura,seguro:p>.32&&cobertura>.23&&margen>.16}
}
