export function resultado(estado,valor,texto,evidencia=[],confianza=0,pregunta=''){
 return Object.freeze({estado,valor,texto,evidencia:Object.freeze([...new Set(evidencia)]),confianza,pregunta})
}
export const falta=(p,e=[])=>resultado('desconocido',null,'Falta información. '+p,e,0,p)
export function conflicto(e){
 const p='¿Qué afirmación debe corregirse o en qué momento ocurrió cada una?'
 return resultado('contradiccion',null,'Hay una contradicción. '+p,e,0,p)
}
export function ambiguo(e,p){
 return resultado('ambiguo',null,'Hay varias posibilidades. '+p,e,0,p)
}
export function binario(v,texto,e,c=.85){
 return resultado(v?'afirmado':'refutado',v,(v?'Sí. ':'No. ')+texto,e,c)
}

