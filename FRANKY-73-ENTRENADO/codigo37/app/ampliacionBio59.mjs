// Rasgos compuestos y problemas de aplicación. Separamos los datos del turno
// actual de las pistas del anterior para que una historia no invada la siguiente.
import {conceptosVida59} from './vida59.mjs'
import {conceptosMetodo59} from './metodo59.mjs'
import {conceptosEcologia59} from './ecologia59.mjs'
import {sustantivo56} from './numero56.mjs'

const fichas=new Map([...conceptosVida59,...conceptosMetodo59,...conceptosEcologia59].map(f=>[f.id,f]))
const fuentes={
 insectos:'https://tsc.inhs.illinois.edu/biodiversity/what-is-an-animal/arthropods/insects/',
 suelo:'https://education.nationalgeographic.org/resource/decomposers/',
 semillas:'https://openstax.org/books/biology-2e/pages/32-2-pollination-and-fertilization',
 mendel:'https://openstax.org/books/biology-2e/pages/12-3-laws-of-inheritance',
 escalas:'https://www.usgs.gov/educational-resources/finding-your-way-map-and-compass',
 eclipses:'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-an-eclipse/',
 sombras:'https://science.nasa.gov/learn/heat/big-ideas/big-idea-1-1/',
 luna:'https://science.nasa.gov/moon/top-moon-questions/',
 sismo:'https://earthquake.usgs.gov/earthquakes/eventpage/us7000f93v/executive',
 redes:'https://openstax.org/books/biology-2e/pages/45-4-population-dynamics-and-regulation'
}
const normal=q=>q.toLowerCase().normalize('NFC').replace(/[áéíóúü]/gu,x=>x.normalize('NFD')[0])
 .replace(/(?<=\d),(?=\d)/gu,'.').replace(/(?<=\d)[ \u00a0\u202f](?=\d{3}(?!\d))/gu,'')
 .replace(/\s+/gu,' ').trim()
const hay=(t,...rs)=>rs.every(r=>r.test(t))
const fmt=n=>Number(n.toPrecision(12)).toString()
function fin(id,datos,respuesta,fuente,metodo='relación entre conceptos',valor,unidad){
 const f=fichas.get(id)
 if(!f||valor!==undefined&&!Number.isFinite(valor))return null
 return {tema:f.nombre,fuente:fuentes[fuente]??f.fuente,datos,respuesta,metodo,...(valor===undefined?{}:{valor,unidad})}
}

