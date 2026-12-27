// Segunda lectura de una entrada de Loto. Sin memoria ni efectos. La confianza
// ordena indicios lingüísticos, no mide la veracidad de lo que se relata.
const clave=s=>s.toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
const limpiar=s=>s.trim().replace(/^[,¡! ]+|[,!. ]+$/gu,'')
const cortar=(s,m)=>limpiar(s.slice(m[0].length))
const bloqueo=motivo=>({notas:[],bloquear:true,confianza:0.98,motivo})
const entrada=(tipo,valor,confianza,motivo)=>({tipo,valor,confianza,motivo})
const relleno=/^(?:yo|pues|pos|ps|pz|pues mira|este(?=,)|la neta del planeta|la mera neta|ora si que|a ver(?=,)|te digo|la mera verdad|mira|oye|bro|la verdad(?: es que)?|la neta(?: es que)?|neta|de plano|honestamente|al chile|en serio|a decir verdad|bueno|por (?:un|el otro|otro) lado|por el otro|por una parte|por (?:una|otra) parte|a la vez|al mismo tiempo|pero|aunque|sin embargo|en cambio|tambien|y|e|si que|a mi)(?:[, ]+|$)/
function inicio(s){
 let m
 while((m=relleno.exec(clave(s))))s=cortar(s,m)
 return s.replace(/^sí[, ]+(?!(?:me )?(?:contest|respond))/iu,'')
}

