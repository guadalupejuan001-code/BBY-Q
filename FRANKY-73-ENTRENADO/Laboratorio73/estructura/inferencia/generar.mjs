// Datos de desarrollo. El oráculo es un camino construido antes de redactar
// las frases. No depende de los átomos ni de la gramática del lector.
export function filasDe(xs){
 return xs.map((s,i)=>({s,i:1+Math.floor(i/2),j:i%2+1}))
}
export function* historias(semilla=732801,repeticiones=16){
 let x=semilla>>>0
 function entero(n){
  x=(Math.imul(1664525,x)+1013904223)>>>0
  return x%n
 }
 function mezclar(a){
  const b=a.slice()
  for(let i=b.length-1;i>0;i--){
   const j=entero(i+1)
   ;[b[i],b[j]]=[b[j],b[i]]
  }
  return b
 }
 const vocales='aeiou',cons='bcdfglmnrstz'
 const silaba=()=>cons[entero(cons.length)]+vocales[entero(vocales.length)]
 for(let r=0;r<repeticiones;r++)for(const d of [2,3,5,8]){
  const alfabeto=new Set()
  while(alfabeto.size<d*2)alfabeto.add('z'+silaba()+silaba()+'ra')
  const v=[...alfabeto]
  const nombres=Array.from({length:d+3},(_,i)=>'N'+silaba()+i+silaba())
  const reglas=[]
  let previo=v[0]
  for(let i=1;i<d;i++){
   const a='X '+previo+' a Y',b='Y '+v[i]+' a Z'
   const recurso=v[d+i]
   reglas.push('Si '+(entero(2)?a+' y '+b:b+' y '+a)+', entonces X '+recurso+' a Z')
   previo=recurso
  }
  const arista=(i,s=nombres[i],o=nombres[i+1],no='')=>s+' '+no+v[i]+' a '+o
  const hechos=Array.from({length:d-1},(_,i)=>arista(i))
  const primero=nombres[0],ultimo=nombres[d],otro=nombres[d+1],ajeno=nombres[d+2]
  const directa='¿A quién '+previo+' '+primero+'?'
  const inversa='¿Quién '+previo+' a '+ultimo+'?'
  const final=arista(d-1),alternativa=arista(d-1,nombres[d-1],otro)
  const ruido=[arista(0,ajeno,otro),arista(d-1,otro,ajeno)]
  for(const [tipo,q,valor,estado,ultimos] of [
   ['base',directa,ultimo,'hipotesis',[final]],
   ['cambio',directa,otro,'hipotesis',[alternativa]],
   ['inversa',inversa,primero,'hipotesis',[final]],
   ['ausencia',directa,null,'desconocido',[]],
   ['rival',directa,null,'desconocido',[final,alternativa]],
   ['negacion',directa,null,'contradiccion',[final,arista(d-1,nombres[d-1],ultimo,'no ')]]
  ]){
   const prueba=[...reglas,...hechos,...ultimos]
   const filas=filasDe(mezclar([...prueba,...ruido]))
   yield {id:[r,d,tipo].join('-'),tipo,d,q,filas,valor,estado,prueba}
  }
 }
}
