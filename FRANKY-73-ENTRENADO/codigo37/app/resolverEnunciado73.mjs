import {porMagnitudes73} from './invertirMagnitudes73.mjs'
// La lectura y el ajuste comparten la misma segmentación. El texto del
// usuario nunca se ejecuta ni se incorpora al modelo durante la consulta.
import {readFileSync} from 'node:fs'
import {calcular73} from './cursoEntrenado73.mjs'

const plano=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('−','-')
const unidades={
 'N·s':'n·s|newton segundo|newton segundos|newtons segundo|newtons segundos',
 'kg·m/s':'kg·m/s|kilogramos metro por segundo',
 C:'c|culombio|culombios|coulomb|coulombs',
 'Wh':'wh|vatios hora','kWh':'kwh|kilovatios hora','mA':'ma|miliamperios','mV':'mv|milivoltios',
 'm/s²':'m/s²|m/s^2|m/s2|metros por segundo cuadrado|metro por segundo cuadrado',
 'm/s':'m/s|metros por segundo|metro por segundo',
 'km/h':'km/h|kilometros por hora|kilometro por hora',
 'g/mol':'g/mol|gramos por mol|gramo por mol',
 kg:'kg|kilogramos|kilogramo|kilos|kilo',g:'g|gramos|gramo',
 m:'m|metros|metro',mm:'mm|milimetros|milimetro',cm:'cm|centimetros|centimetro',
 km:'km|kilometros|kilometro',dm:'dm|decimetros|decimetro',
 s:'s|seg|segundos|segundo',ms:'ms|milisegundos|milisegundo',min:'min|minuto|minutos',h:'h|hora|horas',
 N:'n|newton|newtons',A:'a|amperio|amperios',W:'w|vatio|vatios|watt|watts',Ω:'ω|ohmio|ohmios|ohm|ohms',
 J:'j|julio|julios|joule|joules',mol:'mol|moles',moléculas:'molecula|moleculas',átomos:'atomo|atomos',
 p:'proton|protones',n:'neutron|neutrones',e:'electron|electrones',bytes:'bytes|byte',
 V:'v|voltio|voltios',kW:'kw|kilovatios',kJ:'kj|kilojulios',litro:'l|litros|litro',otros:'pulgadas|pies|yardas|millas|libras|grados|mb|kb|gb|toneladas|decimas|dias|dia|semanas'
}
for(const [u,plural] of Object.entries({m:'metros',mm:'milimetros',cm:'centimetros',km:'kilometros',dm:'decimetros'})){
 unidades[u+'²']=u+'²|'+plural+' cuadrados'
 unidades[u+'³']=u+'³|'+plural+' cubicos'
}
const nombres=new Map(Object.entries(unidades).flatMap(([k,v])=>v.split('|').map(p=>[p,k])))
function unidadEn(tokens,inicio){
 for(let n=Math.min(4,tokens.length-inicio);n>0;n--){
  const u=tokens.slice(inicio,inicio+n).join(' ')
  if(u==='a'&&entero.test(tokens[inicio+1]??''))continue
  if(nombres.has(u))return {unidad:nombres.get(u),fin:inicio+n-1}
 }
 return {unidad:'',fin:inicio-1}
}
const lados=new Set(['m','mm','cm','dm','km'])
const vacias=new Set(('el los la las un una unos unas de del al en por para que con se si lo le su a y e o hay es son '+
 'cual cuales cual seria cuanto cuanta cuantos cuantas dime indica halla calcula calcular quiero saber necesito determina '+
 'obten averigua encuentra dame me puedes tiene tienen tiene sera ser este esta estos estas ese eso como vale mide tendra '+
 'debe habra hacer nos mi era resulta del al cuando entonces durante tras cada ya').split(' '))
