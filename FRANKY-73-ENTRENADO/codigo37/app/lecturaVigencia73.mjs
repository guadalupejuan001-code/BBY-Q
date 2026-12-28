// Un testimonio puede tener un emisor distinto de quien realiza la acción.
// Por ello se separa la voz antes de buscar el predicado y sus argumentos.
import {recursosRelato72} from './relato72.mjs'
import {grupo,articulo,copula,esColor} from './semlexico72.mjs'
import {texto,clave,informes,hay} from './creenciasBase73.mjs'
export {grupo,articulo,esColor,hay,texto,clave}
export const {leer}=recursosRelato72

export const dias=grupo('lunes martes miercoles jueves viernes sabado domingo hoy mañana ayer')
export const meses=grupo('enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre')
const preps=grupo('como a al en de del para por con hasta hacia sobre desde entre bajo')
const interrogativos=grupo('que cual cuales cuando donde adonde como quien quienes cuanto cuanta cuantos cuantas')
const omitir=grupo('y o e pero asi entonces ya luego tambien yo ella ellos ellas nos me lo te le les se aun nada no ni si ahora mismo misma mismos mismas unico unica solo sola todo toda todos todas aqui ahi alli anteriormente antes originalmente finalmente inicialmente final actualidad actualmente primer primera ultimo ultima actual nuevo nueva desde final verdad ultima mas dicho hecho respecto forma manera hay voy va van vamos iba tengo tiene tienen tenia ha he han hemos habia de al del')
const funcionales=new Set([...omitir,...preps,...articulo,...interrogativos,...copula])
export const util=t=>t&&!funcionales.has(t.k)
export const claves=a=>a.filter(util)
const participio=t=>t.v&&t.v.length>=5?t.v.slice(0,-2)+(t.v.endsWith('ar')?'ado':'ido'):null
export const igual=(x,y)=>x.k===y.k||x.raiz===y.raiz||x.v&&y.v===x.v||participio(x)===y.k||participio(y)===x.k
export const comun=(a,b)=>a.filter(t=>b.some(u=>igual(t,u)))
export const identidad=xs=>clave(claves(xs))
export const nombre=t=>t&&/^\p{Lu}/u.test(t.t)&&util(t)&&!dias.has(t.k)&&!meses.has(t.k)
const decir=grupo('decir asegurar contar comunicar comentar afirmar asegurar informar señalar confirmar anunciar declarar manifestar sostener escribir explicar opinar indicar pensar creer insistir destacar aclarar añadir apuntar negar recordar repetir advertir precisar mantener')
const voz=grupo('insiste insistio certifica certifico advierte admite alega relata predice niega nego desmiente desmintio')
export const informa=t=>t&&(informes.has(t.k)||decir.has(t.v)||voz.has(t.k))
const acciones=grupo('recomendar proponer preferir elegir querer pedir sugerir identificar anunciar marcar señalar mencionar publicar aconsejar indicar ofrecer comprar situar ubicar decidir describir registrar ganar perder pagar dirigir firmar llevar terminar empezar salir traer llevar costar resultar salir dar mantener')
const accionesSinLema=grupo('situa registro ubica propone sugiere registra describe identifica atribuye prevé preve recomienda figura')
const cliticos=grupo('me lo le les nos te se no ya')
const corrector=grupo('rectificar corregir enmendar desmentir sustituir reemplazar cancelar anular modificar aplazar posponer reprogramar adelantar retrasar trasladar cambiar mover revocar retirar desconvocar rectificacion correccion relevo')
const cambios=grupo('aplazo aplazaron pospuso pospusieron reprogramo rectifico rectifican rectifica rectificaron corrijo corrije corrige corrigio enmiendo rectificacion correccion relevo perdon perdona')
const vigencia=grupo('ahora finalmente actualmente definitivo definitiva')
const supuesto=grupo('quiza quizas posiblemente acaso probablemente puede podria sospecho dudo imagina supongamos hubiera habria seria desconozco ignoro aparentemente')
const duda=/\b(?:no (?:lo |se )?(?:se|sabemos|sabe|conoce|recuerdo|consta|dijeron|confirmaron)|sin (?:decir|saber|indicar)\w*|nadie sabe|sin confirmar|sin fecha|por (?:decidir|confirmar|definir)|aun no|todavia no|pendiente|desconocid[ao])\b/
const revocar=/\b(?:anul\w*|cancel\w*|revoc\w*|desconvoc\w*|retir\w*|suspend\w*|descart\w*|sin efecto|ya no|olvida)\b/
export const incierto=xs=>hay(xs,supuesto)||xs.some(t=>t.t.toLowerCase()==='si')||
 /\b(?:tal vez|a lo mejor|en caso de|es posible|estoy pensando|no es seguro)\b/.test(clave(xs))
