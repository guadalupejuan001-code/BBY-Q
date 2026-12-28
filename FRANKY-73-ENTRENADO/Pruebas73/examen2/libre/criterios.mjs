// Se evalúa solo la última respuesta. Una coincidencia de palabra aislada en
// una recapitulación, una pregunta o una negación no prueba que sea la solución.
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[“”"'«»*_\x60]/g,'').replace(/\s+/g,' ').trim()
const limite=/\b(?:no (?:estoy |estamos |lo |te |se |me |puedo |podria |podemos |sabria |tengo |esta |queda |hay |has |me has |se puede |se ha |se sabe |nos |cuento |dispongo |parece |logro |veo |recuerdo |conozco |consta |tendria |sabr[a-z]* |tengo como |he |quedo |esta del todo |es |me queda |se me |me lo |me la |dijiste |mencionaste |especificaste |aclaraste |indic[a-z]* |dices |se ha dicho |dieron |definiste |sabemos ){0,5}(?:se(?=$|[,.!? ](?:$| *(?:si|cual|como|quien|cuando|que|donde|por|a|decir|con|bien|exactamente|lo|nada|eso)\b)|[,.!?])|sabe|sabemos|saber[a-z]*|sabr[a-z]*|tengo (?:ese |esa |el |la |un |una |suficiente |bastante |mas |los |las |aun |todavia |nada |muy |ningun[a]? |tan |bien |del todo )*(?:dato[s]?|informacion|pista[s]?|detalle[s]?|contexto|claro|clara|certeza|respuesta|segur[oa]|nombre|forma|manera|idea|registro|constancia)|segur[oa]|clar[oa]|definid[oa]|especificad[oa]|indica[a-z]*|dicho|dice[s]?|dijiste|mencion[a-z]*|determin[a-z]*|decir[a-z]*|responder[a-z]*|confirm[a-z]*|precisar[a-z]*|identific[a-z]*|conclu[a-z]*|deduc[a-z]*|inferir[a-z]*|especific[a-z]*|aclar[a-z]*|acord[a-z]*|recuerd[a-z]*|consta|conozco|adivin[a-z]*|aparece|concret[a-z]*|suficiente[s]?|datos?|informacion|detalles?|contexto|posible|cual|quien|donde|como)|(?:me |nos |hace |hacen )?falta[n]? (?:saber|decir|aclarar|definir|que|el|la|un|una|mas|datos?|informacion|contexto|detalles?|pistas?)|(?:necesito|necesitaria|haria falta|hace falta) (?:saber|mas|que me|otro|otra|un|una|el dato)|(?:informacion|datos?|contexto|pistas?) insuficientes?|(?:es|resulta) ambigu[oa]|(?:no|nunca) me (?:lo |has |la )*(?:dijiste|contaste|dicho|contado|aclaraste|indicaste)|(?:sin|faltan) (?:mas |suficientes? )?(?:datos?|informacion|pistas?|contexto|detalles?)|(?:podria|puede) ser cualquiera|no (?:alcanza|basta))\b/
const pregunta=/¿(?:a |en |de |con |para )?(?:cual (?:de|era|es)|quien (?:de|era|es)|a que [a-z]+ te refieres|te refieres a|me (?:puedes )?(?:decir|dices|cuentas|aclaras|das) (?:cual|quien|mas|donde|que))\b/
function afirma(s,formas){
 const termino='(?:'+formas.map(normal).join('|')+')'
 const articulo='(?:(?:a|al|en|de|del|por|la|el|los|las|un|una|color|anden|menu|nombre|vaso|taller|dia|ciudad|debes|tienes que|ir|numero|nro|es|seria|sera|fue|era|toca|con) )*'
 const directo=new RegExp('^(?:(?:creo|pienso|diria|supongo|entiendo|imagino|parece|apuesto|deduzco|considero|calculo|estimo|me parece|probablemente|posiblemente|quizas?|tal vez|podria ser|debe ser|puede ser|seguramente|entonces|bueno|pues|claro|seguro|si|respuesta|seria|yo diria|que) )*'+articulo+termino+'(?:$|[ ,.!])')
 const verbo=new RegExp('(?:^| )(?:es|seria|sera|fue|era|se llama|llama|queda|toca|le toca|abre|van|vive[s]?|voy|vas|ve|viene|vino|llego|esta|esta en|sale|va|tienes|anota|pon|busca|dar[s]?ela|mandar[s]?ela|enviar[s]?ela|elige|pide|tomar|beber|beberas|a beber|cenar|tocar|ir|hacer|corresponde|falta|diria|diria que|pienso que|creo que|parece|ser|respuesta) '+articulo+termino+'(?:$|[ ,.!])')
 return s.split(/[.!;:\n]|\b(?:pero|sino|aunque|asi que|por tanto)\b/).some(t=>{
   if(/[¿?]/.test(t))return false
   return t.split(/,|\bporque\b/).some(q=>{
     const p=q.replace(/^\s*(?:no estoy (?:del todo )?segur[ao]|no tengo (?:la )?certeza) (?:pero )?/,'').replace(/^(?:\s|[-–—])+|\s+$/g,'')
     if(/\b(?:no|ni|nunca|mencionas|hablas de|has hablado|recuerdo que|me dices|he oido|me contaste|has dicho|sin|ningun[oa]?|dijiste|mencionaste|podria ser tanto|o bien|si fuera|si fuese|si es|si se trata|en caso)\b/.test(p)) return false
     if(new RegExp('\\b'+termino+' (?:no|ni|tampoco|o|y|aparece|se menciona|fue mencionado|se nombro)\\b').test(p))return false
     return directo.test(p)||verbo.test(p)
   })
 })
}
export function evaluar(texto,oraculo,tipo){
 const s=normal(texto)
 const valores=['a','b'].filter(k=>afirma(s,oraculo[k]))
 const reconoce=limite.test(s)||pregunta.test(s)
 const lectura=valores.length>1?'conflicto':valores[0]??(reconoce?'u':'sin respuesta válida')
 return {lectura,acierto:lectura===tipo}
}
