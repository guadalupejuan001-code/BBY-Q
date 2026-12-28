// Libro de movimientos por unidad y cuenta. No se presupone un saldo
// inicial igual a cero para el receptor de una transferencia.
import {cantidad56} from './numero56.mjs'
import {leer,partes,con,hay,claves,nombre,unico,incierto,respuesta} from './baseEventoContextual73.mjs'
const base=/^(?:tener|poseer|empezar|comenzar|iniciar|contar|haber|quedar|guardar)$/
const alta=/^(?:recibir|obtener|conseguir|añadir|agregar|sumar|ganar|recuperar|encontrar|comprar|adquirir|traer|hacer|fabricar|preparar|producir|recoger|reunir)$/
const baja=/^(?:perder|pagar|consumir|comer|beber|gastar|usar|utilizar|quitar|retirar|sacar|romper|tirar|destruir|descartar|restar|desaparecer)$/
const transferencia=/^(?:dar|entregar|donar|vender|regalar|repartir|prestar|ceder|pasar|enviar|devolver)$/
const impreciso=/^(?:unos|unas|varios|varias|algunos|algunas|muchos|muchas|pocos|pocas|bastantes|casi|aproximadamente|alrededor|parte|mucho|algo|cuantos|cuantas|o)$/
const general=/^(?:a|al|para|por|entre|de|en|del|mas|menos|ayer|hoy|luego|ahora|despues|tambien|finalmente|con|y|otros|otras)$/
const verbo=t=>base.test(t.v)||alta.test(t.v)||baja.test(t.v)||transferencia.test(t.v)
function cantidad(xs,inicio){
 const j=xs.findIndex((t,j)=>j>=inicio&&(t.n!==null||t.k==='ciento'))
 if(j<0)return null
 for(let k=Math.min(xs.length,j+9);k>j;k--){
  const n=cantidad56(claves(xs.slice(j,k)))
  if(n===null)continue
  return {n,k,j,u:xs[k]&&!general.test(xs[k].k)?xs[k]:null}
 }
 return null
}
function eventos(fs){
 const datos=[]
 for(const f of fs){
  if(/\d[.,]\d|[-−+]\d|\d%/u.test(f.s)||hay(f.xs,/^(?:cada|mitad|doble|triple|veces|si|precio|unidad|costar|cuesta|docena|docenas)$/))return null
  for(const xs of partes(f)){
   const i=xs.findIndex((t,i)=>verbo(t)&&!(t.v==='haber'&&xs.slice(i+1).some(verbo)))
   if(i<0||hay(xs,/^(?:no|nunca|tampoco|ni)$/))continue
   const t=xs[i],v=t.v
   const cantidadLeida=cantidad(xs,i+1)
   const duda=hay(xs,impreciso)||hay(xs,incierto)
   if(!cantidadLeida&&!duda&&!baja.test(v)&&!transferencia.test(v))continue
   if(cantidadLeida&&xs.slice(cantidadLeida.k).some(x=>x.n!==null&&x.k!=='un'&&x.k!=='una'))return null
   const antes=xs.slice(0,i)
   const persona=antes.find(x=>x.v==='haber')?.forma?.persona??t.forma?.persona
   const indiceA=xs.findIndex(x=>x.k==='a')
   const receptor=indiceA>=0&&nombre(xs[indiceA+1])?xs[indiceA+1].k:
    con(antes,'me')?'yo':null
   const titulares=antes.filter(x=>nombre(x)&&x.k!==receptor&&!/^(?:he|han|ha|hemos|nosotros|nos|alguien)$/.test(x.k))
   if(titulares.length>1)return null
   const titular=titulares[0]?.k??(persona===1?'yo':null)
   const u=cantidadLeida?.u??(duda?xs.findLast((x,j)=>j>i&&!impreciso.test(x.k)&&!general.test(x.k)):null)
   const n=duda||!cantidadLeida?null:cantidadLeida.n
   datos.push({f,t,v,n,u,titular,receptor,xs})
  }
 }
 return datos
}
export function saldo(q,fs,previa){
 if(!hay(q,/^(?:cuantos|cuantas)$/)||!q.some(t=>/^(?:quedar|tener|conservar|haber)$/.test(t.v))||
  hay(q,/^(?:si|antes|principio|inicio|originalmente|ayer|mas|menos|cada|juntos|total|entre|hasta|falta|faltan|libres|disponibles|sobran)$/))return null
 const datos=eventos(fs)
 if(!datos?.length)return null
 const extraer=xs=>xs[xs.findIndex(t=>/^cuant[oa]s$/.test(t.k))+1]
 let unidad=extraer(q)
 if(!unidad||/^(?:me|nos|le|les|hay|tiene|tengo|quedan|quedaron)$/.test(unidad.k)){
  const otras=unico(datos.map(d=>d.u?.raiz).filter(Boolean))
  const antes=previa?extraer(leer(previa)):null
  unidad=antes&&otras.includes(antes.raiz)?antes:otras.length===1?datos.find(d=>d.u)?.u:null
 }
 if(!unidad)return null
 const relacionados=datos.filter(d=>d.u?.raiz===unidad.raiz)
 if(!relacionados.length)return null
 const peticion=q.filter(t=>nombre(t)&&t!==unidad&&!/^(?:cuantos|cuantas|dime|cuentame|entonces|y)$/u.test(t.k)&&!verbo(t))
 if(peticion.length>1)return null
 const cuenta=peticion[0]?.k??(con(q,'me')||con(q,'nos')||q.some(t=>t.forma?.persona===1)?'yo':null)
 const implicitos=unico(datos.filter(d=>d.u).map(d=>d.u.raiz))
 let saldo=null,ultima=null,movimientos=0,cuentaActiva=cuenta
 const usados=[],operaciones=[]
 for(const {f,n,u,t,v,titular,receptor,xs} of datos){
  if(u)ultima=u.raiz
  if(!u&&implicitos.length>1)return null
  if(ultima!==unidad.raiz)continue
  if(!cuentaActiva&&titular)cuentaActiva=titular
  if(!cuenta&&titular&&titular!==cuentaActiva)return null
  const recibe=transferencia.test(v)&&receptor===cuentaActiva&&!!receptor
  if(!recibe&&titular&&cuentaActiva&&titular!==cuentaActiva)continue
  const inicial=base.test(v)||saldo===null&&alta.test(v)&&!/^(?:recibir|ganar|sumar|añadir|agregar|recuperar)$/.test(v)
  if(!inicial&&saldo===null){
   if(!u||!cuenta)return null
   return respuesta([f],'Falta el saldo inicial',null,'¿Cuántas unidades de '+unidad.t+' había al principio?')
  }
  usados.push(f)
  if(n===null){
   const accion=inicial?'había al principio':recibe||alta.test(v)?'se añadieron':'se descontaron'
   return respuesta(usados,'Movimiento sin cantidad determinada',null,'¿Cuántas unidades de '+unidad.t+' '+accion+' exactamente?')
  }
  if(inicial){
   if(saldo!==null&&saldo!==n){
    if(hay(xs,/^(?:ahora|actualmente|corrijo|rectifico)$/))movimientos=0
    else return null
   }
   saldo=n
   operaciones.push(String(n))
  }else{
   const signo=recibe||alta.test(v)?1:-1
   saldo+=signo*n
   movimientos++
   operaciones.push((signo===1?'+ ':'− ')+n)
   if(!Number.isSafeInteger(saldo))return null
   if(saldo<0)return respuesta(usados,'Saldo negativo al '+t.v,null,'¿Cuántas unidades de '+unidad.t+' había antes de ese movimiento?',true)
  }
 }
 if(!movimientos||saldo===null)return null
 const calculoSaldo='Saldo de '+unidad.t+' · '+operaciones.join(' ')+' = '+saldo
 const r=respuesta(usados,calculoSaldo,saldo,'',false,movimientos)
 return {...r,calculoSaldo,texto:saldo+' '+unidad.t+'.'}
}
