// El análisis de texto solo aporta hipótesis de entrada. Ningún fragmento de
// la consulta se ejecuta como código ni se incorpora a las fórmulas.
import {conceptosFisica59} from './fisica59.mjs'

const ficha=new Map(conceptosFisica59.map(f=>[f.id.slice(4),f]))
const formato=n=>Number(n.toPrecision(10)).toString()
const preguntar=duda=>({duda})

// Exponentes de kg, m, s, A. Dos estados pueden compartir dimensión sin ser
// intercambiables (p. ej. velocidad inicial y final, trabajo y energía).
const magnitudes=new Map()
function magnitud(clave,nombre,letra,unidad,exponentes){
 magnitudes.set(clave,{clave,nombre,letra,unidad,exponentes})
}
magnitud('m','masa','m','kg',[1,0,0,0])
magnitud('t','intervalo','Δt','s',[0,0,1,0])
magnitud('rho','densidad','ρ','kg/m³',[1,-3,0,0])
magnitud('vol','volumen','Vol','m³',[0,3,0,0])
magnitud('vi','velocidad inicial','v₀','m/s',[0,1,-1,0])
magnitud('vf','velocidad final','v','m/s',[0,1,-1,0])
magnitud('vm','velocidad media','v media','m/s',[0,1,-1,0])
magnitud('a','aceleración','a','m/s²',[0,1,-2,0])
magnitud('am','aceleración media','a media','m/s²',[0,1,-2,0])
magnitud('F','fuerza neta','F','N',[1,1,-2,0])
magnitud('Fm','fuerza neta media','F media','N',[1,1,-2,0])
magnitud('d','desplazamiento','Δx','m',[0,1,0,0])
magnitud('p','momento lineal final','p','kg·m/s',[1,1,-1,0])
magnitud('K','energía cinética final','K','J',[1,2,-2,0])
magnitud('W','trabajo neto','W','J',[1,2,-2,0])
magnitud('Pm','potencia mecánica media','P media','W',[1,2,-3,0])
magnitud('V','voltaje','V','V',[1,2,-3,-1])
magnitud('I','corriente','I','A',[0,0,0,1])
magnitud('R','resistencia','R','Ω',[1,2,-3,-2])
magnitud('P','potencia eléctrica','P','W',[1,2,-3,0])
magnitud('E','energía eléctrica','E','J',[1,2,-2,0])

// Cada regla guarda la expresión en notación posfija. Al definirla verifico
// dimensiones, aridad, referencias y coherencia del resultado. Al usarla,
// genero la sustitución numérica con unidades a partir de esa misma expresión.
const operadores=new Set(['+','−','×','÷'])
const igualDimension=(a,b)=>a.every((e,i)=>e===b[i])
function combinar(a,b,op){
 const x=a.exponentes,y=b.exponentes
 if((op==='+'||op==='−')&&!igualDimension(x,y))throw Error('Suma de dimensiones incompatibles')
 const exponentes=x.map((n,i)=>op==='×'?n+y[i]:op==='÷'?n-y[i]:n)
 const valor=op==='+'?a.valor+b.valor:op==='−'?a.valor-b.valor:op==='×'?a.valor*b.valor:a.valor/b.valor
 return {exponentes,valor,expresion:'('+a.expresion+' '+op+' '+b.expresion+')'}
}
function evaluar(tokens,conocidos){
 const pila=[]
 for(const token of tokens){
  if(operadores.has(token)){
   const b=pila.pop(),a=pila.pop()
   pila.push(combinar(a,b,token))
  }else if(token==='²'){
   const a=pila.pop()
   pila.push({valor:a.valor*a.valor,exponentes:a.exponentes.map(e=>2*e),expresion:(conocidos?'('+a.expresion+')':a.expresion)+'²'})
  }else if(token==='2'){
   pila.push({valor:2,exponentes:[0,0,0,0],expresion:'2'})
  }else{
   const base=magnitudes.get(token)
   const valor=conocidos?conocidos.get(token).valor:1
   const expresion=conocidos?formato(valor)+' '+base.unidad:base.letra
   pila.push({exponentes:base.exponentes,valor,expresion})
  }
 }
 if(pila.length!==1)throw Error('Expresión incompleta')
 const r=pila[0]
 return {...r,expresion:r.expresion.slice(1,-1)}
}
function regla(fin,expr,referencia){
 const tokens=expr.split(' ')
 const entradas=[...new Set(tokens.filter(x=>magnitudes.has(x)))]
 const {expresion,exponentes}=evaluar(tokens,null)
 const destino=magnitudes.get(fin)
 if(!igualDimension(destino.exponentes,exponentes)||!ficha.has(referencia))throw Error('Revisar fórmula de '+fin)
 return {fin,tokens,entradas,referencia,formula:destino.letra+' = '+expresion}
}
// OpenStax, Física universitaria, vol. 2, cap. 9. Un solo elemento óhmico.
// V, I y R tienen signo pasivo para la potencia absorbida por el elemento.
const circuito=[
 regla('I','V R ÷','ohm'), regla('V','I R ×','ohm'), regla('R','V I ÷','ohm'),
 regla('P','V I ×','electrica'), regla('E','P t ×','electrica'),
 regla('P','E t ÷','electrica'), regla('I','P V ÷','electrica'), regla('V','P I ÷','electrica')
]
// OpenStax, Física universitaria, vol. 1, caps. 3, 5, 7, 9, 14.
// El promedio deducido de dos velocidades nunca alimenta por sí mismo una
// predicción que requiera una fuerza instantánea o aceleración constante.
const mecanica=[
 regla('m','rho vol ×','densidad'),
 regla('a','F m ÷','fuerza'), regla('F','m a ×','fuerza'),
 regla('vf','vi a t × +','aceleracion'),
 regla('am','vf vi − t ÷','aceleracion'), regla('Fm','m am ×','fuerza'),
 regla('vm','vi vf + 2 ÷','velocidad'), regla('d','vm t ×','velocidad'),
 regla('K','m vf ² × 2 ÷','cinetica'), regla('p','m vf ×','momento'),
 regla('W','F d ×','trabajo'), regla('Pm','W t ÷','potencia')
]

