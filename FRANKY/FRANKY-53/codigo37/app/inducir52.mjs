// Síntesis de bucles enteros a partir de observaciones de la salida final.
// Nadie entrega la traza interna ni un nombre de tarea. El estado inicial,
// el peso de la memoria, los demás coeficientes y el rasgo se ajustan aquí.
const LIM=1_000_000
const MAX=BigInt(Number.MAX_SAFE_INTEGER)
const nombres=['ninguno','abs','cuadrado','diferencia','salto','cambio','distancia',
 'producto','posicion','alternancia','indice','signo','ascenso','repeticion',
 'paridad','producto2','producto3']
const textos=['','|x|','x²','(x − previo)','|x − previo|','cambio','|cambio|',
 '(x · previo)','(i · x)','(signo alterno · x)','i','signo(x)','ascenso','repetición',
 'signo alterno','(x · previo₂)','(x · previo₃)']
const explicacion=[
 '', '', '', 'previo empieza en 0', 'previo empieza en 0',
 'cambio vale 0 al inicio y luego x − previo', 'cambio vale 0 al inicio y luego x − previo',
 'previo empieza en 0','i empieza en 1','el signo alterna +, −, +, …','i empieza en 1',
 'signo(x) vale −1, 0 o 1','ascenso vale 1 si hay un previo y x es mayor, 0 en otro caso',
 'repetición vale 1 si hay un previo igual a x, 0 en otro caso',
 'el signo alterna +1, −1, +1, …',
 'previo₂ es el dato de dos pasos antes o 0 si falta',
 'previo₃ es el dato de tres pasos antes o 0 si falta'
]
const claves=['version','inicio','memoria','entrada','rasgo','peso','sesgo']
const clavesDos=[...claves,'extra','pesoExtra']
const parejas=[]
for(let i=1;i<nombres.length;i++)for(let j=i+1;j<nombres.length;j++)parejas.push([i,j])
const entero=Number.isSafeInteger
const normal=x=>x===0?0:x
function lista(xs){
 const error='Usa una lista de hasta 64 enteros entre −1 000 000 y 1 000 000.'
 if(!Array.isArray(xs)||xs.length>64)throw TypeError(error)
 const copia=[]
 for(let i=0;i<xs.length;i++){
  if(!Object.hasOwn(xs,i)||!entero(xs[i])||Math.abs(xs[i])>LIM)throw TypeError(error)
  copia.push(normal(xs[i]))
 }
 return copia
}
function datos(pares){
 if(!Array.isArray(pares)||pares.length>48)throw TypeError('Admito de 6 a 48 pares [lista, entero].')
 const unicos=new Map()
 for(let i=0;i<pares.length;i++){
  const par=pares[i]
  if(!Object.hasOwn(pares,i)||!Array.isArray(par)||par.length!==2||
     !Object.hasOwn(par,0)||!Object.hasOwn(par,1)||!entero(par[1]))
   throw TypeError('Cada ejemplo debe tener una lista y un resultado entero seguro.')
  const xs=lista(par[0]),id=JSON.stringify(xs),y=normal(par[1])
  if(unicos.has(id)&&unicos.get(id).y!==y)throw TypeError('Ejemplos contradictorios. La misma lista tiene dos resultados.')
  unicos.set(id,{xs,y})
 }
 return [...unicos.values()].sort((a,b)=>a.xs.length-b.xs.length||comparar(a.xs,b.xs))
}
function comparar(a,b){
 for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i]
 return 0
}
export function validar52(p){
 const error='El programa de recurrencia tiene datos inválidos.'
 const campos=p?.version===2?clavesDos:claves
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==campos.length||
    !campos.every(k=>Object.hasOwn(p,k))||![1,2].includes(p.version)||
    ![p.inicio,p.memoria,p.entrada,p.peso,p.sesgo].every(entero)||Math.abs(p.memoria)>LIM||
    !nombres.includes(p.rasgo)||(p.rasgo==='ninguno')!==(p.peso===0))throw TypeError(error)
 const a={version:p.version,inicio:normal(p.inicio),memoria:normal(p.memoria),entrada:normal(p.entrada),
         rasgo:p.rasgo,peso:normal(p.peso),sesgo:normal(p.sesgo)}
 if(p.version===2){
  if(!p.peso||!entero(p.pesoExtra)||!p.pesoExtra||nombres.indexOf(p.extra)<=nombres.indexOf(p.rasgo))throw TypeError(error)
  a.extra=p.extra;a.pesoExtra=p.pesoExtra
 }
 return a
}
function rasgos(xs){
 return xs.map((x,j)=>{
  const v=j?xs[j-1]:0,delta=x-v,d=j?delta:0
  return [0,Math.abs(x),x*x,delta,Math.abs(delta),d,Math.abs(d),x*v,
          (j+1)*x,j%2?-x:x,j+1,Math.sign(x),+(d>0),+(j>0&&x===v),
          j%2?-1:1,j>=2?x*xs[j-2]:0,j>=3?x*xs[j-3]:0]
 })
}
function salida(p,xs,r){
 const a=BigInt(p.memoria),b=BigInt(p.entrada),c=BigInt(p.peso),d=BigInt(p.sesgo)
 const f=nombres.indexOf(p.rasgo),g=p.version===2?nombres.indexOf(p.extra):0,e=g?BigInt(p.pesoExtra):0n
 let h=BigInt(p.inicio)
 for(let i=0;i<xs.length;i++)h=a*h+b*BigInt(xs[i])+c*BigInt(r[i][f])+d+e*BigInt(r[i][g])
 return h < -MAX||h>MAX?null:Number(h)
}
export function aplicar52(programa,xs){
 const p=validar52(programa),x=lista(xs)
 const y=salida(p,x,rasgos(x))
 if(y===null)throw RangeError('El resultado rebasa el intervalo de enteros seguros.')
 return y
}
export function formula52(programa){
 const p=validar52(programa),f=nombres.indexOf(p.rasgo),g=p.version===2?nombres.indexOf(p.extra):0
 let ecuacion=''
 for(const [k,x] of [[p.memoria,'h'],[p.entrada,'x'],[p.peso,textos[f]],[p.pesoExtra,textos[g]],[p.sesgo,'']]){
  if(!k)continue
  ecuacion+=k<0?(ecuacion?' − ':'−'):ecuacion?' + ':''
  ecuacion+=x?(Math.abs(k)===1?'':Math.abs(k)+' · ')+x:String(Math.abs(k))
 }
 const info=[explicacion[f],explicacion[g]].filter(Boolean).join(', ')
 return 'h empieza en '+p.inicio+'. Por cada x, h ← '+(ecuacion||'0')+
  (info?' ('+info+')':'')+'. Devuelvo h.'
}

