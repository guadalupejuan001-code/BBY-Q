// Generalización local por vecinos de palabras y trigramas.
export function normal15(t){
 return t.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[¿?¡!.]+$/g,'').replace(/\s+/g,' ').trim()
}
export function rasgos(t){
 const f=new Map(),terms=normal15(t).split(' ');let prev='';
 for(let w of terms){
   if(['el','los','las','la','un','una','de','del','a','por','en','cada','los','solo','que','se','al','todos','con','valores','valor','numeros','numero','elementos','elemento','lista','datos','devuelve','calcula','obten','toma','haz','selecciona','saca','busca','extrae','dame','elige','encuentra','filtra','conserva','quedate','reten','todo'].includes(w))continue;
   if(['sumar','multiplicar','calcular','contar','filtrar','eliminar','descartar','ordenar','elevar','duplicar','triplicar','incrementar','quitar','tomar'].includes(w))w=w.slice(0,-1);
   if(w==='conta')w='cuenta';if(w==='invertir')w='invierte';
   if(w.length>5&&w.endsWith('s')&&!['menos','mas','antes','despues','hasta'].includes(w))w=w.slice(0,-1);
   if(['menor','mayor'].includes(prev)&&['menor','mayor'].includes(w))f.set('p'+prev+'_'+w,3);
   prev=w;f.set('w'+w,1.9);
   const s='^'+w+'$';for(let i=0;i+3<=s.length;i++)f.set('g'+s.slice(i,i+3),1)
 }
 return f
}
export function vector15(pesos,frase){
 const vals=[];let norm=0;
 for(const [w,x]of rasgos(frase)){const weight=pesos[w];if(weight){const a=weight*x;norm+=a*a;vals.push([w,a])}else norm+=x*x*9}
 return vals.map(([w,a])=>[w,a/Math.sqrt(norm)])
}
export function predecirOp(model,raw){
 const f=normal15(raw);
 if(!f||f.length>180||/[^\w\sñ-]/u.test(f))return null;
 const nums=f.match(/-?\d+/g)??[];
 if(nums.length>1)return null;
 const text=f.replace(/-?\d+/g,'#'),query=new Map(vector15(model.pesos,text));
 let best=new Map();
 for(const [id,has,weights]of model.centros){
   if(has!==nums.length)continue;
   let s=0;for(const [w,v]of weights)s+=v*(query.get(w)??0);
   if(s>(best.get(id)||0))best.set(id,s)
 }
 const [a,b]=[...best].sort((l,r)=>r[1]-l[1]);
 if(!a||a[1]<0.53||a[1]-(b?.[1]||0)<0.045)return null;
 return nums.length?{op:a[0],k:Number(nums[0])}:{op:a[0]}
}