// Una capa solo usa valores de capas anteriores. No se reciclan soluciones
// como si fueran datos independientes ni se sobrescribe un valor aportado.
function propagar(iniciales,reglas){
 const valores=new Map(iniciales)
 for(let profundidad=0;profundidad<reglas.length;profundidad++){
  const nuevos=new Map()
  for(const r of reglas){
   if(valores.has(r.fin)||nuevos.has(r.fin)||!r.entradas.every(k=>valores.has(k)))continue
   const calculo=evaluar(r.tokens,valores)
   const deps=new Set(),pasos=new Map()
   for(const k of r.entradas){
    const anterior=valores.get(k)
    for(const d of anterior.deps)deps.add(d)
    for(const [id,p] of anterior.pasos)pasos.set(id,p)
   }
   const meta=magnitudes.get(r.fin)
   const paso={...r,valor:calculo.valor,unidad:meta.unidad,nombre:meta.nombre,
    sustitucion:calculo.expresion,fuente:ficha.get(r.referencia).fuente}
   pasos.set(r.fin,paso)
   nuevos.set(r.fin,{valor:calculo.valor,deps,pasos})
  }
  if(!nuevos.size)break
  for(const [k,v] of nuevos)valores.set(k,v)
 }
 return valores
}

// Las unidades se traducen al SI una sola vez, en el borde del motor.
const equivalencias=new Map()
function unidad(clave,simbolo,factor,nombres){
 for(const n of nombres.split('|'))equivalencias.set(n,{clave,simbolo,factor})
}
unidad('m','kg',1,'kg|kgs|kilogramo|kilogramos|kilo|kilos')
unidad('m','g',1e-3,'g|gr|gramo|gramos')
unidad('m','mg',1e-6,'mg|miligramo|miligramos')
unidad('m','t',1000,'t|tonelada|toneladas')
unidad('rho','kg/m³',1,'kg/m3|kilogramos por metro cubico')
unidad('rho','g/cm³',1000,'g/ml|g/cm3|gramos por centimetro cubico')
unidad('vol','m³',1,'m3|metro cubico|metros cubicos')
unidad('vol','L',1e-3,'l|lt|litro|litros')
unidad('vol','cm³',1e-6,'ml|cm3|mililitro|mililitros|centimetros cubicos')
unidad('t','s',1,'s|seg|segs|segundo|segundos')
unidad('t','ms',1e-3,'ms|milisegundo|milisegundos')
unidad('t','min',60,'min|mins|minuto|minutos')
unidad('t','h',3600,'h|hr|hrs|hora|horas')
unidad('d','m',1,'m|metro|metros')
unidad('d','cm',.01,'cm|centimetro|centimetros')
unidad('d','km',1000,'km|kilometro|kilometros')
unidad('vf','m/s',1,'m/s|m/seg|metros por segundo|metro por segundo')
unidad('vf','km/h',1/3.6,'km/h|km/hr|kmh|kph|km por hora|kilometro por hora|kilometros por hora')
unidad('vf','cm/s',.01,'cm/s|centimetros por segundo')
unidad('vf','km/s',1000,'km/s|kilometros por segundo')
unidad('a','m/s²',1,'m/s2|m/s/s|m/seg2|m/s al cuadrado|metros por segundo al cuadrado|metros por segundo cuadrado|metros por segundo por segundo')
unidad('a','cm/s²',.01,'cm/s2|centimetros por segundo al cuadrado')
unidad('F','N',1,'n|newton|newtons')
unidad('F','kN',1000,'kn|kilonewton|kilonewtons')
unidad('F','mN',1e-3,'mn|milinewton|milinewtons')
unidad('E','J',1,'j|julio|julios|joule|joules')
unidad('E','kJ',1e3,'kj|kilojulio|kilojulios|kilojoules')
unidad('E','MJ',1e6,'megajulio|megajulios|megajoules')
unidad('E','mJ',1e-3,'mj|milijulio|milijulios|milijoules')
unidad('E','Wh',3600,'wh|w h|vatio hora|vatios hora')
unidad('E','kWh',3600000,'kwh|kw h|kilovatio hora|kilovatios hora')
unidad('P','W',1,'w|vatio|vatios|watts|watt')
unidad('P','kW',1e3,'kw|kilovatios|kilovatio|kilowatts')
unidad('P','MW',1e6,'megavatios|megavatio|megawatts')
unidad('P','mW',1e-3,'mw|milivatios|milivatio|miliwatts')
unidad('V','V',1,'v|voltio|voltios|volts|volt')
unidad('V','kV',1e3,'kv|kilovoltios|kilovoltio')
unidad('V','mV',1e-3,'mv|milivoltios|milivoltio')
unidad('R','Ω',1,'ω|ohm|ohms|ohmio|ohmios')
unidad('R','kΩ',1e3,'kω|k ω|kohm|kohms|kiloohmio|kiloohmios|kiloohms|kiloohm')
unidad('R','MΩ',1e6,'megaohm|megaohms|megaohmio|megaohmios')
unidad('R','mΩ',1e-3,'mω|mohm|mohms|miliohmios')
unidad('I','A',1,'a|amp|amperio|amperios|ampere|amperes')
unidad('I','mA',.001,'ma|miliamperio|miliamperios|miliamperes')
unidad('I','μA',1e-6,'ua|μa|µa|microamperio|microamperios')
const nombres=[...equivalencias.keys()].sort((a,b)=>b.length-a.length).join('|')
const palabras=new Map('cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte'.split(' ').map((x,i)=>[x,i]))
for(const [i,n] of 'treinta cuarenta cincuenta sesenta setenta ochenta noventa cien'.split(' ').entries())palabras.set(n,30+i*10)
palabras.set('un',1);palabras.set('una',1);palabras.set('media',.5);palabras.set('medio',.5)
const cifra=String.raw`[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?`
const numero='('+cifra+'|(?:'+[...palabras.keys()].join('|')+')(?= ))'
const finUnidad='(?![\\p{L}\\d_/^])'
const datoRe=new RegExp('(?<![\\p{L}\\d.,/])'+numero+'\\s*('+nombres+')'+finUnidad,'gu')
const destinoRe=new RegExp('\\b(?:en|a|cuantos|cuantas) ('+nombres+')'+finUnidad,'gu')
const dosVelocidades=new RegExp('(\\b(?:de|desde) )('+cifra+') (a|hasta) ('+cifra+') *(m/s|km/h|kmh|cm/s|km/s|kilometros por hora|metros por segundo)'+finUnidad,'gu')
function normalizar(q){
 return q.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/(?<!\p{L})MW(?!\p{L})/gu,'megavatios')
  .replace(/(?<!\p{L})MJ(?!\p{L})/gu,'megajulios')
  .replace(/(?<!\p{L})M(?:Ω|Ω|ohms?)(?!\p{L})/gu,'megaohmios')
  .toLowerCase().replace(/−/g,'-').replace(/(?<=\d),(?=\d)/g,'.').replace(/([+-]) +(?=\d)/g,'$1')
  .replace(/²/g,'2').replace(/³/g,'3').replace(/([ms])\s*\^\s*([23])/g,'$1$2')
  .replace(/\s*\/\s*/g,'/').replace(/(kw|w)\s*[·-]\s*h\b/g,'$1h')
  .replace(/\s+/gu,' ').trim().replace(dosVelocidades,'$1$2 $5 $3 $4 $5')
}
const vocabularioElectrico=/\b(?:voltaje|voltios?|amperios?|amperaje|circuito|enchufe|electri\w*|resistencias?|resistores?|corriente|potencia|ohm\w*)\b|ω|\d\s*(?:v|ma|mv|kv)\b/
const marcas=[
 ['m',/\bmasa$/],['a',/\baceleracion$/],['vf',/\b(?:velocidad|rapidez)(?: inicial| final)?$/],
 ['F',/\bfuerza(?: neta| resultante)?$/],['t',/\b(?:durante|tiempo|intervalo)$/],
 ['V',/\b(?:voltaje|tension electrica|diferencia de potencial)$/],
 ['R',/\b(?:resistencia(?: electrica)?|resistor)$/],['I',/\b(?:corriente(?: electrica)?|intensidad)$/],
 ['rho',/\bdensidad$/],['vol',/\bvolumen$/],['P',/\bpotencia(?: electrica)?$/],
 ['E',/\benergia(?: electrica| cinetica)?$/]
]
function extraer(s,solicitud){
 const entradas=[],electrico=vocabularioElectrico.test(s)
 for(const m of s.matchAll(datoRe)){
  const [total,texto,u]=m
  if(u==='a'&&(!electrico||/^\s*\d/.test(s.slice(m.index+total.length))))continue
  if(texto==='media'&&!/hora|minuto/.test(u))continue
  const unidad=equivalencias.get(u)
  const n=palabras.get(texto)??Number(texto)
  const antes=s.slice(0,m.index).trimEnd()
  const etiqueta=antes.replace(/(?: +(?:de|es|son|vale|igual a|de unos?)| *[=:])$/,'').trimEnd()
  let esperado=marcas.find(([,re])=>re.test(etiqueta))?.[0]
  // En «calcula la energía de 4 V y ...» la magnitud citada antes
  // de «de» es la incógnita. «Resistor» también puede nombrar un objeto.
  if(esperado&&/ de$/.test(antes)&&(solicitud.objetivos.includes(esperado)||esperado==='E'&&solicitud.objetivos.includes('K')))esperado=undefined
  if(esperado==='R'&&unidad.clave!=='R'&&/\bresistor$/.test(etiqueta))esperado=undefined
  entradas.push({...unidad,valor:n*unidad.factor,n,antes,inicio:m.index,fin:m.index+total.length,esperado})
 }
 return entradas
}