function rasgos(t){
 if(hay(t,/(?:seis|6) patas|(?:tres|3) pares de patas/,/antenas?|cabeza.*torax.*abdomen/,/artropodo|clase|animal|grupo|insecto|clasific/)&&!/\b(?:no tiene|sin) (?:6|seis|antenas)/u.test(t))
  return fin('bio-biologia',['Tres pares de patas','Antenas o tres regiones corporales'],'Es un insecto. En los insectos adultos el cuerpo se organiza en cabeza, tórax y abdomen. Del tórax salen tres pares de patas y en la cabeza hay un par de antenas.','insectos')
 if(hay(t,/hojas (?:secas|caidas|muertas)|hojarasca|restos (?:organicos|vegetales)|materia organica/,/deshac|descompo|degrad|pudr|desintegra|recicla/,/seres vivos|organismos|suelo|tierra|quien/))
  return fin('bio-ecosistema',['Restos orgánicos','Retorno de nutrientes'],'Los descomponedores, como los hongos y muchas bacterias, degradan la materia orgánica y devuelven nutrientes al suelo. También hay pequeños animales que fragmentan los restos y facilitan esa descomposición.','suelo')
 if(hay(t,/polinizacion|polen/,/semilla|ovulo|fecundacion/,/flor|planta|estigma|semilla/))
  return fin('bio-polinizacion',['Polen en el estigma','Fecundación','Desarrollo de la semilla'],'En las plantas con flores, la polinización lleva el polen al estigma. Si es compatible, el tubo polínico permite que las células reproductoras masculinas lleguen al óvulo. Tras la fecundación, el óvulo se desarrolla como semilla. La llegada de polen por sí sola no garantiza ese resultado.','semillas')
 if(hay(t,/fotosintesis/,/respiracion/,/oxigeno/,/planta|vegetal|hoja/) && !/cuantos|moles|gramos/.test(t))
  return fin('bio-respiracion',['Fotosíntesis','Respiración celular aerobia'],'Las plantas liberan oxígeno durante la fotosíntesis y también consumen oxígeno en la respiración celular aerobia, donde obtienen ATP a partir de sustancias como la glucosa. Ambos procesos pueden ocurrir a la vez en una hoja iluminada.')
 if(hay(t,/biodiversidad/,/misma especie|dentro de (?:la|una) especie|entre individuos/))
  return fin('bio-biodiversidad',['Variación dentro de una especie'],'La biodiversidad es la variedad de vida. Incluye la diversidad genética entre individuos de una misma especie, además de la variedad de especies y de ecosistemas. Algunas diferencias observadas también dependen del ambiente.')
 if(hay(t,/celula|hoja/,/discos|verde|pigmentos/,/luz|fotosintesis/,/organo|parte|como se llama/))
  return fin('bio-cloroplasto',['Pigmentos que captan luz','Fotosíntesis'],'Es el cloroplasto. Sus membranas internas forman discos llamados tilacoides, donde se encuentran pigmentos como la clorofila que captan luz para la fotosíntesis.')
 if(hay(t,/tallo|planta|brote/,/ventana|foco|fuente de luz|hacia la luz/,/inclin|curva|crec|dobla/))
  return fin('eco-fototropismo',['Luz desde un lado','Crecimiento orientado'],'Ese crecimiento hacia la luz se llama fototropismo positivo. En muchos tallos, las células del lado menos iluminado se alargan más y el tallo se curva hacia la fuente luminosa.')
 return null
}

function cielo(t){
 if(hay(t,/\bluna\b/,/sombra de la tierra|tierra (?:justo )?entre (?:el )?sol y (?:la )?luna|luna entra en la umbra/,/fenomeno|eclipse|como se llama|que ocurre/)){
  const total=/toda la luna|completamente|por completo|enteramente|todo el disco/.test(t)
  const parcial=/parcial|una parte|solo parte/.test(t)
  return fin('cie-eclipse',['La Tierra entre el Sol y la Luna','Sombra terrestre'],'Es un eclipse lunar'+(total?' total':parcial?' parcial':'')+'. La Tierra se interpone entre el Sol y la Luna.'+(total?' Todo el disco lunar entra en la zona central de la sombra terrestre, llamada umbra.':' El tipo exacto depende de qué parte del disco entra en la umbra.'),'eclipses')
 }
 if(hay(t,/\bluna\b/,/de dia|durante el dia|pleno dia|antes de (?:que )?anoche|por la mañana|por la tarde|diurn/,/vemos|ver|visible|se ve|observar/) && !/cuando|que hora/.test(t))
  return fin('cie-luna',['Posición orbital','Luz solar reflejada'],'Por su órbita, la Luna puede estar sobre nuestro horizonte durante el día, al mismo tiempo que el Sol. La vemos porque refleja luz del Sol y a veces destaca lo suficiente contra el brillo del cielo. Depende de su fase y su posición.','luna')
 if(hay(t,/sombra/,/cambia|mueve|desplaza|gira|acorta|alarga/,/sol|dia|mañana|patio|poste|asta|horas|tarde/)&&!/eclipse|linterna|lampara|luna|teatro/.test(t))
  return fin('cie-rotacion',['Objeto fijo','Dirección variable de la luz solar'],'La rotación de la Tierra cambia la posición aparente del Sol durante el día. Aunque el objeto siga fijo, la luz llega desde otra dirección y la sombra cambia de orientación y longitud.','sombras')
 if(hay(t,/placas?|tectonic|subduccion/,/sismos?|terremotos?|temblores?/,/pacifico|mexic|costa|convergen|subduccion|hunde/)){
  const local=/mexic|guerrero|oaxaca|acapulco/.test(t)
  return fin('cie-subduccion',['Subducción','Acumulación de esfuerzo','Deslizamiento repentino'],(local?'En parte de la costa del Pacífico mexicano, la placa de Cocos se hunde bajo la de Norteamérica. ':'En un borde convergente, una placa puede hundirse bajo otra. ')+'Durante la subducción, la fricción puede mantener trabadas zonas de contacto. El movimiento de las placas acumula esfuerzo y deformación. Cuando se deslizan de repente, se libera energía como ondas sísmicas. No todos los sismos tienen ese origen.',local?'sismo':undefined)
 }
 if(hay(t,/junio|diciembre/,/verano/,/invierno/,/inclinacion|eje terrestre|hemisferios|por que/)&&!(t.includes('junio')&&t.includes('diciembre'))){
  const norte=t.includes('junio'),a=norte?'norte':'sur',b=norte?'sur':'norte'
  return fin('cie-estaciones',['Inclinación del eje terrestre','Solsticio de '+(norte?'junio':'diciembre')],'Por la inclinación del eje terrestre, en el solsticio de '+(norte?'junio':'diciembre')+' el hemisferio '+a+' recibe luz solar más directa durante más horas y comienza allí el verano. En el hemisferio '+b+' los rayos llegan más inclinados, hay menos horas de luz y comienza el invierno.')
 }
 return null
}