const entero=/^[+-]?\d+$/
const nombre=t=>/^[a-zω]+$/.test(t)&&!vacias.has(t)
// Una coma entre cifras tiene interpretación decimal en español.
// Conservamos los signos y la posición en la secuencia de datos.
export function leerEnunciado73(texto){
 const s=plano(texto).replace(/\s*\/\s*/g,'/').replace(/\s*\^\s*/g,'^')
 const normal=s.replace(/(kg|n)\s*(?:[·*⋅.]|\s)\s*(?=m\/s|s\b)/g,'$1·')
  .replace(/\b([cdmk]?m)\^?([23])\b/g,(_,u,n)=>u+(n==='2'?'²':'³'))
 const tokens=normal.match(/kg·m\/s|n·s|[cdmk]?m[²³]|m\/s(?:²|\^?2)?|km\/h|g\/mol|[+-]?\d+|[a-zω]+|[¿?,.;:!²³/]/g)??[]
 const datos=[]
 for(const [i,t] of tokens.entries())if(entero.test(t)){
  let {unidad,fin}=unidadEn(tokens,i+1)
  if(!unidad&&['p','n','e'].includes(nombres.get(tokens[i-1])))unidad=nombres.get(tokens[i-1])
  const rasgos=[]
  // Los determinantes relacionales no son palabras vacías aquí.
  if(tokens[i-1]==='de'&&nombre(tokens[i-2]))rasgos.push(['-'+tokens[i-2]+'_de',1])
  if(tokens[fin+1]==='cada')rasgos.push(['+cada',1])
  for(const paso of [-1,1]){
   let distancia=0
   for(let j=i+paso;j>=0&&j<tokens.length&&Math.abs(j-i)<=6;j+=paso){
    const w=tokens[j]
    if(entero.test(w)||['y','e',',',';','?','¿','.','!'].includes(w))break
    if((j>i&&j<=fin)||!nombre(w))continue
    if(++distancia>3)break
    rasgos.push([paso<0?'-'+w:'+'+w,1/distancia])
    if(paso<0&&w==='entre')break
   }
  }
  datos.push({valor:Number(t),unidad,rasgos,i,fin})
 }
 const inicio=tokens.findIndex(t=>['¿','cuanto','cuantos','cuanta','cuantas','cual','cuales','donde','calcula','halla','determina'].includes(t))
 const interrogacion=tokens.lastIndexOf('¿')
 const desde=interrogacion>=0?interrogacion:inicio
 const consulta=desde<0?tokens:tokens.slice(desde)
 // Si la pregunta viene aparte, los sustantivos de las premisas no son la incógnita.
 const foco=desde>0&&!consulta.some(t=>entero.test(t))?consulta:tokens
 const solicitadas=[]
 const marcadas=new Set(datos.flatMap(d=>Array.from({length:d.fin-d.i},(_,j)=>d.i+j+1)))
 for(let i=0;i<tokens.length;i++){
  if(marcadas.has(i))continue
  const {unidad,fin}=unidadEn(tokens,i)
  if(!unidad||['p','n','e','moléculas','átomos'].includes(unidad))continue
  const explicita=['en','cuantos','cuantas','expresado','expresada'].includes(tokens[i-1])
  if(explicita||/[²³]/.test(unidad))solicitadas.push(unidad)
  i=fin
 }
 const palabras=foco.filter(nombre)
 const claves=[...new Set(palabras.flatMap((w,i)=>i?[w,palabras[i-1]+' '+w]:[w]))]
 return {datos,claves,tokens,foco,solicitadas:[...new Set(solicitadas)]}
}

