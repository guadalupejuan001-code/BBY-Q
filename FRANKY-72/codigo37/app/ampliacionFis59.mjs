import {conceptosFisica59,resolverFisica59} from './fisica59.mjs'
export function resolverAdicionalFis59(q,anterior=null){
 return deducir(q,anterior)
}

// Los modelos conservan solo los supuestos transferibles del turno anterior.
// Las referencias y los nombres públicos pertenecen al catálogo de física.
const fichas=new Map(conceptosFisica59.map(f=>[f.id.slice(4),f]))
const texto=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/(?<=\d),(?=\d)/g,'.').replace(/−/g,'-').replace(/\s+/g,' ').trim()
function concepto(id,respuesta,metodo,datos=[],modeloFisica){
 const ficha=fichas.get(id)
 return {respuesta,metodo,datos,tema:ficha.nombre,fuente:ficha.fuente,...(modeloFisica?{modeloFisica}:{})}
}
const duda=duda=>({duda})
const ajena=/\b(?:no (?:calcules|resuelvas|respondas|expliques|digas|me digas|quiero|busco|contestes)|olvida|memoriza|recuerda que|anota|guarda|repite|traduce|conjuga|escribe|relato|personaje|cuento|en mi historia|juguemos|adivina|cambio de tema|precio|cuesta|tarifa|contrase\w+|cuenta bancaria|medicamento|receta)\b/
const consulta=/[¿?]|\b(?:dime|explica\w*|describe|compara|define|como|por que|que (?:es|significa|pasa|ocurre|sucede)|cual|calcula\w*|cuanto|cuanta|determina|halla|averigua)\b/
const exigeValor=/\b(?:calcula\w*|cuant[ao]s?|halla|determina|valor numerico|en metros|en segundos|en julios|en joules|en hz|en hercios)\b/

function relatividad(s){
 if(/\b(?:dilatacion (?:temporal|del tiempo)|reloj(?:es)? en movimiento)\b/.test(s)&&
    !/\b(?:gravedad|gravit\w*|entropia|simultaneidad|contraccion|aceleracion|agujero negro|relatividad general)\b|\d/.test(s)){
  return concepto('dilatacion',
   'En relatividad especial, un observador inercial mide que un reloj que se mueve respecto a él marcha más despacio. Entre dos tics de ese reloj, el observador asigna un intervalo Δt mayor que el tiempo propio Δτ registrado por el reloj. Cada reloj funciona normalmente en su propio marco.',
   'Δt = γΔτ, con γ = 1/√(1 − v²/c²) para movimiento relativo uniforme.')
 }
 if(/\b(?:luz|fotones?|rayos? de luz)\b/.test(s)&&/\b(?:espacio[ -]?tiempo|gravedad|gravitacion|campo gravitatorio)\b/.test(s)&&
   /\b(?:dobl\w*|curv\w*|desvi\w*|trayectoria|geodesic\w*)\b/.test(s)&&!/\d|refraccion|agua|vidrio/.test(s)){
  return concepto('general',
   'En relatividad general, la masa y la energía de un astro modifican la geometría del espacio-tiempo. En el vacío, la luz sigue una geodésica nula, el camino localmente recto que admite esa geometría. Un observador lejano puede medir una desviación aunque el fotón tenga masa en reposo nula.',
   'Propagación de la luz en el límite de la óptica geométrica.')
 }
 return null
}

function sonido(s){
 const sonoro=/\b(?:sirena|sonido|bocina|silbato|silbido|tono|claxon|pito|altavoz|bocinas|ambulancia|escuch\w+|oye\w*)\b/.test(s)
 const movimiento=/\b(?:acerc\w+|alej\w+|aproxim\w+|se va|retira\w*|irse|pas\w* (?:junto|frente|cerca|a mi lado)|movimiento relativo)\b/.test(s)
 const tono=/\b(?:tonos?|frecuencias?|agud\w+|grave\w*|chillon\w*|afinacion|mas alto|mas bajo)\b/.test(s)
 if(!sonoro||!movimiento||!tono||/\d|volumen|intensidad|eco|ultrasonido|supersonic\w*|vacio|misma velocidad/.test(s))return null
 return concepto('doppler',
  'Es el efecto Doppler. Cuando la fuente se acerca al oyente, los frentes de onda llegan más seguidos. El oyente recibe una frecuencia mayor y el tono suena más agudo. Al alejarse la fuente, aumenta el intervalo entre frentes, disminuye la frecuencia recibida y el tono suena más grave. La frecuencia emitida puede permanecer constante.',
  'Comparar el intervalo entre llegadas sucesivas de los frentes de onda.',
  ['Sonido en un medio en reposo','Movimiento de la fuente por debajo de la rapidez del sonido'])
}

