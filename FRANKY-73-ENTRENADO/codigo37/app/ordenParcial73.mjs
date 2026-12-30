// Matriz de alcance de un orden estricto. La posición del bit identifica
// el vértice. Los nombres y el orden de las declaraciones son irrelevantes.
export function cerrarOrden73(adyacencia,destino=new Uint32Array(adyacencia.length)){
 const n=adyacencia.length
 if(n<1||n>30||destino.length!==n)throw Error('El orden admite de 1 a 30 vértices.')
 const limite=1<<n
 for(let i=0;i<n;i++){
  const x=adyacencia[i]
  if(!Number.isInteger(x)||x<0||x>=limite)throw Error('Arista fuera del dominio.')
  destino[i]=x
 }
 for(let k=0;k<n;k++){
  const v=destino[k],bit=1<<k
  if(!v)continue
  for(let i=0;i<n;i++)if(destino[i]&bit)destino[i]|=v
 }
 for(let i=0;i<n;i++)if(destino[i]&(1<<i))return null
 return destino
}
// -1 significa que a precede a b, 1 lo inverso. El cero expresa que
// el relato permite ambos órdenes. null indica un ciclo en las premisas.
export function compararOrden73(cierre,a,b){
 if(!cierre)return null
 if(a===b||a<0||b<0||a>=cierre.length||b>=cierre.length||!Number.isInteger(a)||!Number.isInteger(b))throw Error('Par inválido.')
 return cierre[a]&(1<<b)?-1:cierre[b]&(1<<a)?1:0
}
export function extremosOrden73(ids,aristas,candidatos,primero){
 const pos=new Map(ids.map((id,i)=>[id,i]))
 const a=new Uint32Array(ids.length)
 for(const [u,v] of aristas){
  if(!pos.has(u)||!pos.has(v))throw Error('Falta un vértice del orden.')
  a[pos.get(u)]|=1<<pos.get(v)
 }
 const r=cerrarOrden73(a)
 if(!r)return []
 const sentido=primero?1:-1
 return candidatos.filter(u=>candidatos.every(v=>u===v||compararOrden73(r,pos.get(u),pos.get(v))!==sentido))
}
