// Una fila es [bits de condiciones, valor medido]. Una explicación
// determinista debe distinguir todo par con valores diferentes.
// Los índices siguen el orden escrito, de izquierda a derecha.
export function discernir43(n,filas){
 if(!Number.isInteger(n)||n<2||n>5||!Array.isArray(filas)||filas.length>128)
  throw Error('Se admiten de 2 a 5 factores y hasta 128 observaciones.')
 const limite=1<<n, indices=m=>Array.from({length:n},(_,i)=>i).filter(i=>m&(1<<(n-1-i)))
 const texto=m=>m.toString(2).padStart(n,'0')
 const observadas=new Map(), conflictos=new Set(), diferencias=new Set()
 for(const f of filas){
  if(!Array.isArray(f)||f.length!==2||typeof f[0]!=='string'||f[0].length!==n||/[^01]/.test(f[0])||!Number.isFinite(f[1]))
   throw Error('Cada observación necesita un bit por factor y una medida finita.')
  const x=parseInt(f[0],2)
  if(observadas.has(x)&&observadas.get(x)!==f[1])conflictos.add(f[0])
  observadas.set(x,f[1])
 }
 // Evitar que la última lectura borre una contradicción.
 if(conflictos.size)return {minimos:[],siguiente:null,imprescindibles:[],conflictos:[...conflictos].sort(),desacuerdos:0}
 for(const [x,y] of observadas) for(const [z,w] of observadas)
  if(x<z&&y!==w)diferencias.add(x^z)
 const candidatas=[]
 for(let m=0;m<limite;m++){
  if(candidatas.some(k=>(m&k)===k)||[...diferencias].some(d=>(d&m)===0))continue
  candidatas.push(m)
 }
 const inter=candidatas.reduce((a,b)=>a&b,limite-1)
 const predicciones=candidatas.map(m=>[m,new Map([...observadas].map(([x,y])=>[x&m,y]))])
 // Repartir los ensayos entre factores y contextos. Priorizar un vecino
 // de una respuesta infrecuente ayuda cuando casi toda la tabla es igual.
 const pares=new Map(),frecuencia=new Map()
 for(const [x,y] of observadas){
  frecuencia.set(y,1+(frecuencia.get(y)||0))
  for(let b=1;b<limite;b<<=1)if(!(x&b)&&observadas.has(x^b))pares.set(b,1+(pares.get(b)||0))
 }
 let siguiente=null,mejor=-1,desacuerdos=0
 for(let x=0;x<limite;x++){
  if(observadas.has(x))continue
  const votos=new Map()
  let cubiertas=0,rivales=0,vecinas=0,pendientes=0,nuevas=0,rareza=0
  for(const [m,p] of predicciones)if(p.has(x&m)){
   const y=p.get(x&m),v=votos.get(y)||0
   rivales+=cubiertas-v;votos.set(y,v+1);cubiertas++
  }
  for(let b=1;b<limite;b<<=1)if(observadas.has(x^b)){
   vecinas++
   if(!(inter&b)){
    pendientes++
    if(!pares.has(b))nuevas++
    rareza=Math.max(rareza,33-frecuencia.get(observadas.get(x^b)))
   }
  }
  // Prioridad lexicográfica. Primero cuenta los pares de hipótesis
  // que pueden refutarse entre sí. Después busca contrastes de un solo
  // cambio, con preferencia por factores que siguen en duda.
  const puntuacion=((((rivales*34+rareza)*6+nuevas)*6+pendientes)*6+vecinas)*32+cubiertas
  if(puntuacion>mejor){mejor=puntuacion;siguiente=texto(x);desacuerdos=rivales}
 }
 return {minimos:candidatas.map(indices),imprescindibles:indices(inter),siguiente,desacuerdos,conflictos:[]}
}
