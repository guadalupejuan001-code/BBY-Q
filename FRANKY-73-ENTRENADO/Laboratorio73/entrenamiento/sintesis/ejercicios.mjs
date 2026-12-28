// Generador externo al motor. Cada dominio sortea operaciones, columnas,
// entradas y signos. Las etiquetas proceden de una segunda implementación.
const operaciones={
 suma:(x,y)=>x+y,resta:(x,y)=>x-y,producto:(x,y)=>x*y,
 menor:(x,y)=>x<y?x:y,mayor:(x,y)=>x>y?x:y,distancia:(x,y)=>Math.abs(y-x),
 cociente:(x,y)=>Math.floor(x/y),resto:(x,y)=>x-Math.abs(y)*Math.floor(x/Math.abs(y)),
 doble:x=>x+x,cuadrado:x=>x**2,negativo:x=>0-x,modulo:x=>x<0?-x:x
}
const dominios=[
 // operaciones de combinación, de dos entradas y de una entrada
 ['balances','suma resta suma resta distancia','producto suma resta producto','doble cuadrado negativo'],
 ['geometria','suma distancia producto producto','distancia resta suma','cuadrado modulo cuadrado'],
 ['envolventes','mayor menor distancia','suma resta producto distancia','doble cuadrado modulo'],
 ['repartos','cociente resto suma resta','producto suma mayor menor','modulo doble cuadrado'],
 ['magnitudes','suma resta producto','mayor menor distancia','modulo cuadrado doble']
].map(([nombre,...listas])=>[nombre,...listas.map(t=>t.split(' '))])
const uniforme=['uniforme',...[2,2,1].map(n=>Object.keys(operaciones).filter(k=>operaciones[k].length===n))]
const sim=new Set(['suma','producto','menor','mayor','distancia'])
function particion(n,r,a,b){
 if(sim.has(r)&&a>b)[a,b]=[b,a]
 // La partición agrupa todas las asignaciones de columnas y todos los
 // dominios de una terna. La aridad 4 se retiene por completo.
 const clave=[n,r,a,b].join('.')
 let h=2166136261
 for(const c of clave)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0
 return {clave,ajuste:n<4&&h%4!==0}
}
export function generador73(semilla){
 let s=semilla
 const azar=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s*n/4294967296)}
 const uno=v=>v[azar(v.length)]
 return function ejercicio(n,ajuste=false,libre=false,cantidad=16){
  if(ajuste&&n===4)throw Error('La aridad cuatro se reserva para evaluar.')
  for(let intento=0;intento<5000;intento++){
   const [dominio,combinacion,binaria,unaria]=libre?uniforme:uno(dominios)
   const raiz=uno(combinacion)
   const p=n===1?1:n===4?2:1+azar(2)
   const q=n===1?1:n===4||n===3&&p===1?2:1+azar(2)
   const a=uno(p===1?unaria:binaria),b=uno(q===1?unaria:binaria)
   const partic=particion(n,raiz,a,b)
   if(partic.ajuste!==ajuste)continue
   const columnas=Array.from({length:n},(_,i)=>i)
   const extra=[]
   while(columnas.length)extra.push(columnas.splice(azar(columnas.length),1)[0])
   while(extra.length<p+q){
    const j=azar(n)
    if(!extra.slice(p).includes(j))extra.push(j)
   }
   const izq=extra.slice(0,p),der=extra.slice(p)
   const rama=(op,ix,x)=>operaciones[op](...ix.map(i=>x[i]))
   const ley=x=>operaciones[raiz](rama(a,izq,x),rama(b,der,x))
   const filas=[],anotadas=new Set()
   for(let k=0;k<250&&filas.length<cantidad;k++){
    const radio=filas.length<3?12:filas.length<12?45:130
    const x=Array.from({length:n},()=>azar(2*radio+1)-radio)
    const y=ley(x)
    if(!Number.isSafeInteger(y)||Math.abs(y)>1e12||anotadas.has(String(x)))continue
    anotadas.add(String(x));filas.push([...x,y])
   }
   if(filas.length<cantidad)continue
   return {filas,dominio,clave:partic.clave}
  }
  throw Error('No se pudo generar una tabla válida.')
 }
}
