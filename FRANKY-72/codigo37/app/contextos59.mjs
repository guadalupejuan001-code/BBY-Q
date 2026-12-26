// Los significados de un grupo o lugar se guardan en su propio ámbito.
// Se aceptan equivalencias simples y pedidos de elementos coordinados.
import {limpio,norm} from './lengua56.mjs'
const articulo=/^(?:el |la |un |una |los |las |del |al |unos |unas |sus? |mis? )/
const bare=x=>x.replace(articulo,'')
const apta=x=>/^[a-záéíóúñü]{2,24}(?: [a-záéíóúñü]{2,24}){0,2}$/.test(x)
const esLugar=/\b(?:casa|casas|familia|familias|escuela|escuelas|taller|talleres|grupo|grupos|clase|clases|equipo|equipos|barrio|barrios|club|clubes|juego|juegos|pueblo|pueblos|isla|islas|tienda|tiendas|tripulacion|tripulaciones)\b/
const ambos=/^(?:amb[oa]s|l[oa]s dos|tod[oa]s(?: l[oa]s)?)\b/u
export function crearContextos59(){
 let ambitos=new Map(),actual='',pedido=[],comunes=new Map()
 function borrar(){ambitos.clear();comunes.clear();actual='';pedido=[]}
 function turno(q){
  const raw=limpio(q).toLowerCase(),n=norm(raw)
  if(/\b(?:si|no|quiza|olvida|borra|elimina|nunca|tal vez|podria|habria)\b/u.test(n)){pedido=[];return null}
  const d=q.toLowerCase().trim().match(/^en (.{3,43})[,;:]\s*[«“"]?([\p{L}]{3,24})[»”"]? (?:significa|quiere decir|equivale a|es la palabra para|se usa para decir) (.+)$/u)
  if(d&&esLugar.test(norm(d[1]))&&!/[?¿]/.test(q)){
   const lugar=norm(limpio(d[1])),k=d[2],v=bare(limpio(d[3]))
   if(!apta(v)||lugar.includes('/')||ambitos.size>=10)return null
   let donde=comunes
   if(!ambos.test(lugar)){
    if(!ambitos.has(lugar))ambitos.set(lugar,new Map())
    donde=ambitos.get(lugar)
   }
   if(donde.size<20)donde.set(k,donde.has(k)&&donde.get(k)!==v?null:v)
   return null
  }
  if(!ambitos.size)return null
  const activo=n.match(/^(?:(?:hoy|ya|ahora|ahorita|actualmente) )?(?:estoy|estamos|ando|llegue|vamos|juego|jugamos|me encuentro) (?:a|en) (.+)$/)
  if(activo){actual=ambitos.has(activo[1])?activo[1]:'';pedido=[];return null}
  const traducir=(k,area)=>{
   const d=ambitos.get(area)
   if(!d)return null
   if(d.has(k)&&comunes.has(k)&&comunes.get(k)!==d.get(k))return null
   return d.has(k)?d.get(k):comunes.get(k)
  }
  const a=raw.match(/^(?:(?:me )?(?:pidieron|pidi[oó]|encarg[oó]|pide|encargaron|piden|dame)|(?:tengo que|debo) (?:llevar|comprar|traer)) (.+)$/u)
  if(a&&actual){
   const xs=a[1].split(/ (?:y|e) /).map(bare)
   pedido=xs.length<=5?xs.map(x=>traducir(x,actual)):[]
   if(pedido.some(x=>!x))pedido=[]
   return null
  }
  const resto=raw.match(/^(?:adem[aá]s de |aparte de |adem[aá]s del |aparte del |ya (?:llevo|tengo|compr[eé]) )(.+?) (?:qu[eé]|cu[aá]l) /u)
  if(resto&&pedido.length&&pedido.includes(bare(resto[1]))){
   const falta=pedido.filter(x=>x!==bare(resto[1]))
   if(falta.length===1)return 'También '+falta[0]+'.'
  }
  const pregunta=raw.match(/(?:^| )qu[eé] (?:es|significa|quiere decir) (?:(?:un|una|el|la) )?(\p{L}+)(?: en .+)?$/u)
  if(pregunta){
   const sitios=[...ambitos.keys()].filter(k=>n.includes('en '+k))
   const lugar=sitios.length===1?sitios[0]:actual
   if(!sitios.length&&n.includes(' en '))return null
   const v=traducir(pregunta[1],lugar)
   if(v)return 'En '+lugar+', «'+pregunta[1]+'» significa «'+v+'».'
   if(!lugar&&[...ambitos.values()].filter(d=>d.has(pregunta[1])).length>1)return 'Esa palabra cambia de significado según el lugar. ¿En cuál la estás usando?'
  }
  return null
 }
 return {turno,borrar}
}
