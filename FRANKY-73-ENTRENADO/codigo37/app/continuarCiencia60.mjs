// Recuperación de relaciones explícitas del hilo. Sin estado propio ni lecturas
// de las respuestas del chat. Cada cálculo se reconstruye con datos del usuario.
import {cantidad56,sustantivo56} from './numero56.mjs'
import {normal59} from './indice59.mjs'
import {resolverQuimica59} from './quimica59.mjs'
import {razonarVida59} from './razonarVida59.mjs'
import {estados60} from './estados60.mjs'

const simple=q=>q.normalize('NFC').toLowerCase().replace(/[áéíóú]/g,x=>x.normalize('NFD')[0])
 .replace(/(\d),(?=\d)/g,'$1.').replace(/\s+/g,' ').trim()
const parrafo=q=>q.split(/[.?!¿;](?!\d)/u).map(s=>s.trim()).filter(Boolean)
const tieneVariable=t=>/\b(?:independiente|dependiente)\b/.test(t)

// El factor que se varía y el resultado que se observa cumplen papeles distintos.
// Se extraen los complementos de ambos verbos, sin suponer que la última medida
// mencionada sea necesariamente la que se manipuló.
function experimento(q,anterior){
 const t=normal59(q)
 if(!tieneVariable(t)||/\bindependiente\b/.test(t)&&/\bdependiente\b/.test(t))return null
 const propio=/\b(?:mido|medimos|registro|registramos|anoto|anotamos|cuento|contamos)\b/.test(t)
 if(!propio&&(/\b(?:otro|otra|nuevo|nueva)\b/.test(t)||!/\b(?:y la|y el|variable|estudio|experimento|ensayo)\b/.test(t)))return null
 const caso=propio?q:anterior
 if(!caso||!/\b(?:estudio|ensayo|experimento|grupos?|variable)\b/.test(normal59(caso)))return null
 const partes=parrafo(caso).flatMap(s=>s.split(/,?\s+(?:y|luego|después|al final)\s+(?=(?:yo )?(?:mido|medimos|registro|registramos|anoto|anotamos|cuento|contamos)\b)/iu))
 const cambios=[],medidas=[]
 for(const s of partes){
  const m=s.match(/\b(?:mido|medimos|registro|registramos|anoto|anotamos|cuento|contamos)\s+(.+)$/iu)
  const x=s.match(/\b(?:decido|decidimos|elijo|elegimos|modifico|modificamos|cambio|cambiamos|var[ií]o|variamos|controlo|controlamos|asigno|asignamos|ajusto|ajustamos)\s+(.+)$/iu)
  if(m)medidas.push(m[1])
  if(x)cambios.push(x[1].replace(/\s+(?:(?:que )?(?:asigno|asignamos|doy|damos|recibe|aplico|aplicamos)|a cada|para cada|entre los)\b.*$/iu,'')
   .replace(/^cu[aá]nt[oa]s?\s+/iu,'la cantidad de '))
 }
 if(cambios.length!==1||medidas.length!==1||[...cambios,...medidas].some(x=>!x||x.length>125||/[?¿]/.test(x)))return null
 if(/\b(?:no|nunca|sin medir)\b/.test(normal59(caso)))return null
 return /\bindependiente\b/.test(t)
  ?'La variable independiente es '+cambios[0]+'. Es el factor que decides variar.'
  :'La variable dependiente es el resultado que mides, '+medidas[0]+'. Así observas si cambia al variar el factor asignado.'
}

