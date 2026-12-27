// Separar una hipótesis sobre la forma de una relación de su escala
// local. Solo se ensaya una base explícita del mismo tipo y en la misma
// unidad si se solicita conservar el modelo. La tasa se recalcula en destino.
import {normal59 as n,raiz59} from './indice59.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const enlace=/\b(?:mism[ao] (?:modelo|idea|regla|principio|patron|criterio|relacion|esquema|estructura|logica|forma|metodo)|transfier\w*|traslad\w*|aplic[ao]\w*|lleva (?:ese|esa|la|el|esto|eso)|como antes|otro dominio)\b/
const pregunta=/\b(?:cuant[oa]s?|estima|calcula|predice|que (?:precio|cantidad|espacio|tamaño|importe|coste|costo|peso|volumen|distancia)|cual seria el (?:importe|precio|resultado))\b/
const indicio=/\b(?:cuest\w*|cost\w*|valen?|pag\w+|gast\w*|consum\w*|usa\w*|ocup\w*|requie\w*|necesit\w*|gener\w*|pesan?|produc\w*|rinden?|recorr\w*|sum[aá]n?|utiliz\w*|cubr\w*|emplean?|cobran?|salen por|me salen|demand\w*|equival\w*|imprim\w*|aport\w*|corresponden?)\b/
const perdida=/\b(?:no (?:siempre |se )?(?:conserva|mantiene|cumple|hay|es|sigue|resulta|respeta)|deja de|ya no|se rompe|se pierde la proporcion|no proporcional|inversamente|proporcion inversa|no lineal|cambia (?:la|el|con|segun|al)|variable|por tramos|tarifas? (?:diferentes|distintas)|descuentos?|promocion|cada vez (?:mas|menos)|a veces|depende de|se modifica|no sabemos si)\b/
const fijo=/\b(?:(?:tarifa|cuota|parte|base|cuantia|cantidad|suma|comision|tasa|cargo|costo|coste|pago|precio|gasto|importe|monto|consumo|valor|termino|tiempo|canon|tramo) (?:inicial |minim[oa] )?(?:fij[oa]|de arranque|de apertura|de entrada|inicial|base)|fij[oa] (?:mas|al|y)|(?:cargo|costo|pago|tarifa|cuota) de inicio|aun (?:sin|cuando no))\b/
const directa=/\b(?:proporcion (?:directa|constante)|proporcionalidad directa|directamente proporcional(?:es)?|proporcional(?:es)? a|misma proporcion|razon constante|misma razon|factor constante|(?:precio|costo|coste|cantidad|tasa|importe|ritmo|rendimiento) (?:por unidad )?constante|(?:precio|coste|costo|cantidad) (?:por unidad )?(?:no cambia|se mantiene)|al doble .{0,50}doble|sin (?:cuota|tarifa|cargo|costo|coste|gasto) fij[ao])\b/
const otra=/\b(?:traduce|traduccion|reescribe|conjuga|deletrea|repite|frase|cuantos caracteres|cuantas letras|no (?:aprendas|respondas|calcules|analices|guardes|registres|memorices)|solo escucha|privado|pausa|olvida|borra|cambio de tema|otro tema|corrijo|correccion|deshaz|en serie|en paralelo|velocidad media|pasos por hora|tareas por minuto)\b/
const corte=/\b(?:no|excepto|salvo|aproximadamente|al menos|unos|unas|menos de|mas de|gratis|comprime\w*|compresion|redondeo|distintos?|distintas?|tal vez|quizas?|ahorro|merma|se pierde|doble tarifa|recargo|impuestos?|mas barato|mas caro|varios|varias)\b/
const digital=/^(?:[kKMGT]?i?[Bb])$/
const misma=(a,b)=>digital.test(a)||digital.test(b)?a===b:raiz59(n(a))===raiz59(n(b))
const limite='La predicción exige la misma cantidad marginal por unidad. Con un importe fijo hay que separarlo antes de escalar. Una tasa variable exige otro modelo.'
const forma=t=>{
 const sin=t.replace(/\bsin (?:cuota|tarifa|cargo|costo|coste|gasto) fij[ao]\b/g,'')
 if(/\b(?:costo|coste|precio|importe|tarifa|cantidad|tasa) fij[oa] por (?:cada |unidad|[a-zñ]+)\b/.test(t)&&!/\b(?:mas|aparte|inicial|adicional|base|arranque|se agrega|tambien)\b/.test(t))return 'directa'
 if(fijo.test(sin)&&!/^no /.test(t))return 'fija'
 if(perdida.test(t)||/\b(?:no|nunca|tal vez|quizas|sin saber)\b/.test(t)&&directa.test(t))return 'rota'
 const dobles=t.match(/\b(?:duplic\w+|doble|doblar|doblo|dobla)\b/g)
 if(directa.test(t)||dobles?.length===2&&!/\b(?:no|nunca|sin saber|depende)\b/.test(t))return 'directa'
 return ''
}
function cantidades(q){
 const palabras=q.match(/[\p{L}]+|\d+/gu)||[]
 const datos=[]
 for(let i=0;i<palabras.length;i++){
  const w=n(palabras[i])
  if(w==='un'||w==='una'||w==='uno'||cantidad56(w)===null&&w!=='ciento')continue
  let v=cantidad56(w),s=i+1
  if(!/^\d/.test(w))for(let j=Math.min(palabras.length,i+9);j>i+1;j--){
   const a=palabras.slice(i,j).join(' ')
   if(/\d/.test(a))continue
   const c=cantidad56(a)
   if(c!==null){v=c;s=j;break}
  }
  if(v===null||v>1_000_000)return []
  const u=palabras[s]
  if(!u||/\d/.test(u)||/^(?:de|la|el|y|o|son|un|para|mas|menos|con|en|por|a|cada|al|si)$/.test(n(u)))return []
  datos.push({v,u})
  i=s
 }
 return datos
}
const racional=(a,b)=>{
 let x=a,y=b
 while(y)[x,y]=[y,x%y]
 return x===b?String(a/b):(a/x)+'/'+(b/x)
}
function resultado(c){
 const {x,y,z,fuente,tipo,cuota,heredada}=c
 const uno=sustantivo56(x.u)?.baseSingular||x.u
 const tasa=y.u+' por '+uno
 const duda=(patron,texto)=>({patron,texto,prueba:texto,fuente,limite})
 if(tipo==='rota')return duda('proporción sin confirmar','No puedo garantizar una proporción constante. Puede cambiar la cantidad de '+tasa+'. Me falta la relación nueva o una medición para el tamaño solicitado.')
 if(!tipo)return duda('modelo de escala pendiente','Me falta el modelo. ¿Se mantiene constante la cantidad de '+tasa+' o hay una parte fija o cambios de tarifa? Un solo par de datos no determina el resultado.')
 if(tipo==='fija'&&cuota===undefined)return duda('parte fija más importe por unidad','No basta la cantidad total para distinguir el costo fijo del importe por '+uno+'. Necesito la parte fija, la tasa por unidad o un segundo par de datos del nuevo caso.')
 if(!x.v||!y.v||cuota>y.v)return duda('referencia insuficiente','Necesito una referencia positiva con un total al menos igual a la parte fija.')
 const base=cuota??0
 const factor=y.v-base
 const valor=racional(base*x.v+z.v*factor,x.v)
 const op=(base?base+' + ('+y.v+' − '+base+')':y.v)+' × '+z.v+' ÷ '+x.v
 const patron=tipo==='fija'?'parte fija más importe por unidad':'proporcionalidad directa'
 const frase=heredada?'Si «mismo modelo» incluye conservar la parte fija de '+base+' '+y.u+' una sola vez':tipo==='fija'?'Si el importe fijo se paga una sola vez y se conserva la tasa marginal':'Si se mantiene la misma proporción'
 return {patron,fuente,limite,
  texto:frase+', para '+z.v+' '+z.u+' corresponden '+valor+' '+y.u+'. '+op+' = '+valor+'.',
  prueba:(heredada?'Supuse que la parte fija se conserva. Si cambia, necesito su valor local. ':'')+'La tasa del destino es '+racional(factor,x.v)+' '+tasa+'. Al multiplicarla por '+x.v+(base?' y sumar la parte fija de '+base:'')+' recupero '+y.v+' '+y.u+'.'}
}
export function crearEscala69(){
 let anterior=null
 function borrar(){anterior=null}
 function turno(q){
  const prev=anterior
  borrar()
  if(typeof q!=='string'||q.length>700||/[\p{C}]/u.test(q)||q.trim().startsWith('/')||reservado24(q)||sinRegistro45(q))return null
  const t=n(q)
  if(!t||otra.test(t)||/\d[.,]\d|[-+−]\s*\d|%|\d\s*\/\s*\d/.test(q))return null
  const regla=forma(t)
  const solicita=pregunta.test(t)
  if(!prev&&!regla&&!enlace.test(t))return null
  if(prev?.x&&!solicita&&regla&&!/[?¿]/.test(q)){
   const importes=cantidades(q)
   const cuota=regla==='fija'&&importes.length===1&&misma(importes[0].u,prev.y.u)&&!/(?:por cada|por unidad)/.test(t)?importes[0].v:undefined
   if((importes.length||/\d/.test(q))&&cuota===undefined)return null
   const c={...prev,tipo:regla,fuente:prev.fuente+' '+q,cuota,heredada:false}
   if(regla==='fija'&&cuota===undefined)anterior=c
   return resultado(c)
  }
  if(!solicita){
   if(regla&&!/[?¿]/.test(q)){
    anterior={tipo:regla,fuente:q}
    if(regla==='fija'&&directa.test(t)&&!corte.test(t)&&!perdida.test(t)&&!/\b(?:sin|nunca|quizas|duda|fals[oa])\b/.test(t)){
     const datos=cantidades(q)
     if(datos.length===1&&/\bfij[ao] (?:es |vale )?(?:de )?\d+ /.test(t)){
      anterior.base=datos[0]
      return {patron:'Parte fija y parte proporcional.',texto:'Distingo una parte fija de '+datos[0].v+' '+datos[0].u+' y otra que depende de la cantidad.',prueba:'La parte fija se cuenta una vez. La otra se calcula por unidad.',limite,fuente:q}
     }
    }
   }
   return null
  }
  if((!prev&&!enlace.test(t))||!indicio.test(t))return null
  // La 68 ya maneja los enunciados que explicitan su propia proporción
  // (incluida la búsqueda inversa). Evitar cambiar su ruta.
  if(!['rota','fija'].includes(prev?.tipo)&&/\b(?:proporcion|proporcional|rendimiento|del mismo tamaño|del mismo peso|iguales|identicos|identicas)\b/.test(t)&&!perdida.test(t)&&!fijo.test(t))return null
  const d=cantidades(q)
  if(d.length!==3)return null
  const [x,y,z]=d
  if(!misma(x.u,z.u)||misma(x.u,y.u))return null
  const unidadSolicitada=q.match(/cu[aá]nt[ao]s\s+([\p{L}]+)\s+(?:ocup|cost|val|gas|consum|requier|gener|us|necesit|pes)/iu)?.[1]
  if(unidadSolicitada&&!misma(unidadSolicitada,y.u)&&!/^(?:me|se|nos|le)$/i.test(unidadSolicitada))return null
  // Una alusión a «la misma razón» no elimina una condición explícita
  // del caso de origen. Un cambio en el destino tiene prioridad.
  const tipo=corte.test(t)||regla==='rota'?'rota':regla==='fija'?'fija':prev?.tipo||regla||''
  const c={tipo,fuente:prev?.fuente||q,x,y,z}
  if(tipo==='fija'&&prev?.base&&misma(prev.base.u,y.u)&&/\b(?:mism[oa] (?:modelo|cuota|base|parte fija|importe fijo)|conserv\w+ (?:la |el )?(?:base|parte fija|importe fijo))\b/.test(t)&&!/\b(?:otra|otro|distint\w*|diferente\w*|cambia\w*|solo|unicamente|desconocid\w*|por sesion)\b/.test(t)){
   c.cuota=prev.base.v
   c.heredada=true
  }
  if(tipo==='fija'||!tipo)anterior=c
  return resultado(c)
 }
 return {turno,borrar}
}
