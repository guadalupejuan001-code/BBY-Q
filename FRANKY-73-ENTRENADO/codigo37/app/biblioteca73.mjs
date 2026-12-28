import {inducir73,inferir73} from './programas73.mjs'

// Las reglas se reconstruyen de la evidencia. Un control nunca se incluye
// en el ajuste y una revisión de una fuente se propaga a sus dependientes.
export function reconstruir73(d,k){
 const biblioteca=[]
 let total=0
 for(const t of d?.tareas??[]){
  const modelo=inducir73(t.ajuste,biblioteca)
  if((total+=modelo.revisadas??0)>180000)throw Error('Demasiadas combinaciones para reconstruir la biblioteca.')
  const aciertos=t.control.filter(f=>inferir73(modelo,f.slice(0,-1)).valor===f.at(-1)).length
  const rechazada=aciertos!==t.control.length
  const validada=!rechazada&&aciertos>=3&&new Set(t.control.map(f=>f.at(-1))).size>1
  if(t.nombre===k)return {modelo,validada,rechazada,aciertos,controles:t.control.length}
  if(validada&&modelo.reglas.length===1)biblioteca.push({aridad:modelo.n,nombre:t.nombre,programa:modelo.reglas[0]})
 }
 if(k!==undefined)throw Error('No hay una tarea con ese nombre.')
 return biblioteca
}
export function resolver73(p,k,x){
 const {modelo,validada,rechazada,aciertos,controles}=reconstruir73(p.memoria73,k)
 const pred=rechazada?{estado:'refutada',valor:null,confianza:0}:inferir73(modelo,x)
 return {...pred,evidencia:{alternativas:modelo.reglas.length,programas:modelo.reglas.slice(0,4),origenes:modelo.origenes??[],
   observaciones:modelo.filas.length,aciertos,controles,validada,conflicto:modelo.conflicto}}
}