const cm={mm:0.1,cm:1,m:100,km:100000}
function escala(t){
 if(!hay(t,/\bescala\b/,/mapa|plano|cartograf/,/calcula|cuant|distancia real|que distancia/))return null
 const s=t.replace(/\bkilometros?\b/g,'km').replace(/\bcentimetros?\b/g,'cm').replace(/\bmilimetros?\b/g,'mm').replace(/\bmetros?\b/g,'m')
 const razon=s.match(/\b(\d+(?:\.\d+)?) *(?::|a|\/) *(\d+(?:\.\d+)?)\b/u)
 const medidas=[...s.matchAll(/\b(\d+(?:\.\d+)?) *(km|cm|mm|m)\b/gu)]
 if(!razon||medidas.length!==1||(s.match(/\d+(?:\.\d+)?/gu)??[]).length!==3||/[-−]\s*\d|superficie|area/.test(t))return null
 const [d]=medidas
 const destino=s.replace(d[0],' ').match(/\b(km|cm|mm|m)\b/u)?.[1]
 if(!destino||+razon[1]<=0||+razon[2]<=0)return null
 const inversa=/en el (?:mapa|plano) (?:representan|equivalen)|(?:distancia real|longitud real) (?:de |es )?\d|medira en el (?:plano|mapa)|en la realidad .*?(?:mapa|plano)/.test(s)
 if(!inversa&&cm[destino]<cm[d[2]])return null
 const factor=+razon[2]/+razon[1],paso=+d[1]*(inversa?1/factor:factor),v=paso*cm[d[2]]/cm[destino]
 return fin('met-modelo',[d[0],razon[0],destino],'La distancia '+(inversa?'en el plano':'real')+' es '+fmt(v)+' '+destino+'. La escala indica que una unidad del mapa representa '+fmt(factor)+' unidades reales. '+d[1]+(inversa?' ÷ ':' × ')+fmt(factor)+' = '+fmt(paso)+' '+d[2]+', equivalentes a '+fmt(v)+' '+destino+'.','escalas','proporción cartográfica y conversión de longitud',v,destino)
}

