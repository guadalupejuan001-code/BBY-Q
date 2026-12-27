// Inferencias escolares. Solo los rasgos y los valores aportados en el relato
// eligen la regla. El catálogo anterior sigue siendo la fuente de cada concepto.
import { conceptosVida59, resolverVida59 } from './vida59.mjs'
import { conceptosEcologia59 } from './ecologia59.mjs'
import { sustantivo56, cantidad56 } from './numero56.mjs'

const parentesco='https://openstax.org/books/biology-2e/pages/20-2-determining-evolutionary-relationships'
const desplazamiento='https://openstax.org/books/physics/pages/2-2-speed-and-velocity'
const rocas='https://pubs.usgs.gov/gip/collect1/collectgip.html'
const lunar='https://starchild.gsfc.nasa.gov/docs/StarChild_Spanish/docs/StarChild/questions/question3.html'
const senal='https://science.nasa.gov/learn/basics-of-space-flight/chapter10-1/'
const tierra='https://spaceplace.nasa.gov/seasons/sp/'
function ficha(id,nombre,alias,explicacion,ejemplo,limite,conexiones,fuente){
 return {id,nombre,area:id.startsWith('cie-')?'ciencias':'biologia',alias,explicacion,ejemplo,limite,conexiones,fuente}
}
export const ampliacionVida59=[
 ficha('bio-mamiferos','mamíferos',['mamífero','glándulas mamarias','clase Mammalia'],
 'Los mamíferos son vertebrados que se distinguen por sus glándulas mamarias. La leche nutre a las crías. Otro rasgo del grupo es el pelo en alguna etapa de la vida.',
 'Delfines y murciélagos se desplazan en medios distintos y ambos pertenecen a los mamíferos.',
 'El medio donde vive un animal y el hecho de respirar aire son indicios insuficientes para reconocer su clase.',
 ['evolución biológica','especie','intercambio gaseoso'],'https://openstax.org/books/biology-2e/pages/29-6-mammals'),
 ficha('bio-analogia','estructuras análogas',['analogía evolutiva','órganos análogos','evolución convergente','convergencia evolutiva'],
 'Las estructuras análogas cumplen funciones semejantes que surgieron de forma independiente en linajes diferentes. Este parecido puede resultar de evolución convergente.',
 'Las alas de un ave y las de una mariposa permiten el vuelo y proceden de estructuras ancestrales distintas.',
 'Para decidirlo hay que precisar qué parte y qué función se comparan y conocer su historia. El parecido superficial por sí solo deja abierta la cuestión.',
 ['estructuras homólogas','evolución biológica','adaptación evolutiva'],parentesco),
 ficha('bio-homologia','estructuras homólogas',['homología evolutiva','órganos homólogos','homología anatómica'],
 'Las estructuras homólogas derivan de una estructura ancestral compartida. Sus funciones actuales pueden ser muy diferentes.',
 'El brazo humano y la aleta pectoral de una ballena conservan un patrón de huesos heredado de antepasados comunes.',
 'Dos estructuras que sirven para lo mismo pueden haber aparecido de manera independiente. El parecido funcional requiere contrastarse con evidencias de parentesco.',
 ['estructuras análogas','ancestro común','especiación'],parentesco),
 ficha('cie-sedimentacion','sedimentación',['deposición de sedimentos','depósito de sedimentos','sedimentos fluviales'],
 'La sedimentación ocurre cuando las partículas transportadas se depositan y se acumulan. En el agua puede suceder cuando la corriente pierde capacidad de mantenerlas en suspensión.',
 'Al entrar en un lago, un arroyo puede perder velocidad y dejar arena cerca de su desembocadura.',
 'La erosión desprende y moviliza material. Que las partículas se depositen tampoco significa que ya se hayan convertido en roca.',
 ['ciclo de las rocas','ciclo del agua','densidad de masa'],'https://www.usgs.gov/water-science-school/science/sediment-and-suspended-sediment'),
 ficha('cie-eco-luz','tiempo de viaje de la luz',['retardo de una señal luminosa','tiempo de ida y vuelta de la luz','tiempo de propagación de una señal de radio'],
 'Para dos puntos a distancia fija d en el vacío, una señal luminosa tarda d/c en ir de uno al otro. Si vuelve sin demora, el recorrido completo dura 2d/c.',
 'Una señal que tarda cinco minutos en llegar a un destino fijo requiere otros cinco minutos para regresar.',
 'Si el receptor tarda en responder, hay que añadir esa demora. Si la distancia cambia durante el viaje, cada tramo puede tener duración distinta.',
 ['año luz','velocidad de la luz','unidad astronómica'],senal)
]
const conceptos=new Map([...conceptosVida59,...conceptosEcologia59,...ampliacionVida59].map(f=>[f.id,f]))
conceptos.set('rapidez',{nombre:'rapidez media',fuente:desplazamiento})
const normal=q=>q.normalize('NFC').toLowerCase().replace(/[áéíóúü]/gu,x=>x.normalize('NFD')[0])
 .replace(/(?<=\d),(?=\d)/gu,'.').replace(/(?<=\d)[ \u00a0\u202f](?=\d{3}(?!\d))/gu,'')
 .replace(/\s+/gu,' ').trim()
