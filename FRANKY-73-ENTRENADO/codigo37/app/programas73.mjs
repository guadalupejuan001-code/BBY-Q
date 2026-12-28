// Síntesis inductiva sobre entradas enteras. Los árboles sólo contienen
// índices de argumentos, constantes y operaciones de una gramática local.
import {binarias73 as binarios,unarias73 as unarios,simetricas73 as simetricos} from './gramaticaSintesis73.mjs'
import {modoSintesis73,buscarSintesis73} from './modeloSintesis73.mjs'
import {descubrir73} from './motorDescubrimiento73.mjs'
const entero=(x,tope=1e12)=>Number.isSafeInteger(x)&&Math.abs(x)<=tope
function aplicar(op,a,b){
 if(a===null||b===null)return null
 let r
 switch(op){
  case 'suma':r=a+b;break
  case 'resta':r=a-b;break
  case 'producto':r=a*b;break
  case 'menor':r=Math.min(a,b);break
  case 'mayor':r=Math.max(a,b);break
  case 'distancia':r=Math.abs(a-b);break
  case 'cociente':r=Math.floor(a/b);break
  case 'resto':r=(a%Math.abs(b)+Math.abs(b))%Math.abs(b);break
  case 'negativo':r=-a;break
  case 'modulo':r=Math.abs(a);break
  case 'cuadrado':r=a*a;break
  case 'doble':r=2*a;break
  case 'inferior':r=Number(a<b);break
  case 'xor':case 'y':case 'o':
   // No truncar operandos que excedan el dominio de bits de JS.
   if((a|0)!==a||(b|0)!==b)return null
   r=op==='xor'?a^b:op==='y'?a&b:a|b;break
  default:return null
 }
 return entero(r)?r:null
}
export function ejecutar73(p,x){
 if(Number.isInteger(p))return x[p]??null
 if(p[0]==='constante')return entero(p[1])?p[1]:null
 if(p[0]==='si'){
  const c=ejecutar73(p[1],x)
  return c===null?null:ejecutar73(p[c?2:3],x)
 }
 return aplicar(p[0],ejecutar73(p[1],x),p.length===3?ejecutar73(p[2],x):undefined)
}
const insertar=(p,hojas)=>Number.isInteger(p)?hojas[p]:p[0]==='constante'?p:[p[0],...p.slice(1).map(h=>insertar(h,hojas))]
const tam=p=>Number.isInteger(p)||p[0]==='constante'?1:1+p.slice(1).reduce((s,h)=>s+tam(h),0)
const dim=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(x=>entero(x,1000000))
export function tabla73(a,n=a?.[0]?.length-1){
 if(!Array.isArray(a)||a.length<1||a.length>96||n<1||n>4||!a.every(f=>Array.isArray(f)&&dim(f.slice(0,-1),n)&&entero(f[n])))
  throw Error('Da entre una y 96 filas con 1–4 entradas enteras y la salida al final.')
 return n
}
const catalogo=new Map()
function repertorio(n){
 if(catalogo.has(n))return catalogo.get(n)
 const hojas=Array.from({length:n},(_,i)=>i)
 const una=[]
 for(const a of hojas){
  for(const op of unarios)una.push([op,a])
  for(const b of hojas)if(a!==b)for(const op of binarios)if(!simetricos.has(op)||a<b)una.push([op,a,b])
 }
 const dos=[]
 for(const p of una){
  for(const op of unarios)dos.push([op,p])
  for(const a of hojas)for(const op of binarios){
   dos.push([op,p,a])
   if(!simetricos.has(op))dos.push([op,a,p])
  }
 }
 const t=[hojas,una,dos]
 catalogo.set(n,t)
 return t
}
function* derivadas(n,biblioteca){
 const hojas=repertorio(n)[0]
 for(const {aridad,programa,nombre} of biblioteca.slice(-12)){
  if(aridad>n||tam(programa)>25)continue
  // Aplicar una función conocida a cada asignación inyectiva de argumentos.
  function* permutar(orden){
   if(orden.length!==aridad){
    for(const i of hojas)if(!orden.includes(i))yield*permutar([...orden,i])
    return
   }
   const p=insertar(programa,orden)
   yield {p,nombre}
   for(const op of unarios)yield {p:[op,p],nombre}
   for(const i of hojas)for(const op of binarios){
    yield {p:[op,p,i],nombre}
    if(!simetricos.has(op))yield {p:[op,i,p],nombre}
   }
  }
  yield*permutar([])
 }
}
export function inducir73(datos,biblioteca=[]){
 const n=tabla73(datos),vistos=new Map(),filas=[]
 let revisadas=0
 for(const f of datos){
  const k=f.slice(0,-1).join(',')
  if(vistos.has(k)){
   if(vistos.get(k)!==f[n])return {n,estado:'contradiccion',reglas:[],filas,conflicto:[k,vistos.get(k),f[n]]}
  }else{vistos.set(k,f[n]);filas.push(f.slice())}
 }
 const base={n,filas,reglas:[]}
 if(filas.length<2)return {...base,estado:'insuficiente',revisadas}
 if(new Set(vistos.values()).size===1){
  // Mantener la constante como rival hasta observar variación.
  base.fijo=filas[0][n]
  return {...base,estado:'insuficiente',reglas:repertorio(n).slice(0,2).flat().filter(p=>filas.every(f=>ejecutar73(p,f)===base.fijo)),revisadas}
 }
 const pasa=p=>filas.every(f=>ejecutar73(p,f)===f[n])
 const reglas=[]
 for(const nivel of repertorio(n)){
  for(const p of nivel){revisadas++;if(pasa(p))reglas.push(p)}
  // Una proyección del argumento puede ocultar una operación con otro
  // argumento fijo o correlacionado. También contrastar el primer nivel.
  if(reglas.length&&nivel!==repertorio(n)[0])return {...base,estado:'hipotesis',reglas,revisadas}
 }
 const usados=new Set(),claves=new Set()
 for(const {p,nombre} of derivadas(n,biblioteca)){
  if(++revisadas>24000)return {...base,reglas:[],estado:'presupuesto',revisadas}
  if(!pasa(p))continue
  const id=JSON.stringify(p)
  if(!claves.has(id)){base.reglas.push(p);claves.add(id);usados.add(nombre)}
 }
 // Sólo se amplía una búsqueda agotada. El aprendizaje explícito conserva
 // la precedencia y una fuente revocada deja de producir derivaciones.
 if(!base.reglas.length&&filas.length>=3&&modoSintesis73!=='inicial'){
  const {reglas,estado,extra}=buscarSintesis73(n,pasa,24000-revisadas)
  revisadas+=extra
  if(estado==='sin ajuste'&&process.env.FRANKY_SIN_DESCUBRIMIENTO!=='1'&&modoSintesis73==='entrenado'){
   const r=descubrir73(n,filas,pasa,aplicar,24000-revisadas)
   return {...base,reglas:r.reglas,estado:r.estado,sintesis:modoSintesis73,revisadas:revisadas+r.extra,
    descubrimiento:r.familia,techo:r.techo,origenes:[]}
  }
  return {...base,reglas,estado,sintesis:modoSintesis73,revisadas,origenes:[]}
 }
 return {...base,estado:base.reglas.length?'hipotesis':'sin ajuste',revisadas,origenes:[...usados]}
}
export function inferir73(m,x){
 if(!dim(x,m.n))throw Error('La consulta requiere '+m.n+' enteros de magnitud hasta un millón.')
 const anterior=m.filas.find(f=>x.every((v,i)=>f[i]===v))
 if(anterior&&m.estado!=='contradiccion')return {estado:'conocido',valor:anterior[m.n],confianza:1}
 if(m.fijo!==undefined)return {estado:'insuficiente',valor:null,confianza:0}
 const candidatos=[...new Set(m.reglas.map(p=>ejecutar73(p,x)))]
 if(candidatos.length!==1||candidatos[0]===null)return {estado:m.reglas.length?'ambiguo':m.estado,valor:null,confianza:0,candidatos:candidatos.slice(0,12)}
 return {estado:'hipotesis',valor:candidatos[0],confianza:Math.min(m.techo??(m.sintesis ? .25 : .7),m.filas.length/16)}
}
// Los candidatos sólo aportan entradas. Nunca se leen sus etiquetas aquí.
export function sondear73(m,entradas){
 if(!Array.isArray(entradas)||entradas.length>96||!entradas.every(x=>dim(x,m.n)))throw Error('Se requieren hasta 96 entradas válidas sin etiqueta.')
 let mejor=null
 for(const x of entradas){
  if(m.filas.some(f=>x.every((v,i)=>v===f[i])))continue
  const votos=new Map()
  for(const p of m.reglas){
   const y=ejecutar73(p,x)
   votos.set(y,1+(votos.get(y)??0))
  }
  if(m.fijo!==undefined)votos.set(m.fijo,1+(votos.get(m.fijo)??0))
  let pares=(m.reglas.length+Number(m.fijo!==undefined))**2
  for(const k of votos.values())pares-=k*k
  const distancia=Math.min(...m.filas.map(f=>x.reduce((s,v,i)=>s+Math.abs(v-f[i]),0)))
  if(!mejor||pares>mejor.pares||pares===mejor.pares&&distancia>mejor.distancia)
   mejor={x,pares,distancia,opciones:votos.size}
 }
 return mejor
}
