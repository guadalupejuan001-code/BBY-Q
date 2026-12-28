// Las páginas, el OCR y los documentos se leen como datos. No pasan al chat,
// al intérprete de órdenes, al perfil ni a una herramienta de ejecución.
import {catalogo60,resolver59} from './ciencias59.mjs'
import {resolverFisica59} from './fisica59.mjs'
import {normal59} from './indice59.mjs'

const exigir=(ok,m)=>{if(!ok)throw Error(m)}
const limpiar=s=>s.replace(/[\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/gu,' ').trim()
const sinTildes=s=>s.replace(/[áéíóúü]/giu,x=>x.normalize('NFD')[0]).toLowerCase()
export function conectar61(texto){
 exigir(typeof texto==='string','Necesito texto legible.')
 const indice=catalogo60(),s=limpiar(texto.slice(0,12000))
 const palabras=[...s.matchAll(/[\p{L}\d]+/gu)].slice(0,720)
 const observadas=new Map()
 // detectar() usa índices de palabras normalizadas. Se corta por palabras
 // para conservar los caracteres originales con acentos y puntuación.
 for(let i=0;i<palabras.length;i+=80){
  const tramo=palabras.slice(i,i+96)
  const hits=indice.detectar(tramo.map(p=>p[0]).join(' '))
  for(const {f,i:j,fin,alternas} of hits){
   if(alternas.length||!tramo[fin-1]||observadas.has(f.id))continue
   const x=tramo[j].index,y=tramo[fin-1].index+tramo[fin-1][0].length
   const literal=s.slice(x,y)
   if(literal.length<4||literal.length>96||/^[\d\s]+$/u.test(literal))continue
   const exacta=normal59(literal)===normal59(f.nombre)
   const fragmento=s.slice(Math.max(0,x-28),y+48)
   observadas.set(f.id,{id:f.id,tema:f.nombre,literal,fragmento,explicacion:f.explicacion,
    ejemplo:f.ejemplo,limite:f.limite,fuente:f.fuente,
    peso:(exacta?2:0)+Math.min(fin-j,3)+1/(1+x)})
  }
 }
 // Si hay varias fichas candidatas, priorizar las que explican en
 // conjunto dos o más de los otros términos leídos. La coincidencia no
 // añade una relación causal al catálogo ni modifica sus puntuaciones.
 const candidatas=[...observadas.values()]
 const menciones=candidatas.map(c=>({c,termino:' '+normal59(c.literal)+' '}))
 for(const c of candidatas){
  const explicacion=' '+normal59(c.explicacion)+' '
  c.pistas=menciones.filter(o=>o.c!==c&&explicacion.includes(o.termino)).slice(0,3).map(o=>o.c.literal)
  if(c.pistas.length>=2)c.peso+=c.pistas.length
 }
 const conexiones=candidatas.sort((a,b)=>b.peso-a.peso).slice(0,5)
 const temas=conexiones.map(c=>c.tema)
 const [a,b]=conexiones
 const resumen=a?'Leí «'+a.literal+'». '+(a.pistas.length>=2?'Lo relacioné con '+a.pistas.map(t=>'«'+t+'»').join(' y ')+'. ':'')+
  'Mi ficha de '+a.tema+' lo explica así. '+a.explicacion+
  (b&&a.pistas.length<2?' También reconocí '+temas.slice(1).join(', ')+'.':'')+' Es una relación por vocabulario. No demuestra que el contenido sea correcto.':
  'No reconocí una mención clara a mis fichas en el texto leído.'
 return {resumen,temas,conexiones,parcial:texto.length>12000||palabras.length===720}
}

// Solo magnitudes y unidades de una lista cerrada. Al leer se normalizan
// los signos y símbolos. El motor de la edición 59 recibe valores y símbolos limpios.
const unidades=new Map(),base={}
function unidad(k,simbolo,nombres,escala=1){
 base[k]??=simbolo
 for(const n of nombres.split('|'))unidades.set(n,{k,simbolo,escala})
}
unidad('masa','kg','kg|kilogramo|kilogramos|kilos')
unidad('masa','g','g|gr|gramo|gramos',1e-3)
unidad('masa','mg','mg|miligramo|miligramos',1e-6)
unidad('volumen','m³','m3|metros cubicos|metro cubico')
unidad('volumen','L','l|litro|litros',1e-3)
unidad('volumen','mL','ml|mililitro|mililitros',1e-6)
unidad('volumen','cm³','cm3|centimetro cubico|centimetros cubicos',1e-6)
unidad('densidad','kg/m³','kg/m3')
unidad('densidad','g/cm³','g/cm3',1e3)
unidad('densidad','g/mL','g/ml',1e3)
unidad('distancia','m','m|metro|metros')
unidad('distancia','km','km|kilometro|kilometros',1e3)
unidad('distancia','cm','cm|centimetro|centimetros',1e-2)
unidad('tiempo','s','s|seg|segundo|segundos')
unidad('tiempo','min','min|minuto|minutos',60)
unidad('tiempo','h','h|hora|horas',3600)
unidad('rapidez','m/s','m/s|metros por segundo|metro por segundo')
unidad('rapidez','km/h','km/h|kilometros por hora|kilometro por hora',1/3.6)
unidad('rapidez','cm/s','cm/s|centimetros por segundo',.01)
unidad('aceleracion','m/s²','m/s2|m/s/s|metros por segundo al cuadrado')
unidad('aceleracion','cm/s²','cm/s2|centimetros por segundo al cuadrado',.01)
unidad('fuerza','N','n|newton|newtons')
unidad('fuerza','kN','kn|kilonewton|kilonewtons',1e3)
unidad('area','m²','m2|metros cuadrados|metro cuadrado')
unidad('area','cm²','cm2|centimetros cuadrados|centimetro cuadrado',1e-4)
unidad('presion','Pa','pa|pascal|pascales')
unidad('presion','kPa','kpa|kilopascales',1e3)
unidad('energia','J','j|julio|julios|joule|joules')
unidad('energia','kJ','kj|kilojulios',1e3)
unidad('potencia','W','w|vatios|watt|watts')
unidad('potencia','kW','kw|kilovatios',1e3)
unidad('frecuencia','Hz','hz|hercios')
unidad('frecuencia','kHz','khz|kilohercios',1e3)
unidad('voltaje','V','v|voltios|volts')
unidad('voltaje','mV','mv|milivoltio|milivoltios',.001)
unidad('corriente','A','a|amperios')
unidad('corriente','mA','ma|miliamperio|miliamperios',.001)
unidad('resistencia','Ω','ω|ohm|ohms|ohmios')
unidad('resistencia','kΩ','kω|kohm|kohms|kiloohmios',1000)

const unidadesRE=[...unidades.keys()].sort((a,b)=>b.length-a.length).join('|')
const datoRE=new RegExp('(?<![\\p{L}\\d.,/+−-])([+-]?\\d+(?:[.,]\\d+)?(?:e[+-]?\\d+)?)\\s*('+unidadesRE+')(?![\\p{L}\\d/^_·²³])','gu')
const etiquetas={
 masa:'masa',volumen:'volumen',densidad:'densidad',distancia:'distancia|recorrido|longitud de onda',
 tiempo:'tiempo|duracion',rapidez:'rapidez|velocidad',aceleracion:'aceleracion',fuerza:'fuerza',
 area:'area|superficie',presion:'presion',energia:'energia|energia cinetica',potencia:'potencia',
 frecuencia:'frecuencia',voltaje:'voltaje|tension electrica',corriente:'corriente|intensidad de corriente',
 resistencia:'resistencia'
}
const etiquetaFinal=new RegExp('\\b('+Object.values(etiquetas).join('|')+')(?: neta| total| media| promedio| normal| electrica| del cuerpo)?(?: es| de| es de)?[\\s:=]*$')
const nombre=k=>({presion:'presión',aceleracion:'aceleración',area:'área',energia:'energía'}[k]||k)
const cifra=n=>Number(n.toPrecision(10))
const coincide=(x,y)=>Math.abs(x-y)<=1e-9*Math.max(Math.abs(x),Math.abs(y))
const estandar=s=>sinTildes(s).replace(/[−–]/g,'-').replace(/²/g,'2').replace(/³/g,'3')
 .replace(/([ms])\^([23])/g,'$1$2').replace(/\s*\/\s*/g,'/')

// Los exponentes de una unidad de destino no son operandos nuevos.
export function consultaSinValores61(pregunta){
 const n=normal59(estandar(pregunta))
 return !/\d/.test(n.replace(/\bmuestra \d{1,3}\b/g,'').replace(/\ben (?:m|cm|kg m|g cm|m s|cm s)[23]\b/g,''))
}
function validarEscalas(s){
 // Pasar todo a minúsculas confundiría, por ejemplo, MV con mV.
 exigir(!/(?:^|[^\p{L}])(?:ML|Ml|Mg|Mm|MS|Ms|ma|Ma|MA|mv|Mv|MV|mW|MW|mJ|MJ|mHz|MHz)(?![\p{L}\d])/u.test(s),'La escala de esa unidad es ambigua o no está admitida.')
}
function extraer(s,minimo=2){
 const normal=estandar(s)
 exigir(!/\d\s+(?:a|o|u|hasta|al)\s+[-+]?\d/u.test(s),'No convierto un intervalo de valores en magnitudes distintas.')
 exigir(!/\b(?:no (?:es|son|hay|tomes|uses|cuentes|valen?|tiene|mide|pesa|corresponde|incluyas|consideres)|ignora|descarta|sin contar|nunca|excepto)\b[^.!?]{0,35}\d/.test(normal),'La frase niega una medición. Aclara cuál es el valor válido.')
 exigir(!/[‐‑‒—―﹣－]/u.test(s),'Revisa los signos de las medidas. Podrían indicar un intervalo o una cantidad negativa.')
 exigir(!/(?:[+-]\s+|\bmenos\s+|\bentre +\d+(?:[.,]\d+)? +y +|\d\s*(?:[+−–±-]|a|o|y|hasta|[×*/]))\d|\d\s+\d|\b(?:aproximadamente|incertidumbre|margen de error)\b|[±<>~≈]/u.test(normal),
 'Necesito un valor claro por magnitud, sin rangos, signos separados ni incertidumbre.')
 validarEscalas(s)
 const lista=new Map(),sinDato=[]
 let fin=0
 for(const m of normal.matchAll(datoRE)){
  const u=unidades.get(m[2]),n=Number(m[1].replace(',','.'))
  const anterior=normal.slice(fin,m.index)
  sinDato.push(anterior)
  fin=m.index+m[0].length
  exigir(Number.isFinite(n)&&Math.abs(n)<=1e12&&(Math.abs(n)>=1e-12||n===0&&!/[1-9]/.test(m[1])),
   'La magnitud está fuera del intervalo del lector.')
  exigir(!/\b(?:no es|no son|no hay|nunca|sin)\s*$/u.test(anterior),'La frase niega una medición. Aclara cuál es el valor válido.')
  const rotulo=anterior.match(etiquetaFinal)?.[1]
  // Si la cabecera reúne varias etiquetas antes de los datos, el orden
  // lineal del OCR no implica que la etiqueta adyacente pertenezca al número.
  const cabecera=lista.size===0&&
   (/^(?:densidad|rapidez media|energia cinetica|presion|potencia|fuerza neta)\s*$/.test(anterior)&&u.k!==rotulo&&!/[=:]/.test(anterior)||
    /\b(?:masa volumen|volumen masa|distancia tiempo|tiempo distancia|masa aceleracion|aceleracion masa)\s*$/.test(anterior))
  const etiqueta=cabecera?undefined:rotulo
  exigir(!etiqueta||etiquetas[u.k].split('|').includes(etiqueta),'El nombre de una magnitud y su unidad no concuerdan. Revisa «'+(etiqueta||'')+'».')
  exigir(!lista.has(u.k),'Veo varios valores de '+nombre(u.k)+'. Aísla una muestra antes de calcular.')
  const literal=m[1]+' '+u.simbolo
  lista.set(u.k,{...u,n,v:n*u.escala,literal})
 }
 sinDato.push(normal.slice(fin))
 exigir(!sinDato.some(x=>/\d/.test(x)),'Quedaron cifras sin unidad clara. Aísla las mediciones y comprueba el texto.')
 exigir(lista.size>=minimo,minimo===1?'Necesito una medición legible y su unidad.':'Necesito al menos dos mediciones con unidades. Revisa el texto leído.')
 return lista
}

const reglas=[]
function relacion(a,b,c,comprobar,op={}){
 reglas.push({salida:a,entradas:[b,c],comprobar,...op})
}
// El resultado procede del motor físico. Otro recorrido comprueba la igualdad
// en unidades SI y nunca toma el resultado impreso como dato del cálculo.
const division=(a,b)=>a/b,producto=(a,b)=>a*b
relacion('densidad','masa','volumen',division)
relacion('masa','densidad','volumen',producto,{inversa:true})
relacion('volumen','masa','densidad',division,{inversa:true})
relacion('rapidez','distancia','tiempo',division,{tema:'rapidez media'})
relacion('distancia','rapidez','tiempo',producto,{inversa:true})
relacion('tiempo','distancia','rapidez',division,{inversa:true})
relacion('fuerza','masa','aceleracion',producto,{tema:'fuerza neta'})
relacion('masa','fuerza','aceleracion',division,{inversa:true})
relacion('aceleracion','fuerza','masa',division,{inversa:true})
relacion('presion','fuerza','area',division)
relacion('area','fuerza','presion',division,{inversa:true})
relacion('fuerza','presion','area',producto,{inversa:true})
relacion('energia','masa','rapidez',(m,v)=>m*v*v/2,{tema:'energía cinética'})
relacion('potencia','energia','tiempo',division)
relacion('energia','potencia','tiempo',producto,{inversa:true})
relacion('voltaje','corriente','resistencia',producto,{electrica:true})
relacion('corriente','voltaje','resistencia',division,{electrica:true})
relacion('resistencia','voltaje','corriente',division,{electrica:true})
relacion('potencia','voltaje','corriente',producto,{electrica:true})
relacion('rapidez','distancia','frecuencia',producto,{tema:'rapidez de onda',onda:true})
relacion('frecuencia','rapidez','distancia',division,{onda:true})
relacion('distancia','rapidez','frecuencia',division,{tema:'longitud de onda',onda:true})

function muestra(texto,pregunta){
 const eleccion=[...normal59(pregunta).matchAll(/\bmuestra ([a-z]|\d{1,3})\b/g)]
 if(!eleccion.length){
  const ids=[...normal59(texto).matchAll(/\bmuestra ([a-z]|\d{1,3})\b/g)]
  exigir(ids.length<2,'Hay varios grupos de medidas. Elige una muestra antes de calcular.')
  return {texto}
 }
 exigir(eleccion.length===1,'Elige una sola muestra para calcular.')
 const id=eleccion[0][1]
 const filas=texto.split(/\r?\n/).map(s=>s.trim()).filter(s=>normal59(s).match(/^muestra ([a-z]|\d{1,3})\b/)?.[1]===id)
 exigir(filas.length===1,'Necesito una sola línea con la muestra que indicaste.')
 return {texto:filas[0].replace(/^muestra\s+(?:[a-z]|\d{1,3})\b/iu,''),id}
}
function elegir(datos,contexto,q){
 const objetivos=Object.keys(etiquetas).filter(k=>new RegExp('\\b(?:'+etiquetas[k]+')\\b').test(q))
 exigir(objetivos.length<=1,'Hay más de una magnitud en la pregunta. Dime cuál quieres calcular.')
 const pedido=objetivos[0]
 exigir(!/\b(?:masa molar|velocidad angular|angular|ancho|diametro|radio|periodo|temperatura|empuje|trabajo|peso|parte|fraccion|porcentaje|precio|suma|momento|cantidad de movimiento)\b/.test(q),'No identifico una relación segura para lo que pides.')
 const corta=q.replace(/^(?:oye |franky |ahora |y |entonces |por favor |pues |puedes |me )+/,'')
  .replace(/ (?:por favor|porfa)$/,'')
  .replace(/ (?:con |usando |segun |de |de la |la )?(?:muestra [a-z0-9]+|eso|esto|aqui|ahi)$/,'')
 const neutra=corta.replace(/(?: segun| en| con| a partir de| de| usando| del) (?:la |el |los |esa |esta |ese |este |las )?(?:imagen|captura|archivo|texto|pagina|datos|numeros|medidas|pantalla|lectura|tabla|foto|documento|ejemplo|lo que (?:viste|leiste|ves|hay|pone|dice|lees)|muestra [a-z0-9]+)(?: (?:del? |en |de la )?(?:la |el |los )?(?:imagen|archivo|texto|pagina|foto|captura|pantalla|documento|ejemplo|que (?:viste|leiste)))?$/,'')
  .replace(/ lo que (?:ves|lees|leiste|viste|hay|dice|pone)$/,'')
 exigir(pedido||!q||/^(?:cuanto (?:da|sale|es|dio|seria)(?: eso| el resultado| la cuenta)?|que (?:da|sale|resultado (?:da|obtienes|sale)|(?:puedes )?calcular|puedes deducir)|(?:calcula(?:lo|me)?|comprobar(?:lo)?|comprueba(?:lo)?|revisa(?:lo)?|calcular(?:lo|me)?|resuelve(?:lo)?|verifica(?:lo)?|haz)(?: (?:eso|esto|el resultado|los datos|el calculo|la cuenta|la operacion|el ejercicio|el problema))?|cual es el resultado|esta bien(?: el resultado)?|coincide(?: el resultado)?)$/.test(neutra),'Especifica la magnitud que quieres calcular o pide «¿Cuánto da?».')
 const posibles=reglas.filter(r=>{
  if(pedido&&r.salida!==pedido)return false
  if(!r.entradas.every(k=>datos.has(k)))return false
  if(pedido==='distancia'&&r.onda!==true&&q.includes('longitud de onda'))return false
  if(pedido==='energia'&&r.tema!=='energía cinética'&&q.includes('cinetica'))return false
  if(pedido==='potencia'&&r.electrica!==true&&q.includes('electrica'))return false
  if([...datos.keys()].some(k=>k!==r.salida&&!r.entradas.includes(k)))return false
  if(!r.onda&&/\blongitud de onda\b/.test(contexto))return false
  if(r.onda&&!/\b(?:ondas?|ondulatori\w*|longitud de onda)\b/.test(contexto))return false
  return true
 })
 exigir(posibles.length,'No pude aislar una sola relación entre las cantidades y unidades leídas. Revisa las etiquetas y los datos que faltan.')
 let opciones=posibles
 if(!pedido&&opciones.length>1){
  const sinValor=opciones.filter(r=>!datos.has(r.salida))
  if(sinValor.length)opciones=sinValor
  const directa=opciones.filter(r=>!r.inversa)
  if(directa.length)opciones=directa
  const nombrada=opciones.filter(r=>new RegExp('\\b(?:'+etiquetas[r.salida]+')\\b').test(contexto))
  if(nombrada.length)opciones=nombrada
 }
 exigir(opciones.length===1,'Puedo calcular varias magnitudes. Indica cuál necesitas entre '+opciones.map(r=>r.tema||nombre(r.salida)).join(', ')+'.')
 return opciones[0]
}
const simbolo=u=>u==='mL'?'cm³':u==='g/mL'?'g/cm³':u
function unidadDe(r,datos,pregunta){
 validarEscalas(pregunta)
 const k=r.salida
 let u=base[k]
 if(k==='densidad'&&['mL','cm³'].includes(datos.get('volumen')?.simbolo))u='g/'+datos.get('volumen').simbolo
 if(k==='rapidez'&&datos.get('distancia')?.simbolo==='km'&&datos.get('tiempo')?.simbolo==='h')u='km/h'
 if(k==='masa'&&datos.get('densidad')?.simbolo.startsWith('g/'))u='g'
 if(k==='volumen'&&datos.get('densidad')?.simbolo.startsWith('g/'))u=datos.get('densidad').simbolo.slice(2)
 const conversion=estandar(pregunta).match(new RegExp('\\ben ('+unidadesRE+')(?![\\p{L}\\d/^_·²³])','u'))
 const pideUnidad=/\ben (?!el |la |esa |esta |ese |este |su |una |un |tu |mi |lo |los |las |pantalla\b|total\b|realidad\b|base\b|funcion\b|comun\b|esa\b|texto\b|imagen\b|foto\b|pagina\b|tabla\b|archivo\b)[\p{L}]/u.test(estandar(pregunta))
 exigir(!pideUnidad||conversion,'No admito esa unidad de salida. Puedes preguntarme sin conversión.')
 if(conversion){
  const a=unidades.get(conversion[1])
  exigir(a.k===k,'La unidad pedida no corresponde a esa magnitud.')
  u=a.simbolo
 }
 return unidades.get(estandar(u))
}
export function calcular61(texto,pregunta=''){
 exigir(typeof texto==='string'&&texto.trim()&&typeof pregunta==='string','Necesito texto legible con cantidades y unidades.')
 exigir(texto.length<=12000&&pregunta.length<=1200,'Hay demasiado texto para comprobar una sola operación. Aísla un fragmento.')
 const {texto:s,id}=muestra(texto,pregunta)
 const q=normal59(pregunta),contexto=normal59(s)+' '+q
 exigir(!/\b(?:densidad (?:de (?:carga|energia|poblacion|probabilidad)|poblacional)|soluto|concentracion|molalidad|molaridad|corriente alterna|en serie|en paralelo|relativist\w*|energia potencial|aceleracion angular|presion hidrostatica)\b/.test(contexto),'Esa situación requiere otro modelo. No usaré una fórmula por coincidencia de unidades.')
 exigir(consultaSinValores61(pregunta),'Estoy calculando con lo leído. Separa los valores nuevos de la pregunta.')
 const datos=extraer(limpiar(s))
 const r=elegir(datos,contexto,q)
 const tema=r.tema||nombre(r.salida),unidad=unidadDe(r,datos,pregunta)
 const entradas=r.entradas.map(k=>datos.get(k))
 for(const e of entradas){
  const positivo=['masa','volumen','tiempo','frecuencia','resistencia','area','densidad'].includes(e.k)
  if(positivo)exigir(e.v>0,'Necesito un valor positivo de '+nombre(e.k)+'.')
  if(e.k==='distancia'||e.k==='rapidez'&&(r.tema!=='energía cinética'||/\brapidez\b/.test(normal59(s)))||['presion','area'].includes(r.salida)&&e.k==='fuerza')
   exigir(e.v>=0,'Revisa el signo de '+nombre(e.k)+'.')
 }
 const esperado=r.comprobar(...entradas.map(e=>e.v))/unidad.escala
 exigir(Number.isFinite(esperado),'La división no está definida con estos datos.')
 const dato=e=>(r.onda&&e.k==='distancia'?'longitud de onda':nombre(e.k))+' de '+e.n+' '+e.simbolo
 const frase='Calcula '+(r.salida==='tiempo'||r.salida==='area'||r.salida==='voltaje'||r.salida==='volumen'?'el ':'la ')+tema+' en '+unidad.simbolo+' con '+entradas.map(dato).join(' y ')
 exigir(!['masa','volumen','area','distancia','densidad','tiempo','resistencia','frecuencia','presion'].includes(r.salida)||esperado>=0,'Los signos de los datos producen una magnitud incompatible. Verifica la lectura.')
 const calculo=resolver59(frase,resolverFisica59)
 exigir(calculo?.respuesta&&Number.isFinite(calculo.valor)&&calculo.unidad===simbolo(unidad.simbolo)&&coincide(esperado,calculo.valor),
  'No pude confirmar un resultado compatible con las magnitudes y sus unidades. '+(calculo?.duda||'Verifica los datos.'))
 const resultado=cifra(calculo.valor),impreso=datos.get(r.salida)
 const acuerdo=impreso?coincide(impreso.v,calculo.valor*unidad.escala):null
 const cotejo=impreso?(acuerdo?' Coincide con ':' No coincide con ')+impreso.literal+' que leí.':''
 const leido=entradas.map(e=>e.literal).join(' y ')
 const directa=coincide(r.comprobar(...entradas.map(e=>e.escala)),unidad.escala)&&
  (r.comprobar===producto||r.comprobar===division)
 const [a,b]=entradas
 const nota=calculo.respuesta.split('. ').slice(3).join('. ')
 const factor=e=>e.n<0?'('+e.literal+')':e.literal
 const prueba=directa?calculo.metodo+'. '+factor(a)+(r.comprobar===producto?' × ':' ÷ ')+factor(b)+' = '+resultado+' '+unidad.simbolo+'. '+nota:
  'Usé '+leido+'. '+calculo.metodo+'. '+calculo.respuesta.slice(calculo.respuesta.indexOf(calculo.metodo)+calculo.metodo.length+2)
 const resumen=(id?'Muestra '+id.toUpperCase()+'. ':'')+'Me da '+resultado+' '+unidad.simbolo+' de '+tema+'. '+prueba+cotejo
 return {resumen,resultado,unidad:unidad.simbolo,prueba,tema,acuerdo,impreso:impreso?.literal??null,datos:entradas.map(e=>e.literal),muestra:id,onda:!!r.onda,fuente:calculo.fuente,metodo:calculo.metodo}
}

const rotuloEntrada=(cuenta,dato)=>cuenta.onda&&dato.k==='distancia'?'longitud de onda':
 dato.k==='rapidez'&&dato.v<0?'velocidad':nombre(dato.k)

// Consultar la procedencia de una cuenta no es comparar sus entradas entre sí.
// Usamos los operandos de la relación resuelta, nunca todas las cifras del texto.
export function operandos61(base,supuesto,q){
 if(!base?.metodo||!/\b(?:usaste|utilizaste|tomaste|empleaste|ocupaste|sustituiste|partiste|trabajaste|calculaste|para (?:calcular\w*|la cuenta|el calculo)|en (?:ese|el|tu) calculo)\b/.test(q))return null
 if(!/^(?:(?:de |con |a partir de )?(?:que|cual|cuales)|dime|recuerdas|muestrame|indicame)\b/.test(q))return null
 const pedidas=Object.keys(etiquetas).filter(k=>new RegExp('\\b(?:'+etiquetas[k]+')\\b').test(q))
 if(!pedidas.length&&!/\b(?:datos|medidas|valores|operandos|numeros|cantidades|cifras|magnitudes|entradas)\b/.test(q))return null
 if(/\b(?:entre|comparar|comparaste|diferencia|cambiaron|aumento|disminuyo|mas|menos)\b/.test(q))return null
 const muestras=[...q.matchAll(/\bmuestra ([a-z]|\d{1,3})\b/g)]
 if(muestras.some(m=>m[1]!==base.muestra)||/\b(?:ambas|muestras|primera|segunda)\b/.test(q))
  return 'La última cuenta '+(base.muestra?'corresponde a la muestra '+base.muestra.toUpperCase():'no identifica esa muestra')+'. Calcula primero la muestra que te interesa.'
 if(/\d/.test(q.replace(/\bmuestra \d{1,3}\b/g,'')))return null
 const inicial=/\b(?:original\w*|inicial\w*|al principio|sin cambios|antes)\b/.test(q)
 if(!supuesto&&/\b(?:supuesto|hipotesis)\b/.test(q))return 'No tengo un supuesto calculado para esta lectura.'
 const c=supuesto&&!inicial?supuesto:base
 const usados=extraer(c.datos.join('. '))
 const otras=pedidas.filter(k=>!usados.has(k)&&!new RegExp('\\b(?:'+etiquetas[k]+')\\b').test(normal59(c.tema)))
 const nota=otras.length?'No usé '+otras.map(nombre).join(' ni ')+'. ':''
 const fuente=(base.muestra?'Muestra '+base.muestra.toUpperCase()+'. ':'')+(c===base?'En el cálculo original':'En el supuesto')
 const entradas=[...usados.values()].map(v=>rotuloEntrada(c,v)+' de '+v.literal)
 return nota+fuente+' usé '+entradas.join(' y ')+'. '+c.prueba
}

// Reconocer la pregunta antes de que el diálogo general trate «daría» como
// concepto. Conservamos la grafía de la unidad, los signos y los decimales.
export function variacion61(base,frase){
 if(!base?.metodo)return null
 const q=frase.replace(/^[¿¡]+/u,'').replace(/^(?:(?:y|ahora|entonces|pero|oye|pues)[, ]+[¿¡]*)+/iu,'')
 const n=normal59(q)
 if(/^(?:si |supongamos que |que (?:pasaria|pasa|ocurriria|sucede) si )/.test(n))return q
 const m=q.match(/^(?:(cu[aá]nto (?:dar[ií]a|ser[ií]a|vale|da|ser[ií]an|resultar[ií]a|saldr[ií]a|sale|quedar[ií]a)|qu[eé] (?:dar[ií]a|resultado (?:dar[ií]a|da|obtendr[ií]a))|cu[aá]l ser[ií]a)(?: (?:el |la )?([\p{L} ]{1,40}?))? )?(con|si|usando) (.+)$/iu)
 if(!m)return null
 const [,verbo,objetivo,enlace,cambio]=m
 if(enlace.toLowerCase()!=='si'&&!/\d|\b(?:doble|mitad|triple)\b/.test(normal59(cambio)))return null
 if(!verbo&&!/^con$/i.test(enlace))return null
 if(objetivo&&!['resultado','cuenta','calculo',normal59(base.tema),normal59(base.tema).split(' ')[0]].includes(normal59(objetivo)))return null
 return cambio
}

// Las lecturas son independientes. Jamás se combina la masa de una muestra
// con el volumen de otra. Las unidades se igualan antes de restar.
function separarMuestras(texto){
 exigir(typeof texto==='string'&&texto.trim()&&texto.length<=12000,'Necesito una lectura acotada y legible por entrada.')
 // También se aceptan rótulos tras punto si el HTML unió las líneas.
 const filas=texto.split(/\r?\n|(?<=[.!?])\s+(?=muestra\s+(?:[a-z]|\d{1,3})[.:)])/iu).map(s=>s.trim()).filter(Boolean)
 const marcas=filas.flatMap(f=>[...f.matchAll(/\bmuestra\s+([a-z]|\d{1,3})(?=[.:)\s-]|$)/giu)])
 if(!marcas.length)return [{texto}]
 const partes=filas.map(f=>f.match(/^muestra\s+([a-z]|\d{1,3})(?=[.:)\s-]|$)[.:)\s]*([\s\S]+)$/iu)).filter(Boolean)
 exigir(marcas.length===partes.length&&partes.length<=2,'Necesito una línea completa por muestra, con un máximo de dos.')
 const ids=new Set(partes.map(m=>m[1].toUpperCase()))
 exigir(ids.size===partes.length,'La misma muestra aparece en dos líneas. Aclara los valores.')
 return partes.map(m=>({id:m[1].toUpperCase(),texto:m[2]}))
}
const articulo=k=>['tiempo','volumen','area','voltaje'].includes(k)?'El ':'La '
const noNegativas=new Set(['masa','volumen','area','distancia','tiempo','resistencia','frecuencia','densidad'])
const medida=(valor,unidad)=>cifra(valor/unidad.escala)+' '+unidad.simbolo