// Extrae una masa y un volumen inequívocos. La corrección sustituye un dato,
// nunca suma cantidades ni usa el volumen de disolvente por el de la solución.
function concentracion(q,anterior){
 const t=simple(q)
 const rectifica=/\b(?:corrijo|correccion|en realidad|me equivoque|eran?|ahora|en vez de|cambio)\b/.test(t)
 const extraer=s=>[...s.matchAll(/\b(\d+(?:\.\d+)?) *(kilogramos?|miligramos?|gramos?|kg|mg|g|mililitros?|litros?|ml|l)\b/g)]
 const antes=rectifica&&anterior&&extraer(t).length===1?simple(anterior):''
 const datos=antes||t
 if(!/\b(?:volumen (?:final|total)|solucion|disolucion|soluto)\b/.test(datos)||
    !/\b(?:concentracion|(?:miligramos?|kilogramos?|gramos?|mg|kg|g)(?: de [\p{L} ]{1,35})? *(?:por|\/) *(?:litros?|mililitros?|l|ml))\b/u.test(datos))return null
 if(antes&&!/\b(?:concentracion|volumen final|masa de soluto|por litro)\b/.test(t))return null
 if(/\b(?:molar|moles?|molaridad|porcentaje|densidad|evapora|receta|dosis|preparar|sintetizar|protocolo|laboratorio|aumenta|disminuye|agrego|anado|añado|mas|menos|resto|disolvente|solvente)\b|%|[−-]\s*\d|\d\s*\/\s*\d/.test(datos+' '+t))return null
 const masa=m=>m[2].includes('g')
 const inicial=extraer(datos),nuevo=antes?extraer(t):[]
 if(inicial.length!==2||masa(inicial[0])===masa(inicial[1])||antes&&nuevo.length!==1)return null
 if(antes&&(masa(nuevo[0])&&/\bvolumen final\b/.test(t)||!masa(nuevo[0])&&/\bmasa de soluto\b/.test(t)))return null
 if(/\bde (?:agua|solvente)\b/.test(datos)&&!/\bvolumen (?:final|total)\b/.test(datos))return null
 const tomar=tipo=>[...nuevo,...inicial].find(m=>masa(m)===tipo)[0]
 const unidad=(t+' '+datos).match(/\b(kilogramos?|miligramos?|gramos?|kg|mg|g)(?: de [\p{L} ]{1,35}?)? *(?:por|\/) *(mililitros?|litros?|ml|l)\b/u)
 if(!unidad&&!/\bconcentracion (?:en masa|masica)\b/.test(datos))return null
 const u=unidad?unidad[1]+'/'+unidad[2]:'g/L'
 const r=resolverQuimica59('Calcula la concentración en '+u+' de '+tomar(true)+' de soluto con volumen final de '+tomar(false))
 return r?.disolucion?r.respuesta:null
}

function isotopos(q,anterior){
 const t=normal59(q)
 if(/[−-]\s*\d|\d[.,]\d/.test(q))return null
 if(!anterior||!/\b(?:mismo elemento|igual (?:numero|cantidad) de protones|mismos protones|mismo numero atomico)\b/.test(t)||
    !/\b(?:relacion|como se (?:llama|llaman|denomina)|que son|isotopos|que diferencia)\b/.test(t))return null
 const m=t.match(/\b(\d+|[a-z]+(?: y [a-z]+)?) neutron(?:es)? (menos|mas)\b/)
 if(!m||/\b(?:no|distinto elemento|diferente elemento)\b/.test(t))return null
 const estado=estados60(anterior)?.estado
 if(estado?.tipo!=='atomo'||!Number.isInteger(estado.n)||!Number.isInteger(estado.p))return null
 const paso=cantidad56(m[1])
 if(!paso||!Number.isSafeInteger(estado.n+paso+estado.p))return null
 const n=estado.n+(m[2]==='menos'?-paso:paso)
 if(n<0)return 'Esa diferencia daría una cantidad negativa de neutrones. ¿Puedes revisar los datos?'
 return 'Son isótopos del mismo elemento. Ambos núcleos tienen '+estado.p+' protones, pero uno tiene '+estado.n+' neutrones y el otro '+n+'. Sus números másicos son '+(estado.p+estado.n)+' y '+(estado.p+n)+'.'
}

function precision(q,anterior){
 const t=simple(q),tema=normal59(anterior)+' '+normal59(q)
 if(!/\bprecision\b/.test(tema)||!/\bexactitud\b/.test(tema)||
    !/\b(?:siempre|todas las veces|cada vez|en todas|en cada medicion)\b/.test(t)||
    !/\b(?:medi|medimos|mediciones|veces|lecturas)\b/.test(t)||
    /\b(?:no|nunca|una (?:sola )?vez|1 vez|menos)\b|[-−]\s*\d/.test(t))return null
 const medidas=[...t.matchAll(/\b(\d+(?:\.\d+)?) *(mm|cm|m|km|kg|g|mg|ml|l|s|ms|v|°c|metros?|centimetros?|gramos?|segundos?)\b/g)]
 if(medidas.length!==2||medidas[0][2]!==medidas[1][2]||
    medidas.some(m=>!Number.isFinite(+m[1])||m[1].length>15))return null
 const i=medidas.findIndex(m=>/(?:siempre|cada vez|en todas|todas las veces|en cada medicion)[^.,;]{0,36}$/.test(t.slice(0,m.index)))
 if(i<0)return null
 const otro=medidas[1-i],lectura=medidas[i]
 if(!/\b(?:de|real|referencia|patron|valor verdadero|mide|vale|es)\s*$/.test(t.slice(0,otro.index)))return null
 const error=Math.abs(+lectura[1]- +otro[1])
 return 'Tuviste precisión. Las lecturas se repiten en '+lectura[0]+'. '+(error===0?
  'También coinciden con la referencia, lo que indica exactitud.':
  'La exactitud es limitada. Frente a la referencia de '+otro[0]+', cada lectura se desvía '+Number(error.toPrecision(10))+' '+otro[2]+'.')
}

