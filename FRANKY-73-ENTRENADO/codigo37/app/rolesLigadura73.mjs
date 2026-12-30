// Invertir una asignación exige identificar el papel de cada participante.
// Un sujeto y un destinatario pueden aparecer en cualquier orden lineal.
import {grupo,esColor} from './semlexico72.mjs'
import {nucleo,limpio,contenido,indefinido,propio,clave} from './analizarLigadura73.mjs'

const asignar=grupo('dar entregar regalar asignar adjudicar mandar enviar destinar comprar preparar reservar traer envolver guardar pedir dejar repartir')
const recibir=grupo('recibir tocar corresponder quedar obtener')
const destino=grupo('para a al')
const cambiar=grupo('mudar trasladar trasladarse')
const vivienda=grupo('vivir residir habitar')
function reparto(r){
 const p=r.objeto.findIndex(t=>destino.has(t.k))
 if(p<0||!asignar.has(r.v?.v))return null
 const beneficiario=r.objeto.slice(p+1)
 if(!beneficiario.length)return null
 if(p>0)return {bien:limpio(r.objeto.slice(0,p)),a:beneficiario}
 if(r.paralela||r.sujeto.length&&r.xs.some(t=>t.k==='le')&&!r.sujeto.every(propio))return {bien:limpio(r.sujeto),a:beneficiario}
 let j=0
 while(j<beneficiario.length&&propio(beneficiario[j]))j++
 if(j>0&&j<beneficiario.length)return {bien:limpio(beneficiario.slice(j)),a:beneficiario.slice(0,j)}
 return null
}
function mismo(a,b){return !!nucleo(a)&&nucleo(a)===nucleo(b)}
export function transferencia(q,r){
 if(r.negada||r.dudosa)return null
 const x=reparto(r)
 if(!x)return null
 const emparejado=r.paralela||r.f.s.includes(' para ')
 if(q.tipo==='actor'&&recibir.has(q.v)&&mismo(q.arg,x.bien))return {xs:x.a,extra:[]}
 if(q.tipo!=='objeto'||!recibir.has(q.v)||!mismo(q.arg,x.a))return null
 if(!emparejado&&asignar.has(r.v.v)&&!['dar','entregar','asignar','regalar'].includes(r.v.v))return null
 if(r.coordinada&&indefinido(r.coordinada.sujeto))return {xs:[],extra:[]}
 return {xs:x.bien,extra:[]}
}
function genero(xs){
 const inicial=xs[0]?.k
 if(/^(?:la|una|ella)$/.test(inicial))return 'f'
 if(/^(?:el|un)$/.test(inicial))return 'm'
 const t=contenido(xs).at(-1)
 if(!t||propio(t))return null
 if(t.k.endsWith('a'))return 'f'
 if(t.k.endsWith('o'))return 'm'
 return null
}
export function cambioDireccion(q,r,ctx){
 if(!vivienda.has(q.v)||q.tipo!=='lugar'||!cambiar.has(r.v?.v))return null
 if(mismo(q.arg,r.sujeto))return {cambio:true,xs:limpio(r.objeto),extra:[]}
 const candidatos=ctx.rs.filter(x=>x!==r&&vivienda.has(x.v?.v)&&!x.negada&&!x.dudosa&&x.sujeto.length)
 if(!candidatos.some(x=>mismo(q.arg,x.sujeto)))return null
 const extra=candidatos.map(x=>x.f)
 if(indefinido(r.sujeto))return {cambio:true,xs:[],extra}
 if(!/^(?:el|ella)$/.test(clave(r.sujeto)))return null
 const g=genero(r.sujeto)
 const elegido=candidatos.filter(x=>genero(x.sujeto)===g)
 if(elegido.length===1&&mismo(elegido[0].sujeto,q.arg))return {cambio:true,xs:limpio(r.objeto),extra}
 return null
}
export function seleccionPorAccion(q,r,ctx){
 // Buscar un objeto por un rasgo y leer otro. Requiere que el relato
 // vincule la acción de selección con la pregunta.
 if(q.tipo!=='color'&&q.tipo!=='dueño')return null
 const rasgo=q.tipo==='color'?'titular':'color'
 const relative=q.arg.findIndex(t=>t.k==='que')
 if(relative<0)return null
 const condicion=q.arg.slice(relative+1)
 const enlazada=condicion.some(t=>t.v===r.v?.v||
    t.v==='faltar'&&r.v?.v==='perder'||t.v==='romper'&&r.v?.v==='romper')
 if(!enlazada||!r.objeto.length)return null
 const selector=contenido(r.objeto)
 const premisas=ctx.rs.filter(a=>a.v?.v==='ser'&&a.objeto[0]?.k==='de'&&
   !a.retira&&!a.negada&&!a.dudosa&&a.sujeto.some(esColor)&&!indefinido(a.objeto))
 if(premisas.length<2)return null
 const candidatos=premisas.filter(a=>rasgo==='color'?mismo(a.sujeto.filter(esColor),selector):mismo(a.objeto,selector))
 if(candidatos.length!==1)return {xs:[],extra:premisas.map(a=>a.f)}
 const a=candidatos[0]
 return {xs:rasgo==='color'?limpio(a.objeto):a.sujeto.filter(esColor),extra:[a.f]}
}