function caidas(s,previa){
 const modelo=previa?.r?.modeloFisica
 const otro=modelo?.tipo==='caidaComparada'&&/\b(?:ahora|si|en cambio|y con|otra|otro|misma|pesad\w*|liger\w*|cambi\w+|en vez de)\b/.test(s)
 const caen=/\b(?:cae\w*|caida|caer|suelto|suelt\w+|solta\w*|solto|dejo caer|se dejan caer|dejar caer)\b/.test(s)
 const comparan=/\b(?:primero|primera|antes|al mismo tiempo|simultaneamente|juntas|juntos|tardan lo mismo|mas rapido|por igual|a la vez)\b/.test(s)
 const masa=/\b(?:masas?|pesad\w+|pes\w+|livian\w+|liger\w+|gramos?|kilos?|kilogramos?|kg|g)\b|\d(?:kg|g)\b/.test(s)
 const iguales=/\b(?:misma altura|igual altura|misma elevacion|misma distancia|mismo nivel|mismo punto|misma posicion|mismo lugar|igual nivel|misma azotea|mismo balcon)\b/.test(s)
 const vacio=/\b(?:vacio|sin (?:el )?(?:aire|resistencia|rozamiento|friccion)|despreci\w* (?:el |la )?(?:aire|resistencia|rozamiento)|ignor\w+ (?:el |la )?(?:aire|resistencia)|no hay (?:aire|resistencia))\b/.test(s)
 const aire=/\b(?:con (?:el |la )?(?:aire|resistencia|rozamiento|friccion)|hay viento|paracaidas|en el aire|ya hay aire)\b/.test(s)
 if(!otro&&!(caen&&comparan&&(masa||iguales)))return null
 if(otro&&!masa&&!aire&&!caen&&!comparan)return null
 if(/\b(?:tiro|lanza\w*|empuj\w*|impulso|velocidad inicial distinta|distint\w+ alturas|alturas diferent\w*|mas alt\w+|mas baj\w+|antes que|planetas diferentes|rebota\w*|sin gravedad)\b|\d\s*(?:m\/s|km\/h|s\b|segundos?|m\b|metros?)|-\d/.test(s))return null
 if(otro&&/\b(?:resorte|peso en newtons|peso de|potencia|cin[eé]tica|aceleracion centripeta|onda|calor|corriente|fuerza neta|energia potencial|en la luna)\b/.test(s))return null
 if(aire&&!vacio)return concepto('caida',
  'Con resistencia del aire no basta comparar las masas. La forma, el área expuesta y el arrastre cambian la aceleración. Necesitaría conocer cómo interactúa cada objeto con el aire.',
  'Comparar el peso con la fuerza de arrastre.')
 if(!vacio&&!otro)return duda('¿Se sueltan a la vez desde la misma altura y podemos despreciar el aire?')
 if(!iguales&&!otro&&!/\b(?:mism\w+|ambos|ambas|dos|una y otra)\b/.test(s))return duda('¿Parten del reposo a la misma altura y en el mismo instante?')
 return concepto('caida',
  (otro?'Aunque cambie la masa, llegan al mismo tiempo. ':'Llegan al mismo tiempo. ')+
  'Sin resistencia del aire, la fuerza gravitatoria mg y la inercia m crecen en la misma proporción. Por eso a = mg/m = g para ambos. Si se sueltan juntos desde la misma altura y del reposo, el tiempo de caída es t = √(2h/g), independiente de la masa.',
  'Combinar la segunda ley de Newton con la caída libre.',
  ['Mismo campo gravitatorio','Misma altura y salida simultánea del reposo','Arrastre despreciable'],{tipo:'caidaComparada'})
}

function energiaMecanica(s){
 if(!/\b(?:energia\w*|potencial|cinetica)\b/.test(s)||!/\b(?:cinetica|mecanica|potencial gravitatoria)\b/.test(s))return null
 if(/\d|motor|impulso|frena\w*|resorte|explosion|propulsa\w*|potencia\b|electri\w*/.test(s))return null
 const baja=/\b(?:baja\w*|descien\w*|descend\w*|descenso|cae\w*|caida|pierde altura|cuesta abajo|hacia abajo)\b/.test(s)
 const sube=/\b(?:sube\w*|subi\w*|ascien\w*|ascend\w*|ascenso|gana altura|cuesta arriba|hacia arriba)\b/.test(s)
 if(baja===sube)return null
 const ideal=/\b(?:sin (?:perdidas|friccion|rozamiento|resistencia|aire)|despreci\w* (?:la |el )?(?:friccion|rozamiento|resistencia)|no hay (?:rozamiento|friccion)|ideal|lisa|liso|conservativ\w*)\b/.test(s)
 const disipa=/\b(?:con (?:friccion|rozamiento|resistencia)|hay friccion|hay rozamiento|rugosa|rugoso)\b/.test(s)
 if(!ideal&&!disipa)return null
 if(disipa&&!ideal)return concepto('conservar',
  'El rozamiento al deslizarse transforma parte de la energía mecánica en energía interna. La energía total del sistema y su entorno se conserva, pero la suma de energía cinética y potencial puede disminuir.',
  'ΔK + ΔU = trabajo de las fuerzas no conservativas.')
 const cambio=baja?'Al bajar, disminuye la energía potencial gravitatoria y se transforma en energía cinética. La rapidez aumenta.':
  'Al subir, la energía cinética se transforma en potencial gravitatoria. La rapidez disminuye.'
 return concepto('conservar',cambio+' Sin pérdidas ni trabajo externo, la energía mecánica permanece constante. Lo que una forma pierde lo gana la otra.',
  'K + U = constante, de modo que ΔK = −ΔU.')
}

