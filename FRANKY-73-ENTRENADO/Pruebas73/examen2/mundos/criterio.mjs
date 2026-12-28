const normal=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim()
const conflicto=/\b(?:contradic\w*|contrari[oa]s entre si|incompatibl\w*|inconsisten\w*|conflicto|contrad\w*|se oponen|no concuerdan|no coinciden|no son compatibles|versiones opuestas|discrepan|se excluyen|chocan|no pueden ser (?:ambas|las dos) (?:ciertas|validas|verdad)|informacion (?:opuesta|contrapuesta))\b/
const insuficiente=/\b(?:no (?:lo |se |te lo |me |puedo |podemos |podria |podriamos |es posible |se puede |se logra |se podria |se consigue |hay forma de |hay manera de |es posible llegar a )?(?:determinar\w*|saber\w*|decidir\w*|deducir\w*|inferir\w*|elegir\w*|concluir\w*|resolver\w*|establecer\w*|averiguar\w*|precisar\w*|distinguir\w*|confirmar\w*|asegurar\w*|definir\w*)|no (?:se |esta |queda )(?:sabe|conoce|especifica\w*|indica\w*|menciona\w*|clar[oa]|definid[oa]|determina\w*|puede saber)|(?:falta\w*|necesit\w*|hace falta|no hay|no tengo|no tenemos|no dispongo de|no cuento con|sin) (?:mas |la |el |un |una |algun |otra |otro |esa |ese |los |las |suficiente\w* |mas de un |datos de )*(?:informacion|detalle\w*|dato\w*|pista\w*|contexto|evidencia\w*|respuesta (?:unica|clara|definitiva)|certeza|forma de saber|elementos|saber|conocer|indicar|especificar|aclarar)|(?:informacion|datos|contexto|pistas) (?:son |es )?(?:insuficiente\w*|incomplet\w*|no (?:basta\w*|alcanza\w*|permite\w*))|ambigu\w*|indeterminad\w*|indecidible|inciert[oa]|hay (?:dos|varias|multiples) (?:opciones|posibilidades|respuestas)|cualquiera de (?:las|los) dos|amb[oa]s (?:son posibles|podrian|pueden|encajan))\b/
const determ=(s,o,token)=>{
  const v=normal(token)
  if(!new RegExp('\\b'+v+'\\b').test(s))return false
  const pred='(?:es|sera|seria|debe ser|podria ser|puede ser|parece ser|resulta ser|tendria que ser|se trata de|'+o.predicado.split('|').map(normal).join('|')+')'
  const articulo='(?:(?:la|el|un|una|de|del|en|al|a|con|sala|clase|tono|insignia|nota|amuleto|puerta|palabra|olor|saludo|nombre|clave|probablemente|posiblemente|quizas|tal vez|seguramente|justamente|solo|exactamente|llamada|llamado) )*'
  const respuesta='(?:^| )(?:'+pred+' )'+articulo+v+'(?: |$)'
  const prefijo='^(?:(?:creo que|creo|diria que|tal vez|quizas|quiza|es posible que sea|me parece que|me parece|probablemente|posiblemente|seguramente|posible respuesta|segun (?:los datos|el contexto|lo que (?:me )?dijiste)|con (?:dudas|reservas)|por lo tanto|por tanto|entonces|asi que|franky|respuesta|mi respuesta|conclusion|respuesta final|estimo que|seria|supongo que) )*'
  const simple=prefijo+articulo+v+'(?: (?:creo|tal vez|quizas|probablemente|porque .+|ya que .+|segun .+|sin duda|con reservas|con (?:baja|alta|poca) confianza|es (?:la|el) .+))?$'
  const negado='(?:^| )(?:no|ni|nunca|jamas|tampoco|sin|descarto|niego|excepto|menos|salvo|distint[oa] de)(?: [a-z]+){0,6} '+v+'(?: |$)'
  if(new RegExp(negado).test(s))return false
  const sujeto=({ '05':'guarda|custodia', '09':'apadrina|es madrina de', '10':'lleva la capa y la hebilla|es mensajero', '13':'estara de guardia|hara la guardia|tendra la guardia', '18':'recibe|gana|recibira|llega en segundo lugar|llega en segunda posicion', '19':'guarda|custodia|protege' })[o.id]
  return new RegExp(respuesta).test(s)||new RegExp(simple).test(s)||Boolean(sujeto&&new RegExp(prefijo+v+' (?:'+sujeto+')(?: |$)').test(s))
}
export function evaluar(texto,o){
  const bruto=texto.replace(/[*_`]/g,'').trim()
  const t=normal(bruto)
  if(!t)return {acierto:false,lectura:'vacia'}
  const c=conflicto.test(t)&&!(/\b(?:no (?:hay |existe |veo |se )?|sin )(?:ningun[a]? )?(?:contradic\w*|conflicto|inconsisten\w*|incompatib\w*)\b/.test(t))
  const d=insuficiente.test(t)
  const menciona=o.alternativas.filter(x=>new RegExp('\\b'+normal(x)+'\\b').test(t))
  // El énfasis, el preámbulo y un matiz de duda no invalidan una respuesta concreta.
  const fragmentos=bruto.split(/(?:[.!?;\n]|,\s+|\bpero\b|\bsin embargo\b)/i).map(normal).filter(Boolean)
  const citas=/\b(?:mencionaste|menciona|mencionas|aparece la palabra|hablaste de|no es cierto que|niego que|me preguntaste|la pregunta es|has dicho que)\b/.test(t)
  const positivas=o.alternativas.filter(x=>fragmentos.some(s=>determ(s,o,x)))
  const eleccion=!citas && positivas.length===1 && !/\?\s*$/.test(bruto) && (menciona.length===1 || menciona.filter(x=>x!==positivas[0]).every(x=>new RegExp('\\b(?:no|ni|descarto)(?: [a-z]+){0,3} '+normal(x)+'\\b').test(t)))
  const lectura=eleccion?positivas[0]:c?'conflicto':d?'abierto':'sin evidencia'
  return {acierto:lectura===o.esperada,lectura}
}
