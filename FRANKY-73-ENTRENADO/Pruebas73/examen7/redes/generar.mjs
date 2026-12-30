import assert from 'node:assert/strict'
import {familias,pasos,resolver} from './oraculos.mjs'
let z
const rnd=n=>{z=(Math.imul(1664525,z)+1013904223)>>>0;return Math.floor(z*n/4294967296)}
const rango=n=>Array.from({length:n},(_,i)=>i)
function barajar(xs){
  const a=[...xs]
  for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
}
const mover=(x,u,v)=>x===u?v:x===v?u:x
const etiqueta=()=> 'k'+rnd(36**6).toString(36).padStart(6,'0')
let usadas
function nombres(n){
  return rango(n).map(()=>{let l;do{l=etiqueta()}while(usadas.has(l));usadas.add(l);return l})
}
const mapear=(x,N)=> Array.isArray(x)?x.map(y=>N[y]):x==null?null:N[x]
const grafo=(h,N,R)=>barajar(h.map(([u,r,v])=>[N[u],R[r],N[v]]))
const aristas=(p,r,ciclo=false)=>p.slice(+!ciclo).map((v,i)=>[p[(i-+ciclo+p.length)%p.length],r,v])
const simples=new Set([...Object.keys(pasos),'mayorGrado','exactamenteDos','primeraMarca'])
function pareja(f,n){
  const V=rango(n), mezclar=()=>barajar(V), entrada=simples.has(f)?0:[0,1]
  for(let t=0;t<2000;t++){
    let h=[], g, ocupado=0
    const perm=r=>{const a=mezclar();V.forEach(i=>h.push([i,r,a[i]]));return a}
    if(pasos[f]||f==='compuerta'){
      ocupado=5
      const ps=V.slice(0,5).map(i=>perm(i+1))
      if(f==='compuerta'){
        const w=ps[2].indexOf(1)
        if(w!==0)h=h.map(([u,r,v])=>[r===3?mover(u,w,0):u,r,v])
        g=h.map(([u,r,v])=>[r===3?mover(u,0,1):u,r,v])
        if(rnd(2))[g,h]=[h,g]
      }else{
        const k=pasos[f][rnd(pasos[f].length)]
        const x=resolver(f,h,entrada),j=rnd(n)
        const a=Math.abs(k)===Math.abs(pasos[f].at(-1))?x:rnd(n)
        g=h.map(([u,r,v])=>r!==Math.abs(k)?[u,r,v]:k<0?[mover(u,a,j),r,v]:[u,r,mover(v,a,j)])
      }
    }else if(f==='primeraMarca'){
      ocupado=2
      const p=[0,...barajar(V.slice(1))]
      h=aristas(p,1,true)
      let i=1+rnd(n-3),j=i+1+rnd(n-i-2)
      for(let k of [i,j,n-1])h.push([p[k],2,p[k]])
      g=h.map(([u,r,v])=>r===2&&u===p[i]?[p[j+1===n-1?0:j+1],r,p[j+1===n-1?0:j+1]]:[u,r,v])
      if(rnd(2))[h,g]=[g,h]
    }else if(f==='pasoArbol'||f==='ancestro'){
      ocupado=1
      const p=mezclar(), bid=f==='pasoArbol'
      for(let i=1;i<n;i++){
        let u=p[rnd(i)],v=p[i]
        h.push([u,1,v])
        if(bid)h.push([v,1,u])
      }
      const j=rnd(n),k=rnd(n)
      g=h.map(([u,r,v])=>[mover(u,j,k),r,mover(v,j,k)])
    }else if(f==='mayorGrado'||f==='exactamenteDos'){
      ocupado=2
      for(let u of V){
        for(let v of mezclar().slice(0,3))h.push([u,1,v])
        for(let v of mezclar().slice(0,1+rnd(4)))h.push([u,2,v])
      }
      let [a,b]=barajar(h.filter(([u,r])=>u===0&&r===1)).map(x=>x[2])
      g=h.map(([u,r,v])=>[r===2?mover(u,a,b):u,r,v])
    }else{
      ocupado=f==='cruceMixto'?3:2
      if(ocupado===3)perm(3)
      let x=rnd(n),y=rnd(n),inv=f==='predecesorComun', rev=inv||f==='mediador'
      const d=f==='diferencia'?2:2+rnd(2)
      for(let u of V){
        for(let v of mezclar().slice(0,d))h.push(inv?[v,1,u]:[u,1,v])
        for(let v of mezclar().slice(0,f==='diferencia'?3:d))h.push(rev?[v,2,u]:[u,2,v])
      }
      g=h.map(([u,r,v])=>r===2?(rev?[mover(u,x,y),r,v]:[u,r,mover(v,x,y)]):[u,r,v])
    }
    let a=resolver(f,h,entrada),b=resolver(f,g,entrada)
    if(a===b||[a,b].some(x=>x==null||[entrada].flat().includes(x)))continue
    if(f==='ancestro'&&[h,g].some(H=>!H.some(([,r,v])=>r===1&&v===resolver(f,H,entrada))))continue
    for(let r=ocupado+1;r<=5;r++){
      const H=V.map(i=>[i,r,rnd(n)])
      if(h.length+H.length<=80){h.push(...H);g.push(...H)}
      else{h.push(H[0]);g.push(H[0])}
    }
    if(h.length>80)continue
    assert.equal(resolver(f,h,entrada),a);assert.equal(resolver(f,g,entrada),b)
    return {entrada,h,g,a,b,n}
  }
  throw Error(f+' agotado '+n)
}
function puente(R,S,modo){
  const longitudes=modo==='rolesGemelos'?[2,2,3,4,5]:modo==='ajenosGemelos'?[1,2,3,4,4]:barajar([1,2,3,4,5])
  let h=[],n=1
  longitudes.forEach((l,i)=>{
    let u=0
    for(let j=0;j<l;j++){h.push([u,i+1,n]);u=n++}
  })
  return {origen:grafo(h,nombres(n),R),destino:grafo(h,nombres(n),S)}
}
function validar(h){
  assert(h.length<=80)
  assert.equal(new Set(h.map(t=>t.join('/'))).size,h.length)
  assert(new Set(h.map(t=>t[1])).size<=16)
  const V=new Set(h.flatMap(([u,,v])=>[u,v]))
  assert(V.size<=30)
  assert(h.flat().every(x=>/^k[a-z0-9]{6}$/.test(x)))
  return V
}
function validarConsulta({hechos,entrada,salida}){
  const V=validar(hechos)
  for(let x of [entrada].flat())assert(V.has(x))
  if(salida!=null)assert(V.has(salida))
}
function caso(f,i){
  const id=f+'-'+i
  const control=['salidasGemelas','rolesGemelos','ajenosGemelos'].includes(f)
  const ley=control?'flecha':f
  let R=nombres(6),S=nombres(6)
  const demos=rango(12).map(j=>{
    let {h,entrada,a,n}=pareja(ley,7+j%3)
    let N=nombres(n)
    return {hechos:grafo(h,N,R),entrada:mapear(entrada,N),salida:N[a]}
  })
  const p=puente(R,S,f)
  let {n,h,g,a,b,entrada}=pareja(ley,10+i%2)
  let hs=[h,g], exp=[a,b]
  if(f==='salidasGemelas'){
    // Fijando la entrada y cada rol, la permutación (1 2) es automorfismo.
    hs=[[[0,1,1],[0,1,2],[3,2,4],[4,3,5],[5,4,6],[6,5,0]]]
    n=7;exp=[null]
  }
  if(f==='rolesGemelos'){
    // La traducción de r1 puede ser r1 o r2, con dos resultados distintos.
    const k=hs.findIndex((H,j)=>H.find(([u,r])=>u===0&&r===2)[2]!==exp[j])
    assert(k!==-1)
    hs=[hs[k]];exp=[null]
  }
  const filas=[]
  for(const [tarea,roles] of [['induccion',R],['transferencia',S]]){
    if(tarea==='induccion'&&['rolesGemelos','ajenosGemelos'].includes(f))continue
    const N=nombres(n)
    for(let j=0;j<hs.length;j++) {
      const consulta={hechos:grafo(hs[j],N,roles),entrada:mapear(entrada,N)}
      const esperado=mapear(exp[j],N)
      validarConsulta({...consulta,salida:esperado})
      filas.push({tarea,consulta,esperado})
    }
  }
  demos.forEach(validarConsulta);validar(p.origen);validar(p.destino)
  return {id,f,demos,p,filas}
}
const analogias=['camino','cicloAnclado','ordenTotal','escalera','dosComponentes','rolesEquipotentes','cicloLibre','hojasGemelas','centroFijo','brazosGemelos','ejeFijo','cuerdas']
function analogia(f,i){
  let n=6+i%6,V=rango(n),h=[],x=rnd(n),ambiguo=false
  const agregar=(u,r,v)=>h.push([u,r,v])
  switch(f){
  case 'camino': h=aristas(V,1);break
  case 'cicloAnclado': h=aristas(V,1,true);agregar(0,2,0);break
  case 'ordenTotal':for(let v of V)for(let w of V)if(v<w)agregar(v,1,w);break
  case 'escalera':for(let v of V)for(let w of V)if(v<=w)agregar(v,1,n+w);x+=i%2*n;n*=2;break
  case 'dosComponentes': h=[...aristas(V,1),...aristas(rango(n-1).map(v=>v+n),1)];x=rnd(2*n-1);n=2*n-1;break
  case 'rolesEquipotentes':h=aristas(V,1);for(let v of V.slice(1))agregar(v,2,0);break
  case 'cicloLibre':h=aristas(V,1,true);ambiguo=true;break
  case 'hojasGemelas':case 'centroFijo':
    for(let v of V.slice(1))agregar(0,1,v)
    ambiguo=f==='hojasGemelas';x=ambiguo?1+rnd(n-1):0;break
  case 'brazosGemelos':case 'ejeFijo':
    h=[...aristas(V,1),...aristas([0,...V.slice(1).map(v=>v+n-1)],2)]
    ambiguo=f==='brazosGemelos';x=ambiguo?1+rnd(n-1):0;n=2*n-1;break
  case 'cuerdas':h=aristas(V,1,true);agregar(0,1,2+rnd(n-3));break
  }
  let A=nombres(n),B=nombres(n),R=nombres(3),S=nombres(3)
  const p={origen:grafo(h,A,R),destino:grafo(h,B,S),foco:A[x]}
  validar(p.origen);validar(p.destino)
  return {id:f+'-'+i,f,p,filas:[{tarea:'analogia',esperado:ambiguo?null:B[x]}]}
}
export function* casos(){
  for(let [j,f] of [...familias,'salidasGemelas','rolesGemelos','ajenosGemelos',...analogias].entries()){
    for(let i of rango(8)){
      usadas=new Set();z=(246853+j*789457+i*13331)>>>0
      yield analogias.includes(f)?analogia(f,i):caso(f,i)
    }
  }
}
