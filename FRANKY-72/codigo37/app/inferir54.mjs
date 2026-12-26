// Síntesis de funciones enteras a partir de ejemplos, sin evaluar texto de usuario.
// Las mediciones se piden antes de ver su resultado. Ninguna función se persiste.
const LIMITE=128, MAX=1_000_000
function triple(x){
 if(!Array.isArray(x)||x.length!==3||![x[0],x[1],x[2]].every(Number.isSafeInteger))
  throw new TypeError('Cada entrada debe ser una terna de enteros.')
 if(x.some(n=>Math.abs(n)>MAX))throw new RangeError('Cada coordenada debe estar entre −1000000 y 1000000.')
 return x
}
const rasgo=(nombre,f,coste=2)=>({nombre,f,coste})
const uno=rasgo('',()=>1,0)
const ejes=['a','b','c'].map((nombre,i)=>rasgo(nombre,x=>x[i],1))
const base=[uno,...ejes]
const mod=(x,d)=>((x%d)+d)%d
function familias(){
 const lista=[[uno],base]
 const incluir=r=>{lista.push([uno,r],[...base,r])}
 const cuadrados=[],cruces=[],formas=[...ejes]
 for(const [i,x] of ejes.entries()){
  lista.push([uno,x])
  cuadrados.push(rasgo(x.nombre+'²',a=>x.f(a)**2))
  for(const y of ejes.slice(i+1)){
   lista.push([uno,x,y])
   cruces.push(rasgo(x.nombre+'·'+y.nombre,a=>x.f(a)*y.f(a)))
   for(const s of [1,-1])formas.push(rasgo(x.nombre+(s===1?'+':'−')+y.nombre,a=>x.f(a)+s*y.f(a)))
  }
 }
 for(const s of [1,-1])for(const t of [1,-1]){
  formas.push(rasgo('a'+(s===1?'+':'−')+'b'+(t===1?'+':'−')+'c',([a,b,c])=>a+s*b+t*c))
 }
 for(const r of [...cuadrados,...cruces])incluir(r)
 lista.push([...base,...cuadrados],[...base,...cruces],[...base,...cuadrados,...cruces])
 const positivos=[],absolutos=[],magnitudes=[]
 for(const [i,{nombre:n,f}] of formas.entries()){
  const abs=rasgo('abs('+n+')',x=>Math.abs(f(x)))
  const pos=rasgo('max(0,'+n+')',x=>Math.max(0,f(x)))
  positivos.push(pos);absolutos.push(abs)
  incluir(abs);incluir(pos)
  if(i<3)magnitudes.push(abs)
  // Para cada corte fijo se ajusta una recta a cada lado en una sola matriz.
  const cortes=[
   rasgo('I('+n+'≥0)',x=>Number(f(x)>=0),3),
   rasgo('I('+n+'>0)',x=>Number(f(x)>0),3),
   rasgo('mod('+n+',2)',x=>mod(f(x),2),3),
  ]
  for(const r of cortes){
   incluir(r)
   const lado=ejes.map(z=>rasgo(z.nombre+'·'+r.nombre,x=>z.f(x)*r.f(x),4))
   lista.push([...base,...lado],[...base,r,...lado])
   for(const factor of lado)incluir(factor)
  }
  for(let d=2;d<=12;d++){
   incluir(rasgo('piso(('+n+')/'+d+')',x=>Math.floor(f(x)/d),3))
   incluir(rasgo('mod('+n+','+d+')',x=>mod(f(x),d),3))
   if(i<3)incluir(rasgo('resto('+n+','+d+')',x=>f(x)%d,3))
  }
 }
 // Permitir varias distancias sin exigir que todas las pendientes existan.
 for(const grupo of [absolutos,positivos]){
  lista.push([uno,...grupo.slice(0,3)],[...base,...grupo.slice(0,3)])
  for(let i=0;i<grupo.length;i++)for(let j=i+1;j<grupo.length;j++)
   lista.push([...base,grupo[i],grupo[j]])
 }
 // El orden relativo de las otras dos coordenadas puede no variar durante
 // el ajuste. Incluir estas alternativas pronto permite comprobarlo con sondas.
 for(let i=0;i<3;i++){
  const a=ejes[i],b=ejes[(i+1)%3],c=ejes[(i+2)%3]
  for(const op of ['min','max']){
   const par=x=>Math[op](a.f(x),b.f(x))
   const nombre=op+'('+a.nombre+','+b.nombre+')'
   incluir(rasgo('abs('+nombre+'−'+c.nombre+')',x=>Math.abs(par(x)-c.f(x)),4))
   const otro=op==='min'?'max':'min'
   incluir(rasgo(otro+'('+nombre+','+c.nombre+')',x=>Math[otro](par(x),c.f(x)),4))
  }
 }
 for(const xs of [ejes,magnitudes]){
  const args=xs.map(r=>r.nombre).join(',')
  const bajo=rasgo('min('+args+')',x=>Math.min(...xs.map(r=>r.f(x))),3)
  const alto=rasgo('max('+args+')',x=>Math.max(...xs.map(r=>r.f(x))),3)
  const medio=rasgo('mediana('+args+')',x=>xs.reduce((t,r)=>t+r.f(x),0)-bajo.f(x)-alto.f(x),3)
  for(const r of [bajo,alto,medio])incluir(r)
  lista.push([uno,bajo,medio,alto],[...base,bajo,alto],[uno,...xs,bajo,alto])
 }
 for(let d=2;d<=12;d++){
  const residuos=ejes.map(r=>rasgo('mod('+r.nombre+','+d+')',x=>mod(r.f(x),d),3))
  lista.push([uno,...residuos],[...base,...residuos])
 }
 return lista
}
const bases=familias()

