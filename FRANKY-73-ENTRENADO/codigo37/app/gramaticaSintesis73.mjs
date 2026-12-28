// Los únicos símbolos posibles proceden del intérprete local. Los parámetros
// estadísticos cambian el orden de búsqueda, nunca el resultado de una operación.
export const binarias73=['suma','resta','producto','menor','mayor','distancia','cociente','resto']
export const unarias73=['negativo','modulo','cuadrado','doble']
export const simetricas73=new Set(['suma','producto','menor','mayor','distancia'])
const simbolos=[...binarias73,...unarias73]
const memo=new Map()

// Cada rama consume una o dos columnas. Se requieren todas las columnas,
// pero una misma columna puede aparecer en ambas ramas. Una familia contiene
// todas las permutaciones de argumentos de la misma composición de operadores.
export function familias73(n){
 if(memo.has(n))return memo.get(n)
 const ramas=[],grupos=new Map()
 for(let i=0;i<n;i++)for(const op of simbolos){
  if(unarias73.includes(op))ramas.push({p:[op,i],mask:1<<i})
  else for(let j=0;j<n;j++){
   if(i===j||i>j&&simetricas73.has(op))continue
   ramas.push({p:[op,i,j],mask:(1<<i)|(1<<j)})
  }
 }
 for(const raiz of binarias73)for(let i=0;i<ramas.length;i++){
  const a=ramas[i]
  const sim=simetricas73.has(raiz)
  for(let j=sim?i:0;j<ramas.length;j++){
   const b=ramas[j]
   if((a.mask|b.mask)!==(1<<n)-1)continue
   let izq=a.p[0],der=b.p[0]
   if(sim&&izq>der)[izq,der]=[der,izq]
   const id=raiz+' '+izq+' '+der
   if(!grupos.has(id))grupos.set(id,{raiz,izq,der,programas:[]})
   grupos.get(id).programas.push([raiz,a.p,b.p])
  }
 }
 const resultado=[...grupos.values()]
 memo.set(n,resultado)
 return resultado
}

// Estadísticos suficientes de una gramática probabilística. Un ejercicio
// aporta en total un voto, repartido entre sus explicaciones compatibles.
// Las ramas con raíz simétrica comparten distribución para evitar asociar
// el orden lexicográfico de los hijos con una preferencia aprendida.
export function iniciarPesos73(){
 const fila=ops=>Object.fromEntries(ops.map(op=>[op,0]))
 return {raiz:fila(binarias73),ramas:Object.fromEntries(
  binarias73.map(op=>[op,[fila(simbolos),fila(simbolos)]]))}
}
export function aprenderPesos73(pesos,compatibles){
 for(const {raiz,izq,der} of compatibles){
  const w=1/compatibles.length
  pesos.raiz[raiz]+=w
  const [a,b]=pesos.ramas[raiz]
  if(simetricas73.has(raiz)){
   a[izq]+=w/2;a[der]+=w/2
   b[izq]+=w/2;b[der]+=w/2
  }else{
   a[izq]+=w;b[der]+=w
  }
 }
}
const probabilidad=(fila,op)=>(fila[op]+1)/Object.values(fila).reduce((s,x)=>s+x+1,0)
function prioridad(pesos,familia){
 if(!pesos)return 0
 const {raiz,izq,der,programas}=familia
 const [a,b]=pesos.ramas[raiz]
 const ordenes=Number(izq!==der&&simetricas73.has(raiz))+1
 return probabilidad(pesos.raiz,raiz)*probabilidad(a,izq)*probabilidad(b,der)*ordenes/programas.length
}

// La misma mezcla determinista desempata prioridades y proporciona un
// control sin preferencias. Las permutaciones de cada familia entran juntas.
export function ordenar73(n,pesos,limite){
 const grupos=familias73(n).map(g=>({g,p:prioridad(pesos,g)}))
 let s=732173+n
 for(let i=grupos.length-1;i>0;i--){
  s=(Math.imul(s,1664525)+1013904223)>>>0
  const j=Math.floor((i+1)*s/4294967296)
  ;[grupos[i],grupos[j]]=[grupos[j],grupos[i]]
 }
 grupos.sort((a,b)=>b.p-a.p)
 const planes=[]
 for(const {g} of grupos){
  if(planes.length+g.programas.length<=limite)planes.push(...g.programas)
  if(planes.length===limite)break
 }
 return planes
}
