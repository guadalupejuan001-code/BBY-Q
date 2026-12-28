// Normalización sólo en el borde de una consulta. No se corrigen nombres,
// valores ni declaraciones mediante similitud ortográfica.
import {normal59,terminos59} from './indice59.mjs'
import {grupo,articulo,correccion,copula} from './semlexico72.mjs'
const sueltas=grupo('oye oyee a aver ver disculpa anda eh bro entonces bueno mira dime sabes recuerdas puedes decirme recordarme seria favor por pues ahora recuerdame aclarame recuerdeme indicame necesito quisiera saber va o sea asi que anda y con todo eso resulta final al tu me sabes segun entiendo dale venga porfa porfis plis')
const prec=grupo('de por para hacia a en con sobre desde hasta')
const abiertas=grupo('que cuales cual como cuando cuanto cuantos cuantas adonde donde quien quienes')
const breves=new Map(Object.entries({k:'qué',q:'qué',ke:'qué',qe:'qué',qeu:'qué',kien:'quién',kn:'quién',dnd:'dónde',dnde:'dónde',dond:'dónde',onde:'dónde',cual:'cuál',kual:'cuál',kuando:'cuándo',cndo:'cuándo',kmo:'cómo',como:'cómo',cuantoss:'cuántos'}))
const cierre=grupo('gracias favor porfa plis porfis anda')
const tokens=s=>s.normalize('NFC').match(/[\p{L}\p{N}]+(?:[-_][\p{L}\p{N}]+)*/gu)??[]
export function directa73(s,informal=false){
 const t=tokens(s),a=t.map(normal59)
 if(t.length<2||t.length>36||s.includes('=')||s.includes('→'))return null
 let i=0
 while(i<a.length&&sueltas.has(a[i])&&!abiertas.has(a[i])&&
  !(prec.has(a[i])&&(abiertas.has(a[i+1])||breves.has(a[i+1]))))i++
 const pre=prec.has(a[i])?1:0,j=i+pre
 if(j>=t.length-1||j>11||!abiertas.has(a[j])&&!breves.has(a[j]))return null
 if(informal&&(!j&&!breves.has(a[j])||/^[¿¡]|[.!?]$/u.test(s)))return null
 if(alguna(a.slice(0,i),grupo('segun recuerda'))||a.slice(0,j).includes('si'))return null
 let fin=a.length
 if(cierre.has(a.at(-1))){
  fin--
  if(a[fin-1]==='por')fin--
 }
 if(j>=fin-1)return null
 const cambiar=breves.has(a[j])&&!abiertas.has(a[j])
 if(cambiar)t[j]=breves.get(a[j])
 if(!i&&fin===a.length&&!cambiar)return null
 return '¿'+t.slice(i,fin).join(' ')+'?'
}
const alguna=(xs,g)=>xs.some(x=>g.has(x))
const retiro=grupo('anulado anulada retiro retiraron cancelo cancelado cancelada error rectifico equivocacion confundido confundida confundi equivoque equivocado equivocada incorrecta incorrecto descarto descarte invalido falsa falso cambiaron cambiamos cambio cambie distinto distinta perdio')
const laguna=grupo('falta pendiente ignoro desconozco desconoce nadie confirmar olvide determinar desconocido desconocida duda')
const sinAsunto=grupo('he ha hemos confundido confundida confundi equivoque corrijo rectifico perdon error dato equivocado equivocada anterior cambie cambiaron cambio otra otro distinta distinto exacto exacta dicho dije incorrecta incorrecto ignoro confirmado confirmar pendiente falta olvide cierto incorrectamente realidad aclarar desconozco duda acerca respecto sitio')
const grupos={
 'día':'dia fecha',hora:'hora horario',color:'color tono tonalidad',material:'material',
 lugar:'lugar ubicacion sitio posicion donde destino',nombre:'nombre apodo',persona:'persona quien responsable',
 cantidad:'cantidad numero total cuantas cuantos',importe:'precio coste costo importe',idioma:'idioma lengua'
}
const ejes=new Map(Object.entries(grupos).flatMap(([k,v])=>v.split(' ').map(x=>[x,k])))
const ejesDe=xs=>new Set(xs.map(k=>ejes.get(k)).filter(Boolean))
export function cambioEje73(q,filas,r){
 const xs=normal59(q).split(' '),ejesQ=ejesDe(xs)
 if(ejesQ.size!==1||!r?.evidencia?.length||alguna(xs,grupo('antes cree dijo segun inicialmente originalmente pensaba era')))return null
 const eje=[...ejesQ][0]
 const masReciente=r.evidencia.slice().sort((a,b)=>b.turno-a.turno||b.clausula-a.clausula)[0]
 const temas=terminos59(q).filter(k=>!ejes.has(k))
 for(let i=filas.length-1;i>=0;i--){
  const f=filas[i],p=normal59(f.s).split(' '),campos=ejesDe(p)
  if(!campos.size)continue
  const cancela=alguna(p,retiro)||alguna(p,correccion)||alguna(p,laguna)||p.includes('no')&&p.includes('se')
  if(!cancela)continue
  if(!campos.has(eje))return 'ajeno'
  if(f.i<masReciente.turno||f.i===masReciente.turno&&f.j<=masReciente.clausula)break
  if(i>0&&filas[i-1].i!==masReciente.turno&&!p.some(x=>temas.includes(x)))break
  // No trasladar una retractación de un objeto a otro.
  const relevantes=terminos59(f.s).filter(x=>!copula.has(x)&&!articulo.has(x)&&!sinAsunto.has(x)&&!ejes.has(x)&&!abiertas.has(x))
  if(relevantes.some(x=>!temas.includes(x)))return null
  if(r.valor!=null&&!p.includes(normal59(r.valor)))return f
  break
 }
 return null
}
export function separarPeticion73(s,indirecta){
 if(!indirecta||indirecta.entrada||!s.includes(','))return indirecta
 const marca=s.lastIndexOf(',')
 const prefijo=s.slice(0,marca).trim()
 if(alguna(normal59(prefijo).split(' '),retiro)&&alguna(normal59(s).split(' '),new Set(ejes.keys())))return null
 if(!prefijo||normal59(prefijo).split(' ').every(k=>sueltas.has(k)))return indirecta
 // «<hecho>, no sé dónde» mantiene el cambio, sin convertir la
 // incertidumbre del hablante en una nueva afirmación positiva.
 return {...indirecta,entrada:prefijo}
}
