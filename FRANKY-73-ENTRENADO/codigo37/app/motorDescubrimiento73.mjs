// Síntesis residual. Un nodo siempre es un dato para el intérprete local.
// Las columnas, pivotes e intervalos de ajuste viven una sola consulta.
import {readFileSync} from 'node:fs'
const c=v=>['constante',v], desplazar=(p,b)=>b?['suma',p,c(b)]:p
const escalar=(p,k)=>k===1?p:k===-1?['negativo',p]:['producto',p,c(k)]
const valido=k=>Number.isSafeInteger(k)&&Math.abs(k)<=1e6
const coste=p=>Number.isInteger(p)?0:p[0]==='constante'?1:
 1+p.slice(1).reduce((s,q)=>s+coste(q),0)
function combinar(cols,w){
 let p=null
 for(let j=0;j<cols.length;j++){
  const a=w[j]
  if(!a)continue
  const t=cols[j].p
  p=p===null?escalar(t,a):[a<0?'resta':'suma',p,escalar(t,Math.abs(a))]
 }
 return p===null?c(w.at(-1)):desplazar(p,w.at(-1))
}

// Eliminación de Bareiss. Sólo se acepta una solución entera de rango
// completo. Una variable fija o correlacionada requiere probar subconjuntos.
function resolver(cols,y){
 const n=cols.length+1
 if(y.length<=n)return null
 const a=y.map((v,i)=>[...cols.map(t=>BigInt(t.z[i])),1n,BigInt(v)])
 let d=1n
 for(let k=0;k<n;k++){
  let r=k
  while(r<a.length&&!a[r][k])r++
  if(r===a.length)return null
  if(r!==k)[a[k],a[r]]=[a[r],a[k]]
  for(let i=k+1;i<a.length;i++)for(let j=k+1;j<=n;j++)
   a[i][j]=(a[k][k]*a[i][j]-a[i][k]*a[k][j])/d
  d=a[k][k]
 }
 for(let i=n;i<a.length;i++)if(a[i][n])return null
 const w=[]
 for(let i=n-1;i>=0;i--){
  let v=a[i][n]
  for(let j=i+1;j<n;j++)v-=a[i][j]*w[j]
  if(v%a[i][i])return null
  w[i]=v/a[i][i]
  if(!valido(Number(w[i])))return null
 }
 return w.map(Number)
}
function* subconjuntos(cols){
 for(let m=1;m<(1<<cols.length);m++)yield cols.filter((_,i)=>m&(1<<i))
}

