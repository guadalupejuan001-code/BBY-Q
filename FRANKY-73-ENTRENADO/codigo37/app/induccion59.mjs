// Inducción escalar. Solo se leen pares de ajuste. La elección de ejemplos de
// control y toda persistencia corresponden al interlocutor de esta función.
const MAX=1_000_000
const admisible=n=>Number.isSafeInteger(n)&&Math.abs(n)<=MAX
const abs=n=>n<0n?-n:n
const grados=['constante','lineal','cuadrática','cúbica']
const inversa='proporcionalidad inversa',exponencial='exponencial',absoluta='valor absoluto'
const incompatible=motivo=>({estado:'incompatible',motivo})
const propio=(obj,k)=>Object.getOwnPropertyDescriptor(obj,k)?.value
const entero=(n,d=1n)=>d!==0n&&n%d===0n&&abs(n/d)<=9007199254740991n?Number(n/d):null
function mcd(a,b){
 a=abs(a);b=abs(b)
 while(b)[a,b]=[b,a%b]
 return a
}
// Un denominador común positivo y una lista de numeradores reducidos.
// El orden de las potencias es ascendente, empezando por la constante.
function reducir(d,c){
 const divisor=c.reduce(mcd,abs(d))*(d<0n?-1n:1n)
 return [d/divisor,...c.map(k=>k/divisor)]
}
function polinomio(filas){
 // Interpolación de Lagrange de grado a lo sumo tres. Cada denominador
 // divide al producto de diferencias. Se comprueban también las otras filas.
 const base=filas.slice(0,4)
 let d=1n
 for(let i=0;i<base.length;i++){
  for(let j=0;j<i;j++)d*=base[i][0]-base[j][0]
 }
 const c=Array(base.length).fill(0n)
 for(const [x,y] of base){
  let f=[1n],den=1n
  for(const [t] of base){
   if(x===t)continue
   den*=x-t
   const nueva=Array(f.length+1).fill(0n)
   for(let k=0;k<f.length;k++){
    nueva[k]-=t*f[k];nueva[k+1]+=f[k]
   }
   f=nueva
  }
  const peso=y*(d/den)
  for(let k=0;k<c.length;k++)c[k]+=peso*f[k]
 }
 while(c.length>1&&c.at(-1)===0n)c.pop()
 return {familia:grados[c.length-1],p:reducir(d,c)}
}
function distancia(filas,h){
 // La muestra debe cubrir ambos lados del centro. Sin eso, una recta
 // sería indistinguible de infinitos valores absolutos desplazados.
 if(filas[0][0]>=h||filas.at(-1)[0]<=h)return null
 const [x,y]=filas[0],u=abs(x-h)
 for(const [t,z] of filas.slice(1)){
  const d=abs(t-h)-u
  if(!d)continue
  const a=z-y
  if(!a)return null
  return {familia:absoluta,p:[h,...reducir(d,[y*d-a*u,a])]}
 }
 return null
}
function centro(filas){
 // Si la V está desplazada, pedir dos puntos en cada rama y un quinto
 // punto. La intersección de las rectas da el vértice sin barrer alturas.
 if(filas.length<5)return null
 const [[x,y],[s,t]]=filas,[u,v]=filas.at(-1)
 const a=y-t,d=s-x
 if(!a)return null
 const n=(y-v)*d+a*(x+u)
 if(n%(2n*a)!==0n)return null
 const h=n/(2n*a)
 return h!==0n&&s<h&&h<filas.at(-2)[0]?distancia(filas,h):null
}
function aplicar({familia,p},x){
 if(familia===inversa)return entero(p[0],x)
 if(familia===exponencial){
  const [base,sentido,x0,y0]=p
  const k=sentido*(x-x0)
  // Con base ≥ 2 y 1 ≤ |y0| ≤ 10⁶, fuera del intervalo el resultado
  // no cabe en un entero seguro o no llega a tener magnitud uno.
  if(abs(k)>52n)return null
  return k<0n?entero(y0,base**(-k)):entero(y0*base**k)
 }
 if(familia===absoluta){
  const [h,d,b,a]=p
  return entero(a*abs(x-h)+b,d)
 }
 let suma=0n
 for(let k=p.length-1;k>=1;k--)suma=suma*x+p[k]
 return entero(suma,p[0])
}
function textoSuma(d,c,nombres){
 let cuerpo=''
 for(let k=c.length-1;k>=0;k--){
  const a=c[k]
  if(!a)continue
  const signo=a<0n?(cuerpo?' − ':'−'):(cuerpo?' + ':'')
  cuerpo+=signo+(k&&abs(a)===1n?'':String(abs(a)))+nombres[k]
 }
 cuerpo||='0'
 return d===1n?cuerpo:'('+cuerpo+')/'+d
}
const resta=h=>h===0n?'x':h>0n?'x − '+h:'x + '+(-h)
function formula({familia,p}){
 if(familia===inversa)return p[0]+'/x'
 if(familia===absoluta)return textoSuma(p[1],p.slice(2),['','|'+resta(p[0])+'|'])
 if(familia===exponencial){
  let [base,sentido,x0,y0]=p
  const a=aplicar({familia,p},0n)
  if(a!==null&&Math.abs(a)<=MAX){y0=BigInt(a);x0=0n}
  const factor=y0===1n?'':y0===-1n?'−':y0+' × '
  const exp=sentido===1n?resta(x0):x0===0n?'−x':x0+' − x'
  return factor+base+'^'+(exp==='x'?exp:'('+exp+')')
 }
 return textoSuma(p[0],p.slice(1),['','x','x²','x³'])
}
const enunciado=m=>'y = '+formula(m)
function candidatas(filas){
 const lista=[]
 const proponer=m=>{
  if(m&&filas.every(([x,y])=>aplicar(m,x)===Number(y)))lista.push(m)
 }
 const pol=polinomio(filas)
 proponer(pol)
 if(lista.length&&pol.p.length<=3)return lista
 const [x,y]=filas[0]
 if(x*y!==0n)proponer({familia:inversa,p:[x*y]})
 proponer(distancia(filas,0n))
 proponer(centro(filas))
 if(y&&filas.at(-1)[1]){
  for(const sentido of [1n,-1n]){
   const [x0,y0]=sentido===1n?filas[0]:filas.at(-1)
   for(let b=2n;b<=10n;b++)proponer({familia:exponencial,p:[b,sentido,x0,y0]})
  }
 }
 // Con d+1 puntos cualquier tabla admite un interpolante de grado d.
 // Para ese ajuste saturado, preferir una ley que explique más filas
 // que sus parámetros y requiera menos coeficientes. Si empatan, como
 // x² y |x| en −1, 0, 1, se pide otra entrada sin elegir arbitrariamente.
 if(lista.length>1&&lista[0]===pol&&pol.p.length===filas.length+1){
  const coste=pol.p.slice(1).filter(x=>x!==0n).length
  const simple=lista.slice(1).some(m=>coste>(
   m.familia===inversa||m.familia===absoluta&&!m.p[2]?1:2))
  if(simple)lista.shift()
 }
 return lista
}
function proponerEntrada(xs,opciones){
 const vistas=new Set(xs)
 const nuevas=new Set()
 const probar=x=>{if(admisible(x)&&!vistas.has(x))nuevas.add(x)}
 if(xs.length>1){
  probar(2*xs.at(-1)-xs.at(-2));probar(2*xs[0]-xs[1])
 }
 for(let i=0;i<=32;i++){probar(i);probar(-i)}
 for(const x of xs){probar(x+1);probar(x-1);probar(-x)}
 const variantes=opciones.length>1
 let parcial
 for(const x of nuevas){
  const valores=opciones.map(m=>aplicar(m,BigInt(x)))
  if(!valores.length)return x
  if(variantes&&new Set(valores).size<2)continue
  if(valores.every(admisible))return x
  if(valores.some(admisible))parcial??=x
 }
 return parcial
}