const correccion=/\b(?:me equivoque|me confundi|en realidad|quise decir|mejor dicho|en vez de|en lugar de|dije mal|dato correcto|cambio de (?:idea|planes)|al final|he decidido|hemos decidido|se decidio|(?:el nuevo|la nueva))\b/
function operador(t){
 if(!t)return false
 return cambios.has(t.k)||corrector.has(t.v)||corrector.has(t.k)||
  /^(?:cambiad|pospuest|pospus|corregid|rectificad|aplazad|movid|trasladad|sustituid|reemplazad|reprogramad|retrasad|adelantad|modificad|anulad|cancelad|revocad|pasad)[oa]s?$/.test(t.k)
}
export const verbo=(t,a,i)=>t&&!preps.has(t.k)&&!cliticos.has(t.k)&&
 !(['del','un','una'].includes(a[i-1]?.k)&&!copula.has(t.k))&&
 (copula.has(t.k)||informa(t)||acciones.has(t.v)||accionesSinLema.has(t.k)||operador(t)||t.v&&(
 !nombre(t)||i===0)&&(!articulo.has(a[i-1]?.k)||a[i-1]?.k==='lo'))
function sinBordes(a){
 let i=0,j=a.length
 while(i<j&&(vigencia.has(a[i].k)||['tambien','pero','antes','luego','anteriormente','final','al','entonces'].includes(a[i].k)))i++
 while(j>i&&(['la','las','los'].includes(a[j-1].k)||cliticos.has(a[j-1].k)||['ha','han','he','hemos'].includes(a[j-1].k)))j--
 return a.slice(i,j)
}
export function separarVoz(a,s){
 const k=a.findIndex(t=>t.k==='segun'||t.k==='conforme')
 let fuente=[],xs=a
 if(k>0){
  fuente=a.slice(k+1)
  xs=a.slice(0,k)
 }else if(k===0||a[0]?.k==='para'){
  let z=1
  if(a[z]?.k==='a')z++
  if(!a[z])return {xs,fuente}
  let fin=s.match(/^[^,¿:]+(?=[,:¿])/u)?.[0]
  fin=fin?leer(fin).length:0
  if(fin<=z||fin===a.length)fin=z+(articulo.has(a[z]?.k)?2:1)
  if(fin<a.length){
   fuente=a.slice(z,fin)
   xs=a.slice(fin)
  }
 }
 return {xs,fuente}
}
function declaracion(f,s,a){
 let {xs,fuente}=separarVoz(a,s)
 let p=xs.findIndex((t,i)=>i>0&&informa(t)&&(xs[i+1]?.k==='que'||xs[i+1]?.k==='en'&&xs[i+2]?.k==='que'))
 let refuta=false
 if(p>0){
  const emisor=sinBordes(xs.slice(0,p))
  if(hay(xs.slice(0,p),grupo('no nunca jamas'))||fuente.length&&identidad(emisor)!==identidad(fuente))return null
  fuente=emisor
  refuta=/^(?:niega|nego|desmient)/.test(xs[p].k)
  xs=xs.slice(p+(xs[p+1].k==='en'?3:2))
 }
 const bruto=clave(xs)
 let r=xs.findIndex(operador)
 if(r<0)r=xs.findIndex((t,i)=>t.v==='pasar'&&xs.slice(i+1).some(x=>dias.has(x.k)||meses.has(x.k)))
 const corte=xs.findIndex(t=>t.k==='sino')
 const revisa=r>=0||correccion.test(bruto)||corte>0
 const bloqueada=revisa&&r>0&&xs.slice(0,r).some(t=>t.k==='no')&&corte<0
 if(bloqueada||!xs.length)return null
 const inicial=xs
 if(corte>0){
  if(!xs.slice(0,corte).some(t=>t.k==='no'))return null
  xs=xs.slice(corte+1)
 }else if(r>=0){
  const y=xs.findIndex((t,i)=>i>r&&(t.k==='y'||t.k==='que'))
  if(y>=0)xs=xs.slice(y+1)
  else if(/:(?!\d)/u.test(s)){
   const cola=leer(s.split(/:(?!\d)/u).at(-1))
   if(cola.length&&cola.length<xs.length)xs=cola
  }
  // Una fuente nominada que se corrige no retira las demás versiones.
  if(!fuente.length&&r>0&&/^(?:rectif|corr|enm|desmient)/.test(inicial[r].k)){
   const emisor=sinBordes(inicial.slice(0,r))
   if(claves(emisor).length)fuente=emisor
  }
  if(xs===inicial&&/^(?:rectif|corr|enm)/.test(inicial[r].k)&&s.includes(','))xs=xs.slice(r+1)
 }
 const v=xs.findIndex((t,i)=>verbo(t,xs,i)&&(!i||!nombre(t)||!xs.slice(1,4).some((u,j)=>verbo(u,xs,j+1))))
 const actor=v>0?sinBordes(xs.slice(0,v)):[]
 const pred=xs[v]
 const directa=!fuente.length&&pred&&(informa(pred)||acciones.has(pred.v)||accionesSinLema.has(pred.k))&&actor.length>0
 if(directa)fuente=actor
 const cancelada=revocar.test(bruto)
 const incierta=duda.test(bruto)
 const neg=refuta!==xs.some(t=>['no','nunca','tampoco'].includes(t.k))
 const tiempo=xs.filter(t=>['hoy','mañana','ayer','antes','anoche'].includes(t.k))
 return {f,xs,src:fuente,fuente:texto(fuente),v,pred,neg,tiempo,
  directa,original:inicial,revisa:revisa||cancelada,actual:hay(inicial,vigencia),
  incierta,cancelada,recorte:r<0||xs!==inicial?xs:xs.slice(r+1),operador:inicial[r]}
}
export function declaraciones(filas){
 const ds=[]
 for(const f of filas){
  if(!f||typeof f.s!=='string'||f.s.length>1200||/[¿?\p{C}]/u.test(f.s))return null
  const piezas=f.s.split(/;|,?\s+(?:pero|mientras que|en cambio)\b/iu)
  if(piezas.length>6)return null
  for(const s of piezas){
   const a=leer(s.trim())
   if(a.length>=96||a.some(t=>t.t.length>64))return null
   if(!a.length||incierto(a))continue
   const d=declaracion(f,s,a)
   if(d){
    const anterior=ds.at(-1)
    if(anterior?.revisa&&anterior.f===d.f&&d.neg&&/\b(?:confirm|sab|conoc|dij|recuerd|const)/.test(clave(d.xs)))anterior.incierta=true
    ds.push(d)
   }
  }
 }
 return ds.length<=48?ds:null
}

