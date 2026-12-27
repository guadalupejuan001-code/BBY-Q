// Operaciones sobre conjuntos pequeños explícitos. Una inversión de posesiones
// lee la fotografía completa antes de emitir la primera arista del intercambio.
import {grupo,pos,hay,igual,negacion,articulo,verbo,posesion} from './semlexico72.mjs'
import {sinDato,expresar} from './semconsulta72.mjs'
import {resultado} from './semrespuesta72.mjs'
import {raiz59} from './indice59.mjs'
const nombrePropio=(c,x)=>x&&/^\p{Lu}/u.test(c.nombre(x))&&!articulo.has(x)
const primero=grupo('primero primera')
const ultimo=grupo('ultimo ultima')
const reciproco=grupo('intercambiaron intercambian permutaron permutan canjearon')
const separar=grupo(', y e')
function posesiones(c){
 const {xs,frase,escribir,h}=c
 const i=pos(xs,posesion),j=xs.indexOf('y')
 if(i!==1||j<=i+2||!nombrePropio(c,xs[0])||!nombrePropio(c,xs[j+1])||!articulo.has(xs[j+2]))return
 const a=frase(xs.slice(i+1,j)),b=frase(xs.slice(j+2))
 if(!a||!b)return
 const nucleo=a.split(' ')[0]
 const segundo=b.startsWith(nucleo+' ')?b:nucleo+' '+b
 if(a.length>100||segundo.length>100||igual(a,segundo))return
 for(const [quien,que] of [[xs[0],a],[xs[j+1],segundo]])escribir(c.nombre(quien),'tiene',que,{fuente:'coordinación'})
 h.objeto=segundo
 return {ceder:true}
}
function permutar(c){
 const {xs,aristas,escribir,h,hechos}=c
 const deshacer=hay(xs,grupo('deshacen deshicieron anulan anularon'))&&xs.includes('intercambio')
 if(!deshacer&&!hay(xs,reciproco)&&!(xs.includes('se')&&xs.includes('cambiaron')&&xs.includes('entre')))return
 const anteriores=hechos.filter(f=>f.fuente==='intercambio mutuo'&&f.relacion==='tiene'&&f.positivo).slice(-2)
 const a=aristas('',Infinity,'tiene').filter(f=>f.positivo&&(deshacer?
   anteriores.some(t=>t.id===f.id):xs.some(x=>raiz59(x)===raiz59(f.objeto.split(' ')[0]))))
 if(a.length!==2||igual(a[0].objeto,a[1].objeto)||igual(a[0].sujeto,a[1].sujeto))return
 const op={tiempo:c.tiempo+1,fuente:deshacer?'reversión':'intercambio mutuo'}
 for(const [i,f] of a.entries()){
  escribir(f.sujeto,'tiene',f.objeto,{...op,positivo:false})
  escribir(a[1-i].sujeto,'tiene',f.objeto,op)
 }
 h.objeto=''
 return {ceder:true}
}
function indefinido(c){
 const {xs,h,escribir}=c
 if(!hay(xs,grupo('llevo tomo retiro recogio recibio'))||!hay(xs,grupo('esa ese aquella aquel')))return
 const opciones=c.aristas('',Infinity,'tiene').filter(f=>f.positivo&&xs.some(x=>igual(x,f.objeto.split(' ')[0])))
 if(opciones.length<2||opciones.length>8)return
 for(const f of opciones)escribir(f.objeto,'transferencia incierta',h.referencia||'desconocido')
 return {ceder:true}
}
function ordenEvento(c){
 const {xs,escribir,frase}=c
 const k=xs.findIndex((x,i)=>i>0&&verbo(x,c.nombre)?.persona===3&&!nombrePropio(c,x))
 if(k<1)return
 const a=xs.slice(0,k).filter(x=>!separar.has(x)&&x!=='solo')
 if(!a.length||a.length>16||a.some(x=>!nombrePropio(c,x)))return
 const actividad=verbo(xs[k],c.nombre).lema
 const j=xs.findIndex((x,n)=>n>k&&['antes','despues'].includes(x)&&['de','que'].includes(xs[n+1]))
 const extremo=hay(xs,primero)?'primero':hay(xs,ultimo)?'ultimo':''
 if(j>=0){
  const b=frase(xs.slice(j+2,xs.indexOf(',',j)>j?xs.indexOf(',',j):undefined))
  if(!b||b.length>90||b.includes(' '))return
  for(const x of a){
   const s=c.nombre(x),inv=xs[j]==='despues'
   escribir(inv?b:s,'orden '+actividad,inv?s:b)
  }
 }else if(extremo)for(const x of a)escribir(c.nombre(x),'ordinal '+actividad,extremo)
 else if(a.length>1&&xs.includes('solo'))for(const x of a)escribir(c.nombre(x),'grupo',actividad)
 else return
 return {ceder:true}
}
export function registrarGrupo(c){
 if(hay(c.xs,negacion)||c.xs.includes('si'))return
 return posesiones(c)??permutar(c)??indefinido(c)??ordenEvento(c)
}
export function consultarOrden(c){
 const {xs,aristas}=c
 if(!xs.includes('quien')||!hay(xs,primero)&&!hay(xs,ultimo))return
 const v=xs.map(x=>verbo(x,c.nombre)).find(x=>x?.persona===3)
 if(!v)return
 const orden=aristas('',Infinity,'orden '+v.lema)
 const ordinal=aristas('',Infinity,'ordinal '+v.lema)
 if(!orden.length&&!ordinal.length)return
 const grupo=aristas('',Infinity,'grupo')
 const nodos=new Set([...grupo,...ordinal,...orden].map(f=>f.sujeto.toLowerCase()))
 for(const f of orden)nodos.add(f.objeto)
 const final=hay(xs,ultimo),candidatos=new Set(nodos)
 for(const f of orden)candidatos.delete(final?f.sujeto.toLowerCase():f.objeto)
 for(const f of ordinal){
  const x=f.sujeto.toLowerCase()
  if((f.objeto==='ultimo')===final){for(const y of candidatos)if(x!==y)candidatos.delete(y)}
  else candidatos.delete(x)
 }
 const e=[...grupo,...orden,...ordinal]
 if(candidatos.size!==1)return sinDato(c,e,'ambiguo')
 return expresar(c,resultado('conocido',[...candidatos][0],'',e,.8))
}
