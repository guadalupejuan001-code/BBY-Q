// Ensayos de inventario. Cada opción parte del mismo saldo observado.
// El motor del relato calcula las existencias en una copia y no registra
// el ensayo como testimonio, corrección ni logro.
import {admisible53} from './planes53.mjs'
import {norm} from './lengua56.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'
import {conjugar56,participio56} from './verbos56.mjs'

const seguro=n=>Number.isSafeInteger(n)&&n>=0
const real=e=>!e.neg&&e.tiempo!=='futuro'&&e.modo!=='intención'&&e.modo!=='en curso'
const clave=s=>norm(s).replace(/^(?:un|una|unos|unas|el|la|las|los) /u,'')
const mostrar=(n,o)=>n+' '+(n===1?o.baseSingular:o.basePlural)
const ambiguo='Hay varias posibilidades. ¿De quién o de qué objeto quieres que calcule la cantidad?'
const falta='No lo sé. Me falta una cantidad inicial comprobable para ensayar ese cambio.'
const cambios='comprar recibir encontrar ganar recoger recuperar obtener adquirir traer conseguir juntar recolectar fabricar preparar comer beber perder gastar consumir romper tirar usar quemar vender regalar prestar dar entregar donar repartir enviar devolver'.split(' ')
const primeraPersona=new Set()
const verbos=new Map()
// La raíz de «comprara», «comiese» y «dieran» se obtiene del mismo
// pretérito de la edición 56 que ya se usa para reconocer compras reales.
for(const lema of cambios){
 const plural=conjugar56(lema,'pasado',3,'plural')
 if(!plural)continue
 verbos.set(lema,lema)
 verbos.set(norm(participio56(lema)),lema)
 for(const fin of ['ra','ras','ramos','rais','ran','se','ses','semos','seis','sen'])verbos.set(norm(plural.slice(0,-3)+fin),lema)
 for(const persona of [1,2,3])for(const numero of ['singular','plural']){
  const presente=norm(conjugar56(lema,'presente',persona,numero))
  verbos.set(presente,lema)
  if(persona===1&&numero==='singular')primeraPersona.add(presente)
 }
}
function medida(s){
 const t=s.replace(/^(?:otras?|otros?)$/u,'una').replace(/^(?:otr[ao]s? )/u,'')
  .replace(/ (?:mas|de ell[oa]s|adicionales?|extra)$/u,'').replace(/ mas /u,' ')
 const n=cantidad56(t)
 if(seguro(n))return {n}
 const o=sustantivo56(t)
 return o&&seguro(o.cantidad)&&o.correcto?{n:o.cantidad,obj:o.baseSingular}:null
}
const limpiarSuj=s=>s.replace(/(?:^| )(?:me|te|nos|se|le|les|yo mismo|ella misma|el mismo|lo|la|los|las|no|ya|ahora|mañana|solo|al final|en total|hubier[ao]s?|hubieran|hubieramos|hubiese[n]?)(?= |$)/gu,' ').replace(/ +/g,' ').trim()
function accion(s){
 const xs=s.split(' ')
 // En «Leo vende», «Leo» es un nombre. Exigir que el verbo vaya
 // seguido de una cantidad evita resolver la frase por su primer token.
 for(let i=0;i<Math.min(xs.length,10);i++){
  const lema=verbos.get(xs[i])
  if(!lema)continue
  const antes=xs.slice(0,i).join(' ')
  const entrega=/^(?:dar|regalar|entregar|prestar|enviar|devolver)$/.test(lema)
  let cola=xs.slice(i+1).join(' ').replace(/ mañana$/u,'')
  const destino=entrega&&cola.match(/ a (\p{L}+)$/u)
  if(destino)cola=cola.slice(0,destino.index)
  const m=medida(cola)
  if(!m)continue
  let actor=limpiarSuj(antes)
  if(!actor&&primeraPersona.has(xs[i]))actor='yo'
  // «Le dan dos» tiene por foco al receptor. «Ana le da dos a Luz»
  // parte en cambio de Ana. No adjudicarle el saldo de Luz.
  const recibe=entrega&&!destino&&(!actor||actor.startsWith('a '))&&/(?:^| )(?:me|le|les|nos)(?: |$)/.test(antes)
  if(recibe)actor=actor.replace(/^a /,'')||(/\bme\b/.test(antes)?'yo':'')
  return {...m,actor,lema:recibe?'recibir':lema,neg:/(?:^| )no(?: |$)/.test(antes)}
 }
 return null
}
function separar(t){
 const partes=t.split(/ (?:en vez de|en lugar de) /)
 if(partes.length===2){
  const [a,b]=partes
  const nuevo=accion(a),anterior=accion(b)||medida(b)
  if(nuevo&&anterior)return {nuevo,anterior}
 }
 const m=t.match(/^(?:(.+?) )?en (?:vez|lugar) de (.+)$/)
 if(!m)return {nuevo:accion(t)}
 const xs=m[2].split(' ')
 for(let i=1;i<Math.min(xs.length,14);i++){
  const ant=xs.slice(0,i).join(' '),anterior=accion(ant)||medida(ant)
  if(!anterior)continue
  const nuevo=accion([m[1],xs.slice(i).join(' ')].filter(Boolean).join(' '))
  if(nuevo)return {anterior,nuevo}
 }
 return {}
}
function pregunta(t){
 if(!t||/^(?:que (?:pasa|pasaria|ocurriria|sucederia)|que (?:le |me )?queda(?:ria)?|y|entonces|al final)$/.test(t))return {}
 const frase=t.replace(/\bhabria(?:n|s|mos)? (?:quedado|tenido)\b/,'quedaria')
 const m=frase.match(/^(?:entonces )?cuant[oa]s?(?: (.+?))? (qued(?:a|an|aria|arian|ara|aran)|tendri(?:a|as|an|amos)|tendr(?:a|as|an|emos)|tengo|tiene[n]?|hay|habria|le quedar[ií]an)(?: (.+))?$/)
 if(!m)return null
 const pre=m[1]||''
 const actor=(m[3]||'').replace(/^a /,'').replace(/(?:^| )(?:en total|al final|despues|entonces|en ese caso|mañana|ahora)$/,'').trim()
 return {obj:limpiarSuj(pre),actor:actor||(/\bme\b/.test(pre)?'yo':'')}
}
// Filtrar por las pistas de la hipótesis y de la pregunta al mismo tiempo.
// Una elipsis solo se completa cuando queda una combinación inequívoca.
const existeInventario=e=>real(e)&&e.obj&&(e.comun||cambios.includes(e.lema)||['tener','quedar'].includes(e.lema))
function corresponde(o,k){
 if([clave(o.baseSingular),clave(o.basePlural),clave(o.lema)].includes(k))return true
 const p=sustantivo56(k)
 return p&&p.baseSingular===p.lema&&clave(p.lema)===clave(o.lema)
}
function elegir(h,pistas){
 const quien=pistas.map(p=>clave(p?.actor)).filter(s=>s&&!/^(?:el|ella|ellos|ellas)$/.test(s))
 const que=pistas.map(p=>clave(p?.obj)).filter(Boolean)
 const opciones=new Map()
 for(const e of h){
  if(!existeInventario(e))continue
  const o=e.obj
  if(!que.every(k=>corresponde(o,k)))continue
  for(const actor of new Set([e.actor,e.destino].filter(Boolean))){
   if(e.desconocido||!quien.every(k=>k===clave(actor)))continue
   const id=clave(actor)+'|'+clave(o.baseSingular)
   opciones.set(id,{actor:e.comun?null:actor,obj:o})
  }
 }
 if(opciones.size!==1)return opciones.size?ambiguo:falta
 return [...opciones.values()][0]
}
function probar(h,saldo,fuente,cambio){
 const {actor,obj}=fuente
 const {nuevo,anterior}=cambio
 const inventario=hist=>saldo(hist,actor,obj,'presente','',true)
 const actual=inventario(h)
 if(!seguro(actual))return falta
 const copia=h.slice()
 if(anterior||nuevo.neg){
  const ant=anterior||nuevo
  const candidatos=copia.filter(e=>real(e)&&e.obj&&(!actor||clave(e.actor)===clave(actor))&&
    clave(e.obj.baseSingular)===clave(obj.baseSingular)&&e.cantidad===ant.n&&e.lema===(ant.lema||nuevo.lema))
  if(candidatos.length!==1)return candidatos.length?ambiguo:'No encuentro esa operación en la historia. ¿Qué movimiento debería cambiar?'
  const i=copia.indexOf(candidatos[0])
  if(nuevo.neg)copia.splice(i,1)
  else copia[i]={...copia[i],lema:nuevo.lema,cantidad:nuevo.n}
 }else copia.push({actor:actor||'En total',obj,lema:nuevo.lema,cantidad:nuevo.n,tiempo:'presente'})
 const n=inventario(copia)
 if(!seguro(n))return typeof n==='string'?n:'No puedo verificar ese saldo.'
 return mostrar(n,obj)
}
function meta(t){
 const m=t.match(/^cuant[oa]s?(?: (.+?))? (?:falta[n]?|necesita[n]?|necesito|debo|debe|tendria que|tengo que)(?: (?:conseguir|comprar|juntar|obtener|añadir))?(?: (.+?))? para (?:llegar a|tener|alcanzar|completar|reunir) (.+)$/)
 if(!m)return null
 const medidaFinal=medida(m[3])
 if(!medidaFinal)return null
 const pre=m[1]||''
 return {meta:medidaFinal,pista:{actor:m[2]?.replace(/^a /,'')||(/\b(?:me|necesito|debo|tengo)\b/.test(t)?'yo':''),obj:limpiarSuj(pre).replace(/(?:^| )mas$/,'')}}
}
export function posibles57(q,h,saldo){
 if(typeof q!=='string'||!h?.length||q.length>420||/\d[.,]\d|[+\-−=]|%/.test(q))return null
 if(!h.some(existeInventario))return null
 if(!admisible53(q.replace(/^(?:¿?)(?:imagina que|supongamos que) /iu,'si ')))return null
 const k=norm(q).replace(/^y /,'')
 const jugar=/^(?:juega|juguemos|jugar) con (?:las |estas )?posibilidades$/.test(k)
 const objetivo=meta(k)
 if(jugar||objetivo){
  const fuente=elegir(h,objetivo?[objetivo.pista,objetivo.meta]:[])
  if(typeof fuente==='string')return fuente
  const {actor,obj}=fuente,n=saldo(h,actor,obj,'presente','',true)
  if(!seguro(n))return falta
  if(jugar){
   const frase=m=>(m===1?'quedaría ':'quedarían ')+mostrar(m,obj)+'.'
   const mas=seguro(n+1)?'Al sumar una unidad '+frase(n+1):''
   const menos=n?'Al quitar una unidad '+frase(n-1):'No se puede quitar una unidad del saldo cero.'
   return ['Prueba hipotética.',mas,menos].filter(Boolean).join(' ')
  }
  const d=objetivo.meta.n-n
  return d>0?'Para llegar a esa meta '+(d===1?'falta ':'faltan ')+mostrar(d,obj)+'.':d===0?'El saldo ya coincide con esa meta.':'La cantidad actual supera la meta en '+mostrar(-d,obj)+'.'
 }
 const partes=k.replace(/ o si /g,' o ').split(/(?:^| )(?:si|supongamos que|imagina que) /)
 if(partes.length!==2)return null
 const [antes,despues]=partes
 const i=despues.search(/ (?:cuant[ao]s?|que (?:pasa|pasaria|ocurriria|sucederia))(?: |$)/)
 const cond=i<0?despues:despues.slice(0,i)
 const consulta=pregunta(i<0?antes:despues.slice(i+1))
 if(!consulta||i>=0&&antes)return null
 const alternativas=cond.split(' o ')
 if(alternativas.length>2)return null
 const cambiosPosibles=alternativas.map(separar)
 const primero=cambiosPosibles[0].nuevo
 if(!primero)return null
 if(alternativas.length===2&&!cambiosPosibles[1].nuevo){
  const m=medida(alternativas[1])
  if(!m)return null
  cambiosPosibles[1]={nuevo:{...primero,...m}}
 }
 const fuente=elegir(h,[consulta,...cambiosPosibles.flatMap(c=>[c.nuevo,c.anterior])])
 if(typeof fuente==='string')return fuente
 const resultados=cambiosPosibles.map(c=>probar(h,saldo,fuente,c))
 if(resultados.length===2)return 'Primera opción · '+resultados[0]+'\nSegunda opción · '+resultados[1]
 if(!/^\d/.test(resultados[0]))return resultados[0]
 return 'En ese caso, '+(resultados[0].startsWith('1 ')?'quedaría ':'quedarían ')+resultados[0]+'.'
}
