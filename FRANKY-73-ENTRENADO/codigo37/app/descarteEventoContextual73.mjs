// Descartar exige un universo cerrado y una razón verificable para excluir
// a cada alternativa. Que un objeto se mencione de nuevo no lo elimina.
import {leer,hay,con,unico,det,incierto,sinIdentificar,respuesta} from './baseEventoContextual73.mjs'

function opciones(fs,sustantivo,n){
 for(const f of fs){
  if(hay(f.xs,incierto)||!f.xs.some(t=>t.raiz===sustantivo.raiz))continue
  const grupos=f.s.split(/\s*(?:,|:|;|\s+[yo]\s+)\s*/iu).map(leer)
  if(grupos.length<2)continue
  const xs=grupos.filter(ts=>ts.length&&!/^(?:nada|solamente|solo|ambos|ambas)$/.test(ts.at(-1).k)&&!con(ts,'nada'))
  const lista=xs.slice(-n)
  if(lista.length!==n)continue
  const datos=lista.map(ts=>ts.at(-1))
  if(datos.some(t=>!t||t.raiz===sustantivo.raiz||det.test(t.k)||sinIdentificar.test(t.k)||t.n!==null))continue
  if(!lista.every(ts=>ts.length===1||ts.some(t=>t.raiz===sustantivo.raiz||
   /^(?:uno|una|otro|otra|el|la|primera|primero|segunda|segundo)$/u.test(t.k))))continue
  if(unico(datos.map(t=>t.k)).length!==n)continue
  return {f,datos}
 }
 return null
}
function oculto(q,fs){
 if(!hay(q,/^(?:donde|que|cual)$/)||!hay(q,/^(?:en|dentro|donde)$/))return null
 const f=fs.find(f=>f.xs.some((t,i)=>t.n>=2&&/^(?:las|los)$/.test(f.xs[i-1]?.k)&&
   f.xs[i-2]?.k==='de'&&f.xs[i-3]?.n===1&&/^(?:en|dentro|de)$/.test(f.xs[i-4]?.k)))
 if(!f||hay(f.xs,incierto)||con(f.xs,'no'))return null
 const {xs}=f,j=xs.findIndex((t,i)=>t.n>=2&&/^(?:las|los)$/.test(xs[i-1]?.k))
 const clase=xs[j+1],objeto=xs[j-5]
 if(!clase||!objeto||!con(q,objeto.k)||!q.some(t=>t.raiz===clase.raiz))return null
 const lista=opciones(fs,clase,xs[j].n)
 if(!lista)return null
 const grupo=q.find(t=>t.raiz===clase.raiz)
 const item=xs.slice(j-6,j-4).map(t=>t.t).join(' ')
 return resolver([f,lista.f],fs,lista.datos,(xs)=>{
  if(hay(xs,/^(?:vaci[oa]s?|desocupad[oa]s?)$/))return con(xs,'no')?0:-1
  if(con(xs,objeto.k)&&hay(xs,/^(?:en|contiene|tiene|guarda|dentro)$/))return con(xs,'no')?-1:1
  return 0
 },'¿Qué '+grupo.t+' contiene '+item+' o cuál está vacía?')
}
const perdida=/^(?:perder|romper|consumir|comer|beber|regalar|entregar|vender|destruir|tirar|desechar|eliminar|quitar|retirar|descartar|dar|gastar|sacar|extraviar|desaparecer|acabar|agotar)$/
function restante(q,fs){
 if(!q.some(t=>/^(?:quedar|conservar|sobrar|permanecer)$/.test(t.v))||!hay(q,/^(?:color|que|cual)$/))return null
 for(const t of q){
  if(det.test(t.k)||/^(?:color|que|cual|es|me|de|se|en|le|hay|queda|quedan)$/.test(t.k))continue
  const f=fs.find(f=>f.xs.some((u,i)=>u.raiz===t.raiz&&f.xs[i-1]?.n>=1))
  if(!f)continue
  const n=f.xs[f.xs.findIndex(u=>u.raiz===t.raiz)-1]?.n
  const lista=opciones(fs,t,n===1?2:n)
  if(!lista||n===1&&!hay(f.xs,/^(?:solo|solamente|unicamente|nada|unicos|unicas)$/))continue
  return resolver([f,lista.f],fs,lista.datos,xs=>{
   const accion=xs.some(t=>perdida.test(t.v)||/^(?:pinch|estall|revent|estrope|dañ|extravi)(?:o|e|a|aron|ado|ada)$/.test(t.k))
   if(!accion)return 0
   return con(xs,'no')?0:-1
  },'¿Cuál de los objetos se perdió o dejó de estar disponible'+(con(q,'color')?' y de qué color era':'')+'?')
 }
 return null
}
function resolver(base,fs,datos,clasificar,pedir){
 const posibles=new Set(datos.map(t=>t.k)),usados=[...base]
 let afirmado=false
 for(const f of fs.slice(fs.indexOf(base[0])+1)){
  if(base.includes(f)||hay(f.xs,incierto))continue
  const signo=clasificar(f.xs)
  if(!signo)continue
  const refs=datos.filter(t=>con(f.xs,t.k))
  if(!refs.length&&!hay(f.xs,/^(?:uno|una|otro|otra)$/))continue
  usados.push(f)
  if(refs.length!==1)continue
  afirmado=true
  if(signo<0)posibles.delete(refs[0].k)
  else for(const k of posibles)if(k!==refs[0].k)posibles.delete(k)
 }
 const valor=afirmado&&posibles.size===1?datos.find(t=>posibles.has(t.k)).t:null
 return respuesta(usados,'Eliminación en un conjunto cerrado de '+datos.length+' opciones',valor,valor?'':pedir,!posibles.size)
}
export function descarte(q,fs){
 return oculto(q,fs)??restante(q,fs)
}