// Recuperar exclusivamente la variable declarada constante. La resistencia
// deducida para el dispositivo anterior no se traslada al siguiente.
const patronE=/(?<![\p{L}\d.,/])([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*(kilovoltios?|milivoltios?|voltios?|volts?|kv|mv|v|miliamperios?|amperios?|amperes?|ma|a)(?![\p{L}\d/])/gu
function alimentacion(s){
 const datos=[]
 for(const [,n,u] of s.matchAll(patronE)){
  const clave=/v/.test(u)?'V':'A'
  const factor=/^k/.test(u)?1000:/^m/.test(u)?0.001:1
  datos.push({clave,valor:Number(n)*factor})
 }
 return datos
}
function potenciaConservada(s,previa){
 const r=previa?.r
 const modelo=r?.modeloFisica
 if(!r||modelo?.tipo!=='circuito'&&r.tema!==fichas.get('electrica').nombre)return null
 if(!/\b(?:potencia|watts?|vatios?|kilovatios?|miliwatts?|cuantos w|cuantos kw)\b/.test(s)||
    /\b(?:alterna|resistencia|paralelo|serie|impedancia|fase|rendimiento|eficiencia|trifasic\w*|no|energia|tiempo|frecuencia|diferencia|aumenta|disminuye|compara)\b|ω|%/.test(s))return null
 const conservaV=/\b(?:mism[oa] (?:tension|voltaje|diferencia de potencial|fuente|pila|bateria)|igual (?:voltaje|tension)|(?:voltaje|tension) (?:igual|constante|anterior|sin cambios)|(?:mant\w+|conserv\w+) (?:el |la )?(?:voltaje|tension))\b/.test(s)
 const conservaI=/\b(?:misma (?:corriente|intensidad)|igual corriente|corriente (?:igual|constante|anterior|sin cambios)|(?:mant\w+|conserv\w+) (?:la )?corriente)\b/.test(s)
 if(conservaV===conservaI)return null
 const nuevos=alimentacion(s),anteriores=alimentacion(texto(previa.q??''))
 const fija=conservaV?'V':'A',cambio=conservaV?'A':'V'
 if(nuevos.length!==1||nuevos[0].clave!==cambio)return null
 const viejos=anteriores.filter(d=>d.clave===fija)
 const anterior=r.alimentacion?.[fija]??(fija==='V'?modelo?.V:undefined)??(viejos.length===1?viejos[0].valor:null)
 if(!Number.isFinite(anterior))return null
 const V=conservaV?anterior:nuevos[0].valor,I=conservaI?anterior:nuevos[0].valor
 if(V<0||I<0)return duda('¿Cómo están orientadas la tensión y la corriente respecto del consumo?')
 const u=/\b(?:kw|kilovatios?|kilowatts?)\b/.test(s)?'kW':/\b(?:mw|milivatios?|miliwatts?)\b/.test(s)?'mW':'W'
 const resultado=resolverFisica59('Calcula la potencia eléctrica en '+u+' con '+V+' V y '+I+' A.')
 if(!resultado?.respuesta)return null
 const dato=anterior+' '+fija
 return {...resultado,alimentacion:{V,A:I},respuesta:resultado.respuesta+' Conservé '+(conservaV?'el voltaje':'la corriente')+' del cálculo anterior, '+dato+'.'}
}

function deducir(q,anterior){
 if(typeof q!=='string'||q.length>650||q.trimStart().startsWith('/')||/[\u0000-\u001f]/.test(q))return null
 const s=texto(q)
 if(ajena.test(s)||!consulta.test(s)&&!anterior)return null
 if(anterior){
  const usado=potenciaConservada(s,anterior)
  if(usado)return usado
 }
 const comparacion=caidas(s,anterior)
 if(comparacion)return comparacion
 if(!consulta.test(s))return null
 if(/\baceleracion(?: media| promedio)?\b/.test(s)&&/\b(?:misma direccion|mismo sentido|direccion constante|en linea recta)\b/.test(s)&&
    !/\b(?:contrario|opuest\w*|cambio de sentido|cambio de direccion|curva|gira|no)\b/.test(s)){
  const r=resolverFisica59(q)
  if(r?.tema===fichas.get('aceleracion').nombre&&r.unidad==='m/s²')return r
 }
 if(exigeValor.test(s))return null
 return relatividad(s)??sonido(s)??energiaMecanica(s)
}
