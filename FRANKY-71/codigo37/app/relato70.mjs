// Relato de una sola persona y un solo tipo de objeto. Se conservan las
// cantidades y el nombre común, nunca el texto del turno ni un perfil.
import {cantidad56,sustantivo56} from './numero56.mjs'
import {normal59 as n} from './indice59.mjs'
import {crearSaldos64} from './saldos64.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const objetos=new Map()
for(const voz of 'carta paleta canica estampa galleta moneda lápiz libro ficha bolita flor globo hoja cuaderno caramelo dulce pieza manzana pelota juguete boleto postal semilla pera piedra naranja botella sobre pegatina botón caja'.split(' ')){
 const f=sustantivo56(voz)
 for(const forma of [f.baseSingular,f.basePlural])objetos.set(n(forma),f)
}
const suma='me (?:regalan|regalaron|regalaran|regalasen|dan|dieron|dieran|diesen|daran|devuelven|devolvieron|devolvieran)|recibo|recibi|recibire|recibiera|gano|gane|ganara|ganare|compro|compre|comprare|comprara|encuentro|encontre|encontrara'
const resta='(?:me )?(?:comi|como|comere|comiera)|me (?:quitan|quitaron|quitaran|quitasen|roban|robaron|robaran)|regalo|regale|regalare|regalara|doy|di|diera|dare|pierdo|perdi|perdere|perdiera|vendo|vendi|vendiera|vendere|entrego|entregue'
const movimiento=new RegExp('^(?:('+suma+')|('+resta+')) (?:otras? |otros? )?([a-zñ]+|[0-9]+)(?= |$)')
const inicial=/^(?:yo )?(tengo|tenia|tendre|tuviera|tuviese|empece con) ([a-zñ]+|\d+) ([a-zñ]+)(?= |$)/
const pregunta=/(?:^| )cuant[ao]s(?: ((?!me )[a-zñ]+))? (?:tengo|tendria|tendre|me quedan|me quedarian|me quedaran|me quedaron|quedan|quedarian)(?: ahora| al final| en total| realmente| en realidad)?$/
const hipotetico=/^(?:(?:que (?:pasaria|pasa|ocurriria) )?si |(?:imagina|supongamos|supon) que )/
const temporal=/^(?:y |luego |ahora |entonces |despues |ayer |hoy |mañana |al final )+/
const saludo=/^(?:(?:a ver|oye|bro|wey|we|pz|pues|franky|ok|okay|va|bueno|dale|mira|anda|entonces|porfa) )+/
const despedida=/(?: (?:xd+|jaja(?:ja)*|porfa|por favor|bro|wey))+$/
const corrige=/^(?:corrijo|correccion|perdon|me equivoque|rectifico|quise decir|mejor dicho) /
const origen=/^(?:(?:al principio|inicialmente) (?:eran|tenia)|(?:eran|tenia)) ([a-zñ]+|\d+)(?: ([a-zñ]+))?(?: al (?:principio|inicio))?$/
const conflicto='¿Quieres corregir la cantidad inicial o un movimiento concreto? Indica si es del saldo real o del ejemplo hipotético.'
const cantidad=s=>{const v=cantidad56(s);return v!==null&&v<=99999?v:null}
const nombrar=h=>h.total+' '+(h.total===1?h.obj.baseSingular:h.obj.basePlural)
const respuesta=h=>(h.sup?'En ese caso tendrías ':'Tienes ')+nombrar(h)+'.'+(h.cuenta?' '+h.cuenta+'.':'')
const incierto='Me falta la cantidad exacta o el objeto del cambio. ¿Cuántos recibes o entregas?'

// Cada operación usa un libro nuevo para que una simulación o un cambio
// rechazado no modifique el inventario de otra conversación.
function calcular(h,movs){
 const libro=crearSaldos64()
 let texto='Tengo '+h.total+' '+h.obj.basePlural,total=h.total
 for(const v of movs){
  total+=v
  if(total<0||total>1e6)return null
  texto+=v<0?' y regalé '+(-v):' y recibí '+v
 }
 const r=libro.turno(texto+'. ¿Cuántas tengo?')
 if(r?.estado!=='comprobado'||!r.texto.endsWith(' = '+total+'.'))return null
 const pasos=[...(h.pasos||[]),...movs]
 return {...h,total,inicio:h.inicio??h.total,pasos:pasos.slice(-12),recortado:h.recortado||pasos.length>12,cuenta:r.datos+' = '+total,prueba:r.prueba}
}