// Identificar la pregunta por separado. No convierto en objetivos todos los
// sustantivos físicos que aparezcan en el enunciado.
const bloqueado=/\b(?:no|nunca|juega|juegos?|juguemos|personaje|historia|cuento|relato|novela|memoriza|recuerda|anota|aprende|guarda|cambia de tema|traduce|define|definicion|que significa|que es|para que|por que|explica por|quien|que pasaria|es cierto|verdadero|falso|comprueba si|verifica si|corrige|inventa|escribe|precio|tarifa|cuesta|peso mexicano|medicamento|dosis|receta|contrasena|clave|dato privado|partida|cuentame|imagina|supongamos que no)\b/
const ambiguo=/\b(?:aproximadamente entre|al menos|menos de|mas de|entre \d+ y|rango|como maximo|como minimo|a lo sumo|siempre que|tal vez|quizas|incertidumbre|tolerancia|y medio|y media|mitad|el doble|doble de|triple de|mitad de|antes y despues|primero.+despues)\b/
const detectarSolicitud=/\b(?:calcula(?:r|me)?|calcule|determina|obten|halla|encuentra|averigua|resuelve|dime|dame|quiero saber|cual(?:es)? (?:es|son|seria|serian|sera)|cuant[ao]s?|a que velocidad|a que rapidez|que (?:energia|fuerza|corriente|velocidad|rapidez|potencia|trabajo|voltaje|distancia|aceleracion|resistencia|momento|intensidad|tension|desplazamiento|cantidad|consumo|presion))\b/g
const nombresObjetivo=[
 ['K',/\b(?:energia (?:cinetica|de movimiento)|cinetica)\b/],
 ['E',/\b(?:energia(?: electrica)?|consumo(?: electrico)?|consume|consumio|consumira|gastara|julios|joules|kilojulios|kwh|wh|cuantos j)\b/],
 ['Pm',/\bpotencia (?:media )?mecanica\b/],
 ['P',/\b(?:potencia|vatios|kilovatios|watts|cuantos w)\b/],
 ['I',/\b(?:corriente|amperaje|intensidad|amperios|miliamperios|cuantos (?:a|ma))\b/],
 ['V',/\b(?:voltaje|tension electrica|diferencia de potencial|voltios|cuantos v)\b/],
 ['R',/\b(?:resistencia|ohmios|ohms)\b/],
 ['F',/\b(?:fuerza|newtons|cuantos n)\b/],
 ['a',/\b(?:aceleracion|cuanto acelera)\b/],
 ['vm',/\b(?:velocidad media|velocidad promedio|rapidez media|rapidez promedio)\b/],
 ['vf',/\b(?:velocidad|rapidez|que tan rapido|cuan rapido|cuantos (?:m\/s|km\/h|metros por segundo))\b/],
 ['p',/\b(?:momento lineal|momentum|cantidad de movimiento)\b/],
 ['W',/\btrabajo\b/],['d',/\b(?:distancia|desplazamiento|cuantos metros|cuantos kilometros|cuanto recorr\w*)\b/],
 ['m',/\bmasa\b/]
]
function primerObjetivo(texto){
 let candidato=null
 for(const [clave,re] of nombresObjetivo){
  const m=re.exec(texto)
  if(m&&(!candidato||candidato.inicio>m.index))candidato={clave,inicio:m.index,fin:m.index+m[0].length}
 }
 return candidato
}
function peticion(s){
 // Con "¿...?" tomo la última pregunta. En texto sin signos separo los
 // datos previos al primer verbo interrogativo o imperativo.
 const fragmento=s.split('¿').at(-1).split('?')[0].trim()
 const opciones=[...fragmento.matchAll(detectarSolicitud)]
 const orden=opciones.find(m=>!/^(?:dime|quiero saber)$/.test(m[0]))||opciones[0]
 if(!orden&&!/[?¿]/.test(s))return null
 const pregunta=/^(?:cual es|cuanto es|cuanto vale) *$/.test(fragmento)?s.split('¿')[0]:orden?fragmento.slice(orden.index):fragmento
 const primero=primerObjetivo(pregunta)
 if(!primero||primero.inicio>65)return null
 if(/\b(?:inicial|inicialmente)\b/.test(pregunta.slice(primero.fin,primero.fin+12)))return null
 const objetivos=[primero.clave]
 let resto=pregunta.slice(primero.fin)
 while(objetivos.length<4){
  // Admito listas como "la corriente, la potencia y la energía".
  const enlace=resto.match(/^(?: (?:electrica|electrico|media|medio|final|neta|neto|resultante|promedio|lineal|mecanica|alcanza|llega|tiene|adquiere|consume|circula|actua|recibe|disipa|sera)){0,3}\s*(?:,|y\b|e\b)\s*(?:(?:la|el|su|luego|despues|tambien|finalmente|por ultimo|al final|que|cual es|cual sera|cuanta|cuanto|a que) )*/)
  if(!enlace)break
  const siguiente=resto.slice(enlace[0].length)
  const otro=primerObjetivo(siguiente)
  if(!otro||otro.inicio!==0)break
  const primerDato=siguiente.slice(otro.fin).match(/^(?: (?:de|es|vale|igual a))?\s*[=:]?\s*[+\-]?\d/)
  if(primerDato){
   const dato=siguiente.slice(otro.fin).matchAll(datoRe).next().value
   if(!dato||igualDimension(dimensionDe(otro.clave),dimensionDe(equivalencias.get(dato[2]).clave)))break
  }
  objetivos.push(otro.clave)
  resto=siguiente.slice(otro.fin)
 }
 if(/\b(?:energia (?:potencial|termica|total|mecanica|interna|en reposo|del foton)|fuerza (?:de friccion|centripeta|electrica|gravitatoria)|velocidad angular|velocidad inicial|potencia instantanea|aceleracion instantanea|fuerza instantanea)\b/.test(pregunta.slice(0,primero.fin+15)))return null
 const pedidos=[...pregunta.matchAll(destinoRe)].map(m=>equivalencias.get(m[1]))
 const destino=pedidos.at(-1)
 return {objetivos,destino,pregunta}
}

