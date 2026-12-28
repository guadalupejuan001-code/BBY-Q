// El instrumento sólo recibe una entrada elegida. Las consultas finales
// que usamos para medir el progreso no se exponen a la estrategia.
import {inducir73,inferir73,sondear73} from './programas73.mjs'
import {estrategia73,escoger73} from './estrategias73.mjs'
export function investigar73(ajuste,entradas,medir,{limite=4,base={},local={},biblioteca=[]}={}){
 if(!Number.isInteger(limite)||limite<1||limite>12)throw Error('Se permiten 1–12 mediciones por ciclo.')
 let m=inducir73(ajuste,biblioteca),previo='',historial=[]
 for(let i=0;i<limite;i++){
  if(m.estado==='contradiccion')break
  const sondeo=sondear73(m,entradas)
  if(!sondeo)break
  const pol=estrategia73(m,base,local)
  const metodo=sondeo.pares?'separar':previo==='refutacion'?'contraste':pol.metodo
  const x=metodo==='separar'?sondeo.x:escoger73(m,entradas,metodo)
  if(!x)break
  const antes=inferir73(m,x),y=medir(x.slice())
  const nuevo=inducir73([...m.filas,[...x,y]],biblioteca)
  previo=antes.valor===null?'abstencion':antes.valor===y?'confirmacion':'refutacion'
  historial.push({x,y,antes:antes.valor,resultado:previo,metodo,previas:m.reglas.length,restantes:nuevo.reglas.length})
  m=nuevo
 }
 return {modelo:m,historial}
}
