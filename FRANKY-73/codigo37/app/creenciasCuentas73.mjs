// Las observaciones de una magnitud inicial o de una tarifa son versiones.
// Dos movimientos, en cambio, son dos sucesos. El cálculo solo se ejecuta
// después de resolver cada operando, con su unidad y su propietario.
import {cantidad56,sustantivo56} from './numero56.mjs'
import {grupo} from './semlexico72.mjs'
import {resolver,emitir,hay,clave} from './creenciasBase73.mjs'

const moneda=grupo('euro peso dolar franco sol yen libra real')
const impreciso=grupo('varios varias algunos algunas unos unas casi aproximadamente alrededor mas menos o')
const base=grupo('empezar comenzar tener iniciar contar')
const sale=grupo('perder gastar vender regalar dar entregar donar prestar enviar sacar')
const entra=grupo('recibir ganar recuperar conseguir añadir obtener')
const compra=grupo('comprar adquirir encargar pedir')
const tarifa=grupo('costar valer')
const ajuste=grupo('descuento rebaja recargo impuesto comision envio propina')
const cardinal=grupo('cuantos cuantas cuanto cuanta')
const persona=t=>t.forma?.persona===1&&t.forma.numero==='singular'
const cantidades=xs=>{
 const resultado=[]
 for(let i=0;i<xs.length;i++){
  if(xs[i].n===null&&xs[i].k!=='ciento')continue
  let n=null
  for(let j=Math.min(i+9,xs.length);j>i;j--){
   n=cantidad56(clave(xs.slice(i,j)))
   if(n!==null){i=j-1;break}
  }
  const u=xs[i+1]
  if(n!==null&&u&&u.n===null&&!['de','las','los','a','para','en','y'].includes(u.k))resultado.push({n,u})
 }
 return resultado
}
function total(a,b,unidad,metodo,operar){
 if(!a.fila||!b.fila)return a.duda??b.duda
 if(a.atribuido||b.atribuido)return null
 const valor=operar(a.valor,b.valor)
 if(!Number.isSafeInteger(valor)||valor<0)return null
 const nombre=sustantivo56(unidad.t)
 const etiqueta=(valor===1?nombre?.singular:nombre?.plural)??unidad.t
 return emitir('conocido',valor,valor+' '+etiqueta+'.',[...a.datos,...b.datos],metodo,a.rectificado||b.rectificado)
}
function cobro(partes,q){
 const pedidos=[],precios=[]
 for(const d of partes){
  const {xs}=d
  if(xs.some(x=>ajuste.has(x.raiz))&&!d.neg&&!xs.some(x=>x.k==='sin'))return null
  const i=xs.findIndex(x=>compra.has(x.v))
  const j=xs.findIndex(x=>tarifa.has(x.v))
  if(i<0&&j<0)continue
  if(d.neg&&i>0&&xs[i-1].k==='no'&&xs[i+1]?.k==='nada'&&xs.slice(i+1).every(t=>t.n===null))continue
  if(d.neg||hay(xs,impreciso)||d.previa)return null
  if(i>=0){
   const ns=cantidades(xs.slice(i+1))
   if(!persona(xs[i])&&!(xs[i].k===xs[i].v&&xs.slice(0,i).some(persona))||ns.length!==1||moneda.has(ns[0].u.raiz))return null
   pedidos.push({...d,valor:ns[0].n,u:ns[0].u})
  }else{
   const k=xs.findIndex(x=>x.k==='cada')
   const ns=cantidades(xs.slice(j+1))
   if(k<0||k+1>=j||ns.length!==1||!moneda.has(ns[0].u.raiz))return null
   precios.push({...d,valor:ns[0].n,u:xs[k+1],unidad:ns[0].u})
  }
 }
 if(!pedidos.length)return null
 const producto=pedidos[0].u,divisa=precios[0]?.unidad
 if([...pedidos,...precios].some(d=>d.u.raiz!==producto.raiz))return null
 if(precios.some(d=>d.unidad.raiz!==divisa.raiz))return null
 if(q.some(t=>moneda.has(t.raiz)&&divisa&&t.raiz!==divisa.raiz))return null
 if(q.some(t=>!t.forma&&!cardinal.has(t.k)&&!moneda.has(t.raiz)&&t.raiz!==producto.raiz&&!['en','total','todo','juntos','juntas','dinero','me','justo','los','las','que','pagar','abonar'].includes(t.k)))return null
 const singular=sustantivo56(producto.t)?.singular??producto.t
 const p='¿Cuánto cuesta cada '+singular+'?'
 const a=resolver(pedidos,'la cantidad de '+producto.t,'¿Cuántas unidades compraste?')
 const b=resolver(precios,'el precio de cada '+singular,p,pedidos)
 return total(a,b,divisa,'cantidad por tarifa vigente',(x,y)=>x*y)
}
function saldo(partes,q){
 const bases=[],cambios=[]
 const item=q[q.findIndex(t=>cardinal.has(t.k))+1]
 if(!item||item.k==='me'||item.forma||moneda.has(item.raiz))return null
 for(const d of partes){
  const fin=clave(d.xs).match(/ y no (?:hubo|hay) (?:mas )?(?:cambios|movimientos)$/)
  const xs=fin?d.xs.slice(0,-fin[0].trim().split(' ').length):d.xs
  const j=xs.findIndex(t=>base.has(t.v)||sale.has(t.v)||entra.has(t.v))
  if(j<0)continue
  const ns=cantidades(xs.slice(j+1))
  if(ns.length!==1||ns[0].u.raiz!==item.raiz||xs.some(t=>t.k==='no')||!persona(xs[j])||d.previa)return null
  if(xs.slice(0,j).some(t=>/^\p{Lu}/u.test(t.t)&&!['al','cuando','yo','luego','despues'].includes(t.k)))return null
  if(hay(xs,impreciso))return null
  const dato={...d,neg:false,valor:ns[0].n}
  if(base.has(xs[j].v))bases.push(dato)
  else cambios.push({...dato,valor:sale.has(xs[j].v)?-dato.valor:dato.valor})
 }
 if(!cambios.length||cambios.some(x=>x.enmienda||x.fuente))return null
 const primero=resolver(bases,'la cantidad inicial de '+item.t,'¿Qué cantidad de '+item.t+' tenías al principio?',cambios)
 if(!primero.fila)return primero.duda
 if(primero.fila.f.i>cambios[0].f.i&&!primero.rectificado)return null
 let valor=0
 for(const c of cambios){
  valor+=c.valor
  if(!Number.isSafeInteger(valor)||primero.valor+valor<0)return null
 }
 return total(primero,{fila:cambios[0],valor,datos:cambios},item,'saldo a partir de la cantidad inicial vigente',(x,y)=>x+y)
}
export function cuentas73(partes,q){
 if(!hay(q,cardinal)||q.some(t=>t.n!==null)||hay(q,grupo('cada por falta sobran resto antes mas menos entre'))||
    partes.some(d=>/\d[.,]\d|[-−+]\d|\d%/u.test(d.f.s)))return null
 if(q.some(t=>persona(t)&&['pagar','gastar','abonar'].includes(t.v))||hay(q,grupo('pagar abonar'))&&q.some(persona))return cobro(partes,q)
 if(q.some(t=>t.k==='me')&&q.some(t=>t.v==='quedar'))return saldo(partes,q)
 return null
}