const reposo=/\b(?:desde (?:el )?reposo|part(?:e|en|io|ieron|iendo|ira|imos) (?:de|del|en) (?:el )?reposo|(?:inicia|arranca|comienza|estaba|inicialmente|inicial|inicio|empieza|estando) en reposo|(?:parte|arranca|inicia|empieza) de cero|velocidad inicial (?:es )?(?:nula|cero)|sin velocidad inicial|inicialmente (?:quiet[oa]|detenid[oa])|parte (?:quiet[oa]|detenid[oa]))\b/
const detenido=/\b(?:se detiene|se detuvo|hasta detenerse|hasta parar|acaba en reposo|termina en reposo|queda en reposo|velocidad final (?:es )?(?:nula|cero))\b/
const alInicio=/\b(?:v0|v₀|v_i|vi|inicial(?:mente)?|al principio|al inicio|parte|partio|empieza|inicia|arranca|arranco|inicialmente va|inicialmente viaja|inicialmente se mueve|desde)(?: (?:a|de|con|una|es|era|vale|igual a|velocidad|rapidez))*\s*[=:]?$/
const alFinal=/\b(?:vf|v_f|final|finalmente|al final|hasta|alcanza|alcanzo|termina|llega|llego|pasa a|acelera hasta)(?: (?:a|de|con|una|es|era|vale|igual a|velocidad|rapidez))*\s*[=:]?$/
const comoVelocidad=(s,e)=>{
 const despues=s.slice(e.fin)
 const signoInicial=alInicio.test(e.antes)||/^ (?:inicialmente|al inicio|como velocidad inicial)\b/.test(despues)
 const signoFinal=alFinal.test(e.antes)||/^ (?:al final|como velocidad final)\b/.test(despues)
 return signoInicial&&!signoFinal?'vi':signoFinal&&!signoInicial?'vf':null
}
const cero=clave=>({clave,valor:0,n:0,simbolo:'m/s',factor:1,implicito:true})
function ubicarVelocidades(s,datos,metas){
 const vs=datos.filter(d=>d.clave==='vf')
 const para=detenido.test(s)
 const quieto=reposo.test(s)||!para&&/\b(?:(?:esta|objeto|movil|vehiculo|carro|auto|cuerpo|caja|bloque|pelota|kg|kilogramos|gramos|g|si) en reposo|(?:caja|auto|carro|cuerpo|movil|objeto|bloque|pelota|esta) quiet[ao])\b/.test(s)
 const faltan='¿Cuáles son las velocidades inicial y final, en ese orden y con sus unidades?'
 if(vs.length>2)return faltan
 if(vs.length===2){
  const [uno,dos]=vs
  const p=comoVelocidad(s,uno),q=comoVelocidad(s,dos)
  if(p&&q&&p===q)return faltan
  const enlace=s.slice(uno.fin,dos.inicio).trim()
  if(!p&&!q&&!/^(?:a|hasta|hasta los|a los|y luego|y al final)$/.test(enlace))return faltan
  uno.clave=p??(q==='vi'?'vf':'vi')
  dos.clave=q??(uno.clave==='vi'?'vf':'vi')
 }else if(vs.length===1){
  const k=comoVelocidad(s,vs[0])
  const buscaFinal=metas.includes('vf')||metas.includes('K')||metas.includes('p')||metas.includes('d')
  if(k)vs[0].clave=k
  else if(quieto)vs[0].clave='vf'
  else if(para||buscaFinal&&datos.some(e=>e.clave==='t')&&datos.some(e=>e.clave==='F'||e.clave==='a')){
   const u=vs[0]
   if(!para&&!/\b(?:va a|viaja a|marcha a|se mueve a|lleva|inicial|velocidad de|rapidez de)$/.test(u.antes))return faltan
   u.clave='vi'
  }
 }
 for(const [condicion,clave] of [[quieto,'vi'],[para,'vf']]){
  if(!condicion)continue
  const declarado=datos.find(d=>d.clave===clave)
  if(!declarado)datos.push(cero(clave))
  else if(declarado.valor!==0)return 'La velocidad declarada contradice el reposo. '+faltan
 }
 return null
}

