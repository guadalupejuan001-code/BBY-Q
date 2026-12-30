// Estados de grafos dirigidos con relaciones reutilizables. Ninguna
// mutación se usa como etiqueta de verdad, pues puede preservar simetrías.
const familias=['ciclo','estrella','pares','arbol','malla','bucles','camino','bipartito','aleatorio','paralelas','componentes','reflejo']
const cambios=['renombrar','renombrar','renombrar','renombrar','invertir','rol','tamano','cruce','independiente','bucle']
export const tamano=2048
function generador(seed){
 let x=seed||1
 function azar(n){
  x^=x<<13;x^=x>>>17;x^=x<<5
  return Math.floor((x>>>0)*n/4294967296)
 }
 function mezclar(a){
  for(let i=a.length-1;i>0;i--){
   const j=azar(i+1);[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 return {azar,mezclar,permutar:n=>mezclar(Array.from({length:n},(_,i)=>i))}
}
const sinRepetir=xs=>[...new Map(xs.map(h=>[h.join(),h])).values()]
function escena(f,n,m,{azar,permutar}){
 const xs=[]
 function insertar(a,b,r=azar(m)){xs.push([a,r,b])}
 const corte=1+azar(n-1)
 for(let i=0;i<n;i++){
  const j=(i+1)%n
  switch(f){
   case 'ciclo': insertar(i,j,i%m);break
   case 'estrella': if(i)insertar(0,i,i%m);break
   case 'pares': insertar(i,i%2?i-1:j,i%m);break
   case 'arbol': if(i)insertar(azar(i),i);break
   case 'malla': for(let k=0;k<n;k++)if(k===j||azar(3)===0)insertar(i,k);break
   case 'bucles': insertar(i,i,i%m);if(azar(4)===0)insertar(i,j);break
   case 'camino': if(j)insertar(i,j);break
   case 'bipartito': if(i<corte)for(let k=corte;k<n;k++)insertar(i,k,(i+k)%m);break
   case 'aleatorio': insertar(i,azar(n));for(let k=azar(3);k;k--)insertar(i,azar(n));break
   case 'paralelas': for(let r=0;r<m;r++)insertar(i,j,r);break
   case 'componentes': insertar(i,j===corte?0:j===0?corte:j,i%m);break
   case 'reflejo': if(j){insertar(i,j,i%m);insertar(j,i,i%m)}break
  }
 }
 const a=permutar(n),r=permutar(m)
 return sinRepetir(xs.map(([u,t,v])=>[a[u],r[t],a[v]]))
}
function mutar(g,f,n,m,origen,{azar,permutar}){
 const d=origen.map(h=>[...h]),i=azar(d.length),j=(i+1+azar(d.length-1))%d.length
 switch(f){
  case 'invertir': [d[i][0],d[i][2]]=[d[i][2],d[i][0]];break
  case 'rol': d[i][1]=(d[i][1]+1)%Math.max(2,m);break
  case 'tamano': if(azar(2))d.splice(i,1);else d.push([azar(n),azar(m),azar(n)]);break
  case 'cruce': [d[i][2],d[j][2]]=[d[j][2],d[i][2]];break
  case 'bucle': d[i][2]=d[i][0];break
  case 'independiente': return escena(familias[azar(familias.length)],n,m,g)
 }
 const a=permutar(n),r=permutar(Math.max(2,m))
 return sinRepetir(d.map(([u,t,v])=>[a[u],r[t],a[v]]))
}
const codigo=g=>g.map(h=>h.join('.')).sort().join(',')
const raices=['Álamo','faro','Índice','X','Alfa','marea','Δ','Núcleo','Trío','M','Bosque','Eje','Luz','Origami','Lira','Río']
function nombres(g,b,n,m,alcance){
 const crear=(prefijo,c)=>g.permutar(c).map(i=>raices[g.azar(raices.length)]+'-'+prefijo+b+'_'+i)
 const entidades=crear(alcance,n),roles=crear(alcance+'R',Math.max(m,2))
 return {entidades,roles}
}
export function* bloque(semilla,b){
 const g=generador(semilla^Math.imul(b+1,0x9e3779b9)),vistos=new Set()
 let descartados=0
 for(let k=0;k<tamano;){
  const i=b*tamano+k
  const familia=familias[g.azar(familias.length)],cambio=cambios[g.azar(cambios.length)]
  const n=3+g.azar(6),m=1+g.azar(n===8?3:4)
  const a=escena(familia,n,m,g),d=mutar(g,cambio,n,m,a,g)
  const foco=g.azar(n)
  const firma=[codigo(a),codigo(d),foco].join('|')
  if(vistos.has(firma)){descartados++;continue}
  vistos.add(firma)
  const u=nombres(g,b,n,m,'A'),v=nombres(g,b,n,m,'B')
  const solapamiento=g.azar(5)
  if(solapamiento===1)u.roles[0]=u.entidades[0]
  if(solapamiento===2)v.roles[0]=v.entidades[0]
  if(solapamiento===3)v.entidades=g.mezclar([...u.entidades])
  if(solapamiento===4)v.roles=g.mezclar([...u.roles])
  const vestir=(xs,t)=>g.mezclar(xs.map(([a,r,b])=>[t.entidades[a],t.roles[r],t.entidades[b]]))
  const caso={origen:vestir(a,u),destino:vestir(d,v),foco:u.entidades[foco]}
  yield {i,caso,familia,cambio,descartados}
  descartados=0;k++
 }
}