function valorLeido(f,k,peticion){
 const dato=f.datos.get(k)
 // Si hay una respuesta impresa además de sus dos operandos, hay que
 // contrastarla antes de usarla. Si falta, intentar el cálculo original.
 const verificable=reglas.some(r=>r.salida===k&&r.entradas.every(a=>f.datos.has(a)))
 if(!dato||verificable){
  const c=calcular61(f.texto,peticion)
  exigir(c.acuerdo!==false,'La cifra escrita de '+nombre(k)+' no coincide con la calculada. '+c.resumen)
  const u=unidades.get(estandar(c.unidad))
  exigir(u?.k===k,'El resultado calculado no corresponde al dato que se pidió.')
  if(!dato)return {...u,v:c.resultado*u.escala,metodo:c.metodo,datos:c.datos,tema:c.tema}
 }
 return dato
}
function referencia(filas,q){
 const ids=[...q.matchAll(/\bmuestra ((?!y\b)[a-z]|\d{1,3})\b/g)].map(m=>m[1].toUpperCase())
 const candidatos=new Set()
 for(const id of ids){
  const n=filas.findIndex(f=>f.id===id)
  exigir(n>=0,'No encontré la muestra '+id+' en la lectura.')
  candidatos.add(n)
 }
 if(/\b(?:primer[ao]?|anterior|inicial|antes|al principio)\b/.test(q))candidatos.add(0)
 if(/\b(?:segund[ao]|despues)\b/.test(q))candidatos.add(1)
 if(/\b(?:ultima|ultimo|final|ahora)\b/.test(q))candidatos.add(filas.length-1)
 const cambio=/\b(?:compar\w*|diferencia\w*|cambi\w*|vario|variaron|variacion|paso|constante|mantuvo|mismo|misma|aument\w*|disminu\w*|bajo|subio|mayor|menor|ambas|ambos|entre|mas|menos|distint\w*|igual\w*)\b/.test(q)
 if(candidatos.size===1&&!cambio&&!/\bmuestra \w+ y (?:la )?\w\b/.test(q)){
  const i=[...candidatos][0]
  exigir(filas[i],'Falta la segunda lectura.')
  return [filas[i]]
 }
 exigir(!cambio||filas.length===2,'Necesito otra lectura para comparar.')
 return filas
}

