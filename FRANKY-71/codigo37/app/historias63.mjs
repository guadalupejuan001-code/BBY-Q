// Los predicados compuestos se mantienen como texto. No intentamos
// deducir que dos predicados diferentes sean sinónimos.
import {normal59 as n} from './indice59.mjs'
const negar=x=>x.startsWith('no ')?x.slice(3):'no '+x
const clausula=/^(?:no )?\p{L}{2,}(?: (?:\p{L}+)){1,5}$/u
export function implicacion63(frase){
 if(frase.length>300||/[?¿!;:]|\.\s+\S/.test(frase))return null
 const partes=frase.trim().replace(/\.$/,'').split(',')
 if(partes.length<2||partes.length>3)return null
 const inicio=partes.slice(0,-1).map(n).join(' ')
 const m=inicio.match(/^(?:en (?:el |la |mi )?\p{L}+ )?si (?:un|una|el|la|cada) (\p{L}+) (.+)$/u)
 if(!m)return null
 const p=m[2], q=n(partes.at(-1)).replace(/^entonces /,'')
 if(![p,q].every(x=>clausula.test(x)&&!/(?:^| )(?:si|y|o|excepto|quizas|puede que|cuando|salvo|calcula|cuanto|cuanta|cuantos|cuantas|dime|haz|quiero|podria|tal vez)\b/.test(x))||p===q||negar(p)===q)return null
 return {clase:m[1],p,q,cita:frase.trim()}
}
export function datoCondicional63(regla,texto,prev){
 const {clase,p,q}=regla
 const t=n(texto)
 const sujeto=t.match(new RegExp('^(?:el|la|un|una|este|esta|ese|esa) '+clase+' (.+)$'))
 if(!sujeto)return null
 const datos=[p,q,negar(p),negar(q)]
 for(const valor of datos){
  if(sujeto[1]!==valor&&!sujeto[1].endsWith(' '+valor))continue
  const extra=sujeto[1].slice(0,-valor.length).trim()
  if(extra&&!/^(?:de|del|de la|llamad[ao]) \p{L}+$/u.test(extra))continue
  const quien=t.slice(0,-valor.length).trim()
  const otro=prev?.quien===quien&&!/^(?:una?|otr[oa]) /.test(quien)?prev.datos:[]
  const etiqueta=texto.trim().split(/\s+/).slice(0,quien.split(' ').length).join(' ')
  return {quien,etiqueta,cita:texto.trim(),datos:[...new Set([...otro,valor])]}
 }
 return null
}
export function deducir63(r,h,pregunta=''){
 if(!h)return 'La condición de «'+r.cita+'» va en un sentido. ¿Qué observaste en un caso concreto?'
 const {p,q}=r
 const {datos,quien}=h
 const hay=x=>datos.includes(x)
 const observado='De «'+h.etiqueta+'» sabemos que '+datos.join(' y ')+'. '
 if(datos.some(x=>hay(negar(x))))return observado+'Hay dos versiones incompatibles. ¿Qué observación debo conservar?'
 if(hay(p)&&hay(negar(q)))return observado+'Hay un contraejemplo. Se cumple «'+p+'», pero falta «'+q+'».'
 const t=n(pregunta)
 const objetivo=[p,q,negar(p),negar(q)].sort((a,b)=>b.length-a.length).find(x=>t.endsWith(' '+x))
 const sobre=objetivo&&t.slice(0,-objetivo.length).trim().match(/(?:asegurar|afirmar|concluir|deducir|inferir|decir) que (.+)$/)
 if(sobre&&![quien,quien.split(' ').at(-1),'ese '+r.clase,'esa '+r.clase,'el '+r.clase,'la '+r.clase].includes(sobre[1]))
  return 'Solo tengo una observación de «'+h.etiqueta+'». No puedo atribuírsela a otra persona u objeto.'
 if(objetivo&&hay(objetivo))return observado+'Ese dato ya está en la observación.'
 if(objetivo&&hay(negar(objetivo)))return observado+'La observación dice lo contrario de «'+objetivo+'».'
 if(hay(p)&&hay(q))return observado+'Este caso es compatible con la regla. Por sí solo no la demuestra.'
 const concluye=hay(p)?q:hay(negar(q))?negar(p):''
 if(concluye&&objetivo===negar(concluye))return observado+'La regla permite deducir lo contrario, «'+concluye+'».'
 if(concluye)return observado+'Si aceptamos la regla, sí podemos deducir «'+concluye+'». '+(hay(p)?'Se cumple la condición indicada.':'Si se cumpliera «'+p+'», también se cumpliría «'+q+'».')
 const buscado=objetivo||(hay(q)?p:negar(q))
 return observado+'No podemos asegurar que '+buscado+'. La regla dice que si '+p+', entonces '+q+'. También permite que haya casos con la segunda característica sin la primera.'
}

// Una acción terminada y el estado resultante se comparan en el mismo
// intervalo de la historia. No se extrapolan a otro día ni a otro grupo.
const estados={
 encendido:['enciende','encendio','encendieron','encienden'],
 apagado:['apaga','apago','apagaron','apagan'],
 abierto:['abre','abrio','abrieron','abren'],
 cerrado:['cierra','cerro','cerraron','cierran']
}
function estado(v){
 return Object.keys(estados).find(k=>estados[k].includes(v))
}
export function estadoPrevisto63(predicado){
 const m=predicado.match(/^(\p{L}+) (no )?se (\p{L}+)$/u)
 if(!m||!estado(m[3]))return null
 return {grupo:m[1],valor:estado(m[3]),negativo:!!m[2]}
}
export function compararEstados63(f,r,lema){
 const periodo=n(f).match(/^(anoche|esta noche|de noche|de dia|esta mañana|durante el dia|ayer|hoy|ahora) /)?.[1]||''
 const fecha=['anoche','esta noche'].includes(periodo)&&r.fecha==='de noche'?'de noche':periodo
 const partes=n(f).slice(periodo.length).trim().split(' y ')
 if(partes.length>2)return null
 const citas=f.trim().replace(/^(?:anoche|esta noche|de noche|de d[ií]a|esta ma[ñn]ana|durante el d[ií]a|ayer|hoy|ahora) /iu,'').split(/ y /iu)
 const casos=[]
 for(const [i,parte] of partes.entries()){
  const z=parte.match(/^((?:el|la|un|una) (.+?)) (no )?(?:se (\p{L}+)|(?:quedo|estuvo|estaba|esta|siguio|permanecio) (\p{L}+))$/u)
  if(!z)return null
  let [sust,...desc]=z[2].split(' ')
  if(i&&/^(?:del|de)$/.test(sust))desc.unshift(sust)
  else if(lema(sust)!==r.clase)return null
  if(desc.length&&!/^(?:(?:del|de|de la|de los|de las) )?\p{L}+$/u.test(desc.join(' ')))return null
  const valor=z[4]?estado(z[4]):z[5].replace(/a$/,'o')
  if(!Object.hasOwn(estados,valor))return null
  const dato={modo:'estar',valor,negativo:!!z[3]}
  casos.push({miembro:true,grupo:true,nombre:z[1],fecha,dato,cita:citas[i]||parte})
 }
 return casos.length===2?{...casos[0],par:casos,cita:f}:casos[0]
}
