// Las ramas viven sólo durante la consulta. Los movimientos imaginados
// nunca se incorporan a los sucesos ni al saldo que sirve como punto de partida.
import {norm,limpio} from './lengua56.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'
import {saldo} from './relato56.mjs'

const seguro=n=>Number.isSafeInteger(n)&&n>=0
const contiene=(t,s)=>!!s&&(' '+t+' ').includes(' '+norm(s)+' ')
const coincide=(s,o)=>contiene(s,o?.baseSingular)||contiene(s,o?.basePlural)
const nombre=s=>norm(s).replace(/^(?:en |a )?(?:mi |el |la |los |las )?/,'')
const medida=(n,o)=>n+' '+(n===1?o.baseSingular:o.basePlural)
const duda=()=>[{duda:'¿Qué cantidad, objeto o alternativa quieres tomar como referencia?'}]
const aval=(respuesta,fuentes,...criterios)=>[{tipo:'escenario',clave:norm(respuesta),fuentes:[...new Set(fuentes.filter(Boolean).map(limpio))],criterios,respuesta,verificado:true}]
const supuesto=/\b(?:si|imagina|supongamos|supon|podria|pensando en|tal vez|quizas|puede que)\b/u
function diferencia(a,b,o,fuentes){
 if(!seguro(a)||!seguro(b))return duda()
 const d=a-b
 return aval(d?'Con esa elección conservarías '+medida(Math.abs(d),o)+(d>0?' más.':' menos.'):'Quedaría la misma cantidad.',fuentes,'mismo saldo inicial','comparé '+a+' con '+b)
}