// Eliminación de Bareiss en enteros. Las columnas dependientes se omiten
// descartando esa familia. Los coeficientes fraccionarios quedan fuera.
function ajustar(columnas,y){
 const n=columnas.length,m=y.length
 const a=y.map((v,i)=>[...columnas.map(c=>c[i]),v])
 let previo=1n
 for(let k=0;k<n;k++){
  let p=k
  while(p<m&&!a[p][k])p++
  if(p===m)return null
  if(p!==k)[a[p],a[k]]=[a[k],a[p]]
  const pivote=a[k][k]
  for(let i=k+1;i<m;i++){
   const factor=a[i][k]
   for(let j=k+1;j<=n;j++)a[i][j]=(a[i][j]*pivote-factor*a[k][j])/previo
  }
  previo=pivote
 }
 for(let i=n;i<m;i++)if(a[i][n])return null
 const w=[]
 for(let i=n-1;i>=0;i--){
  let v=a[i][n]
  for(let j=i+1;j<n;j++)v-=a[i][j]*w[j]
  if(v%a[i][i])return null
  w[i]=v/a[i][i]
 }
 return w
}
function expresion(rs,w){
 const terminos=[]
 let coste=0
 for(let i=0;i<w.length;i++){
  if(!w[i])continue
  const coef=w[i]<0n?-w[i]:w[i],r=rs[i]
  const signo=w[i]<0n?(terminos.length?' − ':'−'):(terminos.length?' + ':'')
  const texto=signo+(r===uno?String(coef):(coef===1n?'':coef+'·')+r.nombre)
  terminos.push({r,w:w[i],texto})
  coste+=r.coste+String(coef).length
 }
 const formula=terminos.map(t=>t.texto).join('')||'0'
 const calcular=x=>terminos.reduce((s,t)=>s+t.w*BigInt(t.r.f(x)),0n)
 return {formula,calcular,coste,terminos:terminos.length}
}
// Segunda pasada para ajustes no resueltos. Dos rasgos u,v pueden completar la
// parte afín si sus residuos al eliminar [1,a,b,c,y] son proporcionales.
// Cada firma es un vector entero primitivo, sin redondeos ni búsqueda cuadrática.
function firmaResidual(columnas){
 const pivotes=[]
 function reducir(datos){
  let z=datos
  for(const {i,v} of pivotes){
   const coef=z[i]
   if(coef)z=z.map((q,k)=>q*v[i]-coef*v[k])
  }
  return z
 }
 for(const columna of columnas){
  const v=reducir(columna),i=v.findIndex(n=>n!==0n)
  if(i<0)return null
  pivotes.push({i,v})
 }
 return datos=>{
  const z=reducir(datos)
  let divisor=0n,signo=1n
  for(let n of z){
   if(!n)continue
   if(!divisor)signo=n<0n?-1n:1n
   if(n<0n)n=-n
   while(n)[divisor,n]=[n,divisor%n]
   if(divisor===1n)break
  }
  return divisor?z.map(n=>n/(signo*divisor)).join(','):''
 }
}
function componer(xs,y,columna,probar){
 if(xs.length<9)return
 const firma=firmaResidual([...base.map(columna),y])
 if(!firma)return
 const grupos=new Map(),vistos=new Set()
 function agregar(r){
  const vector=columna(r)
  // Si dos cortes caen en el mismo hueco habrá varias hipótesis.
  if(vistos.has(r.nombre))return
  vistos.add(r.nombre)
  const id=firma(vector)
  if(!id){probar([...base,r]);return}
  const lista=grupos.get(id)??[]
  for(const previo of lista)probar([...base,previo,r])
  if(lista.length<10)lista.push(r)
  grupos.set(id,lista)
 }
 const formas=[...ejes]
 for(const [i,u] of ejes.entries()){
  for(const v of ejes.slice(i+1))for(const s of [1,-1])
   formas.push(rasgo(u.nombre+(s===1?'+':'−')+v.nombre,x=>u.f(x)+s*v.f(x)))
 }
 for(const s of [1,-1])for(const t of [1,-1])
  formas.push(rasgo('a'+(s===1?'+':'−')+'b'+(t===1?'+':'−')+'c',([a,b,c])=>a+s*b+t*c))
 // Cortes desplazados, topes y rectas que cambian de pendiente.
 for(const {nombre:n,f} of formas){
  agregar(rasgo('abs('+n+')',x=>Math.abs(f(x))))
  const valores=xs.map(f)
  for(let t=-5;t<=5;t++){
   const arriba=valores.filter(v=>v>=t).length
   if(arriba===0||arriba===xs.length)continue
   const z=t>0?'−'+t:t<0?'+'+(-t):''
   agregar(rasgo('max(0,'+n+z+')',x=>Math.max(0,f(x)-t),3))
   const corte=rasgo('I('+n+'≥'+t+')',x=>Number(f(x)>=t),3)
   agregar(corte)
   const lado=ejes.map(r=>rasgo(r.nombre+'·'+corte.nombre,x=>r.f(x)*corte.f(x),4))
   if(arriba>=4&&xs.length-arriba>=4)probar([...base,corte,...lado])
   for(const r of lado)agregar(r)
  }
 }
 const distancia=(u,v)=>rasgo('abs('+u.nombre+'−'+v.nombre+')',x=>Math.abs(u.f(x)-v.f(x)),3)
 const magnitudes=ejes.map(u=>rasgo('abs('+u.nombre+')',x=>Math.abs(u.f(x))))
 const distancias=ejes.map((u,i)=>distancia(u,ejes[(i+1)%3]))
 for(const grupo of [ejes,magnitudes,distancias]){
  const nombres=grupo.map(r=>r.nombre).join(',')
  for(const op of ['min','max'])
   agregar(rasgo(op+'('+nombres+')',x=>Math[op](...grupo.map(r=>r.f(x))),4))
  for(let i=0;i<3;i++){
   const a=grupo[i],b=grupo[(i+1)%3],c=grupo[(i+2)%3]
   const dist=distancia(a,b)
   agregar(dist)
   for(const op of ['min','max']){
    const orden=rasgo(op+'('+a.nombre+','+b.nombre+')',x=>Math[op](a.f(x),b.f(x)),3)
    agregar(orden)
    agregar(distancia(orden,c))
    agregar(rasgo(op+'('+dist.nombre+','+c.nombre+')',x=>Math[op](dist.f(x),c.f(x)),4))
    const otro=op==='min'?'max':'min'
    agregar(rasgo(otro+'('+orden.nombre+','+c.nombre+')',x=>Math[otro](orden.f(x),c.f(x)),4))
   }
  }
 }
 for(const {nombre:n,f} of [...formas,...magnitudes,...distancias]){
  for(let d=2;d<=12;d++){
   agregar(rasgo('piso(('+n+')/'+d+')',x=>Math.floor(f(x)/d),3))
   agregar(rasgo('mod('+n+','+d+')',x=>mod(f(x),d),3))
  }
 }
}

