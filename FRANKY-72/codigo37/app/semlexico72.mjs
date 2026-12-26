// Se separa el vocabulario funcional de los sustantivos de cada historia.
// Las etiquetas de contenido no proceden de un inventario de objetos.
import {normal59} from './indice59.mjs'
import {cantidad56} from './numero56.mjs'
import {propiedad62,color62} from './regla62.mjs'

export const grupo=x=>new Set(x.split(' '))
export const igual=(a,b)=>normal59(a)===normal59(b)
export const pos=(xs,set,desde=0)=>xs.findIndex((x,i)=>i>=desde&&set.has(x))
export const hay=(xs,set)=>pos(xs,set)!==-1
export const articulo=grupo('un una unos unas el la los las mi mis tu tus su sus ese esa este esta aquel aquella esos esas')
export const copula=grupo('es son era eran esta estan estaba estaban estuvo estuvieron sigue seguia sigue quedo encuentra hallaba queda permanece sera seria estaria')
export const negacion=grupo('no nunca jamas tampoco ningun ninguno ninguna sin ni')
export const ubicacion=grupo('en al a sobre bajo debajo dentro encima hacia fuera junto entre detras')
export const percepcion=grupo('vio vieron ve ven ver miraba miraban miro miraron observa observo observaron presencio presenciaron supo sabe saben averiguo descubrio noto ayudo ayudaron')
export const mental=grupo('cree creen creia creyo piensa pensaba penso supone suponia opina dice dijo asegura afirmo afirma recuerda imagina imagino sospecha')
export const busca=grupo('busca buscara buscaria busco encontrara esperaria espera')
export const sujetoObjeto=grupo('lo la los las eso esto aquello misma mismo')
export const movimiento=grupo('mueve movio movi movimos movieron mover muevo traslado traslade trasladaron trasladamos trasladar cambia cambio cambie cambian cambiaron guarda guardo guarde guardaron guardar deja dejo deje dejaron dejar dejarla dejarlo coloca coloco coloque colocaron colocar puso puse pusieron pusimos poner pone escondio escondi esconde escondieron esconder llevo lleve llevaron llevar lleva mete metio meti metieron meter saco saque sacaron sacar paso pase pasaron pasar pasa trajo traje devuelve devolvio deposito deposite desplazo desplace transporto transportaron trasladan mudo')
export const posesion=grupo('tiene tienen tenia tuvo posee conserva guarda carece lleva')
export const intercambio=grupo('entrego entregaron regalo regalaron presto prestaron dio dieron dono donaron vendio compro envio enviaron mando paso recibio recibieron')
export const orden=grupo('antes despues mayor menor precede antecede supera sigue posterior anterior primero')
export const causa=grupo('causa causan produjo produce provoca ocasiona genera activa desencadena conduce origina implica requiere exige necesita')
export const ahora=grupo('hoy ahora luego despues actualmente finalmente entonces posteriormente enseguida')
export const anterior=grupo('antes previamente inicialmente ayer principio inicio originalmente')
export const correccion=grupo('corrijo rectifico correccion perdon corrijamos rectificacion')
export const ordinales='primero segundo tercero cuarto quinto sexto septimo octavo noveno decimo'.split(' ')
const pares='abierto cerrado encendido apagado lleno vacio seco mojado opaco transparente limpio sucio vivo muerto frio caliente presente ausente activo inactivo'.split(' ')
export const opuesto=x=>pares.includes(x)?pares[pares.indexOf(x)^1]:null
export function propiedad(xs){
 const p=propiedad62(xs.join(' '))
 if(color62(p))return ['color',p]
 if(opuesto(p))return ['estado',p]
 if(xs[0]==='color'||xs[1]==='color')return ['color',xs.at(-1)]
 return ['es',xs.join(' ')]
}
// Solo se corrigen conectores y verbos no ambiguos a distancia de edición uno.
// Las palabras con inicial mayúscula y los nombres cortos se conservan.
const funcionales=[...new Set([...mental,...copula,...percepcion,...busca,...movimiento,...correccion,
 ...causa,...ubicacion,...orden,...ahora,...anterior,'donde','quien','cuando','mientras','entonces'])]
