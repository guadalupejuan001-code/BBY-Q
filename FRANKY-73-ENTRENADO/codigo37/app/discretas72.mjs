// Composición de señales discretas sobre una coordenada entera. Se sintetiza
// sólo desde los pares. Se reservan los extremos para refutar cada candidato.
const mod=(x,m)=>(x%m+m)%m
const signo=(x,m,h)=>mod(Math.floor((x+h)/m),2)===0?1:-1
function evaluar(t,x){
 const {op,m,h,k,p,g,s,l}=t
 const u=k*x+h+(p?g*Math.floor(x/p):0)
 let z
 switch(op){
  case 'x':z=x;break
  case 'r':z=mod(u,m);break
  case 'q':z=Math.floor(u/m);break
  case 'd':z=Math.abs(mod(u,2*m)-m);break
  case 'c':z=mod(Math.floor(x/p),m);break
  default:return null
 }
 return s?z*signo(x,s,l):z
}
function texto(t){
 const {op,m,h,k,p,g,s,l}=t
 let v=(k===1?'':k+'·')+'x'+(h?'+'+h:'')
 if(p&&op!=='c')v+=(g===1?'+':'−')+'⌊x/'+p+'⌋'
 if(op==='c')v='⌊x/'+p+'⌋'
 if(op==='c'||op==='r')v='('+v+' mod '+m+')'
 if(op==='d')v='|('+v+' mod '+(2*m)+')−'+m+'|'
 if(op==='q')v='⌊('+v+')/'+m+'⌋'
 if(s)v+='·(−1)^⌊(x+'+l+')/'+s+'⌋'
 return v
}
function calculo(e,x){
 if(e.op==='si')return calculo(mod(x,e.m)===e.h?e.a:e.b,x)
 const u=e.a*evaluar(e.u,x)
 const v=e.v?e.b*evaluar(e.v,x):0
 const z=e.t?e.g*evaluar(e.t,x):0
 const y=e.op==='abs'?Math.abs(u+v):e.op==='min'?Math.min(u,v):u+v
 return Number.isSafeInteger(u)&&Number.isSafeInteger(v)&&Number.isSafeInteger(y)&&Number.isSafeInteger(y+e.c+z)?y+e.c+z:null
}
export const evaluarDiscreta72=(r,x)=>calculo(r.discreta,x)
function explicar(e){
 if(e.op==='si')return 'si x mod '+e.m+' = '+e.h+' entonces '+explicar(e.a)+' en otro caso '+explicar(e.b)
 const u=e.a+'·'+texto(e.u),v=e.v?e.b+'·'+texto(e.v):''
 const ambos=u+(v?' + '+v:'')
 const y=e.op==='abs'?'|'+ambos+'|':e.op==='min'?'min('+u+', '+v+')':ambos
 return y+(e.t?' + '+e.g+'·'+texto(e.t):'')+(e.c?' + '+e.c:'')
}
const peso=t=>!t?0:1+Number(!!t.h)+Number(t.k!==1)+Number(!!t.s)+Number(!!t.l)+Number(!!t.p)
function coste(e){
 if(e.op==='si')return 2+coste(e.a)+coste(e.b)
 return 2+peso(e.u)+peso(e.v)+peso(e.t)+Number(!!e.v)+Number(!!e.c)+Number(e.op!=='suma')
}
function atomo(op,m,h=0,k=1,p=0,g=0,s=0,l=0){return {op,m,h,k,p,g,s,l}}
// Los factores de entrada son desplazamientos, cambios de frecuencia,
// cocientes enteros y cambios de signo por intervalos.
function* base(max){
 yield atomo('x',1)
 for(let m=2;m<=max;m++){
  for(let h=0;h<m;h++){
   yield atomo('q',m,h)
   yield atomo('r',m,h)
  }
  for(let h=0;h<2*m;h++)yield atomo('d',m,h)
  for(let p=2;p<=max;p++)if(p*m<=max*3)yield atomo('c',m,0,1,p)
 }
}
function* extender(b,max){
 for(const t of b){
  yield t
  if(t.op==='r'||t.op==='d'){
   for(let k=2;k<=3;k++)yield {...t,k}
   // Corrección de la fase por un reloj de distinta frecuencia.
   if(!t.h)for(let p=2;p<=max;p++)for(const g of [1,-1])yield {...t,p,g}
   if(t.op==='r'&&t.h===0)for(let s=2;s<=max;s++)for(let l=0;l<s;l++)yield {...t,s,l}
  }
  if(t.op!=='c'){
   yield {...t,s:1}
   if(t.op==='d')for(let k=2;k<=3;k++)yield {...t,k,s:1}
  }
 }
}
function mcd(a,b){
 a=Math.abs(a);b=Math.abs(b)
 while(b){const c=a%b;a=b;b=c}
 return a
}
const escala=k=>k!==0&&Number.isSafeInteger(k)&&Math.abs(k)<=1024
const vector=(t,x)=>x.map(u=>evaluar(t,u))
function lineal(t,z,y,idx){
 const i=idx[0],j=idx.find(h=>z[h]!==z[i])
 if(j===undefined)return null
 const a=(y[j]-y[i])/(z[j]-z[i]),c=y[i]-a*z[i]
 if(!escala(a)||!idx.every(h=>a*z[h]+c===y[h]))return null
 return {op:'suma',u:t,a,c}
}
// Si y=a·u+b·v+c, al eliminar la constante y la dirección y las
// proyecciones de u y v son proporcionales. Indexarlas evita el recorrido
// cuadrático de los pares. Una firma nunca basta para aceptar la relación.
function combinar(at,x,y,guardar){
 const j=y.findIndex(v=>v!==y[0])
 if(j<0)return
 const idx=x.map((_,i)=>i),dy=y[j]-y[0]
 const clave=new Map()
 let revisiones=0
 for(const t of at){
  const z=vector(t,x),dv=z[j]-z[0],ds=[]
  let g=0,i=-1
  for(let h=1;h<y.length;h++){
   const v=(z[h]-z[0])*dy-(y[h]-y[0])*dv
   if(v&&i<0)i=h
   g=mcd(g,v)
   ds.push(v)
  }
  if(i<0){
   const unica=lineal(t,z,y,idx)
   if(unica)guardar(unica)
   continue
  }
  const s=ds[i-1]<0?-g:g
  const firma=ds.map(v=>v/s).join(',')
  let lista=clave.get(firma)
  if(!lista){lista=[];clave.set(firma,lista)}
  for(const {t:u,z:w} of lista){
   if(++revisiones>8192)return
   const dw=w[j]-w[0],dz=z[i]-z[0],du=w[i]-w[0],dt=y[i]-y[0]
   const det=dv*du-dz*dw
   if(!det)continue
   const a=(dt*dv-dy*dz)/det,b=(dy*du-dt*dw)/det
   if(!escala(a)||!escala(b))continue
   guardar({op:'suma',u,v:t,a,b,c:y[0]-a*w[0]-b*z[0]})
  }
  if(lista.length<12)lista.push({t,z})
 }
}
// Ajustar dos leyes en fases complementarias. Cada rama debe tener
// evidencia separada, margen de ajuste y variación observada.
function porFase(b,x,y,guardar){
 const columnas=b.filter(t=>!t.p&&!t.h||!t.s&&!t.p&&t.m<=10)
  .flatMap(t=>[t,{...t,s:1}]).map(t=>[t,vector(t,x)])
 const n=x.length
 function ajustar(idx){
  const opciones=[]
  for(const [t,z] of columnas){
   const candidata=lineal(t,z,y,idx)
   if(candidata&&idx.length>=peso(t)+4)opciones.push(candidata)
  }
  return opciones.sort((a,b)=>coste(a)-coste(b)).slice(0,8)
 }
 for(let m=2;m<=Math.min(10,n/6);m++)for(let h=0;h<m;h++){
  const si=[],no=[]
  for(let i=0;i<n;i++)(mod(x[i],m)===h?si:no).push(i)
  if(si.length<6||no.length<6)continue
  const mayor=ajustar(no)
  if(!mayor.length)continue
  for(const a of ajustar(si))for(const b of mayor)guardar({op:'si',m,h,a,b})
 }
}
function tendencias(b){
 const ts=[{t:null,g:0}]
 for(const t of b)if((t.op==='q'&&!t.h)||t.op==='x'){
  for(const g of [1,-1])ts.push({t,g},{t:{...t,s:1},g})
 }
 return ts
}
// Envolvente de dos leyes y magnitud de una diferencia. Una envolvente
// requiere que ambas leyes determinen la salida en varios puntos distintos.
function noLineales(b,x,y,guardar){
 const idx=x.map((_,i)=>i)
 const columnas=b.filter(t=>t.op==='r'||t.op==='c'||t.op==='d'&&!t.h).map(t=>[t,vector(t,x)])
 for(const {t,g} of tendencias(b)){
  const r=t?y.map((v,i)=>v-g*evaluar(t,x[i])):y
  if(r.some(v=>v<0))continue
  const envolventes=[]
  for(const [u,z] of columnas){
   let a=0
   for(const i of idx){
    if(!z[i]){if(r[i]){a=-1;break}}
    else a=Math.max(a,r[i]/z[i])
   }
   if(a<=0||!escala(a))continue
   const activos=idx.filter(i=>r[i]===a*z[i])
   if(activos.length>=4&&activos.filter(i=>r[i]>0).length>=2)envolventes.push({u,z,a})
  }
  for(let i=0;i<envolventes.length;i++){
   const {u,z,a}=envolventes[i]
   for(let j=0;j<i;j++){
    const {u:v,z:w,a:b}=envolventes[j]
    let l=0,h=0,izq=0,der=0
    for(const k of idx){
     const p=a*z[k],q=b*w[k]
     if(r[k]!==Math.min(p,q)){l=h=0;break}
     if(p<q){izq++;if(p)l++}
     if(q<p){der++;if(q)h++}
    }
    // Dos puntos no nulos identifican y contrastan la escala.
    // Los ceros activos también contrastan la fase de cada señal.
    if(l>=2&&h>=2&&izq>=4&&der>=4)guardar({op:'min',t,g,u,v,a,b,c:0})
   }
  }
  // El signo desconocido deja dos posibilidades por ecuación. La simetría
  // global permite fijar el primero. Dos filas independientes bastan.
  for(let i=0;i<columnas.length;i++){
   const [u,z]=columnas[i]
   if(u.h||u.op==='d')continue
   for(let j=0;j<i;j++){
    const [v,w]=columnas[j]
    if(v.h||v.op==='d')continue
    const k=idx.find(i=>z[i]||w[i])
    if(k===undefined)continue
    const l=idx.find(i=>z[k]*w[i]!==z[i]*w[k])
    if(l===undefined)continue
    const det=z[k]*w[l]-z[l]*w[k]
    for(const sign of [1,-1]){
     const a=(r[k]*w[l]-sign*r[l]*w[k])/det
     const b=(sign*r[l]*z[k]-r[k]*z[l])/det
     if(escala(a)&&escala(b)&&idx.every(i=>Math.abs(a*z[i]+b*w[i])===r[i]))
      guardar({op:'abs',t,g,u,v,a,b,c:0})
    }
   }
  }
 }
}
export function discretas72(datos){
 if(datos.length<24||datos.some(([,y])=>Math.abs(y)>100000000))return []
 const interiores=datos.slice(1,-1)
 const x=interiores.map(d=>d[0]),y=interiores.map(d=>d[1])
 const max=Math.min(16,Math.floor(x.length/2))
 const b=[...base(max)]
 const lista=[],firmas=new Set()
 let minimo=Infinity,exceso=false
 function guardar(e){
  const parametros=coste(e)
  if(parametros>minimo||parametros+5>interiores.length||!datos.every(([x,y])=>calculo(e,x)===y))return
  if(parametros<minimo){minimo=parametros;lista.length=0;firmas.clear();exceso=false}
  const formula=explicar(e)
  if(firmas.has(formula))return
  if(lista.length>=24){exceso=true;return}
  firmas.add(formula)
  lista.push({tipo:'composición discreta',discreta:e,formula,parametros,controles:[datos[0],datos.at(-1)]})
 }
 combinar(extender(b,max),x,y,guardar)
 if(!lista.length)porFase(b,x,y,guardar)
 if(!lista.length)noLineales(b,x,y,guardar)
 return exceso?[]:lista
}
