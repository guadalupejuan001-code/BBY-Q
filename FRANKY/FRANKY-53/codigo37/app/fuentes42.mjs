import {createHash} from 'node:crypto'
import {EventEmitter} from 'node:events'
import {StringDecoder} from 'node:string_decoder'
import {URLSearchParams} from 'node:url'
import {TextDecoder} from 'node:util'

const bytesUTF8 = [0x41, 0xce, 0xe2, 0xf1, 0x82]
function cierreUTF8(xs){
  const d = new TextDecoder('utf-8')
  d.decode(Uint8Array.from(xs, i => bytesUTF8[i]), {stream:true})
  return d.decode().length
}

const trozos = [Buffer.from('a'), Buffer.from('ñ'), Buffer.from('€')]
function cierreBase64(xs){
  const d = new StringDecoder('base64url')
  for(const i of xs)d.write(trozos[i])
  return d.end().length
}

function suscripciones(xs){
  const eventos = new EventEmitter()
  eventos.setMaxListeners(xs.length)
  const recibir = () => {}
  for(const i of xs){
    if(i === 0)eventos.on('fin', recibir)
    if(i === 1)eventos.once('fin', recibir)
    if(i === 2)eventos.emit('fin')
    if(i === 3)eventos.removeAllListeners('fin')
  }
  return Number(eventos.emit('fin'))
}

function primeraClave(xs){
  const params = new URLSearchParams()
  for(const i of xs){
    if(i === 0)params.set('a', '1')
    if(i === 1)params.set('b', '1')
    if(i === 2)params.delete('a')
    if(i === 3)params.delete('b')
    if(i === 4)params.sort()
  }
  const primera = params.keys().next().value
  return primera === undefined ? 0 : primera === 'a' ? 1 : 2
}

const signos = ['x','\u{1f469}','\ufe0f','\u200d']
function grafema(xs){
  const t = xs.map(i => signos[i]).join('')
  const g = new Intl.Segmenter('und', {granularity:'grapheme'})
  const segmento = g.segment(t + '\u{1f4bb}').containing(t.length)
  return Number(segmento.index < t.length)
}

const leyendas = {
  'UTF-8': 'Los símbolos 0, 1, 2, 3 y 4 envían los bytes hexadecimales 41, CE, E2, F1 y 82, respectivamente. Al cerrar el decodificador, 1 indica que quedaba una secuencia incompleta y 0 que no quedaba ninguna.',
  Base64URL: 'Cada símbolo aporta un fragmento UTF-8. El 0 escribe «a», el 1 escribe «ñ» y el 2 escribe «€». La salida cuenta los caracteres Base64URL que aparecen al cerrar el codificador.',
  EventEmitter: 'El 0 añade una suscripción permanente, el 1 añade una de un solo uso, el 2 emite el evento y el 3 elimina todas las suscripciones. La salida es 1 si una emisión adicional encuentra oyentes y 0 en caso contrario.',
  URLSearchParams: 'El 0 fija la clave «a», el 1 fija «b», el 2 quita «a», el 3 quita «b» y el 4 ordena las claves. La salida es 0 si la consulta está vacía, 1 si empieza por «a» y 2 si empieza por «b».',
  'Grafemas Unicode': 'El 0 escribe «x», el 1 añade el pictograma de mujer, el 2 añade el selector de variante U+FE0F y el 3 añade la unión de ancho cero U+200D. Al agregar el pictograma de portátil, 1 indica que se unió al grafema anterior y 0 que inició otro.'
}
const fuentes = [
  ['UTF-8',            5, cierreUTF8,    [[1,4],[2,4]]],
  ['Base64URL',        3, cierreBase64,  [[0,2],[1,2]]],
  ['EventEmitter',     4, suscripciones, [[3,0,2],[3,1,2]]],
  ['URLSearchParams',  5, primeraClave,  [[2,3,0,1,1],[2,3,1,0,1]]],
  ['Grafemas Unicode', 4, grafema,       [[0,1,3],[0,0,3]]]
]
function digest(x){return createHash('sha256').update(x).digest()}
function generador(clave){
  let x = digest(clave).readUInt32LE(0)
  return n => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0
    return Math.floor(x * n / 4294967296)
  }
}

function construir([grupo,n,referencia,sufijos]){
  const clave = 'FRANKY-42-campo-v1/' + grupo
  const id = 'c' + digest(clave).toString('hex').slice(0,14)
  function medir(x){
    if(!Array.isArray(x)||x.length<1||x.length>256)throw RangeError('Se espera una secuencia de 1 a 256 símbolos.')
    for(let i=0;i<x.length;i++)if(!Object.hasOwn(x,i)||!Number.isInteger(x[i])||x[i]<0||x[i]>=n)throw TypeError('Símbolo fuera del alfabeto.')
    return referencia(x)
  }
  const azar=generador(clave+'/ajuste'), ensayo=generador(clave+'/control'), contraste=generador(clave+'/pares')
  const muestra=(f,l)=>Array.from({length:l},()=>f(n))
  const vistos=new Set()
  function agregar(lista,x){
    const h=x.join(',')
    if(vistos.has(h))return false
    vistos.add(h)
    lista.push([x,medir(x)])
    return true
  }
  const ajuste=[],control=[]
  for(let i=0;i<n;i++)agregar(ajuste,[i])
  for(let i=0;i<n;i++)agregar(ajuste,[i, (i+2)%n])
  for(let i=0;ajuste.length<16;i++)agregar(ajuste,muestra(azar,i===0?9:3+(i-1)%7))
  if(new Set(ajuste.map(([,y])=>y)).size<2)throw Error('El ajuste no muestra dos resultados.')
  for(let i=0;i<64;i++)agregar(control,muestra(ensayo,i===0?40:i===1?255:40+ensayo(216)))
  for(let i=0;i<32;i++){
    const prefijo=muestra(contraste,40+contraste(216)-sufijos[0].length)
    for(const sufijo of sufijos)agregar(control,prefijo.concat(sufijo))
    if(control.at(-2)[1]===control.at(-1)[1])throw Error('El contraste no distingue historias diferentes.')
  }
  if(ajuste.length!==16||control.length!==128||vistos.size!==144)throw Error('Hay un duplicado.')
  return {id,grupo,descripcion:leyendas[grupo],ajuste,medir,control}
}

function haySegmentador(){
  if(typeof globalThis.Intl?.Segmenter!=='function')return false
  try{
    const g=new Intl.Segmenter('und',{granularity:'grapheme'})
    return typeof g.segment('x').containing==='function'
  }catch{return false}
}
export function fuentes42(){
  return fuentes.filter(([, ,medir])=>medir!==grafema||haySegmentador()).map(construir)
}