const simple=t=>t.replace(/[¿?¡!;,:]/gu,' ').replace(/\.(?!\d)/gu,' ').replace(/\s+/gu,' ').trim()
const fmt=n=>Number(n.toPrecision(Math.abs(n)>1e9?15:10)).toString()
const valorSeguro=x=>Number.isFinite(x)&&Math.abs(x)<=Number.MAX_SAFE_INTEGER
function resultado(id,datos,respuesta,metodo='identificación por rasgos',valor,unidad,fuente){
 const f=conceptos.get(id)
 if(!f||valor!==undefined&&!Number.isFinite(valor))return null
 return {respuesta,tema:f.nombre,metodo,datos,fuente:fuente??f.fuente,...(valor===undefined?{}:{valor,unidad})}
}
const rasgo=(id,evidencia,texto,fuente)=>resultado(id,evidencia,texto,'clasificación por rasgos explícitos',undefined,undefined,fuente)
const tiene=(s,...patrones)=>patrones.every(p=>p.test(s))
function reconocer(t){
 if(tiene(t,/estructuras?|organos?|espinas?|alas /,/funcion|sirven|defensa|uso|misma tarea|mismo fin/)){
  if(/independiente|(?:origen|procedencia)s? (?:evolutiv[ao]s? )?(?:distint|diferent)|(?:distint|diferent)\w* origen/.test(t))
   return rasgo('bio-analogia',['Función semejante','Origen independiente'],'Son estructuras análogas. Comparten una función que surgió de forma independiente a partir de estructuras distintas. Es un ejemplo de convergencia evolutiva.')
  if(/origen comun|mismo origen|estructura ancestral compartida/.test(t))
   return rasgo('bio-homologia',['Origen compartido'],'Son estructuras homólogas porque derivan de una misma estructura ancestral, aunque sus funciones actuales puedan diferir.')
 }
 if(tiene(t,/espina/,/nopal|cactus|cactacea|planta/,/seco|arido|agua|desierto|sequia/))
  return rasgo('eco-hoja',['Hojas modificadas','Ambiente seco'],'En muchos cactus, las espinas son hojas modificadas con muy poca superficie expuesta. Eso reduce la pérdida de agua por transpiración. También pueden dificultar que los herbívoros se coman la planta.')
 if(tiene(t,/organel|organul|parte de .*celula|donde/,/\batp\b/,/respiracion|aerobi|oxigeno/))
  return rasgo('bio-mitocondria',['Respiración celular con oxígeno','Producción de ATP'],'Es la mitocondria. Durante la respiración celular aerobia, la mayor parte del ATP se obtiene mediante procesos asociados a su membrana interna. Esto también ocurre en las células vegetales.')
 if(tiene(t,/organel|organul|parte de .*celula|donde/,/luz|fotosintesis/,/azucar|glucosa|fotosintesis|hoja/))
  return rasgo('bio-cloroplasto',['Captación de luz','Fotosíntesis'],'Es el cloroplasto. Allí la clorofila absorbe luz y la energía captada permite formar azúcares mediante la fotosíntesis.')
 if(tiene(t,/celul/,/pared .*celulosa|cloroplast/,/que (?:tipo|clase|celula)|identific|vegetal o animal|animal o vegetal|cual|clasific/)&&!/\b(?:sin|carece de|no tiene|no hay) (?:una )?(?:pared|cloroplast)/.test(t)){
  const pistas=[/pared .*celulosa/.test(t)&&'la pared de celulosa',/cloroplast/.test(t)&&'los cloroplastos',/vacuola central/.test(t)&&'la vacuola central'].filter(Boolean)
  return rasgo('bio-vegetal',pistas,'Entre una célula vegetal y una animal, corresponde a la célula vegetal. La pista que las distingue es '+pistas.join(' junto con ')+'. El núcleo por sí solo no distingue esos dos tipos de célula.')
 }
 if(tiene(t,/celula|citoplasma/,/frontera|barrera|limite|envoltura|capa|membrana/,/entr|sal[ie]|intercambio|selectiv|paso/))
  return rasgo('bio-membrana',['Límite celular','Intercambio regulado'],'Es la membrana plasmática o membrana celular. Es selectiva porque unas sustancias la atraviesan con facilidad y otras necesitan proteínas de transporte o quedan fuera.')
 if(tiene(t,/tejido|conductos?|vasos?|transport|llevan?/,/raiz|raices|tallo|hojas|planta/)){
  const agua=/agua/.test(t)&&/minerales|sales|savia bruta/.test(t)
  const azucar=/azucar|sacarosa|savia elaborada/.test(t)
  if(agua!==azucar)return agua?
   rasgo('bio-xilema',['Conducción de agua','Minerales disueltos'],'Es el xilema. Conduce agua y sales minerales disueltas, la savia bruta, desde las raíces hacia el tallo y las hojas.'):
   rasgo('bio-floema',['Transporte de azúcares'],'Es el floema. Distribuye la savia elaborada, rica en azúcares, desde los órganos que los producen hacia los que los consumen o almacenan.')
 }
 if(tiene(t,/vertebrado|animal|glandula|pulmon|crias/,/leche|amamanta/,/crias|glandulas? mamarias?|amamanta/)&&!/\b(?:no|sin) (?:produce|producir|leche|amamanta)/.test(t))
  return rasgo('bio-mamiferos',['Producción de leche para las crías'],'Pertenece a los mamíferos. La pista decisiva es la producción de leche por las glándulas mamarias para alimentar a las crías. El hábitat y la respiración pulmonar por sí solos no identifican esta clase.')
 if(tiene(t,/relacion|interaccion|simbiosis|especies/,/benefici|gana|favorec|refugio|ventaja|provecho/)){
  if(/no (?:le |se |la |lo )?(?:afect|beneficia ni|perjudica ni|resulta afect)|sin (?:afectar|perjudicar ni)|indiferente|ni gana ni pierde|sin (?:ningun )?efecto|permanece neutral/.test(t))
   return rasgo('eco-comensalismo',['Beneficio para una especie','Efecto neutro sobre la otra'],'Es comensalismo. Una especie obtiene un beneficio y la otra queda sin efecto apreciable. El balance es positivo para la primera y neutro para la segunda.')
  if(/(?:amb[oa]s|las dos|los dos) (?:organismos |especies )?(?:se )?(?:benefician|ganan)|beneficio mutuo/.test(t))
   return rasgo('bio-mutualismo',['Beneficio para ambas especies'],'Es mutualismo. La relación aporta un beneficio a las dos especies.')
 }
 if(tiene(t,/hered|genetic|alelo|evolutiv|frecuencia.*rasgo/,/azar|aleatori|casualidad|suerte/)&&!/\b(?:no|sin) (?:es |fue )?(?:al )?azar/.test(t)){
  if(/fundaron|fundan|colonizan|colonizaron|inician .*poblacion/.test(t))
   return rasgo('eco-fundador',['Grupo fundador pequeño','Variación por muestreo'],'Es el efecto fundador, un caso de deriva genética. El grupo que inicia la nueva población puede llevar por azar solo parte de la diversidad original.')
  if(/pocos|pocas|reduccion|se reduce|redujo|tormenta|catastrofe|desastre|inundacion|disminuy|sobrevivieron/.test(t))
   return rasgo('eco-cuello',['Reducción drástica','Supervivencia al azar respecto al rasgo'],'Es deriva genética por efecto de cuello de botella. Al quedar pocos supervivientes elegidos al azar respecto al rasgo, las frecuencias hereditarias pueden cambiar mucho sin que esa variante ofrezca ventaja.')
  return rasgo('bio-deriva',['Frecuencias hereditarias','Azar'],'Es deriva genética. El azar puede cambiar las frecuencias de variantes heredables de una generación a la siguiente.')
 }
 if(tiene(t,/hered|transmit.*descenden/,/mas (?:crias|descendientes|hijos|descendencia)|mayor exito reproductivo|se reproducen mas|mas probabilidades de reproducir/))
  return rasgo('bio-seleccion',['Variación heredable','Diferencia en el éxito reproductivo'],'Es selección natural. Quienes poseen cierta variante heredable dejan en promedio más descendientes, así que puede aumentar su frecuencia en generaciones posteriores. El cambio ocurre en la población sin que los individuos lo elijan.')
 if(tiene(t,/nivel de organizacion|nivel ecologico|como se llama el conjunto|que (?:conjunto|nivel)|como cambia el nombre|que nombre recibe/,/especie|poblaciones|seres vivos|organismos|comunidad/)){
  if(tiene(t,/abiotic|agua|suelo|temperatura|luz|medio fisico/,/interacciones|relaciones|entorno|ambiente|abiotic/))
   return rasgo('bio-ecosistema',['Comunidad','Medio físico e interacciones'],'El conjunto es un ecosistema. Incluye a los seres vivos, los factores abióticos como agua y temperatura y las interacciones entre ellos.')
  if(/poblaciones|distintas especies|varias especies|diferentes especies/.test(t))
   return rasgo('bio-comunidad',['Poblaciones de distintas especies'],'Es una comunidad biológica, el conjunto de poblaciones de distintas especies que conviven en el lugar.')
  if(/misma especie|unica especie|una especie|una sola especie/.test(t))
   return rasgo('bio-poblacion',['Una especie en un lugar y momento'],'Es una población biológica. Reúne los individuos de una misma especie que viven allí en ese momento.')
 }
 return null
}