const errores=new Map()
function agregar(x,k){errores.set(x,errores.has(x)&&errores.get(x)!==k?null:k)}
for(const x of funcionales)if(x.length>=5){
 for(let i=0;i<x.length;i++){
  agregar(x.slice(0,i)+x.slice(i+1),x)
  if(i)agregar(x.slice(0,i-1)+x[i]+x[i-1]+x.slice(i+1),x)
 }
}
const informal=new Map([['q','que'],['dnd','donde'],['sta','esta'],['ta','esta'],['k','que']])
const omitido=grupo('oye bueno pues vale franky porfa bro ok')
const omitirFinal=grupo('primero ahora hoy realmente exactamente finalmente antes despues inicialmente actualmente ya entonces')
const determinantes=grupo('el la los las un una unos unas al del')
const pronombres=grupo('yo el ella lo la los las te se me le no ni sin luego entonces')
const conectores=grupo('y o si pero sino aunque mientras entonces para de del que como')
export const cuantificadores=grupo('cada todo toda todos todas nadie alguien')
const reservadas=new Set([...funcionales,...negacion,...posesion,...intercambio,...omitido,...conectores,...cuantificadores,
 ...grupo('nombre plan antes mientras hecho regla donde')])
export function tokens(texto){
 const formas=new Map()
 const voces=texto.normalize('NFC').match(/[\p{L}\d]+(?:[-_][\p{L}\d]+)*|[:,]/gu)??[]
 const base=voces.map(normal59)
 const xs=voces.map((nombre,i)=>{
  if(nombre===','||nombre===':')return nombre
  const n=base[i],previo=base[i-1],siguiente=base[i+1]
  // Un nombre en posición nominal puede coincidir con un verbo o parecerse
  // a él. Se conserva incluso si también admite una corrección ortográfica.
  const sustantivo=determinantes.has(previo)&&voces[i-1]?.toLowerCase()!=='él'&&!articulo.has(n)&&!ordinales.includes(n)||
   i===0&&(movimiento.has(siguiente)||causa.has(siguiente))&&!pronombres.has(n)
  if(sustantivo&&reservadas.has(n)){
   const codigo='@'+i
   formas.set(codigo,nombre)
   return codigo
  }
  if(!sustantivo&&(nombre===nombre.toLowerCase()||i===0)){
   if(informal.has(n)&&nombre===n)return informal.get(n)
   if(n.length>=4&&!funcionales.includes(n)&&errores.get(n))return errores.get(n)
  }
  if(!formas.has(n))formas.set(n,nombre)
  return n
 })
 while(omitido.has(xs[0]))xs.shift()
 while(omitido.has(xs.at(-1)))xs.pop()
 const nombre=k=>formas.get(k)??k
 const frase=(v,{limpiar=true}={})=>{
  v=[...v]
  if(limpiar){
   while(articulo.has(v[0])||v[0]===','||v[0]===':')v.shift()
   while(omitirFinal.has(v.at(-1))||[',',':'].includes(v.at(-1)))v.pop()
  }
  return v.map(nombre).join(' ')
 }
 return {xs,nombre,frase}
}
export function sinInicio(xs,set){
 let i=0
 while(set.has(xs[i]))i++
 return xs.slice(i)
}
export function numero(xs){
 for(let j=Math.min(xs.length,7);j>0;j--){
  const valor=cantidad56(xs.slice(0,j).join(' '))
  if(valor!==null)return [valor,j]
 }
 return [null,0]
}
// Separar coordinaciones verbales y elipsis sin cortar nombres coordinados,
// un reloj con minutos ni las premisas de una condición.
const predicados=new Set([...copula,...mental,...movimiento,...posesion,...intercambio,...percepcion,...causa])
export function clausulas(xs){
 const partes=[]
 let desde=0
 for(let i=1;i<xs.length-1;i++){
  const a=xs.slice(desde,i),b=xs.slice(i+1)
  if(xs[i]==='pero'||xs[i]==='y'&&(
    ahora.has(b[0])||
    (hay(a,predicados)&&hay(b,predicados)&&!hay(b.slice(0,2),grupo('ni sin'))&&!hay(a,grupo('mientras si')))||
    (hay(a,copula)&&b.some(x=>ordinales.includes(x)||x==='otro'||x==='otra'))
  )){
   partes.push(a);desde=i+1
  }
 }
 partes.push(xs.slice(desde))
 return partes
}