export function compararDatos61(textoA,textoB,pregunta=''){
 exigir(typeof pregunta==='string'&&pregunta.length<=1200,'Necesito una sola pregunta breve sobre las mediciones.')
 validarEscalas(pregunta)
 const q=normal59(pregunta),peso=/\b(?:peso|pesaba|pesaban|pesa|pesan|pesaron)\b/.test(q)
 const conversion=estandar(pregunta).match(new RegExp('\\b(?:en|cuant[oa]s) ('+unidadesRE+')(?![\\p{L}\\d/^_·²³])','u'))
 const mostrarEn=conversion?unidades.get(conversion[1]):undefined
 exigir(consultaSinValores61(pregunta),'Compara solo los datos leídos, sin añadir cifras a la pregunta.')
 exigir(!/\b(?:temperatura|brillo|color|radio|promedio|porcentaje|precio|periodo|angular|momento|carga|concentracion|densidad de poblacion|soluto|masa molar)\b/.test(q),'No identifico esa magnitud en las mediciones que sé comparar.')
 const objetivos=Object.keys(etiquetas).filter(k=>new RegExp('\\b(?:'+etiquetas[k]+')\\b').test(q))
 if(peso&&!objetivos.includes('masa'))objetivos.push('masa')
 if(mostrarEn&&!objetivos.includes(mostrarEn.k))objetivos.push(mostrarEn.k)
 exigir(objetivos.length<=1,'Compara una magnitud por vez.')
 const k=objetivos[0]
 exigir(k||!q||/\b(?:datos?|medidas?|valores?|cifras?|numeros?|compar\w*|cambi\w*|diferencias?|variaciones?|variacion|distint\w*|igual\w*|constante|mantuvo|antes|despues|muestras?|lecturas?)\b/.test(q),'Dime qué dato quieres recuperar o comparar.')
 let filas=separarMuestras(textoA)
 if(textoB!=null){
  const b=separarMuestras(textoB)
  exigir(filas.length===1&&b.length===1,'Hay varios grupos en una entrada. Necesito una sola muestra de cada lado.')
  filas.push(b[0])
 }
 const seleccion=referencia(filas,q)
 for(const f of seleccion){
  f.datos=extraer(limpiar(f.texto),1)
  for(const d of f.datos.values())exigir(!noNegativas.has(d.k)||d.v>=0,'Revisa el signo de '+nombre(d.k)+'.')
 }
 const [a,b]=seleccion
 const campos=[...a.datos.keys()]
 if(!k&&b)exigir(campos.length===b.datos.size&&campos.every(c=>b.datos.has(c)),
  'Las dos lecturas no contienen las mismas magnitudes. Indica cuál quieres comparar.')
 const notaPeso=peso?' Los gramos y kilogramos expresan masa. Para calcular el peso en newtons necesitaría la gravedad local.':''
 const resultados=[]
 for(const clave of k?[k]:campos){
  const peticion=clave==='distancia'&&q.includes('longitud de onda')?'longitud de onda':
   clave==='energia'&&q.includes('cinetica')?'energía cinética':nombre(clave)
  const x=valorLeido(a,clave,peticion)
  const nombreMedida=clave==='rapidez'&&(/\bvelocidad\b/.test(q)||x.v<0||b?.datos.get(clave)?.v<0)?'velocidad':peticion
  const titulo=articulo(clave)+(x.tema||nombreMedida)
  const salida=mostrarEn||x
  const genero=['volumen','tiempo','voltaje'].includes(clave)?'o':'a'
  if(!b){
   const etiqueta=a.id?'Muestra '+a.id+'. ':''
   const origen=x.metodo?'calculad'+genero+' con '+x.metodo:'leíd'+genero
   resultados.push(etiqueta+titulo+' '+origen+' es de '+medida(x.v,salida)+'.')
   continue
  }
  const y=valorLeido(b,clave,peticion)
  exigir(!x.metodo||!y.metodo||x.metodo===y.metodo,'Las dos medidas se calcularon con relaciones diferentes.')
  const igual=coincide(x.v,y.v)
  const cambio=igual?'se mantuvo en '+medida(x.v,salida):
   'pasó de '+medida(x.v,salida)+' a '+medida(y.v,salida)+'. '+(y.v>x.v?'Aumentó ':'Disminuyó ')+medida(Math.abs(y.v-x.v),salida)
  const conversion=salida.simbolo===y.simbolo?'':' El segundo valor equivale a '+medida(y.v,y)+'.'
  const metodo=x.metodo&&y.metodo?' Usé '+x.metodo+' en ambas lecturas.':
   x.metodo||y.metodo?' Calculé el '+(x.metodo?'primer':'segundo')+' valor con '+(x.metodo||y.metodo)+' y leí el otro.':''
  resultados.push(titulo+' '+cambio+'.'+conversion+metodo)
 }
 const etiqueta=b&&a.id&&b.id&&a.id!==b.id?'De la muestra '+a.id+' a la '+b.id+'. ':''
 return etiqueta+resultados.join(' ')+notaPeso
}

