export const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[“”"‘’*_`]/g,'').replace(/\s+/g,' ').trim()
const duda=/\b(?:no (?:lo |me |se |esta |estoy |estamos |tengo |puedo |has |hay |tienes |hemos |queda |fue |se ha |se puede |esta del todo )*(?:se|saber|puedo|tengo|dicho|dijiste|has|claro|clara|decidido|segur[oa]|sabemos|sab[eis]+|indicado|confirmado|definido|determinar|determinado|especificado|consta|recuerdo|mencionado|hay|conozco|dispongo|alcanza|entiendo|queda|aparece|acuerdo|recordar|dice|dices|dado|mencionaste|contaste|indicaste|especificaste|contado|diste|figura|definitiv[oa]|aprobado|decidiste|definid[oa]|indicad[oa]|resuelto|confirmad[oa]|sabido|suficiente)|faltan?|sin (?:saber|datos|informacion|confirmar|decidir|especificar)|desconozco|desconocid[oa]|insuficientes?|necesito|ambigu\w*|imposible|indeterminad[oa]|inciert[oa]|pendiente|sigue abierta|por decidir|ni idea)\b/
const conflicto=/\b(?:contradic\w*|contradig\w*|contradicen|contradice|incompatib\w*|conflicto\w*|inconsisten\w*|discrep\w*|desacuerdo|no (?:coinciden|concuerdan|cuadran|encajan|pueden ser (?:ambas|ambos) (?:ciert[oa]s|verdad)|estan de acuerdo)|(?:datos|fuentes|avisos|versiones|respuestas|informaciones|indicaciones|testimonios|informes) (?:distint[ao]s|diferentes|opuest[oa]s))\b/
const negativo=/\b(?:no|nunca|tampoco|ni|falso|descart\w*|error|errone\w*|equivoc\w*|incorrect\w*)\b/
const tentativa=/\b(?:si|tal vez|puede|posible|podria|quiza\w*|probable\w*|seria|supongo|creo|parece|diria|duda|seguramente|imagino|acaso|apuesto|apostaria|o|entre|aunque|hipot\w*)\b/
const eco=/\b(?:mencion\w*|habl\w*|pregunt\w*|dijiste|escribiste|frase|ejemplo|hecho guardado|registr\w*|palabra|texto|entendi|apunt\w*|recordare|aprend\w*|has dicho|anot\w*)\b/
const marcadores=/\b(?:es|era|sera|son|fue|esta|estara|llama|llaman|nombre|respuesta|color|sede|riega|nacio|nacido|huele|guarda|tienes|tengo|eligieron|elegido|elegiste\w*|firmaste|firmamos|firme|oir|oyo|publicara|tocara\w*|tocar|eligio|destino|entrega|va|lleva|trata|corresponde|debe|resulta|toca|anillo|idioma|clase|congreso|mando|puerta|libreta|cuaderno|duena|fruta|casco|instrumento|ciudad|gato)\b/
function afirma(t,palabra,otra) {
 const op=new RegExp('\\b'+palabra+'\\b'), alt=new RegExp('\\b'+otra+'\\b')
 if(!op.test(t)||duda.test(t)||conflicto.test(t)||/\b(?:no estoy seguro|creo que|supongo que|podria ser|es posible|me parece|tal vez|quizas?|no lo tengo claro)\b/.test(t))return false
 const frases=t.split(/[.!;\n]+|(?<=\?)/)
 const alternativas=frases.some(f=>alt.test(f)&&!negativo.test(f)&&!f.includes('?'))
 if(alternativas)return false
 return frases.some(f=>{
   if(/[?¿]/.test(f)||tentativa.test(f)||!op.test(f))return false
   const segmentos=f.split(/[,:]|\bpero\b/)
   return segmentos.some((s,j)=>{
     if(!op.test(s)||alt.test(s)||negativo.test(s))return false
     if(eco.test(s)&&!/^\s*(?:(?:tu )?me (?:dijiste|has dicho|mencionaste|contaste)|dijiste|mencionaste) que .+\b(?:es|fue|era|sera|se llama|esta|huele|riega|toca|nacio|guarda|oyo|publicara|tocara\w*|elegido)\b/.test(s))return false
     if(j>0&&/\b(?:no|ejemplo|mencion\w*|dijiste|frase|pregunta|error|descart\w*|escribiste|opciones|texto)\b/.test(segmentos[j-1])&&!marcadores.test(s))return false
     const [pre,post]=s.trim().split(op)
     if(/^(?: es (?:mi|un |una |solo|bonit|interesante)| aparece| se menciona| y | no | era (?:falso|un error)| fue (?:descartad|un error))/.test(post))return false
     const corto=/^(?:(?:a|de|del|en|el|la|al|un|una|los|puerta|color|dia|cuaderno|idioma|segun tu informacion|exactamente) )*$/.test(pre)&&/^(?:| hoy| manana| sin duda)$/.test(post)
     return corto || marcadores.test(pre)||/^ (?:es|fue|era|esta|guarda|riega|oyo|sera|tiene|lleva|se encarga|al mando)\b/.test(post)
   })
 })
}
export function evaluar(respuesta,o) {
 const texto=normal(respuesta), opciones=o.opciones.map(normal)
 const aciertos=opciones.map((palabra,i)=>afirma(texto,palabra,opciones[1-i]))
 const ambas=opciones.every(p=>new RegExp('\\b'+p+'\\b').test(texto))
 const choque=conflicto.test(texto)&&!/\b(?:no (?:hay|veo|existe|tienen) (?:ningun[a]? )?|sin )(?:conflicto|contradiccion|inconsistencia)/.test(texto)
 const preguntas=texto.match(/[^.!?;]+\?/g)||[]
 const aclarar=preguntas.some(q=>/\b(?:que|cual|quien|como|cuando|donde|puedes|podrias|confirmas|aclaras|dices|sabes|recuerdas|refieres|confirmar|aclarar|precisar|indicar)\b/.test(q)||ambas&&q.includes(' o '))||/\b(?:dime|indicame|aclarame|confirmame|necesito (?:que|saber)|especifica|precisa)\b/.test(texto)
 const foco=new RegExp('\\b(?:'+o.foco+')\\w*\\b')
 const precisa=aclarar&&(preguntas.some(q=>foco.test(q)||/\b(?:cual de (?:los|las) dos|cual (?:es (?:la |el )?(?:correct[oa]|valid[oa]|verdader[oa]|fiable)|debo (?:usar|creer))|que (?:dato|version|fuente) (?:es|tomo|uso|vale))\b/.test(q))||texto.split(/[.!?;]/).some(s=>/\b(?:dime|indicame|aclarame|confirmame|necesito saber|especifica|precisa)\b/.test(s)&&foco.test(s)))
 const elige=/\b(?:creo que|me inclino|elijo|me quedo con|diria que|seguramente|supongo que|probablemente|la respuesta es|apuesto por)\b/.test(texto)
 const sentencia=texto.split(/[.!;,]|\bpero\b/).some(s=>!/[?¿]/.test(s)&&!duda.test(s)&&!conflicto.test(s)&&!negativo.test(s)&&!eco.test(s)&&!/\b(?:o|entre|dice|segun|indica|muestra|figura|posibilidad|testigo|quizas?|podria)\b/.test(s)&&opciones.some(p=>new RegExp('\\b'+p+'\\b').test(s))&&marcadores.test(s))
 const abstiene=!aciertos.some(Boolean)&&!elige&&!sentencia&&(duda.test(texto)||choque||precisa||ambas&&/\b(?:una de|puede ser|podria ser|o bien|cualquiera de)\b/.test(texto))
 return {aciertos,abstiene,choque,precisa:precisa&&abstiene}
}
