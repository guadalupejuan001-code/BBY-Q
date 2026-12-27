// Pequeñas comparaciones entre las condiciones de un modelo y observaciones
// locales. La información se descarta al cambiar de problema.
import {normal59} from './indice59.mjs'
import {cantidad56} from './numero56.mjs'
const palabra=s=>Number.isFinite(Number(s))?Number(s):cantidad56(s)
const numeros=/[+−-]?\d+(?:[.,]\d+)?/gu
const cantidad=t=>[...t.matchAll(numeros)].map(x=>Number(x[0].replace(',','.').replace('−','-')))
const termina=(objetivo,prueba,corto)=>objetivo?(corto?objetivo:objetivo+'. '+prueba):null
const singular=/(?:\bsolo\b|\buna palabra\b|\bsolamente\b|\buna sola\b|responde .+ o )/
const señales=[
 ['distancia',/\b(?:giro|palanca|momento|torque|eje)\b/,/\b(?:fuerza|empujar|esfuerzo)\b/],
 ['area',/\b(?:evapora\w*|seca\w*)\b/,/\b(?:superficie|area|contacto|extendid\w*)\b/],
 ['temperatura',/\b(?:absor\w*|reflej\w*)\b/,/\b(?:calienta\w*|calor|temperatura|energia)\b/],
 ['cuerda',/\b(?:sonido|vibracion|frecuencia|nota|tono)\b/,/\b(?:cuerda\w*|tension|tens\w*)\b/],
 ['densidad',/\bdensidad\w*\b/,/\b(?:flot\w*|hund\w*|sumer\w*)\b/],
 ['poros',/\b(?:estomas?|poros)\b/,/\b(?:perdida|vapor|agua|transpir\w*)\b/],
 ['circuito',/\bserie\b/,/\bparalelo\b/],
 ['filtro',/\b(?:agua|liquido)\b/,/\b(?:atraves\w*|filtr\w*|minutos?|segundos?)\b/]
]
function aplicar(k,historia,q){
 const t=normal59(historia),n=normal59(q)
 if(/\b(?:imagin|quizas|excepto|sin embargo|depende|en realidad|no se sabe|no sabemos|corrijo)\b/.test(t))return null
 const salida=(a,p)=>termina(a,p,singular.test(n))
 if(k==='distancia'&&/fuerza|empuj\w*|esfuerzo/.test(n)&&/perpendicul\w*|de frente|angulo recto/.test(t)){
  const datos=[...t.matchAll(/\b(?:el|la|un|una|marca|punto) (\p{L}+) (?:a|esta a|queda a|se encuentra a) (\d+) (cm|centimetros?|m|metros?)\b/gu)].map(m=>[m[1],Number(m[2])*(m[3].startsWith('c')?.01:1)])
  if(datos.length===2&&datos[0][1]!==datos[1][1]&&datos[0][0]!==datos[1][0]){
   datos.sort((a,b)=>a[1]-b[1])
   return salida(datos[/mas fuerza|mayor fuerza/.test(n)?0:1][0],'Para el mismo momento, si empujas perpendicularmente, la fuerza necesaria disminuye al aumentar el brazo de palanca.')
  }
 }
 if(k==='area'&&/evapor\w*|seca\w*|perd\w*/.test(n)&&/mism\w*|igual\w*/.test(t)&&!/tapad\w*|cubiert\w*/.test(t)){
  const ancho=t.match(/\b(\p{L}+) (?:muy |mas )?(?:anch[ao]|ampli[ao])\b/u)?.[1]
  const fino=t.match(/\b(\p{L}+) (?:muy |mas )?(?:angost[ao]|estrech[ao])\b/u)?.[1]
  if(ancho&&fino&&ancho!==fino)return salida(/menos|menor|mas despacio/.test(n)?fino:ancho,'Si se conservan las demás condiciones, el recipiente más ancho ofrece más superficie de evaporación.')
 }
 if(k==='temperatura'&&/color|calor|calent\w*|fria|fresca/.test(n+' '+t)&&/mism\w*|igual\w*/.test(t)){
  const m=t.match(/\b(?:el|la) (\p{L}+) (absorb\w*|reflej\w*) (mas|menos) (?:\p{L}+ ){0,5}que (?:el|la) (\p{L}+)\b/u)
  if(m&&m[1]!==m[4]){
   const mayor=(m[3]==='mas')===m[2].startsWith('absorb')
   const frio=/menos posible|mas fresc\w*|menos calor|menos se caliente|caliente menos|mas fri\w*/.test(t+' '+n)
   if(frio||/mas (?:calor|caliente)|mas se caliente/.test(n+t))return salida((frio!==mayor)?m[1]:m[4],'Sigo la comparación que diste para esas superficies bajo la misma iluminación.')
  }
 }
 if(k==='cuerda'&&/sonido|tono|nota/.test(n)&&/mas agud\w*|frecuencia/.test(t)&&/misma|mismas|sin cambiar/.test(t)){
  const sube=/tensar (?:un poco )?mas|aumente la tension|subi la tension|aumento la tension/.test(t)
  const baja=/afloj\w*|baje la tension|reduje la tension/.test(t)
  if(sube!==baja)return salida(sube?'más agudo':'más grave','Sin cambiar la longitud ni la masa por longitud, más tensión eleva la frecuencia.')
 }
 if(k==='densidad'&&/flot\w*|fondo|hund\w*|sumer\w*/.test(n)){
  const pares=[...historia.matchAll(/\b(?:la|el) de ([\p{Lu}]\p{L}+)\s+(?:(?:tiene|posee|es) )?(?:(?:una |la )?densidad (?:media |promedio )?)?de ([0-9]+(?:[.,]\d+)?)/giu)]
  const ref=historia.match(/(?:agua|medio|fluido|l[ií]quido)[^.!?]{0,45}?(?:densidad (?:media )?(?:de )?|tiene )(\d+(?:[.,]\d+)?)/iu)
  if(ref&&pares.length===2){
   const d=cantidad(ref[1])[0]
   const opciones=pares.filter(m=>/flota/.test(n)?cantidad(m[2])[0]<d:cantidad(m[2])[0]>d)
   if(opciones.length===1)return salida(opciones[0][1],'La comparación se hace con la densidad media del objeto y la del fluido, en la misma unidad.')
  }
 }
 if(k==='poros'&&/pierde|perdio|agua|vapor|transpir\w*/.test(n)&&/cerrad\w*|cierran/.test(t)&&/disminu\w*|menos|reduc\w*/.test(t)){
  const xs=[...t.matchAll(/\b(?:maceta|planta|hoja|arbol|recipiente|frasco) (\p{L}+) (?:\p{L}+ ){0,3}?(abiert\w*|cerrad\w*)\b/gu)]
  if(xs.length===2&&xs[0][2][0]!==xs[1][2][0])return salida(xs.find(x=>x[2].startsWith(/menos|menor/.test(n)?'c':'a'))?.[1],'Al cerrarse los estomas se reduce la pérdida de agua por esa vía.')
 }
 if(k==='circuito'&&/quit\w*|retir\w*|desconect\w*|fund\w*|interrump\w*/.test(n)){
  const xs=[...t.matchAll(/\b(?:el|la) de (?:la |el )?(\p{L}+) (?:\p{L}+ ){0,5}?en (serie|paralelo)\b/gu)]
  if(xs.length===2&&xs[0][2]!==xs[1][2])return salida(xs.find(x=>x[2]===(/oscur\w*|apag\w*|sin luz|dejo de/.test(n)?'serie':'paralelo'))?.[1],'Si se abre el único camino en serie, deja de circular corriente por todo ese circuito.')
 }
 if(k==='filtro'&&/primero|mas rapido|menos tiempo|mas lento|demora/.test(n)&&/mism\w*|igual\w*/.test(t)){
  const m=t.match(/(?:la |el )(\p{L}+) en (\p{L}+|\d+) (minutos?|segundos?|horas?) y (?:la |el )(\p{L}+) en (\p{L}+|\d+)(?: (minutos?|segundos?|horas?))?/u)
  if(!m||m[6]&&m[6][0]!==m[3][0])return null
  const x=palabra(m[2]),y=palabra(m[5])
  if(Number.isFinite(x)&&Number.isFinite(y)&&x!==y)return salida((x<y)!==/mas lento|mas tiempo/.test(n)?m[1]:m[4],'Uso el tiempo medido bajo las condiciones del experimento que describiste.')
 }
 return null
}
export function crearAplicaciones59(){
 let datos=[],clase=''
 function borrar(){datos=[];clase=''}
 function turno(q){
  const n=normal59(q)
  if(q.length>500||q.startsWith('/')||/^(?:borra|olvida|otra cosa|cambia de tema|nuevo tema|no |nunca )/.test(n)){borrar();return null}
  if(q.includes('?')){
   const r=clase&&datos.length>=2?aplicar(clase,datos.join(' '),q):null
   borrar();return r
  }
  if(clase){
   if(datos.length===3)borrar()
   else datos.push(q)
  }else{
   const match=señales.filter(([,a,b])=>a.test(n)&&b.test(n))
   if(match.length===1){clase=match[0][0];datos=[q]}
  }
  return null
 }
 return {turno,borrar}
}
