// Una pauta de posiciones no es una prioridad entre atributos. Ambos
// mecanismos solo mantienen la pauta o la lista que espera una aclaración.
import {normal59 as n} from './indice59.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const limite='El orden exige una posición distinta por elemento. Para comparar hace falta el mismo atributo en todos los candidatos. Un empate requiere otra regla.'
const duda=texto=>({texto,prueba:texto,limite,patron:'Falta precisar la pauta de elección.',fuente:'',duda:true})
const ordinales=['primer','segund','tercer','cuart','quint','sext','septim','octav','penultim','ultim']
const ordinal=new RegExp('\\b(?:el|la) ('+ordinales.join('|')+')[oa]\\b','g')
const entre=/^(?:y )?(?:(?:despues|luego|por ultimo|al final|finalmente|a continuacion|enseguida|entonces|al terminar) )?$/
function posiciones(t,pendiente){
 const ms=[...t.matchAll(ordinal)]
 if(ms.length<2||!pendiente&&!/\b(?:primero el|primero la|orden|posiciones|despues|luego|al final|finalmente)\b/.test(t))return null
 for(let i=1;i<ms.length;i++){
  const anterior=ms[i-1]
  const puente=t.slice(anterior.index+anterior[0].length,ms[i].index).trimStart()
  if(!entre.test(puente))return null
 }
 const indices=ms.map(m=>m[1]==='ultim'?ms.length:m[1]==='penultim'?ms.length-1:ordinales.indexOf(m[1])+1)
 if(indices.length>8||Math.max(...indices)>indices.length||new Set(indices).size!==indices.length)return duda('Las posiciones faltan o se repiten. ¿Qué posición ocupa cada elemento en el orden de salida?')
 return {tipo:'orden',indices,patron:'Elijo las posiciones '+indices.join(', ')+', contando desde el principio de la lista.'}
}
function nombres(q){
 const parte=q.split('¿')[0].replace(/\s*(?:en qu[eé] orden|qu[eé] orden|c[oó]mo (?:los|las) )[^?]*\?$/iu,'').trim().replace(/[.;,]+$/,'')
 const m=parte.match(/(?:^|[\s,:])([\p{Lu}][\p{L}-]*(?:\s*,\s*[\p{Lu}][\p{L}-]*){0,6}\s+(?:y|e)\s+[\p{Lu}][\p{L}-]*)$/u)
 if(!m)return null
 return m[1].split(/\s*,\s*|\s+(?:y|e)\s+/u)
}
const comparaciones=[
 ['fecha',-1,/\b(?:mas (?:antigu[oa]|viej[oa]|tempran[oa])|fecha mas temprana|de menor año)\b/,'la fecha más antigua'],
 ['fecha',1,/\b(?:mas (?:reciente|nuev[oa]|modern[oa]|tardi[oa])|de mayor año)\b/,'la fecha más reciente'],
 ['duracion',1,/\b(?:mas (?:larg[oa]|extens[oa])|mayor duracion|dura mas)\b/,'la mayor duración'],
 ['duracion',-1,/\b(?:mas (?:cort[oa]|breve)|menor duracion|dura menos)\b/,'la menor duración']
]
function prioridad(t,pendiente){
 if(!pendiente&&!/\b(?:conserva|elige|escoge|guarda|prefiere|selecciona|prioriza|gana|criterio|se queda con|busca)\b/.test(t))return null
 const principal=t.split(/\b(?:aunque|a pesar de|sin importar|en vez de|en lugar de|antes que|independientemente de)\b/)[0]
 const matches=comparaciones.filter(([, ,re])=>re.test(principal))
 if(!matches.length)return null
 if(matches.length!==1)return duda('¿Qué atributo tiene prioridad, la fecha o la duración?')
 const [campo,signo,,etiqueta]=matches[0]
 return {tipo:'atributo',campo,signo,patron:'El criterio es '+etiqueta+'.'}
}
function candidatos(q){
 const formato=/(?:^|[\s,:;])([\p{Lu}][\p{L}-]*(?: [\p{Lu}][\p{L}-]*){0,2})\s*,?\s*\(?(?:(?:de|del|en) )?([12]\d{3})\s*(?:,|y|con|de)\s*(?:dura )?(\d{1,4})\s*(?:minutos?|min)\b/gu
 const datos=q.replace(/^(?:Compiten|Participan|Aparecen|Figuran|Hay|Tenemos|Concursan|Quedan|Presentan) +/u,'')
 const filas=[...datos.matchAll(formato)].map(([,nombre,fecha,duracion])=>({nombre,fecha:+fecha,duracion:+duracion}))
 if(filas.length<2||filas.length>8||filas.some(x=>!x.duracion)||q.match(/\d+/g)?.length!==2*filas.length)return null
 return filas
}
function aplicar(regla,lista){
 const {patron}=regla
 const meta={patron,fuente:patron,limite}
 const etiquetas=lista.map(x=>n(x.nombre||x))
 if(new Set(etiquetas).size!==lista.length)return duda('Hay nombres repetidos. ¿Cómo distingo a los candidatos?')
 if(regla.tipo==='orden'){
  if(lista.length!==regla.indices.length)return duda('La pauta tiene '+regla.indices.length+' posiciones y la lista '+lista.length+' elementos. ¿Qué orden corresponde a esta lista?')
  const orden=regla.indices.map(i=>lista[i-1])
  return {...meta,texto:orden.join(' → ')+'. '+patron,prueba:regla.indices.map((i,j)=>'Posición '+i+' para '+orden[j]).join('. ')+'.'}
 }
 const {campo,signo}=regla
 const mejor=Math.max(...lista.map(x=>signo*x[campo]))
 const ganan=lista.filter(x=>signo*x[campo]===mejor)
 if(ganan.length!==1)return duda('Hay empate entre '+ganan.map(x=>x.nombre).join(' y ')+'. '+patron+' ¿Cómo se desempata?')
 const unidad=campo==='fecha'?'':' minutos'
 const prueba=lista.map(x=>x.nombre+' ('+x[campo]+unidad+')').join(', ')+'. '+patron
 return {...meta,texto:'Elige '+ganan[0].nombre+'. '+prueba,prueba}
}
export function crearOrdenar70(){
 let memoria=null
 function borrar(){memoria=null}
 function turno(q){
  const h=memoria
  borrar()
  if(typeof q!=='string'||q.length>800||q.startsWith('/')||reservado24(q)||sinRegistro45(q))return null
  const t=n(q)
  if(/\b(?:no|nunca|excepto|salvo|otra cosa|otro tema|privad[oa]|olvida|quiza|tal vez|al azar|depende)\b/.test(t))return null
  if(!/[¿?]/.test(q)){
   const regla=posiciones(t,h?.tipo==='orden')||prioridad(t,h?.tipo==='atributo')
   if(!regla||regla.duda)return regla
   memoria=regla
   if(h?.lista&&h.tipo===regla.tipo)return aplicar(regla,h.lista)
   return {texto:'Entendido. '+regla.patron,patron:regla.patron,prueba:'Seguí la pauta que indicaste.',limite,fuente:regla.patron}
  }
  const orden=/\b(?:en que orden|que orden|como (?:los|las) (?:eligen|ordenan|escogen))\b/.test(t)
  const seleccion=/\b(?:elig\w*|escog\w*|seleccion\w*|conserv\w*|gan\w*|prefier\w*|qued\w*)\b/.test(t)
  if(orden&&(h?.tipo==='orden'||seleccion&&/\b(?:lista|figuran|aparecen|posiciones)\b/.test(t))){
   const lista=nombres(q)
   if(!lista)return h?.tipo==='orden'?duda('Necesito los nombres en el orden de la lista.'):null
   if(h?.indices){memoria=h;return aplicar(h,lista)}
   memoria={tipo:'orden',lista}
   return duda('Conozco la lista, pero falta la pauta de elección. ¿En qué orden se toman las posiciones?')
  }
  if(!seleccion||!/(?:minutos?|min)\b/.test(t)||!/\b[12]\d{3}\b/.test(t))return null
  const lista=candidatos(q)
  if(!lista)return h?.campo?duda('Necesito el año y la duración en minutos de cada opción, con nombres distintos.'):null
  if(h?.campo){memoria=h;return aplicar(h,lista)}
  memoria={tipo:'atributo',lista}
  return duda('Falta el criterio de selección. ¿Debo comparar fechas o duraciones y buscar el valor mayor o el menor?')
 }
 return {turno,borrar}
}
