// Relaciones de inclusión locales con procedencia. La transitividad fluye
// de individuo a clase y de clase a superclase, nunca en sentido inverso.
import {lema62,color62,propiedad62} from './regla62.mjs'
import {resultado} from './semrespuesta72.mjs'
const grupo=s=>new Set(s.split(' '))
const alguno=(xs,g)=>xs.some(t=>g.has(t.k))
const cuant=grupo('todos todas cada todo toda cualquier cualesquiera')
const det=grupo('el la los las un una unos unas')
const riesgo=grupo('no excepto salvo menos casi segun quiza quizas tal vez podria posiblemente parece algunos algunas si cuando depende pero o seria llama creer supone cree dijo piensa')
const nombre=x=>!!x&&x.n===null&&!det.has(x.k)&&!cuant.has(x.k)&&!['de','del','que','en','su','es','son','tiene','tienen'].includes(x.k)
const id=t=>lema62(t.k)
const sinDet=xs=>xs.filter(t=>!det.has(t.k)&&!cuant.has(t.k))
function cabeza(xs){
 const i=xs.findIndex(x=>x.k==='de'||x.k==='del')
 const grupo=sinDet(i>=0?xs.slice(0,i):xs)
 return grupo.length===1&&nombre(grupo[0])?grupo[0]:null
}
function aclarar(fs,pregunta){
 return resultado('ambiguo',null,pregunta,fs.map(({s,i,j})=>({turno:i,clausula:j,contenido:s,metodo:'categorías incompatibles'})),0,pregunta)
}
export function categorias72(filas,q,{leer,prueba}){
 const color=q.some(t=>t.k==='color')
 const cantidad=q.findIndex(x=>x.k==='cuantos'||x.k==='cuantas')
 const definicion=q[0]?.k==='que'&&['es','son'].includes(q[1]?.k)
 if(!color&&!definicion&&cantidad<0||alguno(q,riesgo))return null
 const sujeto=q.findIndex(t=>['es','son','tiene','tienen','suman','reunen','poseen'].includes(t.k))
 if(sujeto<1||cantidad>=0&&sujeto<=cantidad+1)return null
 const destino=cabeza(q.slice(sujeto+1))
 if(!destino)return null
 const elementos=[],tam=[],fuente=id(destino)
 for(const f of filas){
  const xs=leer(f.s)
  if(alguno(xs,riesgo))return null
  if(cantidad>=0){
   for(const [j,t] of xs.entries()){
    if(t.n===null||t.n<=1||!xs[j+1]||id(xs[j+1])!==fuente)continue
    if(xs.some(v=>['haber','existir','vivir','tener','ver','encontrar','contar','sumar'].includes(v.v)))tam.push({n:t.n,f})
   }
  }
  const texto=f.s.includes(',')&&xs[0]?.k==='en'?f.s.slice(f.s.indexOf(',')+1):f.s
  for(const parte of texto.split(/;|\s+y\s+/iu)){
   const p=leer(parte)
   const i=p.findIndex(t=>['es','son','tiene','tienen','poseen'].includes(t.k))
   if(i<1)continue
   const a=p.slice(0,i),b=p.slice(i+1),u=cabeza(a)
   if(!u||!b.length)continue
   const general=alguno(a,cuant)||['los','las'].includes(a[0].k)||['un','una'].includes(a[0].k)
   const desde=id(u)
   if(p[i].k==='es'||p[i].k==='son'){
    const v=cabeza(b)
    if(!v)continue
    const propiedad=propiedad62(v.k)
    const tipo=color62(propiedad)?'color':'clase'
    if(tipo==='clase'&&!general&&!det.has(b[0].k))continue
    elementos.push({desde,hasta:id(v),tipo,valor:tipo==='color'?propiedad:v.t,f,general})
   }else if(b.length===2&&b[0].n!==null&&b[0].n>0&&nombre(b[1])){
    elementos.push({desde,hasta:id(b[1]),tipo:'numero',valor:b[0].n,f,general})
   }
  }
 }
 if(!elementos.length||elementos.length>32)return null
 const cola=[{clave:fuente,camino:[]}],vistos=new Set(),opciones=[]
 while(cola.length){
  const {clave,camino}=cola.shift()
  if(vistos.has(clave))continue
  vistos.add(clave)
  for(const e of elementos){
   if(e.desde!==clave||camino.length&&!e.general)continue
   const paso=[...camino,e.f]
   if(e.tipo==='clase'&&!definicion&&camino.length<5)cola.push({clave:e.hasta,camino:paso})
   if(definicion&&e.tipo==='clase'||color&&e.tipo==='color'||
      cantidad>=0&&e.tipo==='numero'&&e.hasta===id(q[cantidad+1])){
    opciones.push({...e,camino:paso})
   }
  }
 }
 if(!opciones.length)return null
 const e=opciones[0],usadas=[...new Set(opciones.flatMap(t=>t.camino))]
 if(new Set(opciones.map(t=>t.valor)).size>1)return aclarar(usadas,'¿Cuál de las descripciones corresponde a '+destino.t+'?')
 if(cantidad>=0&&['suman','reunen','tienen','poseen'].includes(q[sujeto].k)){
  if(tam.length!==1||!e.general)return null
  const n=e.valor*tam[0].n
  if(!Number.isSafeInteger(n))return null
  return prueba([...usadas,tam[0].f],'cantidad por miembro y población explícita',n,.67)
 }
 if(cantidad>=0&&e.general&&e.desde===fuente&&q[sujeto+1]?.k!=='cada'&&!det.has(q[sujeto+1]?.k))return null
 if(!definicion&&e.camino.length<2)return null
 return prueba(usadas,definicion?'clasificación explícita':'propiedad heredada por inclusión',e.valor,.72)
}