const abstener=(candidatas,sonda=null)=>({formula:null,predecir:()=>null,sonda,candidatas})

export function inferir54(pares,sondas=[]){
 if(!Array.isArray(pares)||!pares.length||pares.length>LIMITE||!Array.isArray(sondas)||sondas.length>LIMITE)
  throw new RangeError('Usa de 1 a 128 ejemplos y hasta 128 sondas.')
 const vistos=new Set(),xs=[],y=[],disponibles=[]
 for(const par of pares){
  if(!Array.isArray(par)||par.length!==2||!Number.isSafeInteger(par[1]))throw new TypeError('Se requiere [terna, entero seguro].')
  const x=triple(par[0]),id=x.join(',')
  if(vistos.has(id))throw new RangeError('Una entrada está repetida. Usa una sola medición por terna.')
  vistos.add(id);xs.push(x);y.push(BigInt(par[1]))
 }
 for(const x of sondas){
  const id=triple(x).join(',')
  if(!vistos.has(id)){vistos.add(id);disponibles.push([...x])}
 }
 const cache=new Map(),halladas=new Map()
 function columna(r){
  if(!cache.has(r))cache.set(r,xs.map(x=>BigInt(r.f(x))))
  return cache.get(r)
 }
 function probar(rs){
  if(rs.length>xs.length)return
  const w=ajustar(rs.map(columna),y)
  if(!w)return
  const r=expresion(rs,w)
  if(halladas.has(r.formula))return
  if(xs.every((x,i)=>r.calcular(x)===y[i]))halladas.set(r.formula,r)
 }
 for(const rs of bases)probar(rs)
 if(!halladas.size)componer(xs,y,columna,probar)
 const candidatas=halladas.size
 if(!candidatas)return abstener(0)
 const hipotesis=[...halladas.values()].sort((a,b)=>a.coste-b.coste||a.formula.length-b.formula.length)
 // Elegir la sonda que distingue más pares de hipótesis. Un empate conserva el orden.
 let sonda=null,mejor=0
 for(const x of disponibles){
  const votos=new Map()
  for(const h of hipotesis){
   const valor=h.calcular(x)
   votos.set(valor,(votos.get(valor)??0)+1)
  }
  const separados=candidatas*candidatas-[...votos.values()].reduce((s,n)=>s+n*n,0)
  if(separados>mejor){mejor=separados;sonda=x}
 }
 const h=hipotesis[0]
 if(sonda||xs.length<Math.max(4,h.terminos+2))return abstener(candidatas,sonda)
 return {formula:h.formula,candidatas,sonda:null,predecir(x){
  const valor=Number(h.calcular(triple(x)))
  return Number.isSafeInteger(valor)?valor:null
 }}
}