function cadena(actual,t){
 if(!/cadena|trofica/.test(t))return null
 const m=t.match(/\bcadena(?: (?:alimentaria|trofica|alimenticia))? (?:de |: )?(?:el |la |las |los )?(\p{L}+)\s*(?:,|→|->)\s*(?:el |la |las |los )?(\p{L}+)\s*(?:y |→|->)\s*(?:el |la |las |los )?(\p{L}+)/u)
 if(!m||!/^(?:pasto|hojas|hierba|plantas?|fitoplancton|algas|trigo|maiz|zacate|semillas|flores|arbustos|lechuga)$/u.test(m[1]))return null
 const ruta=m.slice(1),nombres=ruta.map(x=>x==='maiz'?'maíz':x)
 const sujeto=i=>{
  const x=nombres[i],n=sustantivo56(x)
  return (n?.numero==='plural'?(n.genero==='f'?'las ':'los '):(n?.genero==='f'?'la ':'el '))+x
 }
 const baja=/se van|disminu|escase|desapare|se redu|se pierd|quedan (?:poc|menos)|hay menos/.test(actual)
 const sube=/aument|llegan mas|hay mas|se duplic/.test(actual)
 const datos=[nombres.join(' → ')]
 if(!baja&&!sube){
  if(!/come|alimenta|consume/.test(actual))return null
  return fin('bio-cadena',datos,'En el orden de la cadena, '+sujeto(1)+(sustantivo56(nombres[1])?.numero==='plural'?' se alimentan de ':' se alimenta de ')+nombres[0]+' y '+sujeto(2)+(sustantivo56(nombres[2])?.numero==='plural'?' se alimentan de ':' se alimenta de ')+nombres[1]+'. La energía pasa del alimento al consumidor.')
 }
 if(baja===sube||!/(?:pasar|ocurr|afect|cambi|tend|suced)/.test(actual))return null
 const cambios=actual.split(/[.?¿]/u).filter(x=>/se van|disminu|escase|desapare|se redu|se pierd|quedan |hay menos|aument|llegan mas|hay mas|se duplic/.test(x))
 const ultima=actual.split('¿').at(-1)
 const i=ruta.findIndex(x=>cambios.at(-1)?.includes(x)),j=ruta.findIndex((x,k)=>i!==k&&ultima.includes(x))
 if(i===-1||j===-1)return null
 const signo=i>j?(i-j===1?baja:sube):sube
 const causa=i>j?(i-j===1?(baja?'disminuye':'aumenta')+' la depredación por parte de '+nombres[i]:'cambia el consumo por parte de '+nombres[1]):(sube?'aumenta':'disminuye')+' la disponibilidad de alimento'
 return fin('eco-depredacion',datos,'Si lo demás se mantiene igual, '+sujeto(j)+(sustantivo56(nombres[j])?.numero==='plural'?' tenderían a ':' tendería a ')+(signo?'aumentar':'disminuir')+' porque '+causa+'. Es una tendencia inicial. Otras fuentes de alimento o depredadores pueden cambiar el resultado.','redes')
}

