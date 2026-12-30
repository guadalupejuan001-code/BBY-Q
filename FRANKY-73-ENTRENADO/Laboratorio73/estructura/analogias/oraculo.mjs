// La referencia sólo conoce las ternas finales. Recorre el producto de
// los dos grupos de permutaciones sin usar el generador ni el motor.
const listas=new Map()
function permutaciones(n){
 if(listas.has(n))return listas.get(n)
 const a=Array.from({length:n},(_,i)=>i),ps=[]
 function emitir(k){
  if(k===n){ps.push(a.slice());return}
  for(let i=k;i<n;i++){
   ;[a[i],a[k]]=[a[k],a[i]]
   emitir(k+1)
   ;[a[i],a[k]]=[a[k],a[i]]
  }
 }
 emitir(0)
 listas.set(n,ps)
 return ps
}
function leer(h){
 const nodos=[...new Set(h.flatMap(([x,,y])=>[x,y]))].sort()
 const roles=[...new Set(h.map(t=>t[1]))].sort()
 const arcos=h.map(([x,r,y])=>[nodos.indexOf(x),roles.indexOf(r),nodos.indexOf(y)])
 return {nodos,roles,arcos}
}
export function oraculo({origen,destino,foco}){
 const a=leer(origen),b=leer(destino),n=a.nodos.length,m=a.roles.length
 const salida={entidades:n,roles:m,ensayos:0,biyecciones:0,candidatos:[],estado:'incompatible'}
 if(n!==b.nodos.length||m!==b.roles.length||origen.length!==destino.length)return salida
 const ligados=new Uint8Array(n*n*m)
 for(const [x,r,y] of b.arcos)ligados[(x*m+r)*n+y]=1
 const i=a.nodos.indexOf(foco),imagenes=new Set()
 const p=permutaciones(n),q=permutaciones(m)
 salida.ensayos=p.length*q.length
 for(let j=0;j<p.length;j++){
  const e=p[j]
  traduccion:for(let k=0;k<q.length;k++){
   const f=q[k]
   for(let l=0;l<a.arcos.length;l++){
    const t=a.arcos[l]
    if(!ligados[(e[t[0]]*m+f[t[1]])*n+e[t[2]]])continue traduccion
   }
   imagenes.add(b.nodos[e[i]])
   salida.biyecciones++
  }
 }
 salida.candidatos=[...imagenes].sort()
 salida.estado=imagenes.size>1?'ambiguo':imagenes.size===1?'deducido':'incompatible'
 return salida
}
function testigoValido({origen,destino,foco},{valor,testigo}){
 if(!testigo)return false
 const a=leer(origen),b=leer(destino)
 function biyectiva(ps,u,v){
  return ps.length===u.length&&new Set(ps.map(p=>p[0])).size===u.length&&new Set(ps.map(p=>p[1])).size===v.length&&
   ps.every(([x,y])=>u.includes(x)&&v.includes(y))
 }
 if(!biyectiva(testigo.entidades,a.nodos,b.nodos)||!biyectiva(testigo.relaciones,a.roles,b.roles))return false
 const e=new Map(testigo.entidades),r=new Map(testigo.relaciones)
 return e.get(foco)===valor&&origen.every(([x,p,y])=>destino.some(([z,t,w])=>z===e.get(x)&&w===e.get(y)&&t===r.get(p)))
}
export function diferencia(caso,correcta,r){
 if(r.estado!==correcta.estado)return 'estado'
 if(r.estado==='deducido'&&!testigoValido(caso,r))return 'testigo'
 if(r.estado!=='deducido'&&r.valor!==null)return 'afirmación'
 const xs=r.estado==='deducido'?[r.valor]:r.candidatos??[]
 if(JSON.stringify([...xs].sort())!==JSON.stringify(correcta.candidatos))return 'candidatos'
 return null
}
