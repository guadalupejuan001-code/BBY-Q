// Ningún acceso a la API del sistema evaluado.
export const si='afirmado', no='refutado', ns='desconocido', conflicto='contradiccion', reserva='indeterminado'
export const nombre=x=>'='+x
// Cierre mínimo de una relación. Nunca se propagan negaciones de aristas.
export function alcance(aristas,inicio,fin,vetados=[]){
  const conjunto=new Set(inicio.filter(x=>!vetados.includes(x)))
  for(let cambio=true;cambio;){
    cambio=false
    for(const [s,o] of aristas) if(conjunto.has(s)&&!conjunto.has(o)&&!vetados.includes(o)){
      conjunto.add(o)
      cambio=true
    }
  }
  return conjunto.has(fin)
}
export function literal(pos,neg){
  return pos?(neg?conflicto:si):(neg?no:ns)
}
// Aplicación de la palabra relacional que se eligió antes de construir los ejemplos.
// Las aristas con orientación inversa se leen de objeto a sujeto.
export function destinos(hechos,s,palabra){
  let grupo=new Set([s])
  for(const [rel,inv] of palabra){
    const siguiente=new Set()
    for(const [a,r,b] of hechos){
      if(r===rel&&grupo.has(inv?b:a))siguiente.add(inv?a:b)
    }
    grupo=siguiente
  }
  return [...grupo]
}
export function respuesta(xs){
  return xs.length===1?nombre(xs[0]):reserva
}