// Un gasto sin unidad sólo se completa con una reserva del tipo consultado.
function comparar(t,datos,charla){
 const m=t.match(/^cuant[oa]s? (\p{L}+) (?:mas|menos) (?:conservaria|ahorraria|me quedarian) si (?:elijo|escojo|voy en|tomo) (.+?) en (?:vez|lugar) de(?:l)? (.+)$/u)
 if(!m)return []
 const opciones=[nombre(m[2]),nombre(m[3])]
 if(opciones[0]===opciones[1])return duda()
 const bases=[]
 for(const s of datos){
  const a=norm(s).match(/^(?:(?:para|en) .+? |ahora |hoy |yo )?tengo (?:ahorrad[oa]s? |guardad[oa]s? )?(.+)$/)
  const o=a&&sustantivo56(a[1])
  if(o?.correcto&&seguro(o.cantidad)&&coincide(m[1],o))bases.push({s,o})
 }
 if(bases.length!==1)return duda()
 const {s,o}=bases[0],fuentes=[s],saldos=[]
 for(const opcion of opciones){
  const costes=[]
  for(const x of charla){
   if(/[¿?]|\d[.,]\d|[+\-−=%]/.test(x))continue
   const g=norm(x).match(/^si (?:voy en|elijo|escojo|tomo) (.+?) (?:gastare|pagare|gasto|pago) (.+)$/)
   if(!g||nombre(g[1])!==opcion)continue
   const unidad=sustantivo56(g[2])
   const n=cantidad56(g[2])??(unidad?.correcto&&norm(unidad.baseSingular)===norm(o.baseSingular)?unidad.cantidad:null)
   if(!seguro(n))return duda()
   costes.push(n);fuentes.push(x)
  }
  if(costes.length!==1)return duda()
  saldos.push(o.cantidad-costes[0])
 }
 return diferencia(...saldos,o,fuentes)
}
function agenda(t,datos){
 const filas=[]
 const accion=t.match(/a quien le (?:sigue tocando|toca) (\p{L}+r)\b/u)
 for(const s of datos){
  const dia=norm(s).match(/^(.+?) esta (?:previst[oa]|programad[oa]|fijad[oa]) para (.+)$/)
  if(dia&&/\b(?:que dia|cuando)\b/.test(t)&&contiene(t,nombre(dia[1])))filas.push(s)
  const turno=norm(s).match(/^(?:(hoy|mañana|ayer) )?le toca a (\p{L}+) (\p{L}+r)(?: (.+))?$/u)
  if(accion&&turno&&turno[3]===accion[1]&&(!turno[1]||!/\b(?:hoy|mañana|ayer)\b/.test(t)||contiene(t,turno[1])))filas.push(s)
 }
 return filas.length===1?aval(filas[0],filas,'asignación anunciada','sin aplicar cambios propuestos'):filas.length?duda():[]
}
function ubicacion(t,h,charla){
 const imaginada=/\b(?:esa historia|ese supuesto|ese caso)\b/.test(t)
 if(!/(?:donde|en que \p{L}+) (?:terminaria|esta|quedaria|estaria)/u.test(t))return []
 const lugares=h.filter(e=>e.lugar&&coincide(t,e.obj))
 if(!lugares.length)return []
 if(lugares.length>1)return duda()
 const e=lugares[0]
 const zona=t.match(/en que (\p{L}+) /u)
 if(zona&&!imaginada&&!contiene(norm(e.lugar),zona[1]))return duda()
 if(!imaginada)return aval('Según tu relato, está '+e.lugar+'.',[e.frase],'ubicación observada')
 const movimientos=charla.slice(charla.findLastIndex(s=>norm(s)===norm(e.frase))+1).flatMap(s=>{
  const a=limpio(s).match(/(?:imagina|supongamos) que (?:después |luego )?(la|lo|las|los) (?:paso|muevo|llevo|guardo|pongo|dejo) (?:a |en )(.+?)\.?$/iu)
  return a?[{s,pron:a[1],sitio:a[2]}]:[]
 })
 if(!movimientos.length)return []
 const fin=movimientos.at(-1)
 if(h.filter(x=>x.obj&&x.lugar).length!==1||fin.pron.endsWith('s')!==(e.obj.numero==='plural')||e.obj.genero&&e.obj.genero!==(fin.pron.includes('a')?'f':'m'))return duda()
 return aval('En esa historia terminaría en '+fin.sitio+'.',[e.frase,...movimientos.map(x=>x.s)],'último traslado imaginado del mismo objeto')
}
function vuelta(t,h,datos){
 if(!/cuant[oa]s? .+ tengo\b/.test(t))return []
 const bases=h.filter(e=>e.lema==='tener'&&coincide(t,e.obj)&&seguro(e.cantidad))
 if(bases.length!==1)return []
 const e=bases[0],o=e.obj
 if(e.actor==='yo'&&e.lugar&&contiene(t,e.lugar)){
  const n=saldo(h,'yo',o,'presente','',true)
  if(seguro(n)&&h.filter(x=>coincide(norm(x.objeto),o)).length===1)return aval('Tienes '+medida(n,o)+' '+e.lugar+'.',[e.frase],'cantidad observada en el lugar indicado')
 }
 if(!/^mi /i.test(e.actor))return []
 const i=datos.findLastIndex(s=>norm(s)===norm(e.frase))
 if(i<0)return []
 let n=e.cantidad
 const fuentes=[e.frase]
 for(const s of datos.slice(i+1)){
  if(!coincide(norm(s),o))continue
  const m=norm(s).match(/^(?:en realidad |de verdad |ahora )?(?:acabo de (?:comprar|recibir|conseguir)|compre|recibi|consegui) (.+?) y (?:las?|los?) (?:he puesto|puse|deje|he dejado|guarde) en (.+)$/)
  if(!m||nombre(m[2])!==nombre(e.actor))return []
  const b=sustantivo56(m[1])
  if(!b?.correcto||!seguro(b.cantidad)||norm(b.baseSingular)!==norm(o.baseSingular))return []
  n+=b.cantidad;fuentes.push(s)
 }
 return fuentes.length>1&&seguro(n)?aval('Ahora tienes '+medida(n,o)+'.',fuentes,'sumé solo incorporaciones confirmadas en el mismo lugar'):[]
}
function rama(t,h,q){
 const a=t.match(/^(?:ahora |y )?(?:si|imagina que|supongamos que) (.+?) cuant[oa]s? (.+)$/)
 if(!a)return []
 const fijo=a[1].match(/^(?:tuviera|tuviese|tengo) (.+)$/)
 if(fijo&&/^(?:tendria|tengo)(?: en ese caso)?$/.test(a[2])){
  const o=sustantivo56(fijo[1])
  return o?.correcto&&seguro(o.cantidad)?aval('En ese caso tendrías '+medida(o.cantidad,o)+'.',[q],'cantidad supuesta explícita'):[]
 }
 const operaciones=[...a[1].matchAll(/\b(sac(?:o|ar|ara)|met(?:o|er|iera)|añad(?:o|ir|iera)|quit(?:o|ar|ara)|regal(?:o|ar|ara)|gast(?:o|ar|ara)) (?:solo |es[oa]s? )?(\d+|\p{L}+)/gu)]
 if(!operaciones.length||operaciones.length>2)return []
 if(operaciones.length===2&&!/^en (?:vez|lugar) de /.test(a[1]))return []
 if(operaciones.length===2&&!/\b(?:mas|menos) .+ que\b/.test(a[2])&&!/^(?:sac|met|añad|quit)/.test(operaciones[0][1]))return []
 if(operaciones.length===1&&!/^(?:sac|met|añad|quit)/.test(a[1]))return []
 if(!/\b(?:quedarian|quedaria|habria|tendria)\b/.test(a[2]))return []
 const filas=h.filter(e=>(e.comun||e.actor==='yo')&&e.obj&&coincide(t,e.obj)&&seguro(e.cantidad)&&['tener','haber','quedar'].includes(e.lema))
 if(filas.length!==1)return duda()
 const e=filas[0],o=e.obj
 // No mezclar el nombre de la unidad del cambio y el de la pregunta.
 const pedida=a[2].match(/^(.+?) (?:mas |menos )?(?:me )?(?:quedarian|quedaria|habria|tendria)\b/)
 if(pedida&&pedida[1]!=='me'&&!coincide(pedida[1],o))return duda()
 for(const [i,m] of operaciones.entries()){
  const resto=a[1].slice(m.index+m[0].length,operaciones[i+1]?.index).trim().split(/(?:^| )(?:en|de|a) /)[0]
  if(resto&&![norm(o.baseSingular),norm(o.basePlural)].includes(resto))return duda()
 }
 const lugar=a[1].match(/ (?:de|en) ((?:la|el|mi) .+)$/)
 if(lugar&&nombre(lugar[1])!==nombre(e.comun?e.actor:e.lugar))return duda()
 const actual=saldo(h,e.comun?null:e.actor,o,'presente','',true)
 if(!seguro(actual))return duda()
 const resultados=operaciones.map(m=>{
  const n=cantidad56(m[2])
  return seguro(n)?actual+(/^(?:met|añad)/.test(m[1])?n:-n):null
 })
 const n=resultados.at(-1),fuentes=[...h.filter(x=>x.actor===e.actor&&norm(x.obj?.baseSingular)===norm(o.baseSingular)).map(x=>x.frase),q]
 if(!seguro(n))return duda()
 if(/\b(?:mas|menos)\b/.test(a[2]))return resultados.length===2?diferencia(n,resultados[0],o,fuentes):duda()
 return aval('En ese caso habría '+medida(n,o)+'.',fuentes,'partí del saldo observado de '+actual,'apliqué solo el cambio elegido')
}

