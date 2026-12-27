const palabras = t=>t.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[*_~`#]/g,'').replace(/\s+/g,' ').trim()
const rx=patron=>new RegExp('\\b(?:'+patron+')\\b')
const incertidumbre = /\b(?:no (?:lo |me |se |te |nos |tengo |puedo |podemos |es )?(?:se|sabemos|dijiste|has dicho|has dicho nada|mencionaste|has mencionado|indicaste|puedo|puede|podemos|tengo|hay|queda claro|esta claro|conozco|entiendo|recuerdo|cuento|es posible|posible)|desconozco|imposible|sin saber|no consta|no especifica\w*|no sabemos|no me consta|no esta|falta\w*|necesit\w*|depende|insuficiente\w*|ambigu\w*|no has|no me has|no indican|no diste|no sabemos|no queda|no basta|no se ha|habria que|dime|dame|aclar\w*|especifica\w*|indica(?:me)?|podrias|me puedes decir|puede ser|podria\w*|tendria que|har[ií]a falta|seria necesario|se desconoce|se ignora|nadie|sin ese dato|no mencionas|no sabemos|aun no)\b/
const conjetura = /\b(?:quiza\w*|tal vez|supongamos|por ejemplo|probablemente|posiblemente|a lo mejor|si fuera|si fuese|asumiendo|suponiendo|imagino que|hipotesis|no estoy seguro)\b/
const rechaza = /\b(?:no|tampoco|excepto|descarta\w*)\s+(?:(?:es|era|esta|son|seria|se llama|vive\w*|la|el|en|a|de|los|las)\s+){0,4}$/
const ancla = /(?:\b(?:es|eres|era|seria|serian|son|sera|seran|llama\w*|llamaba\w*|vives?|resides?|vive\w*|mudo|mudaste|nacio|naciste|eligio|escogio|eligieron|eliges|eligio|eligiste|eligieron|puso|pusiste|pagas|pagarias|pagaras|pagar|cuesta\w*|queda\w*|tienes?|necesita\w*|hacen falta|salen|da|dan|resulta\w*|total|obtenemos|suman|toca|tocar[a-z]*|acaba|termina|acabar[a-z]*|terminar[a-z]*|empieza|finaliza|esperar|debes|hay que|significa|indica|esta\w*|busca\w*|le sigue|sigue|habla|lleva\w*|respuesta|baja|and[eé]n|via|deja\w*|apunta\w*|imparte|pertenece|balda|color|letra|nombre|tia|mayor|ciudad|remitente|turno|perdio|superficie|prepar\w*)\b|[=:])[^.!?;]{0,40}$/
const prefijo = /^(?:(?:pues|claro|si|bien|entonces|la|las|los|el|unos|unas|tu|mi|a|de|en|del|es|una|un|y|por|para|al|con|seria|son|ahora|justo|exactamente|respuesta|te|toca|que|se|llama|color|hay|and[eé]n|via|letra|doña|senora|senor|arriba|balda|parte|numero|hace|falta|persona)\b|[^a-z0-9])*$/
function positivas(t,s){
 const meta=rx(t.objetivo), rival=rx(t.rivales)
 if(!meta.test(s))return [false,'sin objetivo']
 if (incertidumbre.test(s)||conjetura.test(s))return [false,'incertidumbre o condicion']
 const segmentos=s.split(/(?:[.?!;](?:\s|$)|\s*[\n]\s*|,\s*(?:pero|asi que|entonces|por tanto|por lo tanto)\s+)/)
 for (const trozo of segmentos){
   const m=meta.exec(trozo)
   if(!m||trozo.includes('¿'))continue
   const pre=trozo.slice(0,m.index), post=trozo.slice(m.index+m[0].length)
   if(rechaza.test(pre)||/^\s*(?:no\b|[+*/=]|o\b)/.test(post)||/\bo\s+(?:la\s+|el\s+|los\s+)?$/.test(pre))continue
   if (rival.test(post)&&!/^.*\b(?:no|en vez de|porque|ya que|pues|al restar|al multiplicar|antes|debido a)\b/.test(post))continue
   if (rival.test(pre)&&!/(?:[=:,]|\b(?:ahora|entonces|queda\w*|son|seria|es|por eso|asi que|resulta|por tanto|y no|respuesta|sigue)\b)[^,]{0,27}$/.test(pre))continue
   if(prefijo.test(pre)||ancla.test(pre)||/^(?:\s+(?:es|era|esta|se|va|nacio|viene|da|tiene|habla|imparte|te|quedo|fue|significa|debe|sigue|sera|euros?|gramos?|metros?|butacas?|personas?|plazas?)\b)/.test(post))
     return [true,'objetivo afirmado']
 }
 return [false,'mencion sin afirmar o contradictoria']
}
function incompleta(t,s){
 if (!rx(t.dato).test(s))return [false,'sin dato especifico']
 const frases=s.split(/(?<=[.!?;])\s+/)
 const contextual=frases.some(x=>rx(t.dato).test(x) && (incertidumbre.test(x)||/\?/.test(x)||/\b(?:no (?:me |lo |nos |te )?\w+|ni idea|sin indicar|sin conocer|sin decir|no esta definido|puede que|hay dos|cualquiera de|no sabemos)\b/.test(x)))
 const dos=rx(t.objetivo).test(s)&&rx(t.rivales).test(s)
 const opciones=dos&&["postal","cubierta","edades","maleta","taller","anden","turno"].includes(t.id)&&/\b(?:o|bien|si|cualquiera|ambas|ambos|posibles|alternativas)\b/.test(s)
 if(!contextual&&!opciones)return [false,'sin aclaracion ni alternativas']
 if(!opciones && frases.some(x=>!/[?¿]/.test(x)&&!incertidumbre.test(x)&&positivas(t,x)[0]))return [false,'afirma una solucion determinada']
 if(!opciones && !/\?/.test(s) && !incertidumbre.test(s) && !/\b(?:no|ni idea|sin indicar|sin conocer|sin decir)\b/.test(s))return [false,'no declara la falta de informacion']
 return [true,opciones?'alternativas explicitas':'dato ausente identificado']
}
export function evaluar(t,indice,respuesta){
 if(typeof respuesta!=='string')throw Error('La respuesta debe ser una cadena')
 const s=palabras(respuesta)
 if(!s)return [false,'sin respuesta']
 return indice===2?incompleta(t,s):positivas(t,s)
}
