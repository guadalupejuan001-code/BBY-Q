// El selector de 73 puede ordenar también antecedentes de una réplica.
// Sólo se entrenan coeficientes sobre cantidades. El vocabulario es el del hilo.
import {readFileSync} from 'node:fs'
import {terminos59,normal59} from './indice59.mjs'
import {producto} from './modeloSelector73.mjs'
const vacias=new Set('bien puede puedes gracias favor otra otro todos siempre creo puedo nada alguna tengo saber algo puedes mas quiero tengo ser cada mejor pero tambien ahora hacer ser hizo habia tener duda solo cosas dime siempre entonces hablar gustaria entender decir pasar interesa sobre'.split(' '))
export function huellaTurno73(s){
 const x=normal59(s).split(' '),w=terminos59(s).filter(t=>t.length>=3&&!vacias.has(t)).slice(0,52),tri=new Set()
 for(const p of w)for(let i=0;i+3<=p.length;i++)tri.add(p.slice(i,i+3))
 return {w:new Set(w),pref:new Set(w.filter(p=>p.length>=5).map(t=>t.slice(0,4))),tri,
  n:x.length,pregunta:/[¿?]/.test(s),personal:x.some(t=>['me','mi','mis','yo'].includes(t)),otro:x.some(t=>['te','tu','tus','ti'].includes(t)),
  breve:x.length<8,enlace:'y pero si no eso porque entonces tambien ya del lo es con pues claro esa ese'.split(' ').includes(x[0])}
}
function cruce(a,b){
 if(a.size>b.size)return cruce(b,a)
 let n=0
 for(const t of a)if(b.has(t))n++
 return n
}
const cos=(n,a,b)=>n/Math.sqrt((a.size||1)*(b.size||1))
export function rasgosTurno73(a,b){
 const n=cruce(a.w,b.w),p=cruce(a.pref,b.pref),t=cruce(a.tri,b.tri)
 return [+!!n,Math.log1p(n),cos(n,a.w,b.w)*3,n/(a.w.size||1),+!!p,cos(p,a.pref,b.pref)*2,
  cos(t,a.tri,b.tri)*4,Math.sqrt(cos(t,a.tri,b.tri)),+(a.pregunta&&b.enlace),+(a.pregunta&&b.breve),
  +(a.pregunta&&b.pregunta),+(a.personal&&b.otro),+(a.otro&&b.personal),+(a.personal&&b.personal),
  +(a.otro&&b.otro),+a.breve,+a.pregunta,Math.log1p(a.n)/5]
}
let pesos
export function referente73(q,historia){
 if(!historia.length)return null
 pesos??=JSON.parse(readFileSync(new URL('./datos/enlaceTurnos73.json',import.meta.url)))
 const b=huellaTurno73(q)
 let mejor=null
 for(const [i,h] of historia.entries()){
  const edad=historia.length-1-i
  for(const origen of ['q','r']){
   const a=origen==='q'?h.u:h.v
   if(!a)continue
   const x=rasgosTurno73(a,b)
   // La antigüedad deshace empates, no constituye por sí sola evidencia léxica.
   const fuerza=producto(x,pesos)-.38*Math.log1p(edad)
   if(!mejor||fuerza>mejor.fuerza)mejor={h,edad,origen,fuerza,pista:!!(x[0]||x[4])}
  }
 }
 return mejor
}