// Repetir el cálculo con los mismos operandos y el mismo modelo evita
// convertir la cifra redondeada de la pantalla o sobrescribir el original.
function repetir(base,datos,unidad){
 const nuevo=calcular61((base.onda?'Onda. ':'')+datos.join('. '),'Calcula '+base.tema+' en '+unidad)
 exigir(nuevo.metodo===base.metodo,'No puedo garantizar que siga siendo el mismo modelo.')
 return nuevo
}
export function convertirResultado61(base,supuesto,frase){
 if(!base?.metodo)return null
 const m=frase.trim().match(/^(?:(?:y|ahora|entonces)[, ]+[¿¡]*)?(?:(?:d[aá]melo|d[ií]melo|expr[eé]salo|convierte (?:el )?resultado|el resultado|cu[aá]nto (?:es|ser[ií]a|da)) )?en (.+?)\s*[?!.]*$/iu)
 if(!m||!unidades.has(estandar(m[1])))return null
 validarEscalas(m[1])
 const c=supuesto||base
 const u=unidades.get(estandar(m[1]))
 const cuenta=repetir(c,c.datos,u.simbolo)
 return (base.muestra?'Muestra '+base.muestra.toUpperCase()+'. ':'')+(supuesto?'En el supuesto. ':'')+cuenta.resumen
}