let pesos
export function descubrir73(n,filas,pasa,aplicar,limite){
 const modelo=pesos??=JSON.parse(readFileSync(new URL('./datos/descubrimiento73.json',import.meta.url)))
 const r=candidatas73(n,filas,pasa,aplicar,limite)
 if(!r.familia)return r
 const {minimo,fiabilidad}=modelo[r.familia]
 if(r.margen<minimo)return {extra:r.extra,estado:'insuficiente',reglas:[]}
 // Se reduce el techo heurístico según los resultados de calibración.
 return {...r,techo:fiabilidad[Math.min(r.margen,fiabilidad.length-1)]/4}
}
export function candidatas73(n,filas,pasa,aplicar,limite){
 const y=filas.map(f=>f[n]),l=y.length
 const hojas=Array.from({length:n},(_,p)=>({p,z:filas.map(f=>f[p])}))
 let extra=0,mejor=Infinity,familia,base,margen
 const reglas=new Map()
 const agotar=()=>++extra>limite
 function proponer(p){
  const k=coste(p)
  if(k>mejor||!pasa(p))return
  if(k<mejor){reglas.clear();mejor=k;margen=l-base}
  else margen=Math.min(margen,l-base)
  if(reglas.size<=32)reglas.set(JSON.stringify(p),p)
 }
 function terminar(){
  const llena=extra>limite||reglas.size>32
  const lista=llena?[]:[...reglas.values()]
  return {extra:Math.min(extra,limite),reglas:lista,estado:llena?'presupuesto':lista.length?'hipotesis':'sin ajuste',
   familia:lista.length?familia:undefined,margen}
 }
 function iniciar(id,min){
  familia=id;base=min
  return l>=base
 }
 if(iniciar('afin',3)){
  for(const cols of subconjuntos(hojas)){
   base=cols.length+2
   if(l<base)continue
   if(agotar())return terminar()
   const w=resolver(cols,y)
   if(w&&w.slice(0,-1).every(Boolean))proponer(combinar(cols,w))
  }
  if(reglas.size)return terminar()
 }
 if(l<Math.max(4,n+2))return terminar()
 const rasgos=hojas.slice(),cuadraticos=[]
 function columna(op,a,b){
  const p=b?[op,a.p,b.p]:[op,a.p]
  const z=a.z.map((x,i)=>aplicar(op,x,b?.z[i]))
  if(!z.includes(null))return {p,z}
 }
 for(const a of hojas){
  cuadraticos.push(columna('cuadrado',a))
  rasgos.push(columna('modulo',a))
  for(const b of hojas)if(a.p<b.p){
   cuadraticos.push(columna('producto',a,b))
   for(const op of ['menor','mayor','distancia','xor','y','o'])rasgos.push(columna(op,a,b))
  }
 }
 rasgos.push(...cuadraticos)
 if(iniciar('polinomio',4)){
  // Una sola interacción desconocida, o un polinomio completo.
  const grupos=cuadraticos.map(t=>[...hojas,t])
  if(n>1)grupos.push([...hojas,...cuadraticos])
  // Una potencia adicional sobre una columna o sobre un producto.
  for(const t of cuadraticos)for(const a of hojas){
   if(a.p<t.p.at(-1))continue
   const u=columna('producto',t,a)
   if(u)grupos.push([...hojas,t,u])
  }
  for(const cols of grupos){
   base=cols.length+2
   if(l<base)continue
   if(agotar())return terminar()
   const w=resolver(cols,y)
   if(w)proponer(combinar(cols,w))
  }
  if(reglas.size)return terminar()
 }
 if(iniciar('transformacion',Math.max(4,n+2))){
  for(const a of rasgos){
   if(agotar())return terminar()
   transformar(a,y,proponer)
  }
  if(reglas.size)return terminar()
 }
 if(l<Math.max(5,n+3))return terminar()
 if(iniciar('combinacion',Math.max(5,n+3))){
  const atomos=rasgos.length
  for(const cols of subconjuntos(hojas))if(cols.length>=2){
   const ops=cols.length===2?['suma']:['suma','menor','mayor','producto','xor','y','o']
   for(const op of ops){
    const t=cols.reduce((a,b)=>a&&columna(op,a,b))
    if(!t)continue
    rasgos.push(t)
    if(agotar())return terminar()
    transformar(t,y,proponer)
   }
  }
  for(const a of hojas)for(const b of hojas)if(a!==b){
   for(const op of ['resta','cociente','resto']){
    const t=columna(op,a,b)
    if(t)rasgos.push(t)
   }
  }
  for(let j=0;j<rasgos.length;j++){
   const b=rasgos[j]
   for(let i=0;i<j;i++){
    if(i>=atomos&&!['menor','mayor','producto','suma','resta'].includes(b.p[0]))continue
    if(agotar())return terminar()
    pareja(rasgos[i],b,y,proponer)
   }
  }
  if(reglas.size)return terminar()
 }
 if(iniciar('division',Math.max(5,n+3))){
  for(const a of bases(hojas,rasgos)){
   if(agotar())return terminar()
   dividir(a,y,proponer)
  }
  // También se admiten divisores desplazados. Ninguna división por
  // cero puede superar la verificación en el intérprete.
  const divisores=rasgos.filter(t=>Number.isInteger(t.p)||t.p.length===2)
  for(const a of hojas)for(const b of divisores)for(let h=-8;h<=8;h++){
   if(!h||a===b)continue
   if(agotar())return terminar()
   for(const op of ['cociente','resto'])if(y.every((v,i)=>aplicar(op,a.z[i],b.z[i]+h)===v))
    proponer([op,a.p,desplazar(b.p,h)])
  }
  if(reglas.size)return terminar()
 }
 if(iniciar('decision',Math.max(7,n+3))){
  const cero={p:c(0),z:y.map(()=>0)}
  for(const a of [...hojas,cero])for(const b of [...hojas,cero]){
   if(a===b)continue
   if(agotar())return terminar()
   const indices=[[],[]]
   for(let i=0;i<l;i++)indices[Number(a.z[i]<b.z[i])].push(i)
   if(indices.some(g=>g.length<2))continue
   const [no,si]=indices.map(g=>ramas(g,y,hojas,rasgos))
   for(const s of si)for(const t of no){
    if(agotar())return terminar()
    proponer(['si',['inferior',a.p,b.p],s,t])
   }
  }
  // Para un umbral desconocido conservar ambos extremos del intervalo
  // admisible. En su interior una consulta puede distinguir los cortes.
  if(!reglas.size)for(const a of hojas){
   const orden=y.map((_,i)=>i).sort((i,j)=>a.z[i]-a.z[j])
   for(let j=3;j<=l-3;j++){
    const bajo=a.z[orden[j-1]]+1,alto=a.z[orden[j]]
    if(bajo>alto)continue
    if(agotar())return terminar()
    const si=ramas(orden.slice(0,j),y,hojas,hojas)
    if(!si.length)continue
    const no=ramas(orden.slice(j),y,hojas,hojas)
    for(const h of new Set([bajo,alto]))for(const s of si)for(const t of no){
     if(agotar())return terminar()
     proponer(['si',['inferior',a.p,c(h)],s,t])
    }
   }
  }
 }
 if(!reglas.size&&iniciar('recombinacion',Math.max(6,n+4))){
  // Índice inverso. Generar una rama nueva y buscar el complemento
  // exigido por la salida. Las firmas cortas sólo sirven para descartar.
  const inversas=new Map(),m=3
  function indexar(v,p){
   const k=v.join(',')
   if(!inversas.has(k))inversas.set(k,[])
   inversas.get(k).push(p)
  }
  const simples=rasgos.slice()
  for(const a of rasgos.filter(t=>Number.isInteger(t.p)||t.p.length===2))for(let d=2;d<=12;d++){
   for(const op of ['cociente','resto']){
    const t=columna(op,a,{p:c(d),z:y.map(()=>d)})
    if(t)simples.push(t)
   }
  }
  for(const a of simples){
   const u=a.z.slice(0,m)
   indexar(u.map((v,i)=>y[i]-v),p=>['suma',a.p,p])
   indexar(u.map((v,i)=>v-y[i]),p=>['resta',a.p,p])
   indexar(u.map((v,i)=>y[i]+v),p=>['resta',p,a.p])
   indexar(u.map((v,i)=>y[i]^v),p=>['xor',a.p,p])
   if(!u.includes(0))indexar(u.map((v,i)=>y[i]/v),p=>['producto',a.p,p])
  }
  function cruzar(z,p){
   for(const completar of inversas.get(z.join(','))??[]){
    if(agotar())return
    proponer(completar(p))
   }
  }
  for(const a of simples){
   if(agotar())return terminar()
   cruzar(a.z.slice(0,m),a.p)
  }
  if(!reglas.size){
   const ramas=rasgos.filter(t=>Array.isArray(t.p)&&t.p.length===3&&
    Number.isInteger(t.p[1])&&Number.isInteger(t.p[2])&&!['cociente','resto'].includes(t.p[0]))
   for(let i=0;i<ramas.length;i++)for(let j=0;j<i;j++){
    const a=ramas[i],b=ramas[j]
    if(new Set([...a.p.slice(1),...b.p.slice(1)]).size!==n)continue
    for(const op of ['menor','mayor','suma','producto','distancia']){
     if(agotar())return terminar()
     const z=a.z.slice(0,m).map((v,k)=>aplicar(op,v,b.z[k]))
     if(!z.includes(null))cruzar(z,[op,a.p,b.p])
    }
   }
  }
 }
 return terminar()
}