const lugares=/\b(hemisferio (?:norte|boreal)|mexico|guadalajara|monterrey|puebla|jalisco|tijuana|cancun|madrid|barcelona|paris|berlin|roma|londres|tokio|sevilla|canada|toronto|miami|nueva york|bogota|caracas|la habana|guatemala|españa|estados unidos|francia|italia|japon|china|india)\b|\b(hemisferio (?:sur|austral)|buenos aires|argentina|uruguay|chile|santiago de chile|montevideo|sao paulo|rio de janeiro|lima|peru|bolivia|australia|sydney|sidney|melbourne|sudafrica|ciudad del cabo|nueva zelanda|wellington|paraguay|asuncion|bariloche|ushuaia|antartida)\b/gu
export function lugares60(t){return [...t.matchAll(lugares)].map(m=>({nombre:m[0],indice:m.index,h:m[1]?'norte':'sur'}))}
function estaciones(t){
 const m=[...t.matchAll(/\b(junio|diciembre|marzo|septiembre)\b/gu)].at(-1)?.[0]
 const evento=[...t.matchAll(/\b(solsticio|equinoccio)\b/gu)].at(-1)?.[0]
 if(!m||!evento||!/estacion|empieza|comienza|inicia/.test(t))return null
 const sitios=[...t.matchAll(lugares)]
 if(!sitios.length||/meteorologic|antes del|termina|estacion de tren/.test(t))return null
 const sitio=t.includes('primera ciudad')?sitios[0]:sitios.at(-1)
 const h=sitio[1]?'norte':'sur',otro=h==='sur'?'norte':'sur'
 const largo=m==='junio'||m==='diciembre'
 if(largo!==(evento==='solsticio'))return null
 const hacia=(m==='junio'||m==='marzo')===(h==='norte')
 const estacion=largo?(hacia?'verano':'invierno'):(hacia?'primavera':'otoño')
 const razon=largo?'Por la inclinación del eje terrestre, el hemisferio '+(hacia?h:otro)+' queda orientado hacia el Sol. En el hemisferio '+h+' los días son '+(hacia?'más largos y la luz incide más directamente.':'más cortos y la luz llega más oblicua.'):'En el equinoccio la duración del día y de la noche es parecida. En el hemisferio '+h+' los días se van '+(hacia?'alargando.':'acortando.')
 return rasgo('cie-estaciones',[sitio[0],evento+' de '+m],'Comienza '+(estacion==='primavera'?'la ':'el ')+estacion+(h==='sur'?' austral':' boreal')+' en el hemisferio '+h+'. '+razon,tierra)
}
function geociencias(t){
 if(tiene(t,/\baños?[ -]luz\b/,/magnitud|como se define|que mide|unidad de tiempo|tiempo o distancia/)&&!/\d/.test(t))return rasgo('cie-luz',['Unidad astronómica de longitud'],'El año luz mide distancia o longitud. Es lo que recorre la luz en el vacío durante un año juliano, equivalente a 365,25 días.')

 if(tiene(t,/\bplacas?\b/,/hunde|hundimiento|desciende|sumerg|desliza por debajo|mete bajo/,/manto|bajo|debajo|otra placa/))
  return rasgo('cie-subduccion',['Placas convergentes','Descenso bajo otra placa'],'Es subducción. En un límite convergente, una placa se hunde bajo la otra y desciende hacia el manto.')
 if(tiene(t,/\bluna\b|lunares/,/fase|cambia de forma|partes? iluminad|parece cambiar|vemos (?:solo )?una parte/)&&!/cuando|fecha|duracion|cuanto tarda|cuantos dias/.test(t))
  return rasgo('cie-fases',['Luz reflejada','Geometría orbital'],'La Luna refleja luz solar. Mientras gira alrededor de la Tierra cambia la fracción de su mitad iluminada que vemos desde aquí. Así aparecen las fases. La sombra de la Tierra sobre la Luna explica los eclipses lunares.',lunar)
 if(tiene(t,/particulas|arena|sedimentos|grava|limo/,/fondo|deposita|depositan|acumul|asientan/,/corriente|rio|agua|arroyo|lago/))
  return rasgo('cie-sedimentacion',['Material transportado','Acumulación de partículas'],'La etapa de acumulación se llama sedimentación o depósito de sedimentos. Cuando la corriente pierde capacidad de mantener las partículas en suspensión, estas caen al fondo y se acumulan.')
 if(/roca|piedra|tipo de material/.test(t)){
  if(tiene(t,/presion|calor|temperatura/,/sin (?:llegar a )?(?:fund|derret)|estado solido|no se fund|no (?:llega a )?derret/))
   return rasgo('cie-rocas',['Transformación en estado sólido'],'Se convierte en una roca metamórfica. El calor o la presión transforman minerales y texturas en estado sólido, sin fusión completa.',rocas)
  if(tiene(t,/lava|magma/,/enfria|solidifica|cristaliza/))
   return rasgo('cie-rocas',['Solidificación de material fundido'],'Se forma una roca ígnea. La solidificación de '+(t.includes('lava')?'lava en la superficie produce una roca volcánica o extrusiva.':'magma en profundidad produce una roca intrusiva.'),rocas)
  if(tiene(t,/sediment/,/compact|cement/))
   return rasgo('cie-rocas',['Acumulación y consolidación de sedimentos'],'Es una roca sedimentaria. Se forma por compactación y cementación de sedimentos.',rocas)
 }
 return estaciones(t)
}
function viaje(t){
 const hora=/a que hora|hora de llegada|cuando (?:llega|llegara)/.test(t)
 const luz=tiene(t,/luz|luminosa|señal de radio|pulso de radio|laser/,/tarda|tiempo|cuantos (?:segundos|minutos|horas)/)
 if(!hora&&!luz||/retrocede|se acerca|se aleja|aceler|cristal|agua|vidrio|velocidad variable|huso horario|desfase/.test(t))return null
 const texto=t.replace(/\bkilometros?\b/g,'km').replace(/\bmetros?\b/g,'m').replace(/\b(km|m) (?:por|cada) (segundo|hora|minuto)s?\b/g,(_,d,x)=>d+'/'+(x==='hora'?'h':x==='segundo'?'s':'min'))
 const medidas=[...texto.matchAll(/(?:^| )(\d+(?:\.\d+)?) *(km|m)\b(?: *\/ *(h|min|s)\b)?/gu)]
 const longitudes=medidas.filter(x=>!x[3]),rapideces=medidas.filter(x=>x[3])
 if(longitudes.length!==1||rapideces.length>1||/[−-]\s*\d|\d\s*[%±]|km²|m²/.test(texto))return null
 const [l]=longitudes,[r]=rapideces
 const d=+l[1]*(l[2]==='km'?1000:1),v=r?+r[1]*(r[2]==='km'?1000:1)/({h:3600,min:60,s:1})[r[3]]:299792458
 if(!valorSeguro(d)||!valorSeguro(v)||d<=0||v<=0)return null
 const ida=d/v,pasos=[l[1]+' '+l[2],r?r[0].trim():'299792458 m/s en el vacío']
 if(hora){
  if(!r||/ida y vuelta|demora|parada|pausa/.test(t))return null
  const inicio=texto.match(/\b(?:partio|parte|salio|sale|salida|empezo|inicio|arranco|comenzo|arranca|inicia|empieza|comienza|zarpa) (?:fue |es )?(?:a )?(?:la |las )?(\d{1,2})(?: *: *(\d{1,2}))?(?: h(?:oras?)?)?(?: (?:de la |del )?(mañana|tarde|noche|madrugada|am|pm))?\b/u)
  if(!inicio)return null
  let h=+inicio[1]
  const min=+(inicio[2]??0),mitad=inicio[3]
  if(h>23||min>59||mitad&&(h===0||h>12))return null
  if(mitad)h=h%12+(/tarde|noche|pm/.test(mitad)?12:0)
  const segundos=Math.round(ida)
  if(!valorSeguro(segundos)||Math.abs(ida-segundos)>1e-5)return null
  const dos=x=>String(x).padStart(2,'0')
  const reloj=s=>dos(Math.floor(s/3600)%24)+':'+dos(Math.floor(s/60)%60)+(s%60?':'+dos(s%60):'')
  const salida=h*3600+min*60,fin=salida+segundos,dias=Math.floor(fin/86400)
  const dia=dias===0?'del mismo día':dias===1?'del día siguiente':dias+' días después de la salida'
  return resultado('rapidez',[...pasos,reloj(salida)],'Llega a las '+reloj(fin)+' '+dia+'. A rapidez constante tarda distancia ÷ rapidez = '+fmt(ida/3600)+' horas. Sumo esa duración a las '+reloj(salida)+' en el mismo horario.','duración y hora de llegada')
 }
 const vuelta=/ida y (?:vuelta|regreso)|ir y (?:volver|regresar)|viaje redondo|regres[ea] la señal|ir hasta .* y (?:volver|regresar)/.test(t)
 if(!vuelta&&!r)return null
 if(!vuelta&&/volver|regresar|retorno|regreso|vuelta/.test(t))return null
 if(/demora de|tarda \d+ .*responder|incluye una espera|segundos? (?:en responder|antes de responder|de espera)|recorrido total|distancia total/.test(t))return null
 const u=t.match(/\b(?:en |cuantos? |cuantas? )(segundos?|minutos?|horas?)\b/u)?.[1]?.replace(/s$/u,'')??'segundo'
 const escala=u==='hora'?3600:u==='minuto'?60:1
 const total=ida*(vuelta?2:1)/escala,unidad=u+(total===1?'':'s')
 if(!valorSeguro(total))return null
 return resultado('cie-eco-luz',[...pasos,vuelta?'Dos trayectos iguales, respuesta inmediata.':'Un trayecto.'],'Tarda '+fmt(total)+' '+unidad+' '+(vuelta?'en ir y volver':'de ida')+'. Con distancia fija, la ida requiere '+fmt(d/1000)+' km ÷ '+fmt(v/1000)+' km/s = '+fmt(ida)+' s.'+(vuelta?' Sin demora al responder, cuento dos trayectos, 2 × '+fmt(ida)+' = '+fmt(2*ida)+' s.':''),'propagación a rapidez constante',total,unidad)
}
function equivalencia(t){
 if(!/\baños?[ -]luz\b/.test(t))return null
 const s=t.replace(/kilometros?/g,'km').replace(/años?[- ]luz/g,'al').replace(/\b(?:un|1) al (?:equivale a|corresponde a|es igual a|vale|representa|son) /g,'factor ')
 const f=s.match(/factor (\d+(?:\.\d+)?) *km\b/u)??s.match(/(\d+(?:\.\d+)?) *km (?:por|cada) (?:un )?al\b/u)
 if(!f)return null
 const resto=s.replace(f[0],' '),x=resto.match(/\b(\d+(?:\.\d+)?) *(km|al)\b/u)
 if(!x||(resto.match(/\d+(?:\.\d+)?/gu)??[]).length!==1||/[−-]\s*\d/.test(t)||!/cuantos|cuantas|convertir|convierte|expresa|calcula/.test(t))return null
 const factor=+f[1],n=+x[1],inversa=x[2]==='km'
 if(factor<=0||!valorSeguro(factor)||!valorSeguro(n))return null
 const valor=inversa?n/factor:n*factor,unidad=inversa?(valor===1?'año luz':'años luz'):'km'
 return resultado('cie-luz',[fmt(factor)+' km por año luz',x[0]],'Son '+fmt(valor)+' '+unidad+'. Uso la equivalencia propuesta para este ejercicio. '+fmt(n)+(inversa?' ÷ ':' × ')+fmt(factor)+' = '+fmt(valor)+' '+unidad+'.','conversión con el factor del enunciado',valor,unidad)
}