let cache
const modelo=()=>cache??=JSON.parse(readFileSync(new URL('./datos/enunciados73.json',import.meta.url),'utf8'))
const redondear=n=>Number(n.toFixed(3))
function opciones(xs){
 if(!xs.length)return [[]]
 return xs.flatMap(x=>opciones(xs.filter(y=>y!==x)).map(resto=>[x,...resto]))
}
function admisible(c,dato){
 if(c==='lado')return !dato.unidad||lados.has(dato.unidad)
 if(!c)return !dato.unidad
 return c===dato.unidad
}
function proponer(t,datos){
 if(t.entradas.length!==datos.length)return null
 const medidas=datos.filter(d=>lados.has(d.unidad))
 if(t.unidades.includes('lado')&&new Set(datos.map(d=>d.unidad)).size>1)return null
 const intercambiables=new Set(t.intercambiables)
 const afinidad=datos.map(d=>t.indicios.map(pesos=>d.rasgos.reduce((s,[k,v])=>s+(pesos[k]??0)*v,0)))
 const soluciones=[]
 for(const orden of opciones(datos.map((_,i)=>i))){
  const asignacion=[]
  let total=0
  for(const [j,i] of orden.entries()){
   const d=datos[i],u=t.unidades[j]
   if(!admisible(u,d))break
   const rivales=t.unidades.map((_,k)=>k).filter(k=>k!==j&&admisible(t.unidades[k],d)&&!(intercambiables.has(j)&&intercambiables.has(k)))
   const apoyo=afinidad[i][j]
   const otro=Math.max(0,...rivales.map(k=>afinidad[i][k]))
   if(rivales.length&&apoyo-otro<0.18)break
   const indicios=d.rasgos.filter(([k])=>t.indicios[j][k]>0).map(([k])=>k.slice(1))
   asignacion.push({entrada:t.entradas[j],dato:i+1,valor:d.valor,unidad:d.unidad,indicios,apoyo:redondear(apoyo)})
   total+=apoyo
  }
  if(asignacion.length===datos.length)soluciones.push({asignacion,total})
 }
 soluciones.sort((a,b)=>b.total-a.total)
 if(!soluciones.length)return null
 const mejor=soluciones[0]
 if(t.unidades.includes('lado')){
  if(!medidas.length&&mejor.asignacion.some(a=>!a.indicios.length))return null
  // Dos etiquetas inequívocas para la misma dimensión no aportan dos lados.
  const fuertes=afinidad.map(f=>f.filter(x=>x>=.45).length===1?f.indexOf(Math.max(...f)):-1).filter(i=>i>=0)
  if(new Set(fuertes).size!==fuertes.length)return null
 }
 return mejor.asignacion
}
function abstener(motivo,evidencia={},tema=null){
 return {estado:'desconocido',valor:null,confianza:0,tema,unidad:null,supuestos:[],entradas:null,frase:motivo,evidencia}
}
// Solo fórmulas planas. Se leen los símbolos con distinción de caja.
// Los subíndices expanden la notación de una molécula, sin inferir enlaces.
const elementos={
 H:'hidrogeno',He:'helio',Li:'litio',Be:'berilio',B:'boro',C:'carbono',N:'nitrogeno',O:'oxigeno',F:'fluor',Ne:'neon',
 Na:'sodio',Mg:'magnesio',Al:'aluminio',Si:'silicio',P:'fosforo',S:'azufre',Cl:'cloro',Ar:'argon',K:'potasio',Ca:'calcio',
 Fe:'hierro',Cu:'cobre',Zn:'zinc',Br:'bromo',Ag:'plata',I:'yodo',Au:'oro',Hg:'mercurio',Pb:'plomo'
}
function composicion(texto){
 const fuente=texto.replace(/[₀-₉]/g,x=>String('₀₁₂₃₄₅₆₇₈₉'.indexOf(x)))
 if(/[()[\]{}·⋅^=+⁺⁻-]/u.test(fuente)||/\b(?:mezcla|solucion|reaccion|entre|iones|hidrato)\b/.test(plano(fuente)))return null
 const formulas=fuente.match(/(?<![\p{L}0-9])(?:[A-Z][a-z]?\d*)+(?![\p{L}0-9])/gu)?.filter(w=>/[0-9]|.[A-Z]/.test(w))??[]
 if(formulas.length!==1)return null
 const [formula]=formulas,atomos=[],vistos=new Set()
 for(const [,simbolo,n] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)){
  if(!Object.hasOwn(elementos,simbolo)||vistos.has(simbolo)||n.startsWith('0')||n.length>3)return null
  vistos.add(simbolo)
  atomos.push(...Array(Number(n||1)).fill(simbolo))
 }
 const peticion=plano(fuente).match(/\batomos? de(?:l elemento)? ([a-z]+)/)?.[1]
 const simbolo=Object.keys(elementos).find(k=>elementos[k]===peticion||k.toLowerCase()===peticion)
 if(peticion&&!simbolo||simbolo&&!vistos.has(simbolo))return null
 if(!peticion&&!/\b(?:total|todos|cada|cuantos atomos)\b/.test(plano(fuente)))return null
 const cantidad=simbolo?atomos.filter(x=>x===simbolo).length:atomos.length
 return {formula,simbolo:simbolo??'todos',cantidad,lectura:plano(fuente.replace(formula,' '))+'; '+cantidad+' átomos por molécula'}
}
export function problema73(texto){
 const respuesta=leerProblema73(texto)
 if(respuesta.valor!==null||process.env.FRANKY_SIN_DIMENSIONES==='1')return respuesta
 return porMagnitudes73(texto)??respuesta
}
function leerProblema73(texto){
 if(typeof texto!=='string'||!texto.trim()||texto.length>1200)return abstener('Escribe un solo problema breve con cantidades enteras y sus unidades.')
 const s=plano(texto)
 // Una negación de cambios adicionales no niega las cantidades afirmadas.
 let lectura=s.replace(/\bno (?:hay|hubo|se producen|se produjeron|ocurrieron) (?:otros|mas|nuevos) (?:cambios|movimientos|sucesos)\b/g,'')
   .replace(/\bsin (?:una |la )?(cabecera|encabezado)\b/g,'$1 de 0 bytes')
   .replace(/\bni (?:relleno|extras|sobrecoste|metadatos)\b/g,'')
 let formula
 if(/\bmoleculas?\b/.test(s)&&/\batomos?\b/.test(s)&&/[A-Za-z][0-9₀-₉]|\b[A-Z][a-z]?[A-Z]/.test(texto)){
  formula=composicion(texto)
  if(!formula)return abstener('Necesito una fórmula molecular simple y un solo tipo de recuento.')
  lectura=formula.lectura
 }
 if(/\d[.,]\d|\d\s*[/+−*-]\s*\d|[+-]\s+\d|\d\s*(?:e[+-]?\d|%|[<>])|[≈~<>±]|\d\s+\d|\d\s*(?:[cmk]?m|mm)[²³]|\d\s*(?:metros|centimetros) (?:cuadrados|cubicos)/u.test(s))
  return abstener('Usa datos enteros sin fracciones, intervalos ni separadores de miles.')
 if(/\b(?:no|ni|o|quizas|aproximadamente|aprox|casi|unos|unas|excepto|menos|negativo|negativa|variable|variables|acelera|desacelera|frena|perpendicular|doble|mitad|triple)\b/.test(lectura)||(s.match(/\?/g)?.length??0)>1)
  return abstener('Necesito una sola pregunta y datos exactos sin alternativas ni negaciones.')
 const {datos,claves,tokens,solicitadas,foco}=leerEnunciado73(lectura)
 if(tokens.includes('²')||tokens.includes('³'))return abstener('Comprueba las dimensiones de los datos.')
 const evidencia={datos:datos.map(({valor,unidad})=>({valor,unidad})),solicitadas}
 const supuestos=[]
 if(formula){
  const {formula:nombre,simbolo,cantidad}=formula
  evidencia.composicion={formula:nombre,simbolo,cantidad}
  supuestos.push('Lectura de '+nombre+' · '+cantidad+' átomos por molécula ('+simbolo+').')
 }
 if(lectura!==s&&lectura.includes('0 bytes'))supuestos.push('La ausencia expresa de cabecera se representa con cero bytes.')
 // Las aristas de un cubo y los lados de un cuadrado son iguales.
 if(datos.length===1&&lados.has(datos[0].unidad)&&/\b(cuadrado|cubo)\b/.test(s)&&!/\b(radio|altura|segundo cuadrado)\b/.test(s)&&!/\b(perimetro|area|volumen) (?:de )?\d/.test(s)){
  const n=tokens.includes('cubo')?3:2
  while(datos.length<n)datos.push({...datos[0],rasgos:[]})
  supuestos.push('Se ha repetido la medida indicada para todos los lados iguales.')
  claves.push(n===3?'prisma':'rectangulo')
  if(n===2&&solicitadas[0]===datos[0].unidad&&tokens.some(w=>['cercar','bordear','rodear','vallar','alrededor','contorno','borde'].includes(w)))claves.push('perimetro')
 }
 if(datos.length<2||datos.length>3||datos.some(d=>!Number.isSafeInteger(d.valor)||Math.abs(d.valor)>1e6))
  return abstener('Se necesitan dos o tres cantidades enteras de magnitud hasta un millón.',evidencia)
 const {temas,vocabulario,version,exclusiones}=modelo()
 if(tokens.some(w=>exclusiones.includes(w)))return abstener('La pregunta contiene una magnitud o forma fuera de los modelos disponibles.',evidencia)
 evidencia.modelo=version
 const candidatos=[]
 if(tokens.includes('/')||solicitadas.length>1)return abstener('Asegura una sola unidad de salida reconocida.',evidencia)
 if(foco.some(w=>['velocidad','rapidez','aceleracion','resistencia','potencia','intensidad','duracion'].includes(w))&&!foco.some(w=>entero.test(w))&&!solicitadas.length&&!foco.includes('paralelo')&&!foco.includes('total'))
  return abstener('La magnitud que preguntas no es una salida directa compatible.',evidencia)
 for(const [tema,t] of Object.entries(temas)){
  const indicios=claves.filter(k=>Object.hasOwn(vocabulario,k)&&Object.hasOwn(vocabulario[k],tema))
  const esperada=t.unidades.includes('lado')?t.unidad.replace('u',datos[0].unidad||'u'):t.unidad
  if(solicitadas.length&&solicitadas[0]!==esperada)continue
  const pesos=indicios.map(k=>vocabulario[k][tema]).sort((a,b)=>b-a)
  const preguntaDirecta=foco.some(w=>w==='cuantos'||w==='cuantas')&&foco.every(w=>!entero.test(w))
  if(!pesos.length||pesos[0]<.39||(!preguntaDirecta&&!indicios.some(k=>!t.contexto.includes(k))))continue
  const apoyo=pesos[0]+.3*(pesos[1]??0)+.1*(pesos[2]??0)
  const asignacion=proponer(t,datos)
  candidatos.push({tema,indicios,apoyo:redondear(apoyo),asignacion})
 }
 candidatos.sort((a,b)=>b.apoyo-a.apoyo)
 evidencia.candidatos=candidatos.slice(0,4).map(({tema,indicios,apoyo,asignacion})=>({tema,indicios,apoyo,compatible:!!asignacion}))
 const posibles=candidatos.filter(x=>x.asignacion)
 if(!posibles.length)return abstener('Indica qué deseas calcular, los datos de cada magnitud y sus unidades. No puedo asignarlos con seguridad.',evidencia)
 const {tema,apoyo,asignacion}=posibles[0],t=temas[tema]
 // Un par de palabras compartidas no prevalece sobre dimensiones
 // incompatibles. Un indicio exclusivo de otra magnitud sí bloquea.
 const incompatible=candidatos[0].indicios.some(k=>!k.includes(' ')&&!Object.hasOwn(vocabulario[k],tema))
 if((incompatible&&apoyo+.12<candidatos[0].apoyo)||posibles[1]?.apoyo>=apoyo-.22)
  return abstener('Hay varias interpretaciones. Precisa una sola magnitud a calcular.',evidencia)
 const distintos=posibles.some((c,i)=>i&&c.indicios.some(k=>vocabulario[k][c.tema]>.83&&!k.includes(' ')&&!Object.hasOwn(vocabulario[k],tema)))
 if(distintos)return abstener('Señala una sola incógnita.',evidencia)
 if(!supuestos.length&&t.unidades.includes('lado')&&!asignacion.some(a=>a.indicios.length)&&!tokens.some(k=>t.contexto.includes(k)&&vocabulario[k][tema]>.50))
  return abstener('Identifica la figura y las dimensiones de sus lados.',evidencia,tema)
 const entradas=Object.fromEntries(asignacion.map(a=>[a.entrada,a.valor]))
 evidencia.asignacion=asignacion
 let r
 try{r=calcular73(tema,entradas)}catch(error){return abstener(error.message,evidencia,tema)}
 evidencia.curso=r.evidencia
 if(r.valor===null)return abstener('El curso no obtuvo un resultado único dentro de su rango.',evidencia,tema)
 let unidad=t.unidades.includes('lado')&&datos[0].unidad?r.evidencia.unidad.replace('u',datos[0].unidad):r.evidencia.unidad
 if(unidad==='individuos'||unidad==='unidades'){
  const primera=datos[asignacion[0].dato-1]
  const objeto=tokens[primera.fin+1]
  if(nombre(objeto)&&objeto.endsWith('s')&&(foco.includes(objeto))&&!['iniciales','finales','otros','comunes','individuos'].includes(objeto))
   unidad=texto.toLowerCase().match(/[\p{L}]+/gu)?.find(w=>plano(w)===objeto)??objeto
 }
 return {estado:r.estado,valor:r.valor,tema,unidad,supuestos:[t.supuesto,...supuestos],entradas,evidencia,confianza:r.confianza,
  frase:'Hipótesis para '+tema+' → '+r.valor+' '+unidad+'. '+[t.supuesto,...supuestos].join(' ')}
}
