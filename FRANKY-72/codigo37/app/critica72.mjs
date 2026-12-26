// Semántica fundamentada de un marco de argumentación de Dung. Las
// objeciones son premisas declaradas. No se infiere una norma moral de un dato.
export function contrastar72(razones,ataques,tema){
 if(!Array.isArray(razones)||razones.length<1||razones.length>128||
    !razones.every(x=>typeof x==='string'&&x.length&&x.length<=160)||
    new Set(razones).size!==razones.length||!razones.includes(tema)||
    !Array.isArray(ataques)||ataques.length>512||!ataques.every(v=>Array.isArray(v)&&v.length===2&&v.every(x=>razones.includes(x))))
  throw Error('Revisa los argumentos, las objeciones y la tesis.')
 const objeciones=new Map(razones.map(x=>[x,[]]))
 for(const [a,b] of ataques)objeciones.get(b).push(a)
 const dentro=new Set(),fuera=new Set(),traza=[]
 for(;;){
  const antes=dentro.size+fuera.size
  for(const r of razones){
   if(dentro.has(r)||fuera.has(r))continue
   const obj=objeciones.get(r)
   if(obj.every(x=>fuera.has(x))){
    dentro.add(r);traza.push({admitido:r,defendidoDe:obj})
   }else if(obj.some(x=>dentro.has(x))){
    fuera.add(r);traza.push({rechazado:r,por:obj.find(x=>dentro.has(x))})
   }
  }
  if(antes===dentro.size+fuera.size)break
 }
 return {valor:dentro.has(tema)?'admisible':fuera.has(tema)?'refutada':'indecidida',
  evidencia:{tema,traza,pendientes:razones.filter(x=>!dentro.has(x)&&!fuera.has(x))}}
}
// Error cuadrático de la confianza en el acierto de la predicción puntual.
// Una abstención no es un acierto y no se introduce en el denominador de Brier.
export function balance72(d,nombre){
 const serie=d.diario.filter(e=>e.tipo==='prueba'&&(!nombre||e.nombre===nombre))
 const emitidas=serie.filter(e=>e.antes!==null)
 const fallos=emitidas.filter(e=>e.antes!==e.y)
 const error=emitidas.reduce((s,e)=>s+(e.confianza-Number(e.antes===e.y))**2,0)
 return {ventana:serie.length,emitidas:emitidas.length,abstenciones:serie.length-emitidas.length,
   aciertos:emitidas.length-fallos.length,errores:fallos.length,alta:fallos.filter(e=>e.confianza>=.8).length,
   brier:emitidas.length?error/emitidas.length:null,cambios:serie.filter(e=>e.adoptada).length,
   refutaciones:fallos.slice(-4).map(({nombre,x,antes,y,alternativas,despues})=>({nombre,x,antes,y,alternativas,despues}))}
}
