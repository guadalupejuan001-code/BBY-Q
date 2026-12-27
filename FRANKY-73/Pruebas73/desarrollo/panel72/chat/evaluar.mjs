// Clasificación conservadora de la última respuesta. Las auditorías se guardan aparte.
function limpiar(s) {
  return s.toLowerCase().normalize('NFC')
    .replace(/[“”"'«»*_’`]/gu,'').replace(/(\d)[.h](\d\d)\b/g,'$1:$2')
    .replace(/(\d+)[ºª]/gu,'$1').replace(/\s+/g,' ').trim()
}
const forma = s=>limpiar(s).normalize('NFD').replace(/\p{M}/gu,'')
const patron = xs=>new RegExp('(?<![\\p{L}\\d])(?:'+xs.map(forma).join('|')+')(?![\\p{L}\\d])','u')
const duda = /(?:\b(?:no (?:se|puedo|tengo|entiendo|estoy|hay|recuerdo|conozco|dispongo|sabria|me consta|me queda claro)|quizas?|tal vez|podria ser|posiblemente|probablemente|a lo mejor|si quieres|supongo|necesito (?:saber|mas)|depende|dime|aclara|preguntas|mencionaste|has mencionado|me hablas de|hablas de|estamos hablando|te refieres|quieres decir|me dices que|imagina que)\b)/
const enlace = /\b(?:es|son|sera|seran|fue|era|queda|quedan|quedo|quedaste|quedas|llega|llegue|debes|deberias|tendrias que|tienes que|salir|salgo|sale|saldria|gusta|dejaste|deje|llama|tiene|tienes|lleva|llevas|falta|faltan|trae|traera|contiene|reunirse|reunirnos|toca|va|van|anuncia|da paso|puedes|terminas|termino|vive|elige|elegir|dirigen|dirigimos|consigues|obtienes|esta|estara|seria|respuesta|resultado|total|por lo tanto|asi que|entonces)\b/
function encontrar(texto, opciones) {
  for (const x of opciones) {
    // El pronombre «te» no es la bebida.
    const i = x==='té' ? texto.search(/(?<!\p{L})té(?!\p{L})/u) : forma(texto).search(patron([x]))
    if (i>=0) return {i,x}
  }
}
export function evaluar(h, respuesta) {
  if (typeof respuesta!=='string') throw Error('Respuesta no textual en '+h.id)
  const s=limpiar(respuesta)
  const bien=encontrar(s,h.aciertos)
  if (!bien) return 'ausente'
  const declarativas=s.split(/(?<=[.!?])\s+/u).filter(frase=>!/[¿?]/.test(frase))
  for(const frase of declarativas) {
    const objetivo=encontrar(frase,h.aciertos)
    if (!objetivo || duda.test(forma(frase))) continue
    const antes=forma(frase.slice(0,objetivo.i))
    const despues=forma(frase.slice(objetivo.i+objetivo.x.length))
    if (/\b(?:no|ni|nunca|tampoco|sin|excepto|menos|descarto|entre|si)\b[^,.;:]*$/u.test(antes) ||
        /^\s*(?:o |u |no |tampoco |y (?:tambien |otra )?\d|es (?:incorrect[oa]|fals[oa]))/.test(despues)) continue
    if (/\d/.test(objetivo.x) && (/[.,:+\-/]\s*$/.test(antes) && /\d[.,:+\-/]\s*$/.test(antes) || /^([.,:]\d|\s*[+×*/=])/u.test(despues))) continue
    if (!enlace.test(antes) && antes.split(/\s+/).filter(Boolean).length>4) continue
    // Se permite mencionar el contraste en una explicación o negación explícita.
    const principal=frase.split(/\s+(?:porque|ya que|pues|dado que|puesto que|debido a que)\s+/u)[0]
    if (!encontrar(principal,h.aciertos)) continue
    const resto=[principal,...declarativas.filter(x=>x!==frase)].join(' ')
    const rival=encontrar(resto,h.contrastes)
    if (rival && !/\b(?:no|ni|en vez de|en lugar de|descarta|a diferencia de)\b[^,.;:]{0,30}$/.test(forma(resto.slice(0,rival.i)))) continue
    return 'acierto'
  }
  return 'mencion_sin_resolver'
}