const productor=/^(?:maiz|pasto|hierba|planta|productor|fitoplancton|alga|hoja|lechuga|arbol|grama|trigo|zacate|vegetal|arbusto|pino|semilla|flor|cesped|graminea|nopal|alfalfa)$/u
const forma=x=>normal(sustantivo56(x)?.baseSingular??x)
const acentos={maiz:'maíz',chapulin:'chapulín',aguila:'águila',halcon:'halcón',raton:'ratón',arbol:'árbol',buho:'búho',tiburon:'tiburón'}
const bonito=x=>acentos[x]??x
function camino(t){
 const s=t.replace(/\b(?:el|las?|los|un|una|unos|unas|esa|esas|ese|esos|este|esta|estos|estas|se)\b /gu,'').replace(/\b(?:del|al) /gu,x=>x==='del '?'de ':'a ')
 const siguiente=new Map(),previo=new Map()
 let mal=false
 const unir=(a,b)=>{
  if(!a||!b||a===b||siguiente.has(a)&&siguiente.get(a)!==b||previo.has(b)&&previo.get(b)!==a){mal=true;return}
  siguiente.set(a,b);previo.set(b,a)
 }
 for(const m of s.matchAll(/(?=(\b\p{L}+)\s*(?:→|->|=>)\s*(\p{L}+))/gu))unir(forma(m[1]),forma(m[2]))
 let ultimo
 for(const m of s.matchAll(/(\p{L}+)(?: si)? (alimentan? a|alimentan? de|comen?|comio|comieron|devoran?|consumen?|cazan?) (?:a )?(\p{L}+)(?: y (\p{L}+) a (\p{L}+))?/gu)){
  const sujeto=m[1]==='que'?ultimo:forma(m[1]),objeto=forma(m[3])
  if(!sujeto||/^(?:quien|como|no|que|cuando|tambien|si)$/.test(sujeto))continue
  if(m[2].endsWith(' a')){
   unir(sujeto,objeto)
   if(m[4])unir(forma(m[4]),forma(m[5]))
  }else unir(objeto,sujeto)
  ultimo=objeto
 }
 const raices=[...siguiente.keys()].filter(x=>!previo.has(x))
 if(mal||raices.length!==1||!productor.test(raices[0]))return null
 const ruta=[raices[0]]
 while(ruta.length<=siguiente.size&&siguiente.has(ruta.at(-1)))ruta.push(siguiente.get(ruta.at(-1)))
 if(ruta.length!==siguiente.size+1)return null
 return ruta
}
const orden=['productor','primario','secundario','terciario','cuaternario']
function trofica(t){
 if(!/consumidor|trofic|cadena|nivel|plantas|herbivoro|productor/.test(t)||/ no |desaparece|pasaria|sin comer/.test(t))return null
 const energia=t.match(/\b(\d+(?:\.\d+)?) *(kj|kcal|j|cal|mj)\b/u)
 const ruta=camino(t)
 const final=t.split(/\b(?:que papel|que tipo|que nivel|que clase|que orden|que lugar)\b/gu).at(-1)
 const quien=ruta?.filter(x=>final.split(' ').some(y=>forma(y)===x)).at(-1)
 if(energia){
  const porcentajes=[...t.matchAll(/\b(\d+(?:\.\d+)?) *(?:%|por ciento)/gu)]
  if(porcentajes.length!==1||!/\b(?:pasa|transfiere|transmite|eficiencia|aprovecha|llega|recibe|pierde|transferencia)\b/.test(t)||!/\b(?:cuant[oa]s?|calcula|determina)\b/.test(t))return null
  if(t.match(/\b\d+(?:\.\d+)? *(?:kj|kcal|j|cal|mj)\b/gu).length!==1||/[−-]\s*\d/.test(t))return null
  const n=t.match(/\b(\d+|\p{L}+) (?:saltos?|transferencias?|pasos?|enlaces?)\b/u)
  const nivel=t.match(/\b(?:consumidor|consumidora) (primari|secundari|terciari|cuaternari)[oa]\b/u)
  const pasos=n?cantidad56(n[1]):nivel?orden.indexOf(nivel[1]+'o'):ruta?ruta.length-1:null
  if(!pasos||pasos>12||pasos<1)return null
  const tasa=+porcentajes[0][1]/100,factor=t.includes('pierde')?1-tasa:tasa
  if(factor<0||factor>1)return null
  const u=({kj:'kJ',j:'J',cal:'cal',kcal:'kcal',mj:'MJ'})[energia[2]]
  let x=+energia[1]
  if(!valorSeguro(x))return null
  const detalles=[]
  for(let i=1;i<=pasos;i++){
   const y=x*factor
   detalles.push(fmt(x)+' × '+fmt(factor)+' = '+fmt(y)+' '+u)
   x=y
  }
  const trayectoria=ruta?ruta.map(bonito).join(' → '):pasos+' transferencias'
  return resultado('eco-energia',[trayectoria,...detalles],'Llegan '+fmt(x)+' '+u+'. '+trayectoria+'. Aplico el '+fmt(factor*100)+' % indicado en cada transferencia. '+detalles.join('. ')+'. La eficiencia real depende del ecosistema.','transferencia de energía por nivel',x,u)
 }
 if(!ruta||!quien||!/\b(?:papel|nivel|tipo|orden|clase|lugar)\b/.test(t)||!/\b(?:consumidor|consumidora|trofico)\b/.test(t))return null
 const i=ruta.indexOf(quien),fem=/consumidora/.test(final)
 const rol=i===0?'productor':i<orden.length?(fem?'consumidora '+orden[i].replace(/o$/u,'a'):'consumidor '+orden[i]):'consumidor de orden '+i
 const trayecto=ruta.map(bonito).join(' → ')
 return resultado('bio-nivel',[trayecto],'En esta cadena, '+bonito(quien)+' es '+rol+' y ocupa el nivel trófico '+(i+1)+'. '+trayecto+'. Cuento desde el productor como nivel 1 y sigo las flechas hacia cada consumidor.','orden en una cadena explícita',i+1,'nivel')
}
const fauna=new Set('castor marmota conejo zorro ciervo venado lobo corzo cabra pato pingüino pinguino foca liebre caballo rana ganso nutria mono aguila leon tigre jirafa elefante iguana carpa trucha lagartija gacela oveja raton tortuga ave animal ejemplar individuo oso coyote garza ardilla flamenco ballena delfin puma pez paloma bisonte gaviota tortuga cebra'.split(' '))
const areaUnidad={ha:10000,'km²':1e6,'m²':1}
function densidad(t){
 if(!/densidad|superficie|por km|por hectarea|por metro/.test(t))return null
 const s=t.replace(/hectareas?/g,'ha').replace(/(?:kilometros? cuadrados?|km2|km\^2)/g,'km²').replace(/(?:metros? cuadrados?|m2|m\^2)/g,'m²')
 let fallo=false
 const limpio=s.replace(/(\d+(?:\.\d+)?) *(ha|km²|m²) (?:equivalen? a|son|=) (\d+(?:\.\d+)?) *(ha|km²|m²)/gu,(_,a,u,b,v)=>{
  if(+a*areaUnidad[u]!==+b*areaUnidad[v])fallo=true
  return ''
 })
 if(fallo)return {duda:'La equivalencia de superficie no coincide con las unidades. ¿Qué superficie quieres usar?'}
 const superficie=limpio.match(/\b(\d+(?:\.\d+)?) *(ha|km²|m²)/u)
 const media=limpio.match(/\b(\d+(?:\.\d+)?) (\p{L}+) por (km²|ha|m²)/u)
 if(!media)return resolverVida59(limpio)
 const especie=forma(media[2])
 if(!fauna.has(especie)||!(+media[1]>0)||/[-−]\s*\d/.test(t))return null
 const resto=limpio.replace(media[0],' ')
 if((resto.match(/\d+(?:\.\d+)?/g)??[]).length!==1)return null
 if(superficie&&/cuantos|cuantas|total/.test(t)){
  const a=+superficie[1]*areaUnidad[superficie[2]]/areaUnidad[media[3]],n=a*+media[1]
  if(!valorSeguro(n)||a<=0)return null
  return resultado('bio-densidad',[superficie[0],media[0]],'La población estimada es de '+fmt(n)+' '+media[2]+'. Multiplico superficie por densidad media. '+fmt(a)+' × '+media[1]+' = '+fmt(n)+'.','población a partir de la densidad',n,media[2])
 }
 const N=resto.match(/\b(\d+) (\p{L}+)/u)
 if(!N||forma(N[2])!==especie||!/superficie|area|cuantos km|cuantas hectareas/.test(t))return null
 const u=resto.match(/(?:en|cuantas|cuantos) (km²|m²|ha)/u)?.[1]??media[3]
 const a=+N[1]/+media[1],valor=a*areaUnidad[media[3]]/areaUnidad[u]
 return resultado('bio-densidad',[N[0],media[0]],'La superficie es de '+fmt(valor)+' '+u+'. Divido población entre densidad. '+N[1]+' ÷ '+media[1]+' = '+fmt(a)+' '+media[3]+'.','área a partir de la densidad',valor,u)
}
function poblacion(t){
 if(!/\d/.test(t)||!/\b(?:cuantos|cuantas|densidad|superficie|area|poblacion inicial|poblacion final|calcula)\b/.test(t))return null
 const tieneAnimal=t.split(' ').some(x=>fauna.has(forma(x)))
 if(!tieneAnimal)return null
 if(/km²|m²|hectareas?|\bha\b|cuadrados/.test(t))return densidad(t)
 if(!/isla|parque|reserva|laguna|poblacion|colonia|manada|censo|refugio|bosque|lago|pradera|humedal/.test(t))return null
 if((/(?:sin|no hubo) migraciones/.test(t)&&/\b(?:llegaron|llegan|entraron|inmigraron|salieron|emigraron|se fueron) \d/.test(t))||(/(?:sin|no hubo) nacimientos/.test(t)&&/\bnacieron \d/.test(t)))return {duda:'El relato incluye un movimiento y también lo niega. ¿Qué cambio debo contar?'}
 const s=t.replace(/\b(?:sin|no hubo|no hay) (?:otros cambios|migraciones|nacimientos|muertes|salidas|llegadas|inmigracion|emigracion)(?: (?:ni|y) (?:muertes|nacimientos|llegadas|salidas|emigracion|inmigracion))?\b/gu,'').replace(/\s+/g,' ')
 const inversa=/al empezar|al principio|inicialmente|poblacion inicial|al inicio|antes de/.test(s)&&/cuant[ao]s (?:\p{L}+ )?(?:habia|eran|tenia)|poblacion inicial/u.test(s)
 if(!inversa&&!/\bcuant[oa]s (?:\p{L}+ )?(?:quedan|hay|quedaron|son)\b/u.test(s))return null
 if(/[-−+%]|\b(?:no|varios|otros|aproximadamente|mas de|menos de|algunos|cada|sin|quizas|mitad|doble)\b/u.test(s))return null
 const base=s.match(/\b(?:habia|tenia|con|de|hay|eran|vivian|viven|contaron) (\d+) (\p{L}+)\b/u)
 if(!base||!fauna.has(forma(base[2])))return null
 const cambios=[...s.matchAll(/\b(nacieron|nacen|llegaron|llegan|entraron|inmigraron|murieron|mueren|salieron|se fueron|emigraron|se van) (\d+)\b/gu)]
 if(!cambios.length||cambios.length+1!==s.match(/\d+(?:\.\d+)?/gu).length)return null
 const especie=forma(base[2])
 if(s.split(' ').some(x=>fauna.has(forma(x))&&forma(x)!==especie))return null
 let n=+base[1]
 const pasos=[base[1]]
 for(const x of cambios){
  const suma=/^(?:nac|lleg|entr|inmig)/.test(x[1])!==inversa
  n+=(suma?1:-1)*+x[2]
  pasos.push((suma?'+ ':'− ')+x[2])
 }
 if(!Number.isSafeInteger(n)||n<0)return {duda:'El recuento da una cantidad imposible. ¿Qué movimiento debo revisar?'}
 const u=n===1?bonito(especie):base[2].replace('pinguinos','pingüinos')
 return resultado('bio-poblacion',[base[0],...cambios.map(x=>x[0])],(inversa?'Al inicio había ':'Al final hay ')+n+' '+u+'. '+pasos.join(' ')+' = '+n+'. '+(inversa?'Deshago las entradas y las salidas para recuperar la población inicial.':'Sumo nacimientos y llegadas, y resto muertes y salidas.'),'balance de una población',n,u)
}

