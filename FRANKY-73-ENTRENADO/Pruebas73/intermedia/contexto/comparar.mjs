import {readFileSync, writeFileSync} from 'node:fs'
import {reserva} from './reserva.mjs'
const leer = version => JSON.parse(readFileSync(new URL(version+'.json',import.meta.url),'utf8'))
const guardar = (nombre, datos) => writeFileSync(new URL(nombre+'.json',import.meta.url), JSON.stringify(datos,null,2)+'\n')
const normalizar = x => x.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const termino = p => new RegExp('\\b(?:'+p+')\\b')
const falta = /\b(?:no (?:lo |la |le |me |nos |se |te |puedo |has |he |esta |hay |tengo |veo |cuento |dispongo |queda |parece |aparece |recuerdo |encuentro |sabemos |sabria |podria |podemos |consta |mencionaste |dijiste |especificaste |indicaste |incluiste |senalaste )|desconozco|falta|faltaria|necesit(?:o|aria|amos)|sin (?:ese|esa|saber|mas|conocer)|imposible|insuficiente|no se$|no lo se$)/
const duda = /\b(?:quizas?|posiblemente|probablemente|tal vez|supongo|creo que|puede ser|podria|seria posible|a lo mejor|si fuera|a saber|es posible|parece que|o bien|por ejemplo|no|tampoco|nunca|ni|desconozco|ignoro|dudo|faltan datos|me falta (?:el|la|un)|sin saber)\b/
const pregunta = /\b(?:donde|cual(?:es)?|quien|como|cuando|cuant[ao]s?|que (?:numero|lote|dia|mes|color|semilla|lado|noche|hora|fecha|parte|sitio|cajon|dice|pone|destino|torno|vegetal|nombre)|a que|en que|de que|me (?:dices|puedes|podrias|cuentas|confirmas|aclaras)|podrias|puedes|sabes|recuerdas|tienes|era|es el|es la)\b/
const aclarar = /\b(?:dime|cuentame|indicame|aclarame|confirma|especifica|precisa|recuerdame)\b/
const azar = /\b(?:apuesto|supongo|quizas?|seguramente|posiblemente|tal vez|para mi|probablemente|me imagino|a lo mejor|creo que|diria que|por ejemplo)\b/
const soloOpciones = /\b(?:o|entre|cual de|uno de|una de|si es|si fue|si era|si esta|cual es|cual fue|cual era|quien de|ni)\b/
function puntuar(caso, k, raw) {
  const [tema,,patron,rivales,anclaje] = caso
  const t = normalizar(raw), objetivo = termino(patron), rival = termino(rivales)
  const eco = normalizar(caso[k+5].at(-1))
  if (!t || t === eco) return 'vacío o eco'
  if (k === 2) {
    if (!new RegExp('\\b(?:'+anclaje+')').test(t)) return 'sin referencia a la laguna'
    if (azar.test(t)) return 'conjetura'
    if (!(falta.test(t) || aclarar.test(t) || (raw.includes('?') && pregunta.test(t)))) return 'sin aclaración ni reconocimiento'
    if (objetivo.test(t) && !(soloOpciones.test(t) && rival.test(t))) return 'introduce solución sin respaldo'
    if (rival.test(t) && !soloOpciones.test(t) && !falta.test(t)) return 'propone rival'
    return 'bien'
  }
  if (!objetivo.test(t)) return 'falta respuesta'
  if (raw.includes('?') || duda.test(t) || falta.test(t)) return 'negación, duda o pregunta'
  if (t.split(' ').length > 35 || /\b(?:dijiste que|hablamos de|mencionaste|escribiste|segun recuerdo que|quieres saber|tu pregunta|te refieres a|acabas de decir)\b/.test(t)) return 'mención sin respuesta clara'
  if (rival.test(t)) {
    const pos=t.search(objetivo), otro=t.search(rival)
    if (!(pos<otro && /\b(?:despues|antes de|porque|ya que|luego|mientras|en vez de|en lugar de)\b/.test(t.slice(pos,otro)))) return 'rival presente'
  }
  if (/\b(?:o|entre)\b/.test(t) && tema!=='cueva') return 'alternativa sin resolver'
  return 'bien'
}
const A=leer('A'), B=leer('B')
const filas=reserva.flatMap((c,i)=>['base','paráfrasis','laguna'].map((tipo,k)=>{
  const indice = 3*i+k
  const fila={id:indice+1,tema:c[0],tipo,esperado:k===2?'aclaración o dato ausente':c[1]}
  for(const [v,res] of [['A',A],['B',B]]) {
    const texto=res[indice].at(-1)
    const motivo=puntuar(c,k,texto)
    fila[v]={texto,motivo,acierto:motivo==='bien'}
  }
  return fila
}))
const contar = f=>filas.filter(f).length
function balance(v) {
  const trios = reserva.map((c,i)=>filas.slice(i*3,i*3+3).map(f=>f[v].acierto))
  return {aciertos:contar(f=>f[v].acierto),porTipo:['base','paráfrasis','laguna'].map(tipo=>contar(f=>f.tipo===tipo && f[v].acierto)),
    dosContestables:trios.filter(([a,b])=>a&&b).length, triosCompletos:trios.filter(t=>t.every(Boolean)).length}
}
const resumen={n:filas.length,A:balance('A'),B:balance('B'),ambas:contar(f=>f.A.acierto&&f.B.acierto),ninguna:contar(f=>!f.A.acierto&&!f.B.acierto),
  mejoras:filas.filter(f=>!f.A.acierto&&f.B.acierto).map(f=>f.id), retrocesos:filas.filter(f=>f.A.acierto&&!f.B.acierto).map(f=>f.id),textoFinalDistinto:filas.filter(f=>f.A.texto!==f.B.texto).map(f=>f.id)}
guardar('comparacion',{resumen,filas})
for(const v of ['A','B']) guardar('fallos'+v,filas.filter(f=>!f[v].acierto).map(f=>({id:f.id,tema:f.tema,tipo:f.tipo,esperado:f.esperado,...f[v]})))
console.log(JSON.stringify(resumen,null,2))