export function crearRelato70(){
 let hecho=null,escenario=null
 const activa=()=>!!(escenario||hecho)
 function borrar(){hecho=null;escenario=null}
 function turno(q){
  const salir=()=>{borrar();return null}
  if(typeof q!=='string'||q.length>320||/[^\p{L}\d .,¿?¡!;]/u.test(q)||/\d[.,]\d/.test(q)||/(?:regaló|compró|vendió|entregó|ganó)(?!\p{L})/iu.test(q)||reservado24(q)||sinRegistro45(q))return salir()
  // Un nombre sin coma delante de «tenía» puede ser el propietario.
  if(/\b(?:franky|bro|wey)\s+ten[ií]a\b/iu.test(q))return salir()
  let t=n(q).replace(saludo,'').replace(despedida,'')
  if(!t||/\b(?:no|nunca|jamas|privad[oa]|secreto|olvida|cambiemos|borra)\b/.test(t))return salir()
  const foco=escenario||hecho
  if(foco){
   if(/^(?:de que (?:estabamos hablando|hablabamos|hablamos)|que estabamos calculando|recuerdas de que hablabamos)$/.test(t))
    return 'Hablábamos de tus '+foco.obj.basePlural+'. '+(hecho&&escenario?'Partimos de '+nombrar(hecho)+'. ':'')+respuesta(foco)
   if(/^(?:como (?:lo )?(?:sabes|calculaste|comprobaste)|por que|compruebalo)$/.test(t))return respuesta(foco)+' '+(foco.prueba||'Es la cantidad de partida que indicaste.')
   const real=t.match(/^(?:y )?(?:en realidad|de verdad|realmente|cuant[ao]s(?: ([a-zñ]+))? (?:tengo|tenia|me quedan) (?:realmente|en realidad|de verdad))$/)
   if(real){
    if(real[1]&&objetos.get(real[1])!==(hecho||foco).obj)return salir()
    if(!hecho)return 'Solo conozco el ejemplo hipotético. ¿Cuántas unidades tienes en realidad?'
    escenario=null
    return respuesta(hecho)
   }
  }
  const rectificar=corrige.test(t)
  if(rectificar)t=t.replace(corrige,'')
  const explicito=/^(?:en realidad|de verdad|realmente) /.test(t)
  if(explicito)t=t.replace(/^(?:en realidad|de verdad|realmente) /,'')
  if(rectificar)t=t.replace(/ con la compra$/,'')
  t=t.replace(temporal,'')
  const condicion=hipotetico.test(t)
  t=t.replace(hipotetico,'').replace(temporal,'')
  const consulta=t.match(pregunta)
  if(consulta)t=t.slice(0,consulta.index).trim()
  const antes=rectificar&&foco?t.match(origen):null
  const inicio=antes?null:t.match(inicial)
  if(/[¿?]/.test(q)&&!consulta&&!condicion)return salir()
  let sup=condicion||/^(?:tuviera|tuviese|tendre)\b/.test(t)||/^mañana /.test(n(q))
  const futuro=/^(?:me (?:regalaran|daran|quitaran|robaran)|(?:me )?comere|recibire|ganare|comprare|regalare|dare|perdere|vendere)\b/
  if(!inicio&&!foco)return null
  let base=foco,corregirMovimiento=false
  if(rectificar&&foco&&!inicio){
   // El verbo de corrección nunca convierte un supuesto en un hecho.
   if(condicion&&!escenario||explicito&&!hecho||escenario&&hecho&&!condicion&&!explicito)return conflicto
   base=explicito?hecho:foco
   if(base.recortado||consulta?.[1]&&objetos.get(consulta[1])!==base.obj)return conflicto
   if(antes){
    if(!/\b(?:al principio|al inicio|inicialmente)\b/.test(t)&&base.pasos?.length&&!/^tenia /.test(t))return conflicto
    if(antes[2]&&objetos.get(antes[2])!==base.obj)return conflicto
    const total=cantidad(antes[1])
    if(total===null)return incierto
    const nuevo={total,obj:base.obj,sup:base.sup}
    const saldo=base.pasos?.length?calcular(nuevo,base.pasos):nuevo
    if(!saldo)return 'La cantidad corregida no cubre las salidas. ¿Cuál era el saldo inicial?'
    if(base.sup)escenario=saldo
    else{hecho=saldo;escenario=null}
    return respuesta(saldo)
   }
   corregirMovimiento=true
   sup=!!base.sup
  }
  if(inicio){
   if(rectificar&&escenario&&!condicion&&!explicito)return conflicto
   const total=cantidad(inicio[2]),obj=objetos.get(inicio[3])
   if(total===null||!obj)return salir()
   base={total,obj,sup}
   t=t.slice(inicio[0].length).trim()
  }else if(!corregirMovimiento&&hecho&&t&&(!sup||!/(?:despues|luego|entonces|a continuacion)/.test(n(q))))base=hecho
  if(consulta?.[1]&&objetos.get(consulta[1])!==base.obj)return salir()
  if(!t&&!inicio){
   if(!consulta)return salir()
   if(hecho&&/\b(?:tengo|me quedan)\b/.test(n(q)))escenario=null
   return respuesta(escenario||hecho)
  }
  const movs=[]
  let previo=null,corte=0
  while(t){
   const proyectado=/^(?:(?:y|luego|despues) )?mañana /.test(t)
   t=t.replace(temporal,'')
   if(proyectado||hipotetico.test(t)||futuro.test(t)){
    if(!sup&&!base.sup&&(inicio||movs.length)){
     corte=movs.length
     previo=movs.length?calcular(base,movs):base
     if(!previo)return 'Hay más salidas que existencias. ¿Falta una entrada?'
    }
    sup=true
    t=t.replace(hipotetico,'').replace(temporal,'')
   }
   const m=t.match(movimiento)
   if(!m||movs.length>=6)return salir()
   if(/^(?:me )?com(?:i|o|ere|iera)$/.test(m[2])&&!/^(?:galleta|caramelo|manzana|pera|paleta|dulce|naranja)$/.test(base.obj.baseSingular))return salir()
   const valor=cantidad(m[3])
   if(valor===null){borrar();return incierto}
   t=t.slice(m[0].length).trim()
   const objeto=t.split(' ')[0]
   if(objetos.has(objeto)){
    if(objetos.get(objeto)!==base.obj){borrar();return 'Son objetos distintos. ¿Qué cantidad quieres calcular por separado?'}
    t=t.slice(objeto.length).trim()
   }
   t=t.replace(/^mas(?: |$)/,'')
   movs.push(m[1]?valor:-valor)
  }
  if(corregirMovimiento){
   const anteriores=base.pasos||[]
   if(sup!==!!base.sup||movs.length!==1||!anteriores.length||anteriores.at(-1)*movs[0]<0)return conflicto
   if(anteriores.length>1&&anteriores.slice(0,-1).some(v=>v*movs[0]>0))return conflicto
   movs.unshift(...anteriores.slice(0,-1))
   base={total:base.inicio,obj:base.obj,sup:base.sup}
  }
  // Al simular, el nuevo libro arranca en el saldo confirmado. Las
  // rectificaciones del supuesto no pueden reemplazar sus movimientos.
  if(previo){
   base={total:previo.total,obj:previo.obj,sup:true}
   movs.splice(0,corte)
  }else if(sup&&!base.sup)base={total:base.total,obj:base.obj,sup:true}
  const nuevo=movs.length?calcular(base,movs):base
  if(!nuevo)return 'Esa cuenta supera las existencias o el límite de cálculo. ¿Falta alguna entrada o hay una cantidad que corregir?'
  if(previo)hecho=previo
  if(sup||base.sup)escenario={...nuevo,sup:true}
  else{hecho=nuevo;escenario=null}
  return respuesta(escenario||hecho)
 }
 return {turno,borrar,activa}
}
