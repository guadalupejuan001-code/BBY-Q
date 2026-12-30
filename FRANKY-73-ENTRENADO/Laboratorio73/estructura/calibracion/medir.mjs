const media=(xs,f)=>xs.length?xs.reduce((s,t)=>s+f(t),0)/xs.length:null
const frecuencia=xs=>media(xs,c=>+c.ok)
const redondear=x=>x===null?null:+x.toFixed(6)

export function medidas(filas,campo='p',detalle=true){
 const a=filas.filter(c=>c.ok!==null)
 const grupos=Array.from({length:10},()=>[])
 const probabilidad=c=>c[campo]
 for(const c of a){
  const p=probabilidad(c)
  if(!Number.isFinite(p)||p<0||p>1||typeof c.ok!=='boolean')throw Error(c.id)
  grupos[Math.min(9,Math.floor(p*10))].push(c)
 }
 const tabla=grupos.map((g,i)=>({desde:i/10,n:g.length,
  pronostico:redondear(media(g,probabilidad)),frecuencia:redondear(frecuencia(g))}))
 const ece=grupos.reduce((s,g)=>s+g.length*Math.abs(media(g,probabilidad)-frecuencia(g)),0)
 const umbrales=[0,.5,.7,.8,.9,.95].map(desde=>{
  const incluidas=a.filter(c=>probabilidad(c)>=desde)
  return {desde,n:incluidas.length,errores:incluidas.filter(c=>!c.ok).length,
   precision:redondear(frecuencia(incluidas)),cobertura:redondear(incluidas.length/filas.length)}
 })
 return {consultas:filas.length,afirmaciones:a.length,aciertos:a.filter(c=>c.ok).length,
  cobertura:redondear(a.length/filas.length),confianza:redondear(media(a,probabilidad)),
  frecuencia:redondear(frecuencia(a)),
  brier:redondear(media(a,c=>(probabilidad(c)-c.ok)**2)),
  ece:redondear(a.length?ece/a.length:null),
  logLoss:redondear(media(a,c=>-Math.log(c.ok?probabilidad(c):1-probabilidad(c)))),
  alta:umbrales[3],...detalle?{fiabilidad:tabla,umbrales}:{}}
}

// Comparar exactamente el mismo número de afirmaciones. Si hay empates
// en el borde se prorratean sus errores en vez de romperlos por orden.
function riesgo(a,campo,n){
 const corte=a.map(c=>c[campo]).sort((x,y)=>y-x)[n-1]
 const estrictas=a.filter(c=>c[campo]>corte)
 const iguales=a.filter(c=>c[campo]===corte)
 const fraccion=(n-estrictas.length)/iguales.length
 const errores=estrictas.filter(c=>!c.ok).length+fraccion*iguales.filter(c=>!c.ok).length
 return {erroresEsperados:redondear(errores),precision:redondear(1-errores/n),
  empatadas:iguales.length,incluidasDelEmpate:n-estrictas.length}
}
export function comparar(filas,detalle=true){
 const antes=medidas(filas,'original',detalle),despues=medidas(filas,'p',detalle)
 if(!detalle)return {antes,despues}
 const a=filas.filter(c=>c.ok!==null)
 const cantidades=[antes.alta.n,despues.alta.n,...[.25,.5,.75,1].map(x=>Math.round(x*a.length))]
 const igualCobertura=[...new Set(cantidades)].filter(n=>n>0).sort((x,y)=>x-y).map(n=>({
  n,cobertura:redondear(n/filas.length),antes:riesgo(a,'original',n),despues:riesgo(a,'p',n)
 }))
 return {antes,despues,igualCobertura}
}