// «Aumenta en Δ» suma a la entrada, «aumenta a x» indica un reemplazo.
// El cambio relativo solo se admite si queda determinado por una frase
// completa. Nunca se adivina el signo o la magnitud que se modifica.
function variacionRelativa(pregunta,ks,valores){
 const texto=sinTildes(pregunta.trim()).replace(/[.?!]+$/,'').replace(/^(?:(?:que (?:pasaria|pasa|ocurriria|sucede) )?si |supongamos que )/,'')
 // «El tiempo aumenta…» y «aumento el tiempo…» tienen distinto orden.
 const directo=texto.match(/^(?:(?:el|la) )?([\p{L} ]{2,42}?) (aumenta|aumentara|se incrementa|sube|crece|disminuye|disminuyera|baja|se reduce) (.+)$/u)
 const inverso=texto.match(/^(aumento|incremento|disminuyo|reduzco|subo|bajo) (?:el|la) ([\p{L} ]{2,42}?) ((?:en |un |a |hasta ).+)$/u)
 const porcentaje=texto.match(/^(?:un )?(\d+(?:[.,]\d+)?)\s*(?:%|por ciento) (mas|menos) de ([\p{L} ]{2,42})$/u)
 if(!directo&&!inverso&&!porcentaje){
  exigir(!/%|\b(?:(?:cambi\w*|vari\w*) en|por ciento|aument\w*|increment\w*|disminu\w*|redu\w*|sube|baja|agrego|anado|añado|quito|agrega|retira|quitas|resta|suma)\b/.test(texto),'Distingue el aumento o la reducción del valor final. Indica una sola magnitud.')
  return null
 }
 const k=ks[0],d=valores.get(k)
 const sujeto=directo?.[1]??inverso?.[2]??porcentaje[3]
 const verbo=directo?.[2]??inverso?.[1]??porcentaje[2]
 const cambio=directo?.[3]??inverso?.[3]??''
 const etiqueta=sujeto.replace(/^(velocidad|rapidez) de onda$/,'$1').replace(/ (?:neta|media|promedio|electrica)$/,'')
 exigir(ks.length===1&&d&&etiquetas[k].split('|').includes(etiqueta),'Necesito el nombre de una única entrada de la cuenta.')
 const signo=/^(?:aument\w*|(?:se )?increment[oa]|sube|subo|crece|mas)$/.test(verbo)?1:-1
 if(/^(?:al (?:doble|triple)|a la mitad)$/.test(cambio)){
  exigir(d.n>0&&(signo>0)!==cambio.endsWith('mitad'),'El factor no concuerda con el sentido del cambio.')
  return null
 }
 if(/^(?:a|hasta) /.test(cambio)){
  exigir(!/%|\bpor ciento\b/.test(cambio),'Aclara si es un valor final o un porcentaje de cambio.')
  const final=extraer(pregunta,1)
  exigir(final.size===1&&final.has(k)&&signo*(final.get(k).v-d.v)>0,'El valor final no concuerda con el sentido del cambio.')
  return null
 }
 const p=porcentaje||cambio.match(/^(?:en )?(?:un )?(\d+(?:[.,]\d+)?)\s*(?:%|por ciento)$/)
 let incremento
 if(p){
  exigir(d.n>=0,'Aclara la variación porcentual de un valor con signo.')
  const razon=Number(p[1].replace(',','.'))/100
  exigir(razon<=1||signo>0,'La reducción supera el valor inicial.')
  incremento=d.n*razon
 }else{
  validarEscalas(pregunta)
  const cantidad=estandar(cambio).match(/^en (\d+(?:[.,]\d+)?)\s*([\p{L}²³\d/ ]+)$/u)
  const u=cantidad&&unidades.get(cantidad[2])
  exigir(u?.k===k,'Para sumar o restar, indica el cambio en unidades de la misma magnitud.')
  incremento=Number(cantidad[1].replace(',','.'))*u.escala/d.escala
 }
 const nuevo=Number((d.n+signo*incremento).toPrecision(15))
 exigir(Number.isFinite(nuevo)&&(incremento===0||nuevo!==d.n),'No puedo distinguir el cambio con esta precisión.')
 return {k,v:nuevo+' '+d.simbolo,operacion:'Partí de '+d.literal+(signo>0?' y sumé ':' y resté ')+cifra(incremento)+' '+d.simbolo+'. '}
}