export function razonarVida59(q,anterior=null){
 if(typeof q!=='string'||!q.trim()||q.length>2200||q.trimStart().startsWith('/'))return null
 const actual=normal(q)
 if(/\b(?:traduce|olvida|guarda|memoriza|es privado|solo escucha|escribe codigo|poema|chiste|conjuga)\b/u.test(actual))return null
 if(!/[?¿]|\b(?:calcula|dime|determina|identifica|clasifica|que|como|cual|cuanto|cuantas|cuantos|cuando|por que|explica)\b/.test(actual))return null
 const previa=anterior?.q
 const usa=typeof previa==='string'&&previa.length<1200&&/^(?:[¿ ]*(?:y |si |ahora |entonces |tambien |en ese |como cambia ))/.test(actual)&&!actual.includes(normal(previa))
 const asociado=usa&&/misma|mismo|esa |ese |aquel|ultimo|ultima|incluyo|agrego|ambas|ambos|solsticio|equinoccio|ciudad|poblaciones|organelo|organulo|consumidor/.test(actual)
 const t=simple(asociado?normal(previa)+' '+actual:actual)
 return equivalencia(t)??viaje(actual.replace(/[¿?¡!,]/gu,' ').replace(/\s+/gu,' '))??trofica(t)??poblacion(t)??reconocer(t)??geociencias(t)
}