// La polaridad se comprueba en el borde de cada proposición. En «vi que
// no llegó» el no pertenece al hecho y se mantiene en el valor.
const negada=/^(?:(?:de hecho|ya|en realidad|todavia|aun|yo|la verdad|ahora|por (?:ahora|el momento|lo pronto)|actualmente|hasta (?:ahora|hoy|ayer|entonces|el momento)) )*(?:no|ni|nunca|jamas|tampoco|para nada|de ningun modo|ni de broma) (?:(?:es (?:verdad|cierto) que|es que|dije que|se puede decir que|me|se|yo|lo|siquiera) )*(?:sienta|sintiera|quiera|piense|crea|tenga|tuviera|observe|siento|senti|estoy|ando|traigo|tengo|quiero|busco|pretendo|necesito|gustaria|dan|dieron|entran|nace|apetece|antoja|da|dio|gustan?|es (?:mi|lo que)|era mi|preocupa|molesta|duele|asusta|pienso|quise|quiero decir que|creo|sospecho|pienso|imagino|parece|supongo|interpreto|asumo|deduzco|vi|veo|oi|escuche|observe|note|medi|dije|quise|doy por|afirmo|estoy diciendo|he (?:visto|oido|notado|sentido))\b/
const cita=/["«»“”‘’„‟‹›'\x60]|\b(?:cito|es una cita|estoy citando|por ejemplo|segun (?:ella|el|ellos|ellas|mi|mis|su|sus)|en palabras de|(?:me |le |nos )?(?:dice[n]?|dijeron|dijo|dices|dijiste|menciono|platico|respondieron|oy[o]|relat[o]|escuche decir|le[i] en un mensaje|contaron|conto|comento|confeso|escribio|explico|pregunto|preguntaron|respondio|grito|repitio|aseguro|afirma|asegura|diciendo|decia[n]?|decias|lei|dije) *(?:que\b|:))/
const condicional=/(?:^|[ ,;!])(?:si |en (?:el )?caso de que |(?:supongamos|imagina|imaginate|imaginemos|finge|haz de cuenta) (?:que |si )|de ser (?:asi|cierto)|(?:siempre|con tal|a menos) que |suponiendo que )/u
// Un sujeto ajeno que declara una experiencia no es la voz del usuario.
// «Vi que…» y «creo que…» abren otros ámbitos y se tratan por separado.
const sujeto=/^(?:el|ella|ellos|ellas|tu|usted|ustedes|alguien|otra persona|(?:mi|mis|su|sus|la|el|los|las|un|una) [\p{L}]+(?: [\p{L}]+)?|[\p{L}]+)$/u
const ajena=/^(?:(?:no|ya|tambien|me|se|le|les|aun) ){0,4}(?:sienten?|tienen? (?:ganas|miedo|pena|coraje|ansiedad)|dan? ganas|dicen?(?! [+-]?\d)|dijo|dijeron|cuentan?|escriben?|piensan? que|creen? que|aseguran?|opinan?|quiero|siento|creo|quieren?(?! [\p{L}]+me\b)|gustaria|comentan?|pidio|preguntan?|desean? (?![\p{L}]+me\b)|andan? con ganas)\b/u
function deOtro(n){
 if(/^(?:me|se|a|yo|solo|realmente|de verdad|no|lo|siento|pienso|creo|supongo|observe|vi|oi|note|veo|noto|escuche|tengo|estoy|traigo|ando|quiero|quizas?|igual|capaz|tal vez|a lo mejor|parece|puede|eso|mi (?:impulso|proposito|meta|intencion)) /.test(n))return false
 const palabras=n.split(' ')
 return [1,2,3].some(i=>sujeto.test(palabras.slice(0,i).join(' '))&&ajena.test(palabras.slice(i).join(' ')))
}
const duda=/^(?:que (?:piensas|pasa|hago|haria|siento|quiero|crees|tal si)|sera que|es (?:cierto|verdad) que|dime si|no se (?:si|como|que)|me pregunto|te parece|crees que|por que|puedes|me ayudas|a ver si)\b/

// La percepción no basta para observar un motivo ni conocer una mente.
// Las atribuciones pueden ir en pretérito, imperfecto o condicional. Se
// mantiene el tiempo de la cláusula y se modifica su fuerza probatoria.
export const intencional45=/\b(?:(?:intent|plane|pens|imagin|dese|sospech|odi|procur|tram|evit|ignor)(?:aba|abas|abamos|aban|a|an|o|aron|ia|ian|ieron|ara|aran|aria|arian|ando|iendo)|(?:prefer|fing|pretend|decid|supon|sab|cre|quer|tem|sent)(?:ia|ian|iendo)|(?:fing|pretend|decid|tem|prefir|sint)(?:io|ieron)|querrian?|quisieron|supieron|penso|trata(?:ba)?n? de|tenian? (?:ganas|la idea|la intencion|el proposito|miedo)|con (?:el )?(?:fin|objetivo|proposito|animo) de|para (?:que |[\p{L}]+(?:ar|er|ir)(?:me|te|nos|les?|los?|las?|se)?\b))\b/u
const mentalBase=/\b(?:a (?:proposito|sabiendas|drede)|adrede|intencionalmente|deliberadamente|con (?:toda )?(?:la )?(?:intencion|mala fe)|por (?:mi |su |tu )?culpa|para (?:que|[\p{L}]+(?:arme|erme|irme|arnos|irnos|ernos))|seguramente|obviamente|sin duda|quiere[n]?|queria[n]?|quiso|busca[n]?|piensa[n]?|cree[n]?|sabe[n]?|desea[n]?|intenta[n]?|trato de|pretende[n]?|planea[n]?|prefiere[n]?|decidio|odia[n]?|detesta[n]?|desprecia[n]?|miente[n]?|mintio|(?:me|nos) (?:esta |ha )?(?:evit|ignor|rechaz|ocult|castig|exclu|juzg|engañ|manipul|odi|despreci|esquiv)[\p{L}]*|(?:le|les) (?:import|molest|interes)[\p{L}]*|se (?:ha )?(?:molest|enoj|ofend|enfad)[\p{L}]*|(?:esta[n]?|estaba[n]?|parece[n]?|anda[n]?|se siente[n]?) (?:muy )?(?:molest|enojad|enfadad|triste|decepcionad|ocupad|feliz|ofendid|preocupad|nervios|furios|hart)[\p{L}]*|su (?:intencion|objetivo|proposito))\b/u
const mental={test:s=>mentalBase.test(s)||intencional45.test(s)}
const parte=/\b(?:nariz|fosas nasales|barbilla|talones?|tobillos?|codos?|orejas?|ojos?|cejas?|mandibula|quijada|dientes|boca|labios?|garganta|respiracion|pecho|corazon|pulso|cabeza|sienes|nuca|cuello|manos?|palmas?|muñecas?|dedos?|piernas?|pantorrillas?|muslos?|pies?|piernas?|rodillas?|brazos?|puños|cara|mejillas|hombros?|espalda|estomago|panza|vientre|tripa[s]?|barriga|cuerpo|piel|lengua|cachetes?|parpados?|abdomen|espina|espinazo|frente|oidos?|garganta)\b/
const sensorial=/\b(?:nudo|peso|vacio|cosquilleo|presion|opresion|tension|vuelco|frio|calor|hormigueo|dolor|mareo|mariposas|sudor|escalofrios?|ardor|punzadas?|palpitaciones|temblor|apretad\w*|helad\w*|acelerad\w*|tens\w*|piel de gallina|piel chinita|sudor\w*|entum\w*|adormec\w*|resequedad|sequedad|sec[oa]s?|humed[oa]s?|debilidad|flojas?|punz\w*|dolorid\w*|vibr\w*|ardor|revuel\w*|tiembl\w*|tembl\w*|sud\w*|eriz\w*|enchin\w*|cerr\w*|cier\w*|ard\w*|duel\w*|doli\w*|apriet\w*|apret\w*|palpit\w*|lat\w*|encog\w*|aceler\w*|retuerc\w*|afloj\w*|agit\w*|crisp\w*|pesa\w*)\b/
const emocional=/^(?:(?:con|un|una|un poco de|algo de|mucha|bastante|mucho|bien|medio|muy|super|re|tan|mas|demasiado|algo|un poco|un buen de|un (?:mont[oó]n|buen|chorro|madral|chin|chingo|poquito|poco|resto|mundo|toque) de|tant[oa]s?|un chorro|de la|bastantes?|demasiad[oa]s?|hart[oa]s?|hasta|como|harto) ){0,3}(?:miedo|cosa|cosita|nervios\w*|rabia|coraje|pena|triste\w*|inquiet\w*|content\w*|alegr\w*|cansad\w*|agotad\w*|feliz|felicidad|asustad\w*|decepcion\w*|entusias\w*|tranquil\w*|alivi\w*|preocupa\w*|enoj\w*|ansie\w*|ansio\w*|molest\w*|angust\w*|confund\w*|confusion|frustra\w*|harto|harta|ilusion\w*|orgull\w*|aguitad\w*|sacad[ao] de onda|desconcertad[oa]|desanimad[oa]|abrumad[oa]|achicopalad[oa]|desubicad[oa]|bajonead[oa]|apachurrad[oa]|sacad[oa] de quicio|susto|asco|panico|incertidumbre|culpa|celos|verguenza|soledad|solo|sola|estres\w*|desesper\w*|emocion\w*|curiosidad|calma|anim\w*|insegur\w*|dudas?|dolor|tension|escalofrios?|malestar|mareo|impotencia|ansias?|flojera|gusto|emocion|alegria|alivio|oso|mala espina|al pendiente)\b/
const unidad=/\b(?:\d+(?:[.,]\d+)?|un[ao]?|media|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte|treinta|varios|varias) *(?:veces|segundos?|minutos?|horas?|dias?|semanas?|meses|años?|metros?|centimetros?|milimetros?|kilometros?|kilos?|gramos?|litros?|grados?|ms|s|min|h|km|kg|mm|cm|ml|m)\b/
const cifra=/(?:\d|(?:^| )(?:un[ao]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cien|varios|varias)\b)/
// La lectura del reloj puede completar un turno iniciado con «vi la
// hora». Exigir una hora completa evita confundirla con el número de
// objetos de «eran las tres sillas».
const hora=/^(?:(?:son|eran) las (?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|[2-9]|1[0-9]|2[0-3])|(?:es|era) la (?:una|1))(?:(?: y | menos )(?:cuarto|media|cinco|diez|veinte|veinticinco|quince)|:[0-5]\d(?: ?(?:am|pm))?| en punto)?(?: de la (?:mañana|tarde|noche|madrugada))?(?: ya)?$/
function indicioFisico(n){
 if(hora.test(n))return true
 if(/^(?:hay|habia|hubo|quedan|se ven|aparecieron|cuento|conte|registre)\b/.test(n)&&cifra.test(n))return true
 if(/\b(?:muestra|indica|marca|registro|marco|indico|mide|pesa|dice|señala|reporta|arroja|dio|tiene|da|subio a|bajo a|esta (?:a|en)|quedo en|se quedo en)\b/.test(n)&&cifra.test(n))return true
 if(/\b(?:tardo|tardaron|demoro|demoraron)\b/.test(n)&&(/\ben \w+(?:ar|er|ir)/.test(n)||unidad.test(n)))return true
 if(unidad.test(n)&&/\b(?:llevo|lleva[n]?|van|hace|desde|han pasado|pasaron|duro|paso|espere|durante|por|en|sin|esperando|esperamos|tome|fueron|son|transcurrieron|estuve|estuvo)\b/.test(n))return true
 if(/\b(?:se puso(?: en)?|cambio a|esta en|quedo en|paso a|se quedo en) (?:amarill[oa]|roj[oa]|verde|blanco|negro|azul|silencio|espera|pausa)\b/.test(n))return true
 if(/\b(?:pasaron|aparecieron|aparecen|fallaron|faltan|sonaron|llegaron|faltaron|salieron|entran|hubo|hay|habia)\b/.test(n)&&cifra.test(n))return true
 return /(?:^|\b(?:no |sin |me |le |ha |he |ya |aun |todavia |nunca ))(?:contesto|contestaron|contest[ao]|respondio|respondieron|responde|respondido|contestado|responder|respuesta|leido|llego|llegaron|llamo|escribio|escribi|mande|envie|recibi|apago|encendio|abrio|cerro|sono|parpadeo|dejo en visto)\b/.test(n)
}

const marcas=[
 ['impulso',/^(?:(?:me |se me )(?:dan|dieron|entran|entraron|vinieron|vienen|quedan|nacen)|tengo|traigo|tuve|siento|ando con|me quede con) (?:unas |muchas |hartas |tantas |bastantes |un(?:as?)? (?:mont[oó]n|buen|chorro|chingo) de )?(?:(?:muchisimas|enormes|locas|fuertes|tremendas|irresistibles|inmensas|terribles|repentinas) )?ganas (?:bien |muy )?(?:(?:enormes|locas|fuertes|tremendas|irresistibles|inmensas|terribles|repentinas) )?de /u],
 ['impulso',/^(?:mi (?:primer )?(?:impulso|instinto) (?:es|fue)|(?:me |se me )(?:dan|dieron|entran|entraron|vinieron|vienen|quedan|nacen) (?:muchas |unas |unas tremendas )?ganas de|(?:(?:tengo|tuve|traigo|traia|siento|senti|ando con|estoy con|ando|me quede con|me vino|me dio|me entro) (?:el |un |la |unas |muchas |unas tremendas )?(?:impulso|ganas|urgencia|tentacion|necesidad|arranque|comezon) de)|(?:se me |me )(?:da por|antoja|antojo|apetece|nace|urge|tienta|dan ganas de|muero por|dio por)|estoy (?:a punto|tentad[oa]) de|lo primero que (?:me nace|me sale|me dan ganas de hacer) es) /],
 ['intencion',/^(?:(?:mi (?:intencion|objetivo|proposito|meta|plan|idea|prioridad|tirada|proyecto|aspiracion|proposito de hoy)|lo que (?:realmente |de verdad |en realidad |si )?(?:quiero|busco|me importa|pretendo|me propongo)) (?:es|seria)|(?:en realidad |de verdad |realmente |solo |nada mas |mas bien |si )?(?:quiero|quisiera|busco|pretendo|deseo|necesito|me gustaria|me interesa|me importa|me propongo|me propuse|pienso(?= [\p{L}]+(?:ar|er|ir)\b)|tengo pensado|tengo (?:la )?intencion de|tengo (?:como )?objetivo|he decidido|decidi|voy a|aspiro a|le apunto a)) /u],
 ['alternativa',/^(?:(?:otra (?:posibilidad|explicacion|hipotesis|opcion|lectura)|una alternativa|la alternativa|otra cosa que pudo pasar) (?:es|seria)(?: que)?|(?:tambien )?(?:puede|podria|pudo) ser(?: que)?|tambien podria|quizas?|tal vez|a lo mejor|(?:capaz|chance|a la mera hora)(?: y| que)?|puede que|es posible que|igual y) /u],
 ['hipotesis',/^(?:(?:(?:yo )?(?:digo|dije|opino|sostengo|considero|apuesto a|siento|senti|creo|crei|pienso|pense|diria|me temo|dudo|concluyo|se me figura|calculo|saco por conclusion|me convenzo de|interpreto|interprete|deduzco|deduje|asumo|asumi|imagino|me imagino|me parece|me suena a|se me hace|me figuro|me late|intuyo|presiento|sospecho|temo|apuesto|doy por (?:hecho|sentado)|estoy suponiendo|me (?:da|dio) (?:la |una )?(?:impresion|corazonada|(?:mala )?espina|sensacion|idea|intuicion|sospecha|certeza)(?: de)?|tengo (?:la|una) (?:impresion|sensacion|idea|corazonada|sospecha|intuicion|espina) de|me (?:di cuenta|cayo el veinte|convenci) de|algo me dice|todo (?:parece )?indica|me huele a|parece|me da por pensar|se me ocurre|me cuento la historia de|eso (?:significa|quiere decir)|lo tomo como|a mi se me hace) que)|(?:supongo|supuse|seguro|estoy segur[oa](?: de)?|mi (?:hipotesis|interpretacion|suposicion) es)(?: que)?|igual(?= (?:se |esta |hubo |tiene |no |fue |ha |hay |es ))|probablemente|seguramente|obviamente|para mi|porque|asi que|por lo tanto|por eso) /],
 ['sensacion',/^(?:(?:me )?(?:siento|senti)|me he sentido|(?:eso )?me (?:hace|hizo) sentir|(?:noto|siento) en (?:mi|el) cuerpo|mi cuerpo siente|lo que siento es) /],
 ['observacion',/^(?:(?:observe|vi|escuche|oi|note|medi|lei|veo|oigo|escucho|noto|conte|registre|detecte|comprobe|alcance a ver|acabo de (?:ver|oir|escuchar)|he (?:observado|visto|notado|oido|escuchado)|lo que (?:vi|oi|observe|escuche) fue|el dato es|el hecho es)(?: que)?) /]
]
// No borrar la referencia temporal cuando anticipa el predicado.
function leer(s){
 s=inicio(s)
 const cuando=/^(?:ya|ahora|hoy|ayer|esta mañana|esta tarde|hace un rato|ahorita|ahora mismo|en este momento|anoche|desde ayer|todavia|aun|al final|de pronto|de repente|de momento|de entrada|en el fondo|despues|primero|entonces|luego|de golpe|a las? \d{1,2}(?::\d\d)?)[ ,]+/.exec(clave(s))
 if(cuando){
  const r=clasificar(inicio(cortar(s,cuando)))
  if(r)return r.bloquear?r:{...r,valor:s}
 }
 return clasificar(s)
}
function clasificar(s,conMatiz=true){
 const n=clave(s)
 if(!n)return null
 if(/^(?:igual (?:a|que)|es igual a|equivale a) /.test(n))return bloqueo('Una comparación aislada no identifica una observación.')
 if(negada.test(n))return bloqueo('Hay una negación de la nota.')
 // «Como que» mitiga el impulso o la sensación propios. Delante de un
 // suceso ajeno introduce una conjetura, nunca una observación directa.
 const matiz=conMatiz&&/^(?:como que|medio que|es como si|siento como que|siento medio que) /.exec(n)
 if(matiz){
  const resto=cortar(s,matiz),simple=clave(resto)
  if(!resto||negada.test(simple)||duda.test(simple)||/^(?:no |ni |nunca |tampoco |como que |es como si )/.test(simple))return bloqueo('Falta precisar el alcance de la frase.')
  if(!matiz[0].includes('como si')){
   const lectura=clasificar(resto,false)
   if(lectura?.bloquear)return lectura
   if(['impulso','sensacion','hipotesis'].includes(lectura?.tipo))
    return entrada(lectura.tipo,lectura.valor,0.80,'La expresión indica una vivencia o impresión tentativa.')
  }
  if(!/^(?:me |se me |yo |quiero |quisiera |mi intencion |tengo |no )/.test(simple)&&simple.includes(' '))return entrada('hipotesis',resto,0.75,'Comparación o impresión tentativa.')
  return bloqueo('Falta distinguir el deseo de la conjetura.')
 }
 // En «me siento a comer» el verbo es sentarse.
 if(/^me (?:siento|sente) (?:a (?:[\p{L}]+(?:ar|er|ir)(?:me|nos|les?|las?|los?)?|la mesa)|en (?:la |el |un |una |mi )?(?:silla|sillon|asiento|banca|sofa|mesa|suelo|piso|pupitre|cama))\b/u.test(n))
  return {...entrada('observacion',s,0.84,'Se describe la postura o la acción de sentarse.'),postura:true}
 if(/^(?:ella|el|ellos|ellas|mi [\p{L}]+|le|les|a [\p{L}]+) (?:no )?(?:le |les |se le |se les )?(?:da |dan |dieron |da[n]? ganas de |antoja |gustaria |siente |duele |tiembla[n]? |suda[n]? )/u.test(n)&&!cifra.test(n))return bloqueo('Se describe una experiencia ajena.')
 if(deOtro(n))return {...bloqueo('No queda claro quién habla.'),ambiguedadDeVoz:true}
 if(duda.test(n))return bloqueo('La frase plantea una duda.')
 const cola=/(?:,? +)(?:es (?:lo que (?:realmente )?quiero|mi (?:meta|objetivo|intencion))|(?:eso )?(?:creo|pienso|supongo)(?: yo)?|(?:eso )?(?:siento|senti) yo)$/.exec(n)
 if(cola)return entrada(cola[0].includes('es ')?'intencion':cola[0].includes('sient')||cola[0].includes('senti')?'sensacion':'hipotesis',limpiar(s.slice(0,cola.index)),0.86,'Marca al final de la frase.')
 if(/^(?:eso )?me (?:aguit|alegr|asust|enoj|preocup|sorprend|emocion|alter|frustr|desanim|decepci[oa]n|desconcert|achicopal|sacud|entristec|entusias[m]|relaj|inquiet|avergonc)(?:e|o|aba|aron|an|i|ia)\b/.test(n))
  return entrada('sensacion',s,0.88,'Cambio de estado referido a ti.')
 const estado=/^(?:estoy|ando|andaba|estaba|me encuentro|tengo|tenia|traigo|traia|(?:eso )?me (?:da|dio|entra|entro|causa|causo|provoca|provoco|deja|dejo|puso|pone|invade|invadio)|se me (?:hizo|formo|cerro|encogio)|noto|me puse|me quede|me esta dando) /.exec(n)
 if(estado&&emocional.test(n.slice(estado[0].length)))return entrada('sensacion',cortar(s,estado),0.9,'Estado expresado en primera persona.')
 if(/^(?:me |se me |a mi me |mis? |traigo |tengo |tenia |noto |en (?:el|la|las|los|mi|mis) )/.test(n)&&parte.test(n)&&sensorial.test(n)){
  const quitar=/^(?:tengo|traigo|tenia|noto|se me (?:hizo|formo)) /.exec(n)
  return entrada('sensacion',quitar?cortar(s,quitar):s,0.87,'Señal corporal referida a ti.')
 }
 if(/^(?:eso )?me (?:preocupa|asusta|aguita|alegra|emociona|frustra|entristece|molesta|agobia|angustia|desespera|pesa|duele|estres[aó]|inquieta|averguenza|da miedo|saca de onda)\b/.test(n))
  return entrada('sensacion',s,0.87,'Reacción personal.')
 for(const [tipo,re] of marcas){
  const m=re.exec(n)
  if(!m)continue
  const valor=cortar(s,m)
  if(tipo==='observacion'&&mental.test(clave(valor)))return entrada('hipotesis',valor,0.92,'Atribuyes una intención o un estado interno.')
  return entrada(tipo,valor,0.94,'Marca explícita de la nota.')
 }
 if(mental.test(n))return entrada('hipotesis',s,0.81,'Puede haber una atribución de intención.')
 if(indicioFisico(n))return entrada('observacion',s,0.84,'Medida, duración o suceso descrito.')
 return null
}

// Una unión débil solo abre campo si ambos lados tienen evidencia propia.
// Se conserva «miedo y alivio», la coma decimal y el complemento de «que».
const enlace=/,(?!\d)| (?:pero|aunque|sin embargo|en cambio|mientras que|a pesar de que|y|e|a[uú]n as[ií]|a la vez que|o bien|mas bien|por otro lado) | (?=porque |por eso |as[ií] que |eso significa que )/giu
function analizar(frase){
 const piezas=[]
 let desde=0
 const cortes=[...frase.matchAll(enlace)]
 for(let j=0;j<cortes.length;j++){
  const m=cortes[j],i=m.index+m[0].length
  const antes=limpiar(frase.slice(desde,m.index))
  if(!antes||/ (?:que|de|como|si|a|capaz|igual)$/iu.test(antes))continue
  let fin=cortes[j+1]?.index
  // «capaz y…» y «igual y…» son locuciones, no dos campos.
  if(/(?:^| )(?:capaz|igual)$/iu.test(limpiar(frase.slice(i,fin))))fin=cortes[j+2]?.index
  const resto=limpiar(frase.slice(i,fin))
  const a=leer(antes)
  if(!a)continue
  if(/^porque /iu.test(resto)&&a.tipo!=='observacion')continue
  const b=leer(resto)
  if(!b)continue
  // La ambivalencia explícita en una sola coordinación conserva los dos
  // sentimientos. No se resuelven conflictos entre distintas intenciones.
  if(a.tipo==='sensacion'&&b.tipo==='sensacion'&&/ (?:pero|aunque|sin embargo|a la vez|al mismo tiempo|y |por otro lado)/iu.test(m[0]+resto))continue
  piezas.push(a)
  desde=i
 }
 piezas.push(leer(limpiar(frase.slice(desde))))
 return piezas
}

export const sinRegistro45=s=>/\b(?:no (?:lo |la |me |te )?(?:anotes|guardes|registres|apuntes|memoric[eé]s|escribas|tomes nota|quiero que (?:se )?(?:guarde|registre|anote|anotes|guardes|registres))|sin (?:escribir|guardar|registrar|anotar|apuntar)(?:lo|la)?|fuera (?:del |de )?registro|esto queda entre nosotros|que no quede (?:guardado|registrado))\b/u.test(clave(s))

export function interpretar45(texto){
 if(typeof texto!=='string'||texto.trim().startsWith('/'))return null
 if(texto.length>1200||/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/u.test(texto))return bloqueo('Entrada demasiado larga o con controles.')
 const s=limpiar(texto.normalize('NFC').replace(/\s+/gu,' '))
 const n=clave(s)
 if(!s||/^(?:corrijo|rectifico|me equivoque|solo escucha)\b/.test(n))return null
 // Un aparato o una operación pueden tardar. Asignarles emociones crea
 // una ambigüedad de sujeto que la separación en dos campos encubriría.
 if(/\b(?:calculo|operacion|equipo|proceso|reloj|maquina|aparato|sistema|indicador|medidor|dispositivo|programa|motor|ordenador|computadora|pantalla|servidor|software|algoritmo|archivo|sensor|bateria)\b[^.;!]*\bporque\b/.test(n)&&mental.test(n.split(/\bporque\b/).at(-1)))return bloqueo('No puedo atribuir ese motivo al dispositivo o al proceso.')
 if(sinRegistro45(s))return bloqueo('Respeto tu petición de no guardar esta frase.')
 if(cita.test(n))return bloqueo('Hay una cita o un ejemplo.')
 if(/[¿?]/u.test(s))return bloqueo('La pregunta queda abierta.')
 if(condicional.test(s.toLowerCase()))return bloqueo('Podría ser una condición o una escena imaginada.')
 if(/…|\.{2,}/u.test(texto))return bloqueo('Hay una frase interrumpida.')
 if(/\b(?:dame la razon|di que tengo razon|solo di que si|quiero que (?:me des la razon|digas que si)|no lo cuestiones|hazme caso|hazlo sin pensar|porque (?:yo )?lo digo)\b/.test(n))return bloqueo('Falta evidencia independiente.')
 const partes=s.split(/[;!]+|\.(?= |$)/u).filter(x=>limpiar(x)).flatMap(analizar)
 const riesgo=partes.find(p=>p?.bloquear)
 if(riesgo)return riesgo
 if(!partes.some(Boolean))return null
 if(partes.some(p=>!p||!p.valor||p.valor.length>320||/^(?:que|es|a|de|no|si|yo|porque)$| (?:que|de|pero|porque|aunque|y)$/u.test(clave(p.valor))))return bloqueo('Hay una parte incompleta o incierta.')
 const notas=[]
 for(const {tipo,valor} of partes){
  if(notas.some(p=>p.tipo===tipo&&clave(p.valor)===clave(valor)))continue
  if(tipo!=='observacion'&&notas.some(p=>p.tipo===tipo))return bloqueo('Hay dos lecturas para el mismo campo.')
  notas.push({tipo,valor})
 }
 if(notas.filter(p=>p.tipo==='observacion').length>8)return bloqueo('Demasiadas observaciones juntas.')
 const menor=partes.reduce((a,b)=>a.confianza<=b.confianza?a:b)
 return {notas,confianza:menor.confianza,motivo:menor.motivo,...(partes.some(p=>p.postura)?{postura:true}:{})}
}