// Ajuste unidimensional y transformaciones con punto de quiebre. Una
// distancia desconoce el signo de la primera diferencia, de ahí dos centros.
function recta(a,y){
 const {z,p}=a
 const j=z.findIndex(v=>v!==z[0])
 if(j<0)return null
 const k=(y[j]-y[0])/(z[j]-z[0]),b=y[0]-k*z[0]
 if(k&&valido(k)&&valido(b)&&z.every((v,i)=>k*v+b===y[i]))return desplazar(escalar(p,k),b)
 return null
}
function transformar(a,y,proponer){
 const {z,p}=a,t=recta(a,y)
 if(t)proponer(t)
 if(y.every(v=>v>=0)){
  for(const h of [z[0]+y[0],z[0]-y[0]])if(valido(h)&&z.every((v,i)=>Math.abs(v-h)===y[i]))
   proponer(['distancia',p,c(h)])
 }
 for(const op of ['menor','mayor']){
  const tope=op==='menor'?Math.min:Math.max
  const h=op==='menor'?Math.max(...y):Math.min(...y),j=y.findIndex(v=>v!==h)
  const b=y[j]-z[j]
  if(valido(h)&&valido(b)&&z.every((v,i)=>tope(h,v+b)===y[i]))proponer([op,desplazar(p,b),c(h)])
 }
}

