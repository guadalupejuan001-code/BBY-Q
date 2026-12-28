// El etiquetador propone los papeles. Una lectura solo es utilizable si
// cubre la frase y contiene un único enlace con argumentos contiguos.
import {readFileSync} from 'node:fs'
import {articulos,etiquetar,etiquetas} from './modeloDialogo73.mjs'
import {esColor,grupo,intercambio,movimiento,causa,orden,mental,percepcion} from './semlexico72.mjs'
import {clave,hay,informes,texto} from './creenciasBase73.mjs'

let pesos
function modelo(){
 if(!pesos){
  const ruta=new URL('./datos/dialogoEntrenado73.json',import.meta.url)
  const m=JSON.parse(readFileSync(ruta,'utf8'))
  if(m.version!==1||m.etiquetas.join()!==etiquetas.join())throw Error('Modelo de diálogo incompatible')
  pesos=m
 }
 return pesos
}
const enlace=grupo('a al de del con en le se es son esta estan tiene tienen que quien cual donde como nombre persona cosa objeto halla encuentra llama hecho hecha fabricado fabricada situado situada ubicado ubicada')
const ancla={
 p:grupo('pertenece pertenecen posee poseen propietario propietaria dueño dueña titular propiedad es'),
 n:grupo('nombre llama llaman'),
 m:grupo('material es fabricado fabricada hecho hecha'),
 l:grupo('donde esta estan encuentra halla'),
 c:grupo('color es')
}
const incierto=grupo('no nadie nunca ninguno ninguna ningun otro otra otros otras ambos ambas todos todo toda cada mismo misma excepto salvo antes anteriormente ayer luego despues inicialmente siempre sin solo unico unica posiblemente tal quizas quiza si porque cuando mientras podria puede seria pudiera ejemplo duda dudo imagina recuerdo tampoco ni o y pero sino yo tu usted elijo alguien algo ella ellos ellas esto esa ese eso aqui alli alguno alguna acaso ya antes anteriormente eran era estaba estaban habia mas menos entre desde hasta hacia por para sobre bajo durante')
const interrogativos=grupo('quien que donde como cual')
const bloqueados=new Set([...movimiento,...intercambio,...orden,...causa,...percepcion,...mental,...informes,
 ...grupo('es esta hay son significa significan resulta pasa hizo ocurre encuentra halla llama parece podria tengo prefiere vale cuesta pago compro perdi tieneque')])
const separadores=grupo('a al con')
const prefijos=grupo('oye porfa franky dime')
const propia=t=>/^\p{Lu}/u.test(t.t)

function tramo(tokens,xs){
 if(!tokens?.length)return null
 if(xs.indexOf(tokens.at(-1))-xs.indexOf(tokens[0])+1!==tokens.length)return null
 const a=articulos.has(tokens[0].k)?tokens.slice(1):tokens
 if(!a.length||a.length>7||hay(a,interrogativos)||['de','del','a','en','con','es'].includes(a[0].k))return null
 if(a.some(t=>['es','son','le','se','en','que'].includes(t.k)))return null
 return {id:clave(a),texto:texto(a),tokens:a}
}

// Las palabras gramaticales indican si una relación literal es nominal
// o verbal y conservan el régimen. Nunca se empareja por raíz aproximada.
export function analizarDialogo73(xs,pregunta=false){
 if(xs.length<3||xs.length>22||hay(xs,incierto)||xs.some(t=>t.n!==null&&!articulos.has(t.k)||t.t.length>48))return null
 const {grupos:g,minimo}=etiquetar(modelo(),xs,pregunta)
 if(minimo<.62||g.o?.some(t=>!articulos.has(t.k)&&!enlace.has(t.k)))return null
 const enlaces=etiquetas.slice(3).filter(k=>g[k])
 if(enlaces.length!==1)return null
 const tipo=enlaces[0],pred=g[tipo]
 if(pred.length!==1)return null
 const t=pred[0],k=t.k
 const s=tramo(g.s,xs),v=tramo(g.v,xs)
 if((!!s!==!!g.s)||(!!v!==!!g.v)||pregunta&&!!s===!!v||!pregunta&&(!s||!v))return null
 let rel=tipo
 if(tipo==='r'){
  const nominal=xs.some(z=>['es','se','del','de'].includes(z.k)&&g.o?.includes(z))||
   pregunta&&g.o?.some(z=>z.k==='tiene')
  if(bloqueados.has(k)||enlace.has(k)&&k!=='tiene'||articulos.has(k)||propia(t))return null
  if(nominal)rel='nombre/'+k
  else{
   const prep=g.o?.find(z=>separadores.has(z.k))?.k
   rel='verbo/'+k+'/'+(prep==='al'?'a':prep??'')
  }
 }else{
  if(!ancla[tipo].has(k))return null
  if(tipo==='p'&&k==='es'&&(!xs.some(t=>t.k==='de')||v&&!propia(v.tokens[0])))return null
  if(tipo==='c'&&k==='es'&&!esColor(v?.tokens[0]))return null
  if(tipo==='l'&&!pregunta&&!xs.some(t=>t.k==='en'))return null
  if(tipo==='m'&&k==='es'&&v&&propia(v.tokens[0]))return null
 }
 return {s,v,rel,tipo,predicado:t.t,minimo:+minimo.toFixed(4)}
}

export function nombreFuente(xs){
 if(['segun','conforme'].includes(xs[0]?.k))xs=xs.slice(1)
 if(!xs.length||xs.length>6||hay(xs,incierto)||hay(xs,informes))return null
 return {id:clave(articulos.has(xs[0].k)?xs.slice(1):xs),texto:texto(xs)}
}

export function preguntaDialogo73(q){
 if(q.length>30||q.length<3)return null
 while(prefijos.has(q[0]?.k))q=q.slice(1)
 const i=q.findIndex(t=>t.k==='segun')
 let fuente=null
 if(i>=0){
  const j=i? q.length:q.findIndex(t=>interrogativos.has(t.k))
  if(i===0&&j<2)return null
  const fin=!i&&['de','a','con'].includes(q[j-1]?.k)?j-1:j
  fuente=nombreFuente(q.slice(i+1,fin))
  if(!fuente)return null
  q=i?q.slice(0,i):q.slice(fin)
 }
 const atribucion=q[0]?.k==='quien'&&informes.has(q[1]?.k)&&q[2]?.k==='que'
 if(atribucion)q=q.slice(3)
 else if(!hay(q,interrogativos))return null
 const lectura=analizarDialogo73(q,!atribucion)
 if(!lectura)return null
 return {...lectura,fuente,atribucion,argumento:lectura.s?'s':'v'}
}
