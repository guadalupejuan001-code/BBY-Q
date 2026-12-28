// Une descripciones con los temas del catálogo por evidencia concurrente.
// No se elige un tema cuando varias lecturas ofrecen el mismo conjunto de rasgos.
import {normal59} from './indice59.mjs'
const manual='https://openstax.org/books/college-algebra-2e/pages/4-1-linear-functions'
const ficha=(id,area,nombre,alias,explicacion,ejemplo,limite,conexiones,fuente)=>({id:'ind-'+id,area,nombre,alias,explicacion,ejemplo,limite,conexiones,fuente})
export const conceptosIndicios59=[
 ficha('sonido','fisica','sonido',['onda sonora','ondas sonoras','propagación del sonido','onda acústica'],'El sonido es una onda mecánica. Necesita un medio material, como un gas, un líquido o un sólido, cuyas partículas transmitan la perturbación. En el vacío no se propaga.','Una campana dentro de un recipiente al que se extrae aire puede seguir vibrando mientras se oye cada vez menos desde fuera.','Un soporte sólido aún puede transmitir vibraciones. Que no se oiga algo no demuestra que haya vacío.',['longitud de onda','frecuencia'],'https://openstax.org/books/university-physics-volume-1/pages/17-1-sound-waves'),
 ficha('absoluto','matematicas','valor absoluto',['módulo de un número real','valor absoluto de un número','distancia al cero'],'El valor absoluto |x| de un número real mide la distancia al cero en la recta numérica. Por eso es no negativo.','|−8| = 8 y |8| = 8. La distancia entre dos puntos a y b es |b − a|.','La distancia no indica hacia qué lado está el punto.',['función','ecuación lineal'],'https://openstax.org/books/college-algebra/pages/3-6-absolute-value-functions'),
 ficha('isosceles','matematicas','triángulo isósceles',['isósceles','triángulo con dos lados iguales'],'Un triángulo isósceles tiene al menos dos lados iguales. Los dos ángulos opuestos a esos lados también son iguales. Se llaman ángulos de la base cuando esta une los extremos de los lados iguales.','Un triángulo de lados 5, 5 y 6 tiene dos ángulos iguales, frente a los dos lados de longitud 5.','Con tres lados iguales es además equilátero. Hay textos que reservan isósceles para exactamente dos lados iguales.',['teorema de Pitágoras','área de un triángulo'],'https://mathworld.wolfram.com/IsoscelesTriangle.html'),
 ficha('gradiente','ciencias','gradiente térmico',['tasa de cambio de temperatura','gradiente de temperatura'],'El gradiente indica cómo cambia la temperatura con la posición. En un modelo lineal vertical se usa T(z) = T₀ + a(z − z₀) con a en grados por unidad de altura.','Si el modelo baja 3 °C por kilómetro y el origen está a 17 °C, a 2 km predice 11 °C.','La pendiente tiene que venir del problema o de mediciones. Las capas de la atmósfera no comparten una pendiente universal.',['pendiente','temperatura','modelo científico'],manual)
]
const asociaciones=[
 ['inercia',[/fren\w*|acelera\w*|se det\w*|parada brusca|arranca\w*|cambio brusco/,/avanza\w*|seguir|continua\w*|adelante|atras|movimiento|mantener/,/cuerpo|persona|pasajer\w*|vehiculo|bus|camion|carro|tren|objeto/],'Se llama inercia. El cuerpo tiende a conservar la velocidad que llevaba mientras una fuerza neta no la cambie.'],
 ['refracción',[/luz|rayo|pajilla|objeto|lapiz|popote|cuchara|piscina/,/medio|agua|vidrio|cristal|liquido/,/quebrad\w*|doblad\w*|dobla|rumbo|desvia\w*|direccion|angulo|doblez|torcid\w*/],''],
 ['sonido',[/sonid\w*|altavoz|bocina|sonor\w*|campana|acustic\w*/,/vaci\w*|sin aire|sin materia|propag\w*|viaj\w*|sin particul\w*/],''],
 ['relatividad especial',[/suceso\w*|evento\w*|reloj\w*|simultan\w*/,/tiempo|hora\w*|simultan\w*/,/observador\w*|tren|viaj\w*|movimiento|relatividad/],'La relatividad de la simultaneidad permite que dos sucesos separados simultáneos en un marco inercial no sean simultáneos en otro en movimiento relativo. No basta corregir la demora de las señales.'],
 ['mediana',[/orden\w*|extremo\w*|atipic\w*/,/centr\w*|mitad|medio|posicion intermedia/,/dato\w*|medid\w*|valor\w*|promedio|tiempo\w*|observaciones/],''],
 ['pendiente',[/recta|grafica|linea/,/horizontal\w*|eje x|abscisa\w*/,/vertical\w*|sube|subida|cambio|desnivel|inclinacion/],''],
 ['triángulo isósceles',[/triangul\w*/,/dos lado\w*|un par de lado\w*/,/igual\w*|mismo|misma longitud|coincid\w*|congruente\w*/],''],
 ['valor absoluto',[/recta numerica|numero\w*|negativ\w*/,/cero|origen/,/distancia|lejos|sin importar|separacion/],''],
 ['fotosíntesis',[/plant\w*|vegetal\w*|hoja\w*|alga\w*/,/sol\w*|luz|luminosa/,/alimento\w*|azucar\w*|glucosa|energia quimica/],''],
 ['mitocondria',[/respiracion aerobi\w*|respiracion celular|oxigeno/,/atp|energia/,/organel\w*|organulo\w*|celul\w*/],''],
 ['membrana celular',[/celul\w*/,/entrada|entran|sale\w*|pasa\w*|intercambio|cruza\w*|ingres\w*/,/control\w*|regul\w*|decid\w*|selectiv\w*|limite|barrera/],''],
 ['presión',[/fuerza|peso/,/superficie|area/,/repart\w*|distribu\w*|por unidad/],''],
 ['evaporación',[/agua|liquido/,/seca\w*|desaparece\w*|vapor|superficie/,/sin hervir|tendedero|charco/],''],
 ['variable independiente',[/compar\w*|experiment\w*|ensayo\w*|prueba\w*/,/variable|factor/,/decid\w* cambiar|manipula\w*|varia deliberadamente|cambia a proposito/],''],
 ['variable dependiente',[/compar\w*|experiment\w*|ensayo\w*|prueba\w*/,/variable|factor/,/mide|resultado|observa|registra/],'']
]
export function porIndicios59(q,anterior,i){
 const n=normal59(q)
 if(!q.includes('?')&&!/\b(?:como|cual|que|identifica|explica)\b/.test(n))return null
 const reto=asociaciones.filter(([,grupo])=>grupo.every(r=>r.test(n)))
 if(reto.length!==1)return null
 const [k,,motivo]=reto[0],f=i.porNombre(k)
 if(!f)return null
 if(k==='variable independiente'||k==='variable dependiente'){
  const hechos=normal59((anterior?.q??'')+' '+q)
  const t=/tiempo de|duracion|cronometro/.test(hechos)?'el tiempo medido':'la magnitud que se mide'
  const x=/altura\w*/.test(hechos)?'la altura':/temperatura/.test(hechos)?'la temperatura':'la condición que se cambia'
  const factor=k==='variable dependiente'?t:x
  return {respuesta:'La '+k+' es '+factor+'. '+f.explicacion,tema:f.nombre,fuente:f.fuente,metodo:'Distinguir el factor manipulado del resultado registrado',datos:[]}
 }
 return {tema:f.nombre,fuente:f.fuente,datos:[],metodo:'Contrastar los rasgos descritos con la ficha',respuesta:motivo||f.nombre+' · '+f.explicacion}
}
const numero=x=>Number(x.replace(',','.').replace('−','-'))
const magnitudes=(q,re)=>[...q.matchAll(re)].map(m=>numero(m[1]))
const preciso=x=>Number(x.toPrecision(12))
export function ambiente59(q,anterior,i){
 const n=normal59(q)
 if(!q.includes('?')&&!/\b(?:calcula|obten|suma|halla|cuant\w*|media)\b/.test(n))return null
 function hecho(tema,v,u,metodo,datos,contextoAmbiente){
  const f=i.porNombre(tema)
  if(!f||!Number.isFinite(v)||Math.abs(v)>1e12)return null
  return {tema,valor:preciso(v),unidad:u,metodo,datos,fuente:f.fuente,contextoAmbiente,respuesta:preciso(v)+' '+u+'. '+metodo+'.'}
 }
 if(/\b(?:lluvia|pluviometro|precipitacion\w*|llovio)\b/.test(n)){
  const datos=magnitudes(q,/(\d+(?:[.,]\d+)?)\s*(?:mm|mil[ií]metros?)\b/giu)
  const promedio=/\b(?:media|promedio)\b/.test(n)
  if(datos.length>=2&&!/excepto|ignora|quitando|descontando|exclu|olvid|sin contar|faltan/.test(n)&&
     (promedio||/\b(?:acumul\w*|suma|total|juntos|entre todos)\b/.test(n))){
   const total=datos.reduce((a,b)=>a+b,0)
   const expresion=datos.join(' + ')+' = '+preciso(total)+' mm'
   return hecho(promedio?'media aritmética':'precipitación',promedio?total/datos.length:total,'mm',expresion+(promedio?'. Divido entre las '+datos.length+' observaciones, contando los ceros':''),datos.map(x=>x+' mm'))
  }
 }
 if(/\b(?:temperaturas?|grados|termometro|celsius|modelo)\b/.test(n)){
  const valores=magnitudes(q,/([−-]?\d+(?:[.,]\d+)?)\s*(?:°\s*C|grados(?: Celsius)?)(?!\p{L})/giu)
  const alturas=magnitudes(q,/([−-]?\d+(?:[.,]\d+)?)\s*(?:km|kil[oó]metros?)\b/giu)
  const tasa=q.match(/(baja|sube|aumenta|desciende|disminuye|asciende|cae|se reduce)\s*(?:en |a raz[oó]n de )?(\d+(?:[.,]\d+)?)\s*(?:°\s*C|grados(?: Celsius)?)\s*(?:por (?:cada )?|\/)(?:km|kil[oó]metro)\b/iu)
  let regla
  if(tasa&&valores.length===2&&/costa|nivel del mar|altura cero|origen/.test(n)){
   const resto=[...valores];resto.splice(resto.indexOf(numero(tasa[2])),1)
   regla={m:(/^(?:sube|aumenta|asciende)$/iu.test(tasa[1])?1:-1)*numero(tasa[2]),b:resto[0]}
  }else if(!valores.length&&/\b(?:mism\w*|otra|ahora|regla|modelo|anterior)\b/.test(n))regla=anterior?.r?.contextoAmbiente
  if(regla&&alturas.length===1){
   const h=alturas[0]
   return hecho('gradiente térmico',regla.b+regla.m*h,'°C','Uso el modelo indicado, T = '+regla.b+' + ('+regla.m+') × '+h+' con la altura en km',[h+' km',regla.b+' °C',regla.m+' °C/km'],regla)
  }
  if(valores.length===2&&/\b(?:subio|aumento|bajo|descendio|disminuyo|variacion|cambio|diferencia)\b/.test(n)&&!tasa&&!/por (?:cada|hora)|hasta que/.test(n)){
   const [a,b]=valores,desc=/\b(?:bajo|descendio|disminuyo|diferencia)\b/.test(n)
   return hecho('temperatura',desc?Math.abs(b-a):b-a,'°C','Cambio de temperatura de '+a+' °C a '+b+' °C, con una diferencia de '+preciso(Math.abs(b-a))+' grados',valores.map(x=>x+' °C'))
  }
 }
 if(/\b(?:ruta|recorrido|trayecto|sendero|viaje|circuito|camino)\b/.test(n)&&/\b(?:tramos?|etapas?|partes?|segmentos?)\b/.test(n)&&!/\b(?:promedio|falta|queda|diferencia|regresa|vuelta|omit\w*|solo|descarta|menos)\b/.test(n)){
  const entradas=[...q.matchAll(/(\d+(?:[.,]\d+)?)\s*(km|cm|m|kil[oó]metros?|cent[ií]metros?|metros?)\b(?!\s*\/)/giu)]
  const und=n.match(/\ben (metros|kilometros|centimetros|km|m|cm)\b/)?.[1]
  const factor=x=>x[0].toLowerCase()==='k'?1000:x[0].toLowerCase()==='c'?.01:1
  if(und&&entradas.length>=2){
   const vs=entradas.map(m=>numero(m[1])*factor(m[2]))
   return hecho('análisis dimensional',vs.reduce((a,b)=>a+b)/factor(und),factor(und)===1?'m':und[0]+'m','Convierto cada tramo a metros y sumo '+vs.join(' + ')+' antes de expresar el total en la unidad pedida',entradas.map(m=>m[0]))
  }
 }
 return null
}