// Los menores de dos columnas determinan simultáneamente dos pendientes.
// Se descartan menores imprecisos. El intérprete vuelve a comprobar toda fila.
function pareja(a,b,y,proponer){
 const u=a.z,v=b.z,x=u[0],z=v[0],h=y[0]
 const j=u.findIndex(w=>w!==x)
 if(j<0)return
 const dx=u[j]-x,dz=v[j]-z,dy=y[j]-h
 for(let i=1;i<u.length;i++){
  const e=u[i]-x,f=v[i]-z,g=y[i]-h
  const d=dx*f-dz*e
  if(!d)continue
  const p=dy*f-dz*g,q=dx*g-dy*e
  if(!Number.isSafeInteger(d)||!Number.isSafeInteger(p)||!Number.isSafeInteger(q))break
  const k=p/d,r=q/d,t=h-k*x-r*z
  if(k&&r&&valido(k)&&valido(r)&&valido(t)&&u.every((w,l)=>k*w+r*v[l]+t===y[l]))
   proponer(combinar([a,b],[k,r,t]))
  break
 }
 const igual=(op,fn)=>{if(u.every((w,l)=>fn(w,v[l])===y[l]))proponer([op,a.p,b.p])}
 igual('producto',(s,t)=>s*t)
 igual('distancia',(s,t)=>Math.abs(s-t))
 igual('menor',Math.min);igual('mayor',Math.max)
 igual('xor',(s,t)=>s^t);igual('y',(s,t)=>s&t);igual('o',(s,t)=>s|t)
}

function mcd(a,b){while(b)[a,b]=[b,a%b];return Math.abs(a)}
function* bases(hojas,rasgos){
 yield*rasgos
 // Direcciones primitivas de radio dos. Evitar múltiplos de una forma.
 const w=hojas.map(()=>0)
 for(let mask=0;mask<5**hojas.length;mask++){
  let x=mask
  for(let i=0;i<w.length;i++){w[i]=(x%5)-2;x=Math.floor(x/5)}
  if(w.filter(Boolean).length<2||!w.some(v=>Math.abs(v)===1))continue
  yield {p:combinar(hojas,[...w,0]),z:hojas[0].z.map((_,i)=>hojas.reduce((s,t,j)=>s+w[j]*t.z[i],0))}
 }
}
function dividir({p,z},y,proponer){
 // Para el piso, cada ejemplo impone un intervalo sobre el sesgo y el
 // rango observado acota los divisores. Para el resto se usa divisibilidad.
 const alto=Math.max(...y),bajo=Math.min(...y),dy=alto-bajo
 const dx=Math.max(...z)-Math.min(...z)
 const inicial=Math.max(2,Math.floor(dx/(dy+1))+1),fin=dy>1?Math.min(64,Math.floor(dx/(dy-1))):64
 for(let d=inicial;d<=fin;d++){
  let a=-d+1,b=d-1
  for(let i=0;i<y.length&&a<=b;i++){
   const q=d*y[i]-z[i]
   a=Math.max(a,q);b=Math.min(b,q+d-1)
  }
  if(a<=b)for(const t of new Set([a,b]))proponer(['cociente',desplazar(p,t),c(d)])
 }
 if(bajo<0||alto>=1e6)return
 const h=z[0]-y[0]
 let d=0
 for(let i=1;i<y.length;i++)d=mcd(d,z[i]-y[i]-h)
 if(d>alto&&d<=1e6){
  const b=-h%d
  proponer(['resto',desplazar(p,Math.abs(b)*2>d?b-Math.sign(b)*d:b),c(d)])
 }
}

function ramas(g,y,hojas,rasgos){
 const valores=g.map(i=>y[i])
 const opciones=[]
 if(valores.every(v=>v===valores[0])&&valido(valores[0]))opciones.push(c(valores[0]))
 for(const a of rasgos)if(g.every(i=>a.z[i]===y[i]))opciones.push(a.p)
 for(const a of hojas){
  if(g.every(i=>-a.z[i]===y[i]))opciones.push(['negativo',a.p])
  if(g.length>=3){
   const t=recta({p:a.p,z:g.map(i=>a.z[i])},valores)
   if(t)opciones.push(t)
  }
 }
 const k=Math.min(...opciones.map(coste))
 return opciones.filter(p=>coste(p)===k)
}