// Para un a fijo, G es la suma de 1,a,…,a^(n-1). Como a^n=1+(a-1)G,
// la salida es inicio + b·Σa^(n-i)x_i + c·Σa^(n-i)r_i + u·G,
// donde u = sesgo+(a-1)·inicio. Quedan cuatro incógnitas lineales
// y una quinta si también hay que ajustar el peso de otro rasgo.
// Los campos pequeños sirven SOLO para descartar multiplicadores imposibles.
// Se comparten las tres primeras columnas entre todos los rasgos.
const primos=[43,47,53,59]  // producto > 2·LIM
const mod=(x,p)=>(x%p+p)%p
function inversos(p){
 const v=[0,1]
 for(let j=2;j<p;j++)v[j]=p-Math.trunc(p/j)*v[p%j]%p
 return v
}
function criba(datos,p,doble=false){
 const opciones=doble?parejas:nombres
 const inv=inversos(p),anchura=nombres.length+4,permitidos=opciones.map(()=>[])
 const potencias=new Int32Array(65)
 potencias[0]=1
 for(let a=0;a<p;a++){
  for(let j=1;j<=64;j++)potencias[j]=potencias[j-1]*a%p
  const base=[],pesos=opciones.map(()=>-1),primer=[],puente=[]
  let vivos=opciones.length
  for(const {xs,r,y} of datos){
   const v=new Float64Array(anchura)
   v[0]=1
   // Cada suma previa a reducir es ≤ 64·58·10^12 < 2^53.
   for(let i=0;i<xs.length;i++){
    const w=potencias[xs.length-1-i],z=r[i]
    v[1]+=w*xs[i]
    v[2]+=w
    for(let f=1;f<z.length;f++)if(doble||pesos[f]!==-2)v[4+f]+=w*z[f]
   }
   v[3]=y
   for(let j=1;j<anchura;j++)v[j]=mod(v[j],p)
   let pivote=false
   for(let j=0;j<3;j++){
    const m=v[j]
    if(!m)continue
    if(!base[j]){
     const h=inv[m]
     for(let k=j+1;k<anchura;k++)v[k]=v[k]*h%p
     base[j]=v
     pivote=true
     break
    }
    for(let k=j+1;k<anchura;k++)v[k]=mod(v[k]-m*base[j][k],p)
   }
   if(pivote)continue
   for(let f=0;f<pesos.length;f++){
    if(pesos[f]===-2)continue
    let x=doble?0:v[f+4],sal=v[3]
    // Con dos rasgos, una fila más elimina el primer peso. Los 120
    // emparejamientos reutilizan las mismas sumas y las tres columnas base.
    if(doble){
     const [izq,der]=parejas[f],u=v[izq+4]
     x=v[der+4]
     if(u){
      if(primer[f]===undefined){
       primer[f]=sal*inv[u]%p;puente[f]=x*inv[u]%p
       continue
      }
      x=mod(x-u*puente[f],p)
      sal=mod(sal-u*primer[f],p)
     }
    }
    if(x&&pesos[f]===-1)pesos[f]=sal*inv[x]%p
    if((!x&&sal)||(x&&pesos[f]*x%p!==sal)){pesos[f]=-2;vivos--}
   }
   if(!vivos)break
  }
  for(let f=0;f<pesos.length;f++)if(pesos[f]!==-2)permitidos[f].push(a)
 }
 return {p,inv,permitidos}
}
function memorias(f,campos){
 // Si la proyección no informa (por ejemplo, todas las listas miden 1),
 // no se exploran millones de tuplas equivalentes. Se prueban ambos signos
 // y la respuesta anuncia el recorte.
 const anchura=campos.reduce((m,c)=>m*c.permitidos[f].length,1)
 if(anchura>4096){
  const valores=[]
  for(let a=-12;a<=12;a++)if(campos.every(c=>c.permitidos[f].includes(mod(a,c.p))))valores.push(a)
  return {valores,recorte:true}
 }
 let valores=[0],m=1
 for(const {p,inv,permitidos} of campos){
  const otros=[]
  for(const x of valores)for(const r of permitidos[f])otros.push(x+m*mod((r-x)*inv[m%p],p))
  valores=otros
  m*=p
 }
 valores=valores.map(x=>x>LIM?x-m:x).filter(x=>Math.abs(x)<=LIM)
 valores.sort((a,b)=>Math.abs(a)-Math.abs(b)||b-a)
 return {valores:valores.slice(0,48),recorte:valores.length>48}
}