export function interpretarEscenarios58(q,{enunciados=[],intercambios=[],hechos=[]}={}){
 if(typeof q!=='string'||q.length>520||/\d[.,]\d|[+\-−=%]/.test(q))return []
 const t=norm(q)
 if(/\b(?:no|nunca|quizas|tal vez)\b/.test(t))return []
 const datos=enunciados.filter(s=>!supuesto.test(norm(s))&&!/[¿?]|\d[.,]\d|[+\-−=%]/.test(s)&&!/\b(?:no|nunca|ojala|creo|quiza|parece|supuestamente)\b/.test(norm(s)))
 const h=hechos.filter(e=>!e.neg&&e.tiempo!=='futuro'&&!['intención','en curso'].includes(e.modo)&&!supuesto.test(norm(e.frase)))
 const opciones=comparar(t,datos,intercambios)
 if(opciones.length)return opciones
 if(supuesto.test(t))return rama(t,h,q)
 // «No se sabe si vio el cambio» deja abierta la percepción del actor.
 // No abre una historia alternativa ni altera la última ubicación real.
 if(!intercambios.some(s=>/^(?:(?:y|ahora|pero|entonces) )*(?:si|imagina|supongamos|supon|estoy pensando en|podria)\b/u.test(norm(s)))||!/\b(?:realidad|realmente|de verdad|sin hacer|sin cambiar|esa historia|ese supuesto|ese caso)\b/.test(t))return []
 for(const xs of [agenda(t,datos),ubicacion(t,h,intercambios),vuelta(t,h,datos)])if(xs.length)return xs
 return []
}
