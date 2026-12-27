// Las denominaciones son sintagmas. Mantener un título completo o una
// etiqueta numérica evita convertir cualquier nombre del hilo en respuesta.
import {grupo} from './semlexico72.mjs'
import {texto,oraciones,emitir,ambiguedad} from './creenciasBase73.mjs'
const articulos=grupo('el la los las mi mis un una unos unas su sus tu tus esa ese esta este')
const excluir=grupo('que de del para al a cual como cual cuando donde se le en por segun ya ahora hoy yo me lo mas con quien nos es son')
const nombres=grupo('nombre titulo denominacion apodo')
const codigos=grupo('numero codigo identificador etiqueta clave')
const enlace=grupo('de del la el los las y en con')
const veto=grupo('si ni nunca quizas otro otra sin pero tampoco antes luego salvo excepto entonces ayer pasado mañana ninguno ninguna vez hacia siendo enmienda perdon')
const relativo=grupo('llamar denominar apodar titular')
const propio=t=>t&&/^\p{Lu}/u.test(t.t)
const nominal=x=>x&&x.n===null&&!articulos.has(x.k)&&!excluir.has(x.k)&&!x.forma
function etiqueta(ts){
 if(!ts.length||ts.length>7||!propio(ts[0])||enlace.has(ts.at(-1).k))return false
 if(ts.some(t=>t.n!==null||t.forma||veto.has(t.k)))return false
 return ts.every((x,i)=>!i||!excluir.has(x.k)||enlace.has(x.k))
}
const misma=(a,b)=>a.raiz===b.raiz||a.k===b.k
function compatible(xs,solicitud){
 // Sin un poseedor explícito, compartir nombre de clase no basta para
 // atribuirle al hablante el objeto de otro.
 if(solicitud.some(t=>['mi','mis','yo'].includes(t.k))){
  if(xs.some(t=>['su','sus','tu','tus'].includes(t.k)))return false
  if(!xs.some(t=>['mi','mis','me'].includes(t.k)||t.forma?.persona===1))return false
 }
 return true
}
export function denominaciones73(filas,q,{leer}){
 if(q.length<3||q.length>22||q.some(x=>veto.has(x.k)||x.n!==null))return null
 const i=q.findIndex(t=>nombres.has(t.k)||codigos.has(t.k))
 const tipo=i>=0&&codigos.has(q[i].k)?'codigo':'nombre'
 if(!q.some(t=>['como','cual','que'].includes(t.k)))return null
 if(i<0&&!(q.some(t=>relativo.has(t.v))&&q.some(t=>t.k==='como')))return null
 if(i>=0&&i>4)return null
 // Un artículo permite leer como sustantivo un homógrafo verbal.
 // La oración de relativo sólo filtra si se menciona la misma acción.
 const relativoEn=q.findIndex((t,k)=>k>2&&t.k==='que')
 const principal=relativoEn<0?q:q.slice(0,relativoEn)
 const condicion=relativoEn<0?[]:q.slice(relativoEn+1).filter(x=>!excluir.has(x.k)&&!articulos.has(x.k)&&!['estar','haber','ser'].includes(x.v))
 const temas=principal.filter((t,k)=>k!==i&&(nominal(t)||articulos.has(q[k-1]?.k)&&t.n===null&&!excluir.has(t.k)))
 if(temas.length!==1)return null
 const [tema]=temas
 const es=oraciones(filas,leer)
 if(!es)return null
 const lecturas=[]
 for(const e of es){
  const xs=e.xs,j=xs.findIndex(t=>misma(t,tema))
  if(j<0||!compatible(xs,q)||!condicion.every(t=>xs.some(a=>misma(t,a))))continue
  if(e.fuente||e.neg||e.enmienda||e.previa||xs.some(x=>veto.has(x.k)))return null
  const cola=xs.slice(j+1)
  if(tipo==='codigo'){
   if(!j||!['en','de','del','al','la','el','mi','su','un','una'].includes(xs[j-1].k))continue
   const ys=codigos.has(cola[0]?.k)?cola.slice(1):cola
   if(ys.length!==1||!/^\d{1,9}$/u.test(ys[0].t)||xs.slice(0,j).some(x=>x.n!==null))continue
   lecturas.push({e,valor:ys[0].t})
  }else{
   const k=cola.findIndex(t=>relativo.has(t.v))
   if(k>=0&&k<=2&&cola.slice(0,k).every(t=>['se','que'].includes(t.k))&&etiqueta(cola.slice(k+1))){
    lecturas.push({e,valor:texto(cola.slice(k+1))})
   }else if(etiqueta(cola)&&articulos.has(xs[j-1]?.k))lecturas.push({e,valor:texto(cola)})
   else if(!cola.length&&articulos.has(xs[j-1]?.k)&&e.f.s.split(',').length===2){
    const [a,b]=e.f.s.split(',').map(leer)
    if(texto(a)===texto(xs)&&etiqueta(b)&&!propio(xs.at(-1)))lecturas.push({e,valor:texto(b)})
   }
  }
 }
 if(!lecturas.length)return null
 const datos=lecturas.map(x=>x.e)
 const valores=new Set(lecturas.map(x=>x.valor))
 if(valores.size>1)return ambiguedad(datos,'¿A cuál de las menciones de «'+tema.t+'» te refieres?')
 const valor=lecturas[0].valor
 return emitir('hipotesis',valor,valor+'.',datos,'denominación vinculada al referente')
}
