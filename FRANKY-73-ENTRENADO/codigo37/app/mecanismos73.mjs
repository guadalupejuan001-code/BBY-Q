// Inducción supervisada de mecanismos booleanos pequeños a partir de ensayos.
// Primero se eliminan las conjunciones refutadas. Después se buscan TODAS las
// coberturas mínimas dentro del presupuesto. Cortar la búsqueda impide afirmar.
import {estructura73,consecuencias73} from './causas73.mjs'
const bit=x=>x===0||x===1
const valida=(xs,n)=>Array.isArray(xs)&&xs.length===n&&xs.every(bit)
const prueba=(xs,clausula)=>clausula.every(i=>xs[Math.abs(i)-1]===Number(i>0))
const dominio=n=>Array.from({length:1<<n},(_,t)=>Array.from({length:n},(_,j)=>(t>>j)&1))
export function aprenderMecanismo73(datos){
 if(!Array.isArray(datos)||!datos.length||datos.length>128)throw Error('Se requieren de 1 a 128 observaciones binarias.')
 const n=datos[0]?.length-1
 if(!(n>=1&&n<=6)||!datos.every(f=>valida(f,n+1)))throw Error('Usa de 1 a 6 entradas binarias seguidas de la salida binaria.')
 const vistas=new Map()
 for(const f of datos){
  const x=f.slice(0,-1),k=x.join('')
  if(vistas.has(k)&&vistas.get(k)[n]!==f[n])return {n,estado:'contradiccion',repetir:x,reglas:[]}
  vistas.set(k,f)
 }
 const filas=[...vistas.values()],pos=filas.filter(f=>f[n]),neg=filas.filter(f=>!f[n])
 const libre=dominio(n).filter(x=>!vistas.has(x.join('')))
 if(!pos.length||!neg.length)return {n,estado:'insuficiente',reglas:[],repetir:libre[0]??null}
 const candidatas=[]
 function generar(i,cl){
  // Si una subcláusula basta, toda extensión tiene mayor coste y menor cobertura.
  if(!neg.some(f=>prueba(f,cl))){
   const cubre=pos.reduce((a,f,j)=>prueba(f,cl)?a|(1n<<BigInt(j)):a,0n)
   if(cubre)candidatas.push({cl,cubre})
   return
  }
  for(let j=i;j<=n;j++)for(const signo of [j,-j])generar(j+1,[...cl,signo])
 }
 generar(1,[])
 const primas=candidatas.filter(({cl})=>!candidatas.some(o=>o.cl.length<cl.length&&o.cl.every(t=>cl.includes(t))))
 primas.sort((u,v)=>u.cl.length-v.cl.length)
 const caminos=pos.map((_,j)=>primas.flatMap((p,i)=>p.cubre&(1n<<BigInt(j))?[i]:[]))
 const orden=caminos.map((v,j)=>({b:1n<<BigInt(j),v})).sort((a,b)=>a.v.length-b.v.length)
 let mejor=Infinity,revisadas=0
 const soluciones=new Map(),estados=new Set()
 function buscar(falta,coste,elegidas){
  if(++revisadas>30000||coste>mejor)return
  const id=elegidas.join()
  if(estados.has(id))return
  estados.add(id)
  if(falta===0n){
   if(coste<mejor){mejor=coste;soluciones.clear()}
   if(soluciones.size<=64)soluciones.set(id,elegidas.map(i=>primas[i].cl))
   return
  }
  if(coste+2>mejor)return
  for(const i of orden.find(x=>x.b&falta).v){
   const {cubre,cl}=primas[i]
   buscar(falta&~cubre,coste+1+cl.length,[...elegidas,i].sort((a,b)=>a-b))
   if(revisadas>30000)return
  }
 }
 buscar((1n<<BigInt(pos.length))-1n,0,[])
 if(revisadas>30000||soluciones.size>64)return {n,estado:'presupuesto',reglas:[],revisadas}
 const reglas=[...soluciones.values()]
 let desacuerdo=0,repetir=null
 for(const x of libre){
  const favor=reglas.filter(r=>r.some(c=>prueba(x,c))).length
  const s=favor*(reglas.length-favor)
  if(s>desacuerdo){desacuerdo=s;repetir=x}
 }
 return {n,estado:repetir?'ambiguo':'hipotesis',reglas,repetir,revisadas,coste:mejor,observadas:filas.length}
}
export function aplicarMecanismo73(m,x,hacer=[]){
 if(!valida(x,m.n)||!Array.isArray(hacer)||hacer.length>m.n||
   !hacer.every(i=>Number.isInteger(i)&&i&&Math.abs(i)<=m.n)||new Set(hacer.map(Math.abs)).size!==hacer.length)
   throw Error('Revisa la consulta binaria y las intervenciones con signo, una por entrada.')
 const hechos=x.map((b,i)=>b?i+1:-1-i)
 const opciones=m.reglas.map(r=>{
  const red=estructura73(m.n+1,r.map(c=>[m.n+1,...c]))
  return consecuencias73(red,hechos,hacer).at(-1)
 })
 return opciones.length&&opciones.every(y=>y===opciones[0])?opciones[0]:null
}
export function experimento73({datos,consulta,hacer=[]}){
 const m=aprenderMecanismo73(datos)
 const valor=aplicarMecanismo73(m,consulta),alterno=aplicarMecanismo73(m,consulta,hacer)
 return {...m,valor,alterno,confianza:valor===null?0:.5,
   alcance:'Hipótesis de coste mínimo. La intervención presupone entradas manipulables y un mecanismo estable.'}
}