function rutaAlimentaria(t,anterior){
 if(!anterior||!/\b(?:nivel|consumidor|consumidora|orden)\b/.test(t)||/\b(?:no|nunca|sin)\b/.test(t))return null
 const m=t.match(/\b(?:comen?|comio|devoran?|consumen?|cazan?|se alimentan? de) (?:a )?(?:(?:el|la|los|las|una?|unos|unas) )?(\p{L}+)\b/u)
 if(!m||/^(?: y| o) (?:una?|las?|los|el|al) \p{L}+/u.test(t.slice(m.index+m[0].length))||
    /\b(?:comen?|comio|devoran?|consumen?|cazan?|se alimentan? de)\b/.test(t.slice(m.index+m[0].length)))return null
 const prev=razonarVida59(anterior)
 if(prev?.tema!=='nivel trófico')return null
 const ruta=prev.datos[0].split(' → ')
 const base=x=>normal59(sustantivo56(x)?.baseSingular??x)
 const hallar=x=>ruta.findIndex(p=>base(p)===base(x))
 const presa=hallar(m[1])
 const inicio=t.slice(0,m.index).trim().replace(/(?:\b(?:se|tambien|ahora|ademas) *)+$/,'').trim()
 const nombre=inicio.match(/(?:^| )(?:la|el|los|las|una?) (\p{L}+)$/u)?.[1]
 const sujeto=nombre?hallar(nombre):prev.valor-1
 if(presa<0||sujeto<=presa||!ruta[sujeto])return null
 const camino=[...ruta.slice(0,presa+1),ruta[sujeto]]
 const nueva=razonarVida59(camino.join(' → ')+'. ¿Qué nivel trófico ocupa '+ruta[sujeto]+'?')
 if(nueva?.valor!==camino.length)return null
 return 'Ocupa el nivel trófico '+camino.length+' por la ruta '+camino.join(' → ')+'. Cuento al productor como nivel 1 y sumo un nivel por cada paso.'
}

// Un nombre de lugar no determina su hemisferio. Exigimos una ubicación
// declarada y que el usuario vuelva a mencionar el lugar por su nombre.
function localidad(q,historia){
 const t=normal59(q)
 if(!/\bestacion\b/.test(t)||!/\b(?:ahi|alli|ese lugar|esa localidad|ese pueblo|esa ciudad|ese sitio)\b/.test(t))return null
 let dato=t.match(/\bhemisferio (norte|sur) (?:es|sea|sera|hay|haya|tiene|llega|empieza) (primavera|verano|otoño|invierno)\b/)
 if(!dato){
  const inversa=t.match(/\b(?:es|sea|sera|hay|haya|llega|empieza) (primavera|verano|otoño|invierno) en el hemisferio (norte|sur)\b/)
  if(inversa)dato=[inversa[0],inversa[2],inversa[1]]
 }
 if(!dato||/\b(?:no|nunca)\b/.test(t)||(t.match(/\b(?:primavera|verano|otoño|invierno)\b/g)||[]).length!==1)return null
 const ubicaciones=new Map()
 for(const texto of historia){
  const re=/(?:^|[ ,])((?:\p{Lu}[\p{L}-]*)(?: (?:de |del |la )?\p{Lu}[\p{L}-]*){0,4}) (?:está|esta|queda|se ubica|se encuentra|está ubicado|está ubicada) en el hemisferio (norte|sur)\b/gu
  for(const m of texto.matchAll(re)){
   if(!(' '+t+' ').includes(' '+normal59(m[1])+' '))continue
   if(ubicaciones.has(m[1])&&ubicaciones.get(m[1])!==m[2])return null
   ubicaciones.set(m[1],m[2])
  }
 }
 if(ubicaciones.size!==1)return null
 const [[nombre,hemisferio]]=ubicaciones
 const r=hemisferio===dato[1]?'Allí también es '+dato[2]+'.':
  estados60('En el hemisferio '+dato[1]+' es '+dato[2]+', ¿qué estación es en el hemisferio '+hemisferio+'?')?.texto
 return r?'Situaste '+nombre+' en el hemisferio '+hemisferio+'. '+r:null
}

export function continuarCiencia60(q,historia=[]){
 const valido=s=>typeof s==='string'&&s.length<=700&&!!s.trim()&&!/^\s*\/|[\p{C}]/u.test(s)
 if(!valido(q)||!Array.isArray(historia))return null
 const t=normal59(q)
 if(/\b(?:memoriza|guarda|aprende|no guardes|olvida|traduce|conjuga|receta|dosis|laboratorio|preparar|sintetizar|protocolo|inventa|escribe|programa|codigo)\b/.test(t))return null
 const h=historia.slice(-8).map(s=>valido(s)?s:'')
 const anterior=h.at(-1)
 return experimento(q,anterior)??concentracion(q,anterior)??isotopos(q,anterior)??
  precision(q,anterior)??rutaAlimentaria(t,anterior)??localidad(q,h)
}
