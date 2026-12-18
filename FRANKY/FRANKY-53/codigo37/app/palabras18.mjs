export function limpiar18(s){
 return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!.,]/g,' ').trim().replace(/\s+/g,' ');
}
const neutras=new Set('el los las de del la me puedes por favor dame quiero quiero saber necesito como que es cual un una calcular calcula devuelve obten para campo encuentra saca busca quiero escribe funcion haga hacer conocer usando con datos sobre valores valor halla evalua'.split(' '));
function rasgos18(s){
 const terms=limpiar18(s).split(' ').filter(w=>w&&!neutras.has(w));
 const m=new Map();
 for(const [i,w]of terms.entries()){
  m.set('w'+w,2.6);
  if(i)m.set('b'+terms[i-1]+'_'+w,1.8);
  const a='^'+w+'$';for(let j=0;j+3<=a.length;j++)m.set('g'+a.slice(j,j+3),1);
 }
 return m;
}
function vector18(x,idf){
 const vals=[];let n=0;
 for(const [w,f] of rasgos18(x)){const k=(idf[w]??4)*f;vals.push([w,k]);n+=k*k}
 return vals.map(([w,k])=>[w,Number((k/Math.sqrt(n)).toFixed(7))]);
}
export function aprenderFrases18(rows){
 const counts=new Map();
 for(const [,text]of rows)for(const f of rasgos18(text).keys())counts.set(f,(counts.get(f)||0)+1);
 const idf=Object.fromEntries([...counts].map(([k,v])=>[k,Number((Math.log((1+rows.length)/(1+v))+1).toFixed(6))]));
 return {idf,ejemplos:rows.map(([op,x])=>[op,vector18(x,idf)])};
}
export function predecir18(model,texto){
 if(/\b(no|excepto|nunca|salvo|menos de|pero|omite|ignora|excluye)\b/.test(limpiar18(texto)))return null;
 const v=new Map(vector18(texto,model.idf)),p=new Map();
 for(const [id,x]of model.ejemplos){
  const s=x.reduce((n,[w,k])=>n+k*(v.get(w)||0),0);
  if(s>(p.get(id)??0))p.set(id,s)
 }
 const [a,b]=[...p].sort((x,y)=>y[1]-x[1]);
 if(!a||a[1]<.53||a[1]-(b?.[1]??0)<.068)return null;
 return a[0];
}