// Un único sistema físico y un intervalo. Las leyes del movimiento lineal
// no modelan las componentes radiales ni las trayectorias de proyectiles.
const fueraCircuito=/\b(?:alterna|trifasic\w*|impedancia|reactancia|fase|serie|paralelo|condensador|capacit\w*|inductor|bobina|resistencias|resistores|diodo|motor|rendimiento|eficiencia|energia util|transistor|led|solenoide|interna|rms|frecuencia|hz|carga electrica)\b/
const fueraMecanica=/\b(?:grados|angulo|radianes|oblicu\w*|perpendicular|angular|radial|curv\w*|centripet\w*|circular|polea|inclinad\w*|pendiente|rampa|altura|vertical|gravedad|caida|caer|pendulo|vacio|impulso|muelle|resorte|peso|presion|sube|baja|fuerzas|frena con|permanece|sigue en reposo|choque|chocan|colision|relativ\w+|velocidad de la luz|cuerpos|moviles|vehiculos|proyectil|torque|tension|palanca|potencial|termica|reposo relativista|cinetica inicial|cambio de energia|variacion de energia|grafic\w*|rotacion|rendimiento|despues de una|direccion opuesta|sentido opuesto|contrari\w*|frenado regenerativo|rozamiento|friccion|resistencia del aire)\b|°/
function objetivosReales(metas,claves,electrico){
 if(electrico)return metas
 const finales=claves.has('vi')&&claves.has('vf')&&claves.has('t')&&!claves.has('a')
 return metas.map(k=>{
  if(finales&&k==='F')return 'Fm'
  if(finales&&k==='a')return 'am'
  if(k==='P')return 'Pm'
  if(k==='E'&&metas.some(clave=>clave==='vf'||clave==='p'))return 'K'
  return k
 })
}
const dimensionDe=k=>magnitudes.get(k).exponentes
function describirDato(e){
 const u=magnitudes.get(e.clave)
 const si=e.factor===1?'':' = '+formato(e.valor)+' '+u.unidad
 return u.letra+' = '+formato(e.n)+' '+e.simbolo+si+(e.implicito?' (reposo)':'')
}
function revisarEntradas(datos){
 const vistas=new Set()
 for(const e of datos){
  const meta=magnitudes.get(e.clave)
  if(e.esperado&&!igualDimension(dimensionDe(e.esperado),meta.exponentes)){
   const objeto=magnitudes.get(e.esperado)
   return 'La unidad '+e.simbolo+' no corresponde a '+objeto.nombre+'. ¿Qué valor debo usar en '+objeto.unidad+'?'
  }
  if(vistas.has(e.clave))return 'Hay dos datos para '+meta.nombre+'. ¿Qué valor debo usar en '+meta.unidad+'?'
  if(!Number.isFinite(e.valor)||Math.abs(e.valor)>1e30||e.valor!==0&&Math.abs(e.valor)<1e-30)
   return '¿Puedes revisar el orden de magnitud de '+meta.nombre+'? Ese dato queda fuera del intervalo numérico comprobado.'
  if(['m','t','rho','vol','R'].includes(e.clave)&&e.valor<=0)
   return 'El modelo requiere un valor positivo para la magnitud '+meta.nombre+'. ¿Cuál debo usar en '+meta.unidad+'?'
  if(['E','P'].includes(e.clave)&&e.valor<0)
   return 'Para una resistencia pasiva necesito la energía o potencia absorbida. ¿Cuál es su valor no negativo?'
  vistas.add(e.clave)
 }
 return null
}
function hipotesis(electrico,pasos){
 if(electrico)return 'Supongo un solo elemento óhmico de resistencia constante, con corriente continua y potencia absorbida constante.'
 const notas=['Uso mecánica clásica en línea recta, con masa constante.']
 if(pasos.has('Fm'))notas.push('Es la fuerza neta media del intervalo. Puede haber variado durante el movimiento.')
 if(pasos.has('vf')||pasos.has('vm'))notas.push('Supongo aceleración constante.')
 if(pasos.has('a')||pasos.has('W'))notas.push('Tomo la fuerza indicada como neta y constante a lo largo del eje.')
 return notas.join(' ')
}
function resolverGrafo(s,solicitud,datos,electrico){
 const {pregunta,destino}=solicitud
 const claves=new Set(datos.map(d=>d.clave))
 const metas=objetivosReales(solicitud.objetivos,claves,electrico)
 const medios=metas.includes('Fm')
 if(!electrico&&metas.includes('E')&&claves.has('m')&&claves.has('t')&&(claves.has('F')||claves.has('a'))&&claves.has('vi'))
  return preguntar('¿Te refieres a la energía cinética final o a otra forma de energía?')
 if(electrico){
  if(metas.some(k=>!['P','I','R','V','E'].includes(k)))return null
  if(![...claves].some(k=>['V','I','R'].includes(k)))return null
  if(!claves.has('t')&&metas.length===1&&!/\b(?:paso a paso|pasos|paso intermedio|primero|usando la ley de ohm|por la ley de ohm)\b/.test(s)){
   // El módulo directo ya usa P = V²/R, P = I²R y sus despejes.
   if(claves.size===2&&['P','R'].includes(metas[0])&&!claves.has('E'))return null
  }
 }else{
  if(metas.some(k=>!['K','Fm','F','am','a','vf','vm','d','p','W','Pm'].includes(k)))return null
  if(!claves.has('m')&&!claves.has('rho')&&!claves.has('F')&&!claves.has('vi'))return null
  if(metas.length===1&&metas[0]==='d'&&claves.has('vi')&&claves.has('a')&&claves.has('t'))return null
 }
 if(metas.some(k=>claves.has(k)))return null
 const iniciales=new Map()
 for(const e of datos)iniciales.set(e.clave,{valor:e.valor,deps:new Set([e.clave]),pasos:new Map()})
 const res=propagar(iniciales,electrico?circuito:mecanica)
 const candidatas=metas.filter(k=>res.has(k))
 // Varias magnitudes solicitadas son compatibles cuando forman parte de
 // una misma deducción. Elijo su último paso, independientemente del orden.
 const fin=candidatas.find(k=>metas.every(z=>res.get(k).pasos.has(z)))
 const candidato=res.get(fin)
 const mal=revisarEntradas(datos)
 if(!candidato&&!mal&&!electrico&&metas.some(k=>['K','vf','d','p'].includes(k))&&claves.has('m')&&claves.has('F')&&claves.has('t')&&!claves.has('vi')&&!claves.has('vf'))
  return preguntar('¿Cuál era la velocidad inicial? Si partió del reposo, usaré 0 m/s.')
 if(!candidato&&!mal&&!electrico&&metas.includes('F')&&claves.has('m')&&claves.has('t')&&!claves.has('a')&&claves.has('vi')!==claves.has('vf'))
  return preguntar('¿Cuáles fueron las velocidades inicial y final? Si hubo reposo en uno de los extremos, indícalo.')
 if(!candidato&&!mal&&electrico&&metas.includes('E')&&!claves.has('t')&&res.has('P')&&res.get('P').pasos.size)
  return preguntar('¿Durante cuánto tiempo estuvo conectado el elemento?')
 if(!candidato||candidato.pasos.size<2){
  if(!candidato&&mal&&datos.length>=3&&metas.some(k=>['K','vf','F','Fm','E','P','Pm','d'].includes(k)))return preguntar(mal)
  return null
 }
 if(mal)return preguntar(mal)
 const {pasos,deps}=candidato
 // Evitar resolver por casualidad ignorando otros datos dimensionales.
 if(datos.some(d=>!deps.has(d.clave)))return null
 if(electrico&&datos.some(d=>!['P','E','R','V','I','t'].includes(d.clave)))return null
 if(!electrico){
  if(medios&&/\b(?:en el instante|en ese instante|al final del intervalo|fuerza final)\b/.test(pregunta))
   return preguntar('Los dos extremos dan una media. ¿Buscas esa media o tienes datos de la fuerza en un instante concreto?')
  if((pasos.has('vf')||pasos.has('vm'))&&/\b(?:variable|varia|cambiante|irregular|aceleracion media|fuerza (?:neta )?media)\b/.test(s))
   return preguntar('¿Puedo tratar la aceleración como constante durante todo el intervalo?')
  if(['vi','vf'].some(k=>res.has(k)&&Math.abs(res.get(k).valor)>2997924.58))
   return preguntar('La rapidez ya supera el 1 % de c. ¿Buscas un tratamiento relativista? Esta cadena usa mecánica clásica.')
  if((fin==='d'||fin==='vm')&&/\b(?:distancia|rapidez|recorr\w*)\b/.test(pregunta)&&res.get('vi')?.valor*res.get('vf')?.valor<0)
   return preguntar('El móvil invierte el sentido. ¿Quieres el desplazamiento con signo o la longitud total recorrida?')
 }
 if(destino&&!igualDimension(dimensionDe(destino.clave),dimensionDe(fin))){
  const meta=magnitudes.get(fin)
  return preguntar('La unidad '+destino.simbolo+' no corresponde a '+meta.nombre+'. ¿Quieres la respuesta en '+meta.unidad+'?')
 }
 for(const paso of pasos.values()){
  if(!Number.isFinite(paso.valor)||Math.abs(paso.valor)>1e70)
   return preguntar('Los datos requieren dividir entre cero o exceden la precisión comprobada. ¿Puedes revisar los valores?')
  if((paso.fin==='R'&&paso.valor<=0)||(['E','P'].includes(paso.fin)&&paso.valor<0))
   return preguntar('Los signos no son compatibles con una resistencia pasiva. ¿Cómo están orientados el voltaje y la corriente?')
 }
 const absoluto=/\b(?:magnitud|modulo|valor absoluto) de (?:la |su |el )?(?:fuerza|velocidad|desplazamiento|momento|aceleracion)/.test(pregunta)||(fin==='vf'||fin==='vm')&&/\brapidez\b/.test(pregunta)||fin==='d'&&/\b(?:distancia|recorr\w*)\b/.test(pregunta)
 const enSI=absoluto?Math.abs(candidato.valor):candidato.valor
 const valor=enSI/(destino?.factor??1)
 const ultimo=pasos.get(fin),tema=ficha.get(ultimo.referencia).nombre
 const unidad=destino?.simbolo??ultimo.unidad
 const resultado=formato(valor)+' '+unidad
 const orden=[...magnitudes.keys()]
 const medidas=datos.slice().sort((x,y)=>orden.indexOf(x.clave)-orden.indexOf(y.clave)).map(describirDato)
 const secuencia=[...pasos.values()]
 const metodo=secuencia.map(p=>p.formula).join(' → ')
 const linea=(p,i)=>(i+1)+'. '+p.nombre[0].toUpperCase()+p.nombre.slice(1)+' · '+p.formula+' = '+p.sustitucion+' = '+formato(p.valor)+' '+p.unidad+'.'
 const detalle=secuencia.map(linea)
 if(destino&&destino.factor!==1)detalle.push('Conversión final · '+formato(enSI)+' '+ultimo.unidad+' = '+resultado+'.')
 const signo=absoluto&&candidato.valor<0?' Tomo el valor absoluto para la magnitud solicitada.':
  candidato.valor<0&&(fin==='Fm'||fin==='F')?' El signo negativo indica el sentido contrario al eje positivo.':''
 const interpretacion=fin==='K'&&solicitud.objetivos.includes('E')?' Interpreto la energía solicitada como cinética.':''
 const respuesta=[resultado+'. '+hipotesis(electrico,pasos)+signo+interpretacion,'Datos · '+medidas.join(', ')+'.',...detalle].join('\n')
 return {respuesta,metodo,datos:medidas,tema,fuente:ultimo.fuente,valor,unidad,
  fuentes:[...new Set(secuencia.map(p=>p.fuente))],
  pasos:secuencia.map(({nombre,formula,sustitucion,valor,unidad,fuente})=>({nombre,formula,sustitucion,valor,unidad,fuente}))}
}