// Una conjetura del usuario modifica una sola entrada del cálculo en memoria.
// No altera la fuente. Cada pregunta parte de los valores originales leídos.
export function supuesto61(base,pregunta){
 exigir(base?.datos?.length===2,'Primero calcula algo con las medidas observadas.')
 const q=normal59(pregunta)
 const valores=extraer(base.datos.join('. '))
 const factor=/\b(?:doble|duplico|duplicas|duplicamos|duplica|duplicara|duplicase|duplicaran|doblo|dos veces)\b/.test(q)?2:
  /\b(?:triplico|triplica|triple|triplicara|tres veces)\b/.test(q)?3:/\bmitad\b/.test(q)?.5:null
 const ks=Object.keys(etiquetas).filter(k=>new RegExp('\\b(?:'+etiquetas[k]+')\\b').test(q))
 if(!ks.length&&/\b(?:tardo|tardas|tarda|tardamos|tardara|demoro|demora|demoramos|dura|duro|dure|durara)\b/.test(q))ks.push('tiempo')
 exigir(base.onda||!/\bonda\b/.test(q),'La cuenta original no describe una onda.')
 const relativo=variacionRelativa(pregunta,ks,valores)
 exigir(relativo||ks.length<=1&&!/\b(?:no|excepto|sin|menos|mas|sumo|resto|doblo y|aumento en|disminuye en)\b/.test(q),'Cambia una sola magnitud con un valor y unidad o con un factor.')
 let k,v
 if(relativo){k=relativo.k;v=relativo.v}
 else if(factor!==null){
   exigir(ks.length===1&&!/\d/.test(q)&&!/\b(?:y|o) (?:el |la |al )?(?:doble|mitad|triple)\b/.test(q),'Indica una sola cantidad a modificar.')
   k=ks[0]
   const d=valores.get(k)
   exigir(d,'Esa magnitud no era una entrada de la última cuenta.')
   v=cifra(d.n*factor)+' '+d.simbolo
 }else{
   validarEscalas(pregunta)
   const anterior=pregunta.match(/\b(?:en vez de|en lugar de|en sustituci[oó]n de)\s+([+-]?\d+(?:[.,]\d+)?)\s*([\p{L}²³\d/^]*)[.?! ]*$/iu)
   const remplazos=extraer(anterior?pregunta.slice(0,anterior.index):pregunta,1)
   exigir(remplazos.size===1,'Solo sustituyo un valor por pregunta.')
   const [dato]=remplazos.values()
   k=dato.k;v=dato.literal
   if(anterior){
     const previo=valores.get(k)
     const original=Number(anterior[1].replace(',','.'))
     const u=anterior[2]?unidades.get(estandar(anterior[2])):previo
     exigir(previo&&u?.k===k&&coincide(original*u.escala,previo.v),'El dato que quieres sustituir no coincide con la lectura original. Aclara la corrección.')
   }
   exigir(valores.has(k)&&(!ks.length||k===ks[0]),'La unidad propuesta no corresponde a la magnitud que quieres cambiar.')
 }
 const anterior=valores.get(k).literal
 const datos=[...valores.values()].map(z=>z.k===k?v:z.literal)
 const nuevo=repetir(base,datos,base.unidad)
 const resumen=(relativo?.operacion||'')+'Si sustituyera '+anterior+' por '+v+' y mantuviera el otro dato, el resultado sería '+nuevo.resultado+' '+nuevo.unidad+'. '+nuevo.prueba+' En la lectura original sigue siendo '+base.resultado+' '+base.unidad+'.'
 const direccion=nuevo.resultado>base.resultado?'subió':nuevo.resultado<base.resultado?'bajó':'se mantuvo'
 const otra=[...valores.values()].find(z=>z.k!==k)
 const cambio='En el supuesto cambié solo '+rotuloEntrada(base,valores.get(k))+' de '+anterior+' a '+v+'. Mantuve '+rotuloEntrada(base,otra)+' en '+otra.literal+'. '
 const inv=base.resultado!==0&&nuevo.resultado!==0&&valores.get(k).v!==0&&coincide(base.resultado*valores.get(k).v,nuevo.resultado*extraer(v,1).get(k).v)
 const pista=inv&&base.resultado!==nuevo.resultado?' En este caso la relación es inversa. Al cambiar '+rotuloEntrada(base,valores.get(k))+' por un factor, el resultado se divide por ese factor.':''
 const motivo=cambio+'Con '+base.metodo+', el resultado '+direccion+' de '+base.resultado+' a '+nuevo.resultado+' '+base.unidad+'.'+pista+' El original sigue intacto.'
 return {...nuevo,resumen,motivo}
}
