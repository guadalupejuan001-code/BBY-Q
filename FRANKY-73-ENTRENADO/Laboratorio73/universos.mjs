// Cada caso se determina únicamente por familia, índice y semilla.
// Los oráculos no llaman a la función cuyo resultado se comprueba.
import {extraer73,proyectar73} from '../codigo37/app/esquemas73.mjs'
import {consecuencias73,estructura73} from '../codigo37/app/causas73.mjs'
import {inducir73,inferir73,sondear73} from '../codigo37/app/programas73.mjs'
import {estudiar73} from '../codigo37/app/estrategias73.mjs'
import {crearSemantica72} from '../codigo37/app/semantica72.mjs'
import {plan72} from '../codigo37/app/planes72.mjs'

export const cuotas={semantica:2000000,abstraccion:1800000,metacognicion:1500000,causalidad:1200000,
 metaaprendizaje:1000000,memoria:800000,composicion:600000,investigacion:500000,invencion:300000,simulacion:300000}
const serie=(n,f)=>{const a=[];for(let i=0;i<n;i++)a.push(f(i));return a}
const orden=(n,r)=>{const a=serie(n,i=>i+1);for(let i=n-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const igualdad=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const salida=(entrada,esperado,real,tipo,confianza=0)=>({entrada,esperado,real,tipo,confianza,ok:igualdad(esperado,real)})
function causal(r){
 // Índices renumerados al azar y requisitos conjuntos con alternativas.
 const n=6+r(13),raices=2+r(3),nombres=orden(n,r),reglas=[],hechos=[],hacer=[]
 const opciones=[]
 for(let j=0;j<n;j++){
  if(j<raices){
   if(r(7))hechos.push(nombres[j]*(r(2)?1:-1))
  }else{
   const lista=serie(1+r(2),()=>serie(1+r(Math.min(j,3)),()=>r(j)*(r(3)?1:-1)))
   opciones[j]=lista
   for(const xs of lista)reglas.push([nombres[j],...xs.map(i=>nombres[Math.abs(i)]*(i<0?-1:1))])
  }
 }
 for(const i of orden(n,r).slice(0,1+r(3)))hacer.push(i*(r(2)?1:-1))
 function oraculo(cortes){
  const estado=[]
  for(let j=0;j<n;j++){
   const id=nombres[j]
   const f=cortes.find(x=>Math.abs(x)===id)??hechos.find(x=>Math.abs(x)===id)
   if(f){estado[id-1]=Number(f>0);continue}
   if(!opciones[j]){estado[id-1]=-1;continue}
   const ramas=opciones[j].map(xs=>{
    const vs=xs.map(x=>{const v=estado[nombres[Math.abs(x)]-1];return v<0?-1:Number(v===Number(x>=0))})
    return vs.includes(0)?0:Math.min(...vs)
   })
   estado[id-1]=ramas.includes(1)?1:ramas.includes(-1)?-1:0
  }
  return estado
 }
 const m=estructura73(n,reglas)
 return salida([reglas,hechos,hacer],[oraculo([]),oraculo(hacer)],[consecuencias73(m,hechos),consecuencias73(m,hechos,hacer)],'intervenciones '+hacer.length)
}
function semantica(r){
 // Patrones de roles abstractos. La identidad canónica de un caso excluye
 // la grafía de las variables sustituidas. El signo marca un rol o un literal.
 const k=2+r(5),n=8+r(13)
 const xs=serie(n,()=>r(2)?-1-r(10):r(k))
 xs[0]=-1;xs[1]=0
 const pos=xs.filter(u=>u>=0),ys=serie(2+r(8),()=>r(4)?pos[r(pos.length)]:-1-r(10))
 ys[0]=pos[r(pos.length)]
 const render=(arr,t)=>arr.map(j=>j<0?'letra'+(-j):'rol'+(j+7*t))
 const pares=serie(2+r(3),i=>[render(xs,i),render(ys,i)])
 const m=extraer73(pares),q=render(xs,5)
 let modo='positivo'
 if(r(3)===0){q[0]='desconocido';modo='ancla'}
 else if(r(3)===0){
  const j=xs.findIndex((e,i)=>e>=0&&xs.indexOf(e)<i)
  if(j>=0){q[j]='distinto';modo='correferencia'}
 }
 return salida([xs,ys,modo],modo==='positivo'?render(ys,5):null,proyectar73(m,q),modo)
}
const leyes=[
 (a,b)=>a+b,(a,b)=>a-b,(a,b)=>a*b,(a,b)=>a>b?a:b,(a,b)=>a<b?a:b,(a,b)=>a>b?a-b:b-a,
 (a,b)=>Math.floor(a/b),(a,b)=>a-Math.abs(b)*Math.floor(a/Math.abs(b)),a=>a*a,a=>a+a,a=>-a,a=>a<0?-a:a,
 (a,b)=>(a+b)**2,(a,b)=>a*a-b,(a,b)=>(b-a)*b,(a,b)=>a*Math.max(a,b),
 (a,b)=>Math.abs(b-a)+b,(a,b)=>Math.min(b,a*b),(a,b)=>2*a*b,(a,b)=>Math.floor(a/b)+b,
 (a,b,c)=>Math.max(a+b,c),(a,b,c)=>a*b-c,(a,b,c)=>(a-b)*c,(a,b,c)=>Math.abs(a-b)+c
]
export function problema73(r,tipo,n){
 const f=leyes[tipo],d=f.length
 const vistos=new Set(),a=[]
 const limite=20+r(100)
 while(a.length<n){
  const x=serie(d,()=>r(limite*2+1)-limite)
  if(!x[1]&&d>1||vistos.has(x.join(',')))continue
  vistos.add(x.join(','));a.push([...x,f(...x)])
 }
 return a
}
export function azar73(seed){
 let s=seed||1
 return n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s*n/4294967296)}
}
export function caso73(f,i,semilla,base={}){
 const r=azar73((Math.imul(i+1,2654435761)^Math.imul(Object.keys(cuotas).indexOf(f)+2,566779)^semilla)>>>0)
 const z=()=>r(401)-200
 if(f==='semantica')return semantica(r)
 if(f==='causalidad')return causal(r)
 if(f==='memoria'){
  const g=crearSemantica72(),h=crearSemantica72(),fechas=orden(5+r(5),r)
  const t=r(fechas.length+1),s='p'+r(1000),otra='p'+(1001+r(500)),v='d'+r(100)
  const relacion=['titular','estado','color','en'][r(4)]
  for(const tiempo of fechas)g.hecho(s,relacion,v+tiempo,{tiempo})
  g.hecho(s,relacion,otra,{perspectiva:otra})
  const rectifica=!!r(2)
  if(t&&rectifica)g.hecho(s,relacion,otra,{tiempo:t,corregir:true})
  h.cargar(JSON.parse(JSON.stringify(g.exportar())))
  g.borrar()
  return salida([s,otra,v,relacion,t,fechas,rectifica],[!t?null:rectifica?otra:v+t,otra,null],
    [h.consulta(s,relacion,null,{tiempo:t}).valor,h.consulta(s,relacion,null,{perspectiva:otra}).valor,g.consulta(s,relacion).valor],relacion)
 }
 if(f==='composicion'||f==='simulacion'){
  const a=r(65)-32,b=r(65)-32,c=r(65)-32,d=r(65)-32,t=a+b,n=2+r(20),campo=r(n)
  const x=serie(n,z),u=serie(n,z)
  const pasos=[{id:'I-07',usa:['a','b','c','d'],da:'t'},{id:'trayectoria',usa:['x','u','t'],da:'y'}]
  if(r(2))pasos.reverse()
  const plan={meta:'y',datos:{x,u,a,b,c,d},pasos}
  if(f==='composicion'){
   const p=pasos.find(p=>p.da==='y');p.campo=campo
   return salida(plan,x[campo]+u[campo]*t,plan72({},null,plan).valor,'pasos '+pasos[0].id)
  }
  const y=plan72({},null,plan)
  const vuelta={meta:'z',datos:{y:y.valor,u,t:-t},pasos:[{id:'trayectoria',usa:['y','u','t'],da:'z'}]}
  return salida(plan,[x.map((v,j)=>v+t*u[j]),x],[y.valor,plan72({},null,vuelta).valor],n+'D')
 }
 if(f==='metaaprendizaje'){
  const tipo=r(4)?r(12):12+r(8),filas=problema73(r,tipo,9+r(6))
  // Se generan también regímenes con observaciones iniciales correlacionadas.
  if(leyes[tipo].length===2&&r(2)){
   for(let j=0;j<3;j++){
    const a=201+r(25)+j*31,b=a+(tipo===6||tipo===7?-2:0)
    filas[j]=[a,b,leyes[tipo](a,b)]
   }
  }
  const h=estudiar73(filas,base)
  return {...salida(filas,filas.slice(-3).map(x=>x.at(-1)),h.elegido.predicciones,tipo),alternativa:h.registros[0].aciertos,aciertos:h.elegido.aciertos,metodo:h.metodo}
 }
 if(f==='metacognicion'||f==='investigacion'){
  const a=2+r(1000),b=1+r(500),t=r(5)
  const juegos=[[(x,y)=>x+y,(x,y)=>x*2,(x,y)=>y*2],[(x,y)=>x-y,(x,y)=>Math.abs(x-y)],[(x,y)=>x,(x,y)=>Math.max(x,y)],[(x,y)=>y,(x,y)=>Math.min(x,y)],[(x,y)=>x+y,(x,y)=>x-y]]
  const funcs=juegos[t],inicial=[[a,a],[b+a,b+a]].map(([x,y])=>[x,t===4?0:y,funcs[0](x,t===4?0:y)])
  const candidatas=serie(4+r(6),()=>[z(),z()])
  const m=inducir73(inicial)
  // La respuesta necesita acuerdo entre las leyes generadoras compatibles.
  // No presupone que la gramática contenga toda extensión matemáticamente posible.
  const s=sondear73(m,candidatas)
  if(!s)throw Error("Ninguna entrada informativa")
  if(f==='investigacion'){
   const ley=funcs[r(funcs.length)],x=[z(),z()]
   const segundo=inducir73([...inicial,[...s.x,ley(...s.x)]])
   const y=inferir73(segundo,x)
   return salida([inicial,candidatas,s.x,ley(...s.x),x],ley(...x),y.valor,t,y.confianza)
  }
  const [u,v]=candidatas[0],pred=inferir73(m,[u,v])
  const incompatible=inducir73([...inicial,[...inicial[0].slice(0,2),inicial[0][2]+1]])
  const acierto=pred.valor===null||funcs.every(fn=>fn(u,v)===pred.valor)
  return salida([inicial,candidatas],[true,'contradiccion',true],[acierto,incompatible.estado,!!s&&!inicial.some(([x,y])=>x===s.x[0]&&y===s.x[1])],t,pred.confianza)
 }
 const tipo=f==='invencion'?12+r(12):r(12),filas=problema73(r,tipo,5+r(5)),test=filas.pop()
 const modelo=inducir73(filas),p=inferir73(modelo,test.slice(0,-1))
 return salida([filas,test.slice(0,-1)],test.at(-1),p.valor,tipo,p.confianza)
}
