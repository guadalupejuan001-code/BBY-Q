import {readFileSync} from 'node:fs'
import {predecirRed73,claveRed73,inducirRed73,preguntarRed73,agregarRed73} from './inducirRed73.mjs'
const fiabilidadRed=JSON.parse(readFileSync(new URL('./datos/fiabilidadRed73.json',import.meta.url),'utf8'))
export function conReferencia(modelo,datos){
 const r=predecirRed73(modelo,datos)
 if(r.valor==null)return r
 const clave=claveRed73(modelo)
 const estrato=fiabilidadRed.estratos[clave]
 return {...r,referenciaSintetica:estrato?{tasaSuavizada:estrato.p,muestras:estrato.n,estrato:clave,
  alcance:'Frecuencia en tareas sintéticas de ajuste. Puede cambiar en otro dominio.'}:null}
}

export function aplicarRed73(p,nombre,hechos,entrada){
 const red=p.memoria73?.redes?.find(t=>t.nombre===nombre)
 if(!red)throw Error('Falta la red solicitada.')
 const r=conReferencia(inducirRed73(red.datos),{hechos,entrada})
 if(r.valor==null)throw Error(r.pregunta??r.estado)
 // Un resultado inducido no debe heredar la certeza de los datos del plan.
 // Cero es el límite inferior cuando no hay estimación para esa clase.
 return {valor:r.valor,confianza:r.referenciaSintetica?.tasaSuavizada??0,
  evidencia:{caminos:r.evidencia,programa:r.programa,coinciden:r.coinciden,referenciaSintetica:r.referenciaSintetica}}
}
// El selector sólo recibe entradas y hechos. Accede a la etiqueta de la
// escena elegida después de comprometerse con el índice del experimento.
export function investigarRed73(previos,opciones){
 if(!Array.isArray(opciones)||opciones.length<1||opciones.length>48)throw Error('Ofrece entre 1 y 48 experimentos.')
 const banco=opciones.map(({hechos,entrada},indice)=>({indice,consulta:{hechos,entrada}}))
 const ensayos=[]
 let datos=previos,modelo=inducirRed73(datos)
 while(modelo.programas.length>1&&banco.length&&datos.length<32&&ensayos.length<8){
  const q=preguntarRed73(modelo,banco.map(x=>x.consulta))
  if(q.indice==null)break
  const [{indice}]=banco.splice(q.indice,1)
  const e=opciones[indice]
  datos=agregarRed73(datos,[e])
  ensayos.push({indice,pares:q.pares,alternativas:q.alternativas,observacion:e.salida})
  modelo=inducirRed73(datos)
 }
 return {datos,ensayos,estado:modelo.estado,alternativas:modelo.programas.length}
}