// Cada eje tiene valores que se excluyen en un mismo intervalo. Dos
// propiedades independientes del mismo objeto no constituyen desacuerdo.
const ejes=[
 'abierto cerrado','encendido apagado','lleno vacio','limpio sucio','vivo muerto',
 'activo inactivo','presente ausente','cierto falso','verdadero falso','disponible agotado',
 'permitido prohibido','visible invisible oculto','macho hembra','natural artificial',
 'original copia','largo corto','alto bajo','grande pequeño','gratis pago',
 'puntual retraso','frio caliente','ganar perder empatar','ocupado vacio libre',
 'claro oscuro','humedo seco mojado','positivo negativo','valido invalido',
 'aprobado rechazado','aceptado rechazado','arriba abajo','norte sur este oeste',
 'derecha izquierda','interior exterior','obligatorio opcional','verdad mentira'
].map(grupo)
const genero=k=>k?.replace(/([aeiou])s$/,'$1').replace(/a$/,'o')
const enlace=grupo('con sin lleva llevan tiene tienen incluye incluyen contiene contienen hay admite dispone')
const atributo=grupo('color material origen destino precio nombre estado autor fecha dia mes hora')
export function rasgos(d){
 const {xs}=d
 const out=[]
 const agregar=(eje,valor,i,neg=d.neg)=>{
  const anclas=claves(xs.filter((t,j)=>j!==i&&t!==d.pred&&!dias.has(t.k)&&!meses.has(t.k)&&t.n===null))
  out.push({eje,valor,i,anclas,neg,d})
 }
 for(const [i,t] of xs.entries()){
  if(dias.has(t.k)&&!['hoy','mañana','ayer'].includes(t.k))agregar('día',t.k,i)
  if(meses.has(t.k))agregar('mes',t.k,i)
  // Un adjetivo dentro del sujeto identifica la entidad. Solo el
  // predicativo después de la cópula describe aquí su estado.
  const sujeto=d.v>=0&&i<d.v&&!dias.has(t.k)&&!meses.has(t.k)
  if(sujeto)continue
  if(esColor(t))agregar('color',genero(t.k),i)
  for(const [j,eje] of ejes.entries()){
   const val=[t.k,t.v,genero(t.k)].find(k=>eje.has(k))
   if(val)agregar(j,val,i)
   if(eje.has('gratis')&&t.v==='costar'&&xs[i+1]?.n>0)agregar(j,'pago',i)
  }
  if(enlace.has(t.k)){
   const complemento=claves(xs.slice(i+1))[0]
   if(complemento)agregar('+ '+complemento.raiz,complemento.raiz,xs.indexOf(complemento),t.k==='sin'?!d.neg:d.neg)
  }
 }
 // Si el vocabulario es nuevo aún se puede contrastar la afirmación
 // y la negación literal de una misma proposición completa.
 if(out.length===0&&!d.directa&&d.fuente&&claves(xs).length>=2){
  const predicado=clave(xs.filter(t=>!articulo.has(t.k)&&!['si','no','nunca','tampoco'].includes(t.k)))
  agregar('proposición '+predicado,predicado,-1)
 }
 if(d.v>=0){
  const b=xs.slice(d.v+1)
  let posicion=['en','bajo','sobre','al'].includes(b[0]?.k)?'lugar':b[0]?.k==='de'?'de':null
  if(!posicion&&hay(xs.slice(0,d.v),atributo))posicion=xs.slice(0,d.v).find(t=>atributo.has(t.k)).k
  const val=claves(b).filter(t=>!dias.has(t.k))
  if(posicion&&val.length===1)agregar(posicion,val[0].k,xs.indexOf(val[0]))
 }
 return out
}
