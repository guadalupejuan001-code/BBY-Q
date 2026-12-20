// Cada simulación parte de una copia y no se convierte en evidencia del
// problema original. Nunca se vuelve a pasar por el bucle de conversación.
import {calcular39} from './aritmetica39.mjs'
import {medir39} from './magnitudes39.mjs'
import {consultar39} from './catalogo39.mjs'
import {segunda50} from './segunda50.mjs'

function mover(a){
 const [entero,dec='']=a.replace(',','.').split('.')
 const base=10n**BigInt(dec.length),x=BigInt(entero+dec)
 const y=x+(x>=9999999999n*base?-base:base)
 const z=y<0n?-y:y
 return (y<0n?'-':'')+(z/base).toString()+(dec?'.'+(z%base).toString().padStart(dec.length,'0'):'')
}
export function variacion50(tipo,r){
 if(r?.estado!=='verificada')return null
 const d=r.datos
 if(tipo==='cuenta'){
  const a=mover(d.a)
  const pregunta=d.op==='parte'?'Qué porcentaje es '+a+' de '+d.b:
   d.op==='%'?a+' % de '+d.b:a+' '+d.op+' '+d.b
  const nuevo=calcular39(pregunta)
  if(!segunda50(tipo,nuevo))return null
  return 'Si cambio solo el primer dato, obtengo '+nuevo.respuesta
 }
 if(tipo==='medidas'&&r.calculo){
  const linea=x=>x.valor+(x.unidad?' '+x.unidad:'')
  const opuesta=medir39('De '+linea(d.fin)+' a '+linea(d.inicio))
  if(!opuesta?.calculo||opuesta.datos.inicio.valor!==d.fin.valor||opuesta.datos.fin.valor!==d.inicio.valor||
   opuesta.datos.inicio.unidad!==d.fin.unidad||opuesta.datos.fin.unidad!==d.inicio.unidad||!segunda50(tipo,opuesta))return null
  return 'Si invierto el punto de partida y el final, cambia la referencia. '+opuesta.respuesta
 }
 if(tipo==='catalogo'&&d.lista?.length&&d.resultado!==undefined){
  const lista=d.lista.slice()
  lista[0]+=lista[0]===512?-1:1
  const prueba=consultar39('Aplica '+d.id+' a '+JSON.stringify(lista))
  if(!segunda50(tipo,prueba))return null
  return 'Si sustituyo el primer elemento por '+lista[0]+', la misma regla da '+prueba.datos.resultado+'.'
 }
 return null
}
