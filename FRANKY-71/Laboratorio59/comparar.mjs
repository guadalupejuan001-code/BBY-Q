// node Laboratorio59/comparar.mjs [semilla=1234] [ruta-a-reverse.mjs]
// Para cada versión, usar la misma semilla y comparar sha256Casos.
// El proceso evaluado recibe únicamente los turnos de un caso en un hogar nuevo.
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {generar59} from './variaciones.mjs'

const sha=b=>createHash('sha256').update(b).digest('hex')
const normal=s=>s.normalize('NFC').replace(/[−–]/gu,'-').replace(/[\u00a0\u2009\u202f]/gu,' ')
 .replace(/\*\*|__|`/gu,'').replace(/\ba\.\s?l\./giu,'años luz').replace(/[ \t]+/gu,' ').trim()
const plano=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
const frases=s=>normal(s).split(/(?:\r?\n|;|(?<=[.?!])\s)+/u).map(t=>t.trim()).filter(Boolean)

// Las expresiones más largas van primero. No se admite, p. ej., la unidad
// de un numerador aislado cuando se ha contestado con una razón.
const unidades=[
 ['ind/km²',/(?:ind\.?|individuos?|ejemplares?|animales?|habitantes?|[a-z]+)\s*(?:\/| por )\s*(?:km\s*(?:²|\^?2)|kilometros? cuadrados?)/u],
 ['m/s²',/(?:m\s*\/\s*s\s*(?:²|\^?2|\/\s*s)|m\s*[·⋅]?\s*s(?:⁻²|\^?-2)|metros? por segundo(?:s)? (?:al cuadrado|cuadrados?))/u],
 ['m/s',/(?:m\s*\/\s*s|m\s*[·⋅]?\s*s(?:⁻¹|\^?-1)|metros? por segundo(?:s)?)/u],
 ['km/h',/(?:km\s*\/\s*h|kilometros? por hora)/u],
 ['km/s',/(?:km\s*\/\s*s|kilometros? por segundo(?:s)?)/u],
 ['g/mol',/(?:g\s*\/\s*mol|gramos? por mol)/u],
 ['km²',/(?:km\s*(?:²|\^?2)|kilometros? cuadrados?)/u],
 ['cm²',/(?:cm\s*(?:²|\^?2)|centimetros? cuadrados?)/u],
 ['m²',/(?:m\s*(?:²|\^?2)|metros? cuadrados?)/u],
 ['°C',/(?:[°º]\s*c(?:elsius)?|grados? (?:celsius|centigrados?))/u],
 ['a.l.',/(?:anos?[ -](?:de )?luz|ly)/u],
 ['N',/(?:newtons?|n)/u],['J',/(?:julios?|joules?|j)/u],['V',/(?:voltios?|volts?|v)/u],
 ['Ω',/(?:ohmios?|ohms?|ω)/u],['A',/(?:amperios?|amperes?)/u],['Hz',/(?:hercios?|hertz|hz)/u],
 ['€',/(?:euros?|eur|€)/u],['mol',/(?:moles|mol)/u],['g',/(?:gramos?|g)/u],['s',/(?:segundos?|seg|s)/u],
 ['cm',/(?:centimetros?|cm)/u],['mm',/(?:milimetros?|mm)/u],['km',/(?:kilometros?|km)/u],
 ['m',/(?:metros?|m)/u],['kg',/(?:kilogramos?|kilos?|kg)/u],['%',/(?:%|por ciento)/u],
 ['h',/(?:horas?|h)/u],['min',/(?:minutos?|min)/u],['K',/(?:kelvins?|k)/u]
].map(([simbolo,r])=>[simbolo,new RegExp('^(?:'+r.source+')(?![\\p{L}\\p{N}^/⁻]|\\s*[/·]\\s*[a-z])','u')])
function unidadDe(s){
 const sufijo=s.trimStart()
 if(/^A(?![\p{L}\p{N}/])/u.test(sufijo))return ['A',1]
 const t=plano(sufijo)
 for(const [simbolo,r] of unidades){
  const m=r.exec(t)
  if(m)return [simbolo,m[0].length]
 }
 const otra=t.match(/^(?:[a-z]{1,5}\s*\/\s*[a-z]{1,5}[²³]?|[a-z]{1,4}[²³]|[°º]\s*[a-z]|[a-z]?(?:pa|cal|kj|kw|mg|mmol|ma|mv|khz|wh|watts?|litros?))(?![a-z])/u)
 return otra?[otra[0],otra[0].length]:['',0]
}
const numero=/(?<![\p{L}\p{N}^.,)\]])[+-]?(?:\d{1,3}(?: \d{3})+(?:[.,]\d+)?|\d{1,3}(?:\.\d{3}){2,}(?:,\d+)?|\d{1,3}(?:,\d{3}){2,}(?:\.\d+)?|\d+(?:[.,]\d+)?)(?:[eE][+-]?\d+|\s*[×*]\s*10\s*\^\s*[+-]?\d+)?(?![\p{N}^]|[.,]\d)/gu
function cantidades(texto){
 const valores=[]
 for(const m of texto.matchAll(numero)){
  const cifra=m[0].replaceAll(' ','').replace(/[×*]10\^/u,'e')
  const valor=Number(cifra.replace(/([.,])(?=\d{3}\1\d{3})/gu,'').replace(/^(\d{4,})[.,](\d{3})(?=$|[.,])/u,'$1$2').replace(',','.'))
  if(!Number.isFinite(valor))continue
  const fin=texto.slice(m.index+m[0].length).trimStart()
  const [unidad,longitud]=unidadDe(fin)
  valores.push({valor,unidad,antes:texto.slice(0,m.index).trimEnd(),despues:fin.slice(longitud).trimStart(),
    ambigua:/^[+-]?[1-9]\d{0,2}[.,]\d{3}$/u.test(cifra)})
 }
 return valores
}

// Ninguna función de extracción recibe la solución de referencia. Se evita
// seleccionar la cifra esperada entre los operandos de una cuenta incorrecta.
const auxiliar=/^(?:datos?|enunciado|pregunta|ejemplo|fuente|prueba|verificacion|compruebo|comprobacion|sustituy[eo]|sustitucion|parti de|use |calculo intermedio|paso \d|recuerda |necesito |no (?:se|puedo|tengo|hay)\b|si )/u
const conclusion=/(?:\b(?:respuesta|resultado|solucion) final\b|\b(?:en conclusion|por (?:lo )?tanto|por (?:lo )?que|en definitiva)\b)/u
const explicita=/\b(?:respuesta|resultado|solucion|obtengo|obtenemos|equivale a|da como resultado)\b/u
const verbo=/\b(?:es|son|vale|hay|queda[n]?|resulta[n]?|corresponde[n]?|mide[n]?|da[n]?|sale[n]?|tiene[n]?|recorre[n]?|tarda[n]?|suma[n]?|subio|aumenta|representa[n]?|ahorra[s]?|se obtiene[n]?)\b/u
const iguales=(a,b)=>a.valor===b.valor&&a.unidad===b.unidad
function extraer(turnos,respuesta){
 let texto=normal(respuesta)
 const datos=[],candidatos=[],descartes=[]
 for(const turno of turnos){
  const entrada=normal(turno)
  datos.push(...cantidades(entrada))
  texto=texto.replaceAll(entrada,'')
  for(const parte of frases(entrada))if(parte.length>=8)texto=texto.replaceAll(parte,'')
 }
 for(const original of frases(texto)){
  if(/[¿?]/u.test(original))continue
  const frase=original.split(/,?\s+(?:porque|ya que|pues |donde |puesto que|al (?:multiplicar|dividir|sumar|restar) )/iu)[0]
  const opciones=cantidades(frase)
  if(!opciones.length)continue
  const rechazar=motivo=>descartes.push({fragmento:original,motivo})
  const t=plano(frase)
  if(auxiliar.test(t)&&!conclusion.test(t)){rechazar('Dato, ejemplo o comprobación');continue}
  const elegibles=[]
  for(const a of opciones){
   const prefijo=plano(a.antes),cola=plano(a.despues)
   if(/^(?:[+*×÷/^-]|[x·]\s*\d|=|≈|→|por\s+\d)/u.test(cola))continue
   if(/(?:[+*×÷/^\-]|\d\s*[x·])$/u.test(prefijo))continue
   if(/^(?:\s*(?:o|a|y|u|hasta) [+-]?\d|\s*[,;]\s*[+-]?\d)/u.test(cola))continue
   if(/\b(?:no (?:es|son|da)|no seria|entre|de [0-9]+ a)$/u.test(prefijo))continue
   const igualdad=/(?:=|≈|→|⇒)$/u.test(prefijo)
   const directa=/^(?:[\s·:≈=→⇒]*|aproximadamente|alrededor de)$/u.test(prefijo)
   const titulo=/[·:]$/u.test(prefijo)
   const algebra=/(?:^|\s)[xyz]\s*=$/u.test(prefijo)
   let fuerza=conclusion.test(prefijo)?7:explicita.test(prefijo)?6:algebra?5:
    igualdad&&/[×+*/÷\-]/u.test(prefijo)?4:igualdad||directa||titulo?3:verbo.test(prefijo)?2:1
   if(fuerza===1&&!a.unidad&&!/\b(?:total|final|promedio|media)\b/u.test(t))continue
   if(opciones.length>1&&!igualdad&&fuerza<6&&!directa&&!titulo)continue
   if(datos.some(d=>iguales(d,a))&&fuerza<4&&!directa)continue
   elegibles.push({valor:a.valor,unidad:a.unidad,fragmento:original,fuerza,ambigua:a.ambigua})
  }
  if(!elegibles.length){rechazar('Operando, eco o dato sin conclusión');continue}
  if(opciones.length>1&&/\d[^=]*\s(?:o|u|hasta)\s+[+-]?\d/iu.test(t)){
   rechazar('Alternativas sin resolver');continue
  }
  candidatos.push(...elegibles)
 }
 const prioridad=Math.max(...candidatos.map(x=>x.fuerza))
 const finales=candidatos.filter(x=>x.fuerza===prioridad),lectura=finales.at(-1)??null
 const dudas=[]
 if(!lectura)dudas.push('No se aisló un resultado numérico concluyente.')
 else{
  if(finales.some(x=>!iguales(x,lectura)))dudas.push('Hay varias conclusiones incompatibles.')
  if(lectura.ambigua)dudas.push('Separador decimal o de millares ambiguo.')
 }
 return {lectura,dudas,candidatos,descartes}
}
function calificar(c){
 const r=extraer(c.turnos,c.respuestas.at(-1))
 const numeroCorrecto=r.lectura?.valor===c.valor,unidadCorrecta=r.lectura?.unidad===c.unidad
 let razon='El valor y la unidad coinciden.'
 if(r.dudas.length)razon=r.dudas.join(' ')
 else if(!numeroCorrecto)razon=unidadCorrecta?'Valor distinto.':'Valor y unidad distintos.'
 else if(!unidadCorrecta){
  razon=r.lectura.unidad?'Unidad distinta.':'Falta la unidad solicitada.'
  if(!r.lectura.unidad)r.dudas.push('Revisar si la unidad se expresó fuera de la cifra.')
 }
 const pasa=numeroCorrecto&&unidadCorrecta&&!r.dudas.length
 return {pasa,numeroCorrecto,unidadCorrecta,razon,lectura:r.lectura,dudas:r.dudas,
  ...(!pasa?{candidatos:r.candidatos,descartes:r.descartes}:{})}
}

const separador='data:text/javascript,'+encodeURIComponent(
 "const log=console.log.bind(console); console.log=(...xs)=>log(JSON.stringify(xs.join(' ')))")
async function chat(entrada,c){
 const home=await mkdtemp(join(tmpdir(),'franky-comparar-'))
 try{
  const env={HOME:home,XDG_DATA_HOME:join(home,'datos'),PATH:process.env.PATH,
   OPENCODE_DB:'',LANG:'C.UTF-8',REVERSE_DISTRO:'local'}
  const salida=await new Promise((ok,fallo)=>{
   const p=spawn(process.execPath,['--import',separador,entrada,'--chat'],{env,cwd:home,timeout:60000})
   let out='',err=''
   p.on('error',e=>{err+=e.message})
   p.stdin.on('error',e=>{err+=e.message})
   p.stdout.setEncoding('utf8').on('data',s=>{out+=s})
   p.stderr.setEncoding('utf8').on('data',s=>{err=(err+s).slice(-600)})
   p.on('close',(code,signal)=>code===0?ok(out):fallo(Error('Chat interrumpido ('+(signal??code)+'). '+err)))
   p.stdin.end([...c.turnos,'/salir',''].join('\n'))
  })
  const lineas=salida.trimEnd().split('\n').map(s=>JSON.parse(s))
  const i=lineas.findIndex(s=>s.includes('¿Qué me cuentas?'))
  if(i<0||!lineas.at(-1).includes('Cerré FRANKY'))throw Error('Inicio o cierre de sesión inesperado.')
  const respuestas=lineas.slice(i+1,-1)
  if(respuestas.length!==c.turnos.length)throw Error('Cantidad inesperada de turnos.')
  return respuestas
 }finally{await rm(home,{recursive:true,force:true})}
}

const contar=filas=>({aciertos:filas.filter(f=>f.pasa).length,total:filas.length})
function balance(casos,parejas){
 return {...contar(casos),valorCorrecto:casos.filter(c=>c.numeroCorrecto&&!c.dudas.length).length,
  parejas:{...contar(parejas),ambasCorrectas:parejas.filter(p=>p.pasa).length,
   unaCorrecta:parejas.filter(p=>p.aciertos===1).length,ningunaCorrecta:parejas.filter(p=>!p.aciertos).length},
  conDudas:casos.filter(c=>c.dudas.length).length,errores:casos.filter(c=>c.error).length}
}
async function comparar(){
 const {values:v,positionals:p}=parseArgs({allowPositionals:true,options:{
  semilla:{type:'string',short:'s'},entrada:{type:'string',short:'e'}}})
 const s=v.semilla??p[0]??'1234'
 if(!s||p.length>2)throw Error('Uso: node Laboratorio59/comparar.mjs [semilla] [ruta-a-reverse.mjs]')
 const semilla=String(Number(s))===s&&Number.isSafeInteger(Number(s))?Number(s):s
 const entrada=resolve(v.entrada??p[1]??fileURLToPath(new URL('../codigo37/app/reverse.mjs',import.meta.url)))
 const banco=new URL('./variaciones.mjs',import.meta.url)
 const sha256Entrada=sha(await readFile(entrada)),sha256Banco=sha(await readFile(banco))
 const sha256Evaluador=sha(await readFile(new URL(import.meta.url)))
 const casos=generar59(semilla),sha256Casos=sha(JSON.stringify(casos))
 if(new Set(casos.map(c=>c.id)).size!==casos.length)throw Error('Se repiten identificadores de caso.')
 const ids=[...new Set(casos.map(c=>c.pareja))]
 if(ids.some(id=>casos.filter(c=>c.pareja===id).length!==2))throw Error('Hay parejas incompletas.')
 let cursor=0
 async function trabajador(){
  while(cursor<casos.length){
   const c=casos[cursor++]
   try{
    c.respuestas=await chat(entrada,c)
    Object.assign(c,calificar(c))
   }catch(e){
    Object.assign(c,{pasa:false,error:e.message,razon:'Error de ejecución.',dudas:['Revisar la ejecución del chat.']})
   }
  }
 }
 await Promise.all([trabajador(),trabajador(),trabajador()])
 const parejas=ids.map(id=>{
  const filas=casos.filter(c=>c.pareja===id),{grupo,cambio}=filas[0]
  const aciertos=filas.filter(c=>c.pasa).length
  return {id,grupo,cambio,casos:filas.map(c=>c.id),aciertos,pasa:aciertos===2}
 })
 const grupos=Object.fromEntries([...new Set(casos.map(c=>c.grupo))].map(g=>[g,
  balance(casos.filter(c=>c.grupo===g),parejas.filter(p=>p.grupo===g))]))
 const resumen={...balance(casos,parejas),grupos,fallos:casos.filter(c=>!c.pasa).map(c=>c.id),
  revisar:casos.filter(c=>c.dudas.length).map(c=>c.id)}
 const errores=casos.filter(c=>c.error).map(c=>({id:c.id,mensaje:c.error}))
 if(sha(await readFile(entrada))!==sha256Entrada||sha(await readFile(banco))!==sha256Banco||
  sha(await readFile(new URL(import.meta.url)))!==sha256Evaluador)errores.push({mensaje:'Cambió código durante el ensayo.'})
 return {node:process.version,semilla,sha256Entrada,sha256Banco,sha256Casos,sha256Evaluador,resumen,parejas,casos,errores}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const informe=await comparar()
  console.log(JSON.stringify(informe,null,2))
  if(informe.errores.length)process.exitCode=1
 }catch(e){
  console.log(JSON.stringify({errores:[{mensaje:e.message}]},null,2))
  process.exitCode=2
 }
}
export {calificar}