// Probabilidad de dos elecciones independientes en un ejemplo abstracto de
// dominancia completa. Se conserva el uso de mayúsculas de cada símbolo.
function herencia(q,previo){
 const t=normal(q),contexto=normal(previo+' '+q)
 if(!/porcentaje|probabilidad|proporcion/.test(t)||!/alelo|mendel|recesiv|dominante/.test(contexto)||/incompleta|codomin|ligad[oa]|mutacion/.test(contexto))return null
 const simbolos=[...(previo+' '+q).matchAll(/\b([A-Za-z]{2})\b/gu)].map(m=>m[1]).filter(x=>x[0].toLowerCase()===x[1].toLowerCase())
 if(!simbolos.length)return null
 const letra=simbolos.at(-1)[0].toLowerCase()
 const pares=simbolos.filter(x=>x[0].toLowerCase()===letra)
 if(/(?:dos|ambos|ambas|los 2) (?:progenitores|padres|plantas|individuos) (?:son|tienen)|ambos son|ambas son/.test(t))pares.push(pares.at(-1))
 if(pares.length<2)return null
 const [a,b]=pares.slice(-2)
 const pregunta=t.split('¿').at(-1)
 const color=/blanc|roj|amarill|azul|verdes?|morad|rosa|violeta|negr|alt[oa]|baj[oa]|lis[oa]|rugos[oa]/u
 const rasgo=pregunta.match(color)?.[0]
 const parte=contexto.split('¿')[0]
 const antes=rasgo?parte.slice(parte.indexOf(rasgo)).split(/ y |,|[.]/u)[0]:''
 const recesivo=/recesiv/.test(pregunta)||/recesiv/.test(antes)
 if(!recesivo&&!/dominante/.test(pregunta)&&!/dominante/.test(antes))return null
 const ca=[...a].filter(x=>x===letra).length,cb=[...b].filter(x=>x===letra).length
 const p=ca*cb/4,valor=(recesivo?p:1-p)*100
 return fin('bio-genotipo',[a,b,'Dominancia completa, un rasgo.'],'La probabilidad del rasgo '+(recesivo?'recesivo':'dominante')+' es '+fmt(valor)+' %. En este modelo teórico, la probabilidad de '+letra+letra+' es ('+ca+'/2) × ('+cb+'/2) = '+fmt(p*100)+' %.'+(recesivo?'':' El rasgo dominante corresponde al porcentaje restante.')+' Es una probabilidad por caso, no una cantidad garantizada.','mendel','producto de probabilidades independientes',valor,'%')
}
function respuestaMedida(t){
 if(!/variable (?:dependiente|de respuesta|que (?:quieren|se quiere) explicar)/.test(t))return null
 const tiempo=t.match(/\b(segundos|minutos|horas) (?:se quedan|permanecen|duran|tardan|pasan|se detienen)/u)
 if(tiempo)return fin('met-dependiente',[tiempo[0]],'La variable dependiente es el tiempo de '+(/tardan|duran/.test(tiempo[0])?'duración':'permanencia')+' medido en '+tiempo[1]+'. Es el resultado que se registra para comparar las observaciones.')
 const cuantos=t.match(/cuant[ao]s (\p{L}+) (?:llegan|pasan|entran|salen) por (hora|minuto|dia)/u)
 if(cuantos)return fin('met-dependiente',[cuantos[0]],'La variable que se quiere explicar es la cantidad de '+cuantos[1]+' por '+cuantos[2]+'. Ese recuento es la variable dependiente.')
 return null
}
function viaje(t){
 if(!/cuanto tarda|cuantos años|tiempo tarda|hace cuanto|cuanto tiempo/.test(t)||!/luz|estrella/.test(t)||/acerca|aleja|ida y vuelta|regreso|millones|cosmologic/.test(t))return null
 const medidas=[...t.matchAll(/\b(\d+(?:\.\d+)?) años?[ -]luz/gu)]
 if(medidas.length!==1||/[-−]\s*\d|minutos|segundos|horas|kilometros|km\b|dias/.test(t))return null
 const factores=[...t.matchAll(/\b(doble|triple|mitad|cuadruple|quintuple)\b/gu)]
 if(factores.length>1)return null
 const f=({doble:2,triple:3,mitad:0.5,cuadruple:4,quintuple:5})[factores[0]?.[1]]??1
 const n=+medidas[0][1],v=n*f
 if(v>1e7||!v)return null
 return fin('cie-luz',[medidas[0][0],'Factor de distancia '+fmt(f)],'La luz tarda '+fmt(v)+(v===1?' año':' años')+' en llegar. '+(f===1?'':fmt(n)+' × '+fmt(f)+' = '+fmt(v)+' años luz. ')+'Cada año luz es la distancia que recorre la luz en el vacío durante un año. Supongo distancia fija y un solo trayecto.',undefined,'tiempo de propagación de la luz',v,v===1?'año':'años')
}

export function resolverAdicionalBio59(q,anterior=null){
 if(typeof q!=='string'||!q.trim()||q.length>1700||q.trimStart().startsWith('/'))return null
 const t=normal(q)
 if(/\b(?:memoriza|recuerda|guarda|olvida|privado|no aprendas|traduce|conjuga|crea un cuento|chiste|escribe un poema)\b/u.test(t)||!/[?¿]|\b(?:como|que|por que|dime|calcula|determina|explica|cuant[ao]s?|cual|identifica|clasifica)\b/.test(t))return null
 const previa=typeof anterior?.q==='string'&&anterior.q.length<1400?anterior.q:''
 const contexto=normal(previa+' '+q)
 const unido=previa&&/doble|triple|mitad|cuadruple|quintuple/.test(t)&&!/\d+ años? luz/.test(t)?contexto:t
 return escala(t)??viaje(unido)??herencia(q,previa)??cadena(t,t.includes('cadena')?t:contexto)??respuestaMedida(t)??cielo(t)??rasgos(t)
}
