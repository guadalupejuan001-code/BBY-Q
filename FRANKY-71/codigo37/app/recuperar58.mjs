// Búsqueda inversa: elegir la unidad solicitada, buscar cantidades en la charla
// y consultar las rutas existentes. No se envía la reconstrucción al escritor.
import {norm,limpio} from './lengua56.mjs'
import {clave,forma,contar} from './conexiones57.mjs'
import {interpretarUnidades58,terminos} from './unidades58.mjs'
const excluir=/\b(?:si|no|quizas|nunca|menos|mas|cada|supongamos|creo|parece|podria|pensaba|aproximadamente|medio|media|imagina|tal vez|cuesta|en vez de|quedan|quedaron|sobran|sobraron|faltan|sin|otros|otras|diferencia|excepto|repartir|reparto|por igual)\b/u
const movimiento=/\b(?:perdi|regale|vendi|rompi|saque|gaste|descarte|me faltan|quite|preste|devolvi|comi|use|se perdieron|consumi)\b/u
const acciones=/\b(?:encargue|compre|preparamos|prepar[eoa]|preparado|ped[ií]|hice|hicimos|traje|trajo|trajeron|compramos|compro|guarde|lleve|arme|hago|haremos|hicieron|necesito|necesitamos|voy a|vamos a|fabricare|arme|pedi|recibi|tengo|tenemos|hay|llegaron|han llegado|me dieron|me regalaron|junte|consegui|me traje|cuento con)\b/u
function conUnidad(r,x,meta){
 const directos=r.candidatos(x.s)
 if(directos.length)return directos
 const partes=x.s.split(' de ')
 if(partes.length===2&&clave(partes[1])===clave(meta))return r.candidatos(partes[0])
 return []
}
export function recuperar58(q,ctx){
 const {r,enunciados=[]}=ctx
 const n=norm(q)
 if(!r?.piezas?.size||!enunciados.length||excluir.test(n)||movimiento.test(n)||terminos(q).length||q.length>300)return []
 const foco=limpio(q).toLowerCase().match(/(?:^| )cu[aá]nt[ao]s ([\p{L}-]+(?: de [\p{L}-]+)?)(?: |$)/u)
 if(!foco||!/\b(?:total|encargue|pedi|compre|necesito|necesitamos|traje|trajo|llevo|llevamos|tendre|nos dan|habra|tengo|tenemos|hay|tienen|cuento|salen|forman|son|me dan|se juntan|recibi)\b/u.test(n))return []
 const meta=foco[1],opciones=[],vistas=new Set()
 // No reemplazar el saldo actual por un número anterior a un movimiento.
 if(enunciados.some(s=>movimiento.test(norm(s))))return []
 for(const frase of enunciados){
  const t=norm(frase)
  if(excluir.test(t)||!acciones.test(t)||/[¿?+\-−%=]|\d[.,]\d/.test(frase))continue
  const xs=terminos(frase)
  if(xs.length!==1)continue
  const x=xs[0]
  if(clave(x.s)===clave(meta))return []
  for(const s of conUnidad(r,x,meta)){
   const camino=r.rutas(s,meta)
   if(camino.ciclo||camino.incompleto||!camino.salida.length)continue
   const k=clave(s)+' '+x.n
   if(vistas.has(k))continue
   vistas.add(k)
   const pregunta='¿Cuántas '+meta+' hay en '+contar(x.n,s)+'?'
   for(const a of interpretarUnidades58(pregunta,ctx)){
    if(!a.verificado)continue
    opciones.push({...a,fuentes:[frase,...a.fuentes.slice(1)],criterios:['cantidad recuperada del relato',...a.criterios.slice(1)]})
   }
  }
 }
 if(vistas.size>1)return [{duda:'Encuentro varias cantidades relacionadas. ¿Qué grupo quieres contar?'}]
 return opciones
}