// Eliminación sin redondeo. Cada fila eliminada o inconsistente representa
// una observación completa. Los parámetros libres también se perturban
// para intentar exhibir dos programas que predigan salidas distintas.
function soluciones(datos,m,f,g=0){
 const a=BigInt(m),base=[],n=g?5:4
 for(const {xs,r,y} of datos){
  let sx=0n,sr=0n,sg=0n,t=0n
  for(let j=0;j<xs.length;j++){
   t=a*t+1n
   sx=a*sx+BigInt(xs[j])
   sr=a*sr+BigInt(r[j][f])
   if(g)sg=a*sg+BigInt(r[j][g])
  }
  const fila=g?[1n,sx,t,sr,sg,BigInt(y)]:[1n,sx,t,sr,BigInt(y)]
  let nueva=false
  for(let j=0;j<n;j++){
   if(!fila[j])continue
   if(!base[j]){base[j]=fila;nueva=true;break}
   const v=base[j]
   for(let k=j+1;k<=n;k++)fila[k]=fila[k]*v[j]-v[k]*fila[j]
  }
  if(!nueva&&fila[n])return []
 }
 const programas=[]
 function resolver(libre,valor){
  const u=[]
  for(let j=n-1;j>=0;j--){
   const v=base[j]
   if(!v){u[j]=libre===j?valor:0n;continue}
   let b=v[n]
   for(let k=j+1;k<n;k++)b-=v[k]*u[k]
   if(b%v[j])return
   u[j]=b/v[j]
  }
  const [inicio,entrada,z,peso,pesoExtra=0n]=u,sesgo=z-(a-1n)*inicio
  if(![inicio,entrada,sesgo,peso,pesoExtra].every(v=>v>=-MAX&&v<=MAX))return
  if(peso&&!f||!peso&&f||g&&!pesoExtra)return
  const p={version:g?2:1,inicio:Number(inicio),memoria:m,entrada:Number(entrada),
   rasgo:nombres[f],peso:Number(peso),sesgo:Number(sesgo)}
  if(g){p.extra=nombres[g];p.pesoExtra=Number(pesoExtra)}
  programas.push(p)
 }
 resolver(-1,0n)
 for(let j=0;j<(f?n:3);j++)if(!base[j])for(const v of [1n,-1n,2n,-2n])resolver(j,v)
 return programas
}
function coste(p){
 const bits=k=>k?1+Math.log2(Math.abs(k))*.05:0
 return (p.peso?2:0)+bits(p.inicio)+bits(p.memoria)+bits(p.entrada)+bits(p.peso)+bits(p.sesgo)+bits(p.pesoExtra)
}
function sondas(datos){
 const vistas=new Set(datos.map(r=>JSON.stringify(r.xs)))
 const fijas=[[],[0],[1],[-1],[2],[-2],[0,0],[1,0],[0,1],[1,1],[-1,-1],[2,-1],[3,2],
  [0,0,0],[1,2,3],[-1,1,-1],[0,0,0,0],[1,0,1,2],[3,-1,4,2,-2],[0,-2,2,1,1,0]]
 for(let i=0;i<32;i++)fijas.push([i-16,2-i],[i-16,0,i-16])
 return fijas.filter(xs=>!vistas.has(JSON.stringify(xs))).map(xs=>({xs,r:rasgos(xs)}))
}
export function inducir52(pares){
 const casos=datos(pares)
 if(casos.length<6)return {estado:'duda',motivo:'Necesito seis o más listas distintas y sus resultados.'}
 for(const e of casos)e.r=rasgos(e.xs)
 const campos=primos.map(p=>criba(casos,p)),programas=[],largo=casos.at(-1).xs.length
 // No se abre un registro de retardo si ninguna entrada alcanza ese paso.
 const disponible=f=>!(nombres[f]==='producto2'&&largo<3||nombres[f]==='producto3'&&largo<4)
 let recorte=false
 function comprobar(m,f,g){
  for(const programa of soluciones(casos,m,f,g)){
   if(casos.every(({xs,r,y})=>salida(programa,xs,r)===y))programas.push(programa)
  }
 }
 for(let f=0;f<nombres.length;f++){
  if(!disponible(f))continue
  const prueba=memorias(f,campos)
  recorte||=prueba.recorte
  for(const m of prueba.valores)comprobar(m,f)
 }
 // Segunda fase solo si falla toda la familia simple y hay evidencia
 // suficiente. Un ajuste corto conserva prioridad sobre uno más expresivo.
 if(!programas.length&&casos.length>=10){
  const pares=primos.map(p=>criba(casos,p,true)),cola=[]
  for(let i=0;i<parejas.length;i++){
   const [f,g]=parejas[i]
   if(!disponible(f)||!disponible(g))continue
   const prueba=memorias(i,pares)
   recorte||=prueba.recorte
   for(const m of prueba.valores)cola.push({m,f,g,n:prueba.valores.length})
  }
  cola.sort((a,b)=>a.n-b.n||Math.abs(a.m)-Math.abs(b.m))
  if(cola.length>192)recorte=true
  for(const {m,f,g} of cola.slice(0,192))comprobar(m,f,g)
 }
 const limites={recorte,ajustes:programas.length}
 if(!programas.length)return {estado:recorte?'duda':'sin ajuste',...limites,
  motivo:recorte?'Faltan listas con otras longitudes y valores para acotar la búsqueda.':
  'Ninguna recurrencia entera examinada reproduce todos los ejemplos.'}
 programas.sort((a,b)=>coste(a)-coste(b))
 const programa=programas[0],formula=formula52(programa),resultado={programa,formula,...limites}
 const pruebas=sondas(casos)
 const valores=pruebas.map(({xs,r})=>salida(programa,xs,r))
 for(let i=1;i<programas.length;i++){
  for(let k=0;k<pruebas.length;k++){
   if(valores[k]===null)continue
   const {xs,r}=pruebas[k],y=salida(programas[i],xs,r)
   if(y!==null&&y!==valores[k])return {estado:'duda',...resultado,alternativas:programas.length-1,
    sonda:{entrada:xs,predicciones:[valores[k],y]},motivo:'Dos recurrencias compatibles predicen resultados distintos.'}
  }
 }
 if(new Set(casos.map(e=>e.y)).size<2)return {estado:'duda',...resultado,
  motivo:'Todos los resultados son iguales. Necesito otra observación que descarte una salida constante.'}
 return {estado:'propuesta',...resultado,alternativas:programas.length-1}
}
