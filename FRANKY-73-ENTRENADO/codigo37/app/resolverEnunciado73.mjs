// La lectura y el ajuste comparten la misma segmentación. El texto del
// usuario nunca se ejecuta ni se incorpora al modelo durante la consulta.
import {readFileSync} from 'node:fs'
import {calcular73} from './cursoEntrenado73.mjs'

const plano=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('−','-')
const unidades={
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
const nombres=new Map(Object.entries(unidades).flatMap(([k,v])=>v.split('|').map(p=>[p,k])))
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
 const tokens=s.match(/m\/s(?:²|\^?2)?|km\/h|g\/mol|[+-]?\d+|[a-zω]+|[¿?,.;:!²³/]/g)??[]
 const datos=[]
 for(const [i,t] of tokens.entries())if(entero.test(t)){
  let unidad='',fin=i
  for(let n=4;n>0;n--){
   if(i+n>=tokens.length)continue
   const u=tokens.slice(i+1,i+n+1).join(' ')
   if(u==='a'&&entero.test(tokens[i+2]??''))continue
   if(nombres.has(u)){unidad=nombres.get(u);fin=i+n;break}
  }
  if(!unidad&&['p','n','e'].includes(nombres.get(tokens[i-1])))unidad=nombres.get(tokens[i-1])
  const rasgos=[]
  for(const paso of [-1,1]){
   let distancia=0
   for(let j=i+paso;j>=0&&j<tokens.length&&Math.abs(j-i)<=6;j+=paso){
    const w=tokens[j]
    if(entero.test(w)||['y','e',',',';','?','¿','.','!'].includes(w))break
    if((j>i&&j<=fin)||!nombre(w))continue
    if(++distancia>3)break
    rasgos.push([paso<0?'-'+w:'+'+w,1/distancia])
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
 const palabras=foco.filter(nombre)
 const claves=[...new Set(palabras.flatMap((w,i)=>i?[w,palabras[i-1]+' '+w]:[w]))]
 return {datos,claves,tokens}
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
export function problema73(texto){
 if(typeof texto!=='string'||!texto.trim()||texto.length>1200)return abstener('Escribe un solo problema breve con cantidades enteras y sus unidades.')
 const s=plano(texto)
 if(/\d[.,]\d|\d\s*[/+−*-]\s*\d|[+-]\s+\d|\d\s*(?:e[+-]?\d|%|[<>])|[≈~<>±]|\d\s+\d|\d\s*(?:[cmk]?m|mm)[²³]|\d\s*(?:metros|centimetros) (?:cuadrados|cubicos)/u.test(s))
  return abstener('Usa datos enteros sin fracciones, intervalos ni separadores de miles.')
 if(/\b(?:no|ni|o|quizas|aproximadamente|aprox|casi|unos|unas|excepto|menos|negativo|negativa|variable|variables|acelera|desacelera|frena|perpendicular|doble|mitad|triple)\b/.test(s)||(s.match(/\?/g)?.length??0)>1)
  return abstener('Necesito una sola pregunta y datos exactos sin alternativas ni negaciones.')
 const {datos,claves,tokens}=leerEnunciado73(texto)
 if(tokens.includes('²')||tokens.includes('³'))return abstener('Comprueba las dimensiones de los datos.')
 const evidencia={datos:datos.map(({valor,unidad})=>({valor,unidad}))}
 if(datos.length<2||datos.length>3||datos.some(d=>!Number.isSafeInteger(d.valor)||Math.abs(d.valor)>1e6))
  return abstener('Se necesitan dos o tres cantidades enteras de magnitud hasta un millón.',evidencia)
 const {temas,vocabulario,version,exclusiones}=modelo()
 if(tokens.some(w=>exclusiones.includes(w)))return abstener('La pregunta contiene una magnitud o forma fuera de los modelos disponibles.',evidencia)
 evidencia.modelo=version
 const candidatos=[]
 for(const [tema,t] of Object.entries(temas)){
  const indicios=claves.filter(k=>Object.hasOwn(vocabulario,k)&&Object.hasOwn(vocabulario[k],tema))
  const pesos=indicios.map(k=>vocabulario[k][tema]).sort((a,b)=>b-a)
  if(!pesos.length||pesos[0]<.42||!indicios.some(k=>!t.contexto.includes(k)))continue
  const apoyo=pesos[0]+.3*(pesos[1]??0)+.1*(pesos[2]??0)
  const asignacion=proponer(t,datos)
  candidatos.push({tema,indicios,apoyo:redondear(apoyo),asignacion})
 }
 candidatos.sort((a,b)=>b.apoyo-a.apoyo)
 evidencia.candidatos=candidatos.slice(0,4).map(({tema,indicios,apoyo,asignacion})=>({tema,indicios,apoyo,compatible:!!asignacion}))
 const posibles=candidatos.filter(x=>x.asignacion)
 if(!posibles.length)return abstener('Indica qué deseas calcular, los datos de cada magnitud y sus unidades. No puedo asignarlos con seguridad.',evidencia)
 const {tema,apoyo,asignacion}=posibles[0],t=temas[tema]
 if(apoyo+.12<candidatos[0].apoyo||posibles[1]?.apoyo>=apoyo-.22)
  return abstener('Hay varias interpretaciones. Precisa una sola magnitud a calcular.',evidencia)
 const distintos=posibles.some((c,i)=>i&&c.indicios.some(k=>vocabulario[k][c.tema]>.83&&!k.includes(' ')&&!Object.hasOwn(vocabulario[k],tema)))
 if(distintos)return abstener('Señala una sola incógnita.',evidencia)
 if(t.unidades.includes('lado')&&!asignacion.some(a=>a.indicios.length)&&!tokens.some(k=>t.contexto.includes(k)&&vocabulario[k][tema]>.50))
  return abstener('Identifica la figura y las dimensiones de sus lados.',evidencia,tema)
 const solicitadas=tokens.filter((k,i)=>nombres.has(k)&&lados.has(nombres.get(k))&&!entero.test(tokens[i-1]??'')).map(k=>nombres.get(k))
 if(solicitadas.some(k=>k!==(t.unidades.includes('lado')?datos[0].unidad:'m'))||tokens.includes('/'))
  return abstener('Revisa las unidades. No convierto medidas entre escalas.',evidencia,tema)
 const entradas=Object.fromEntries(asignacion.map(a=>[a.entrada,a.valor]))
 evidencia.asignacion=asignacion
 let r
 try{r=calcular73(tema,entradas)}catch(error){return abstener(error.message,evidencia,tema)}
 evidencia.curso=r.evidencia
 if(r.valor===null)return abstener('El curso no obtuvo un resultado único dentro de su rango.',evidencia,tema)
 const unidad=t.unidades.includes('lado')&&datos[0].unidad?r.evidencia.unidad.replace('u',datos[0].unidad):r.evidencia.unidad
 return {estado:r.estado,valor:r.valor,tema,unidad,supuestos:[t.supuesto],entradas,evidencia,confianza:r.confianza,
  frase:'Hipótesis para '+tema+' → '+r.valor+' '+unidad+'. '+t.supuesto}
}