export function inferir59(pares){
 if(!Array.isArray(pares)||pares.length>24)return incompatible('Admito hasta 24 pares de entrada y salida.')
 const lecturas=new Map()
 for(let i=0;i<pares.length;i++){
  const fila=propio(pares,i)
  if(!Array.isArray(fila)||fila.length!==2)return incompatible('Cada ejemplo requiere una entrada y una salida.')
  const x=propio(fila,0),y=propio(fila,1)
  if(!admisible(x)||!admisible(y))return incompatible('Usa enteros entre −1 000 000 y 1 000 000.')
  if(lecturas.has(x)&&lecturas.get(x)!==y)return incompatible('Para x = '+x+' hay dos salidas distintas. Necesito aclarar cuál es válida.')
  lecturas.set(x,y)
 }
 const xs=[...lecturas.keys()].sort((a,b)=>a-b)
 if(xs.length<3)return {estado:'ambigua',motivo:'Necesito al menos tres entradas distintas.',prueba:proponerEntrada(xs,[])}
 const filas=xs.map(x=>[BigInt(x),BigInt(lecturas.get(x))])
 const opciones=candidatas(filas)
 if(!opciones.length)return incompatible('Ninguna regla de las familias disponibles explica todos los pares.')
 const prueba=proponerEntrada(xs,opciones)
 if(opciones.length>1){
  return {estado:'ambigua',motivo:'Varias reglas coinciden en los datos actuales.',prueba:prueba??proponerEntrada(xs,[]),
   alternativas:opciones.map(enunciado)}
 }
 const m=opciones[0]
 return {estado:'candidata',familia:m.familia,formula:enunciado(m),parametros:m.p.map(String),
   ejemplos:filas.length,...(prueba===undefined?{}:{prueba})}
}

// El modelo sobrevive a JSON. La fórmula se regenera a partir de parámetros
// acotados y se compara como texto. Nunca se ejecutan expresiones de entrada.
function recuperar(modelo){
 if(!modelo||typeof modelo!=='object'||propio(modelo,'estado')!=='candidata')return null
 const familia=propio(modelo,'familia'),a=propio(modelo,'parametros')
 if(!Array.isArray(a)||a.length>5)return null
 const p=[]
 for(let i=0;i<a.length;i++){
  const s=propio(a,i)
  if(typeof s!=='string'||s.length>80||!/^(?:0|-?[1-9]\d*)$/.test(s))return null
  p.push(BigInt(s))
 }
 if(familia===exponencial){
  if(p.length!==4||p[0]<2n||p[0]>10n||abs(p[1])!==1n||abs(p[2])>1000000n||!p[3]||abs(p[3])>1000000n)return null
 }else if(familia===inversa){
  if(p.length!==1||!p[0]||abs(p[0])>1000000000000n)return null
 }else if(familia===absoluta){
  if(p.length!==4||abs(p[0])>1000000n||p[1]<=0n||!p[3])return null
 }else{
  const grado=grados.indexOf(familia)
  if(grado<0||p.length!==grado+2||p[0]<=0n||grado>0&&!p.at(-1))return null
 }
 const m={familia,p}
 return propio(modelo,'formula')===enunciado(m)?m:null
}
export function predecir59(modelo,x){
 if(!admisible(x))return null
 const m=recuperar(modelo)
 return m?aplicar(m,BigInt(x)):null
}
