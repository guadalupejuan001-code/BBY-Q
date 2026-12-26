import {normal59} from './indice59.mjs'

// Los exponentes modelan dependencias parciales. La decisión de cuáles son
// las demás condiciones importa tanto como el cálculo del factor.
const escalas=[
 ['energía cinética','K = mv²/2','la energía cinética clásica',{masa:1,velocidad:2,rapidez:2},'a velocidad pequeña frente a la de la luz'],
 ['segunda ley de Newton','F = ma','la fuerza neta',{masa:1,aceleracion:1},'a masa constante durante cada movimiento'],
 ['gravitación universal','F = Gm₁m₂/r²','la fuerza gravitatoria',{distancia:-2,separacion:-2,'una masa':1,'ambas masas':2},'para masas puntuales o esferas sin solapamiento'],
 ['ley de Coulomb','|F| = k|q₁q₂|/r²','la magnitud de la fuerza eléctrica',{distancia:-2,separacion:-2,'una carga':1,'ambas cargas':2},'para cargas puntuales en el mismo medio'],
 ['ley de Ohm','I = V/R','la corriente',{voltaje:1,tension:1,resistencia:-1},'en un elemento óhmico de resistencia positiva'],
 ['densidad','ρ = m/V','la densidad',{masa:1,volumen:-1},'con volumen positivo'],
 ['presión','P = F/A','la presión media',{fuerza:1,area:-1,superficie:-1},'para fuerza normal y área positiva'],
 ['círculo','A = πr²','el área del círculo',{radio:2,diametro:2},'para un círculo plano'],
 ['longitud de onda','λ = v/f','la longitud de onda',{frecuencia:-1,velocidad:1,rapidez:1},'para una onda periódica'],
 ['energía potencial gravitatoria','ΔU = mgΔh','la variación de energía potencial',{altura:1,masa:1},'cerca de la superficie y sin cambiar g']
]
export function escalar59(q,f){
 if(!f)return null
 const n=normal59(q)
 const cambio=n.match(/^(?:(?:y|entonces|que pasa|que ocurre|que pasaria|ahora|con eso) )*(?:si )?(duplico|doblo|triplico|cuadruplico|reduzco a la mitad|reducimos a la mitad|duplicamos|triplicamos) (?:el |la |los |las |su )?(.+?)$/)
 const pasiva=n.match(/^(?:(?:y|entonces|que pasa|que ocurre|que pasaria|ahora) )*(?:si )?(?:el |la |los |las |su )?(.+?) (?:se )?(duplica|duplican|triplica|triplican|cuadruplica|reduce a la mitad)$/)
 if(!cambio&&!pasiva)return null
 const verbo=cambio?.[1]??pasiva[2],nombre=cambio?.[2]??pasiva[1]
 const cuota=verbo.startsWith('tri')?3:verbo.startsWith('cua')?4:verbo.includes('mitad')?.5:2
 const ley=escalas.find(x=>normal59(x[0])===normal59(f.nombre))
 if(!ley)return null
 const [,formula,salida,dependencias,condiciones]=ley
 const exponente=Object.hasOwn(dependencias,nombre)?dependencias[nombre]:null
 if(exponente===null)return 'Para '+formula+' puedo variar una entrada a la vez. ¿Qué quieres cambiar y qué se mantiene fijo?'
 const k=cuota**exponente
 const mensaje=k===.5?'se reduce a la mitad':k<1?'pasa a ser 1/'+Math.round(1/k)+' de la anterior':'se multiplica por '+k
 return 'Si mantienes las otras entradas constantes, '+salida+' '+mensaje+'. Uso '+formula+', '+condiciones+'. El factor es '+cuota+'^('+exponente+') = '+(k<1?'1/'+Math.round(1/k):k)+'.'
}
const magnitud=/(?<![\p{L}\d])([+\-−]?\d+(?:[.,]\d+)?)\s*((?:km|cm|mm|m|kg|g|mg|l|ml|s|min|h|kmol|mol|hz|khz|mhz|n|j|w|v|a|ma|ω|ohmios?|ohms?|pa|kpa|k|°c|°f|años? luz|metros?|kil[oó]metros?|gramos?|segundos?|horas?|amperios?|voltios?|litros?|kilogramos?)(?:[²³]|\^[23])?(?:\s*\/\s*(?:h|s|l|mol|m|cm|kg)(?:[²³]|\^[23]|[23])?)?|%)(?![\p{L}\d²³/])/giu
const unidad=u=>u.trim().replace(/\s+/g,'').replace(/\^?2/g,'²').replace(/\^?3/g,'³').replace(/^(?:ohmios?|ohms?)$/i,'Ω')
const numero=n=>Number(n.replace(',','.').replace('−','-'))
export function variar59(q,anterior){
 if(!anterior)return null
 const n=normal59(q)
 if(!/^(?:(?:y |pero |ahora |en cambio |entonces )*(?:si |con |para |en vez de |cambia |cambio |prueba |usa |pon |hazlo )|(?:y|ahora) \d)/.test(n))return null
 const nuevas=[...q.matchAll(magnitud)],previas=[...anterior.q.matchAll(magnitud)]
 if(nuevas.length===0||!previas.length)return null
 // Nunca sustituir una cantidad basándose sólo en la posición de la frase.
 const sinCifras=normal59(q.replace(magnitud,' ')).replace(/\b(y|ahora|si|con|para|es|son|vale|vale[n]|mide|fuera|fueran|en|vez|de|lugar|antes|que|cambia|cambio|por|a|usa|pon|prueba|hazlo|lo|la|el|los|las|se|convierte|sustituye|sustituyo|eran|era|tengo|tuviera|seria|calcula|mismo|esta|vez|masa|distancia|tiempo|resistencia|voltaje|velocidad|rapidez|aceleracion|pasaria|pasara|pasa|fuerza|radio|dejo|sube|baja|solamente|solo|mejor)\b/g,'').trim()
 if(sinCifras)return null
 const confirmar='Necesito que indiques qué cantidad reemplazo y su unidad. Conserva las mismas unidades o repite el problema completo.'
 const filas=new Map()
 for(const m of nuevas){
  const u=unidad(m[2])
  if(!filas.has(u))filas.set(u,[])
  filas.get(u).push(m)
 }
 const cambios=[]
 for(const [u,nuevos] of filas){
  const ancla=/\b(?:en vez de|en lugar de|antes)\b/.test(n)?1:0
  if(nuevos.length>2)return confirmar
  let viejos=previas.filter(m=>unidad(m[2])===u)
  // Una sola unidad compartida («de v₁ a v₂ m/s») aún son dos valores.
  if(viejos.length===1&&/\d(?:[.,]\d+)?\s+(?:a|y|hasta|o|y luego a)\s+$/iu.test(anterior.q.slice(0,viejos[0].index)))return confirmar
  if(nuevos.length===2)viejos=viejos.filter(m=>numero(m[1])===numero(nuevos[ancla][1]))
  if(viejos.length!==1)return confirmar
  const m=viejos[0],dato=nuevos[nuevos.length===1?0:1-ancla]
  cambios.push([m.index,m[1].length,dato[1]])
 }
 let texto=anterior.q
 for(const [i,l,num] of cambios.sort((a,b)=>b[0]-a[0]))texto=texto.slice(0,i)+num+texto.slice(i+l)
 if(texto.length>900)return confirmar
 return {q:texto,resolver:anterior.resolver}
}

// Traduce una etiqueta personal ya identificada por la red, sin reemplazar
// fragmentos separados por números, acciones u otros conceptos.
export function reemplazar59(q,asociacion){
 const {ws,f}=asociacion
 const palabras=[...q.matchAll(/[\p{L}\d]+/gu)],opciones=[]
 for(let i=0;i<palabras.length;i++){
  if(normal59(palabras[i][0])!==ws[0])continue
  let k=0
  for(let j=i;j<palabras.length&&j<i+20;j++){
   const w=normal59(palabras[j][0])
   if(w===ws[k])k++
   else if(!/^(a|al|de|del|con|el|en|la|los|las|por|para|un|una|y|mi|tu)$/.test(w))break
   if(k===ws.length){
    opciones.push([palabras[i].index,palabras[j].index+palabras[j][0].length]);break
   }
  }
 }
 if(opciones.length!==1)return null
 const [a,b]=opciones[0]
 const nombre=({'fis-fuerza':'fuerza neta','fis-ohm':'corriente eléctrica'})[f.id]||f.nombre
 return q.slice(0,a)+nombre+q.slice(b)
}