export function resolverCadena59(q){
 if(typeof q!=='string'||q.length>650||q.trimStart().startsWith('/')||/[\u0000-\u001f]/.test(q))return null
 const s=normalizar(q)
 if(bloqueado.test(s)||ambiguo.test(s)||/\d\s*[-–]\s*\d+(?:\.\d+)? *(?:s|m|v|a|j|kg|w|n|ω)\b|[±%]|\d+\s*\/\s*\d+|\d+\.\d+\.\d+|\d+\s+\d+\s*(kg|g|m|s|j|n|v|w)\b/.test(s))return null
 const solicitud=peticion(s)
 if(!solicitud)return null
 if(/\b(?:deberia ser|es verdad|correct[oa]|cierto que|equivale a|responde (?:si|solo)|es posible|es normal|me equivoco|seria correcto|esta bien|descarta|es mayor|es menor|es igual|solo dime si)\b/.test(s))return null
 const datos=extraer(s,solicitud)
 if(datos.length<2||datos.length>9)return null
 const electrico=datos.some(d=>['V','I','R'].includes(d.clave))
 if(electrico){
  if(fueraCircuito.test(s))return null
 }else{
  if(fueraMecanica.test(s.replace(/\bsin (?:rozamiento|friccion|resistencia del aire)\b/g,'')))return null
  const duda=ubicarVelocidades(s,datos,solicitud.objetivos)
  if(duda)return datos.length>=3?preguntar(duda):null
 }
 return resolverGrafo(s,solicitud,datos,electrico)
}
