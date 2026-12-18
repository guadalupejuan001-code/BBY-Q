// Una sola proposición y, si existe, su explicación. No consulta el perfil,
// no conserva frases ni comprueba que lo relatado haya ocurrido.
const normal=s=>s.toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
const limpiar=s=>s.replace(/^[\s,¡!]+|[\s,.!]+$/gu,'')
const salida=(tipo,motivo,observacion='',hipotesis='',fuente='')=>({tipo,observacion,hipotesis,fuente,motivo})
const duda=motivo=>salida('incierta',motivo)
const interna=s=>salida('hipotesis','Se atribuye un estado interno o un motivo que falta comprobar.','',s)
const declarada=(autor,contenido)=>salida('fuente','El contenido se atribuye a una fuente. Falta una comprobación independiente.','',contenido,autor)
const separada=(acto,razon)=>salida('separada','La acción relatada y su posible explicación tienen distinto respaldo.',acto,razon)

// Flexiones en tercera persona. Se conserva el acento verbal para distinguir
// «muestro» de «mostró», «abrió» de «abriría» y «cambio» de «cambió».
const formas=new Map()
function registrar(tipo,lista){
 for(const item of lista.trim().split(/\s+/u)){
  const [inf,presente,pasado,participio]=item.split('/')
  const base=inf.slice(0,-2),ar=inf.endsWith('ar')
  const p=presente||base+(ar?'a':'e')
  const t=pasado||base+(ar?'ó':'ió')
  const imperfecto=base+(ar?'aba':'ía')
  const pasadoPlural=pasado?pasado.replace(/ió$|ó$|o$/u,'')+(pasado.endsWith('jo')||pasado.endsWith('yó')?'eron':'ieron'):base+(ar?'aron':'ieron')
  for(const v of [p,p+'n',t,pasadoPlural,imperfecto,imperfecto+'n'])formas.set(v,{tipo,inf})
  formas.set(participio||base+(ar?'ado':'ido'),{tipo,inf,auxiliar:true})
  formas.set(base+(ar?'ando':'iendo'),{tipo,inf,auxiliar:true})
 }
}
registrar('acto',`
 abrir/abre//abierto cerrar/cierra subir bajar cambiar mover/mueve aplazar adelantar
 retrasar cancelar quitar dejar poner/pone/puso/puesto cortar apagar encender/enciende//encendido
 retirar tapar romper/rompe//roto bloquear desconectar girar doblar cruzar
 pasar saltar parar frenar acelerar detener/detiene/detuvo entrar salir
 llegar regresar volver/vuelve//vuelto marchar caminar alejar acercar tocar
 esconder apartar empujar guardar tomar agarrar tirar lanzar
 correr sentar/sienta levantar sonreír/sonríe/sonrió llorar mirar alzar mostrar/muestra
 saludar faltar tardar demorar contestar llamar colgar/cuelga mandar
 enviar/envía borrar entregar compartir devolver/devuelve//devuelto publicar modificar suspender
 escoger elegir/elige/eligió anotar repetir/repite/repitió imprimir ordenar perder/pierde ganar
 abandonar pagar reunir impedir/impide/impidió mantener/mantiene/mantuvo vender comprar ocupar
 interrumpir liberar aumentar reducir/reduce/redujo hablar llevar traer/trae/trajo renunciar
 usar silenciar eliminar desviar/desvía soltar/suelta firmar solicitar invitar
 arrugar aplaudir marchitar prestar ofrecer/ofrece regalar ceder copiar
 proponer/propone/propuso/propuesto recoger conceder repartir pegar golpear pulsar presionar
 apretar/aprieta encoger voltear gritar manejar conducir/conduce/condujo fallar sonar/suena
 iniciar acudir acompañar pintar cobrar meter sacar montar
 cubrir/cubre//cubierto vestir/viste/vistió limpiar lavar reparar arreglar decorar cocinar
 preparar llenar vaciar/vacía atar agregar servir/sirve/sirvió bailar alargar
 acortar extender/extiende//extendido desplazar estacionar despejar difundir marcar tachar
 colocar gatear acostar/acuesta fotografiar/fotografía encargar redactar elevar plantar
 regar/riega instalar construir/construye/construyó/construido fabricar sujetar apoyar utilizar corregir/corrige/corrigió
 registrar desempacar
`)
registrar('mental',`
 querer/quiere/quiso desear pretender intentar procurar planear pensar/piensa creer/cree/creyó
 sospechar suponer/supone/supuso imaginar decidir preferir/prefiere/prefirió saber/sabe/supo conocer temer
 sentir/siente/sintió olvidar recordar/recuerda odiar detestar envidiar despreciar resentir/resiente/resintió
 enojar enfadar ofender molestar preocupar dudar confiar/confía ignorar
 evitar engañar mentir/miente/mintió juzgar manipular castigar considerar estimar
 aparentar fingir/finge/fingió simular disimular interpretar asumir ansiar/ansía deducir/deduce/dedujo
 presentir/presiente/presintió opinar anhelar idealizar subestimar excluir/excluye/excluyó provocar humillar
 fastidiar desafiar/desafía ocultar apreciar admirar amar rechazar ilusionar
 alegrar avergonzar/avergüenza divertir/divierte/divirtió asustar enfurecer desesperar arrepentir/arrepiente/arrepintió desconfiar/desconfía
 recelar reprochar extrañar añorar valorar lamentar malinterpretar frustrar
 percibir intuir/intuye/intuyó aborrecer disfrutar regocijar apenar angustiar incomodar
 perdonar doler/duele apetecer disgustar emocionar amargar entristecer
`)
registrar('fin','buscar tratar esperar perseguir/persigue/persiguió')
registrar('decir',`
 decir/dice/dijo/dicho contar/cuenta explicar afirmar comentar asegurar mencionar aclarar sostener/sostiene/sostuvo
 declarar indicar anunciar responder comunicar confirmar admitir confesar/confiesa advertir/advierte/advirtió
 revelar informar platicar señalar relatar insistir escribir/escribe//escrito prometer pedir/pide/pidió
`)
for(const [tipo,lista] of [
 ['acto','fue fueron iba iban va van viene vienen vino vinieron dio dieron hizo hicieron rió rieron sonrieron vio vieron leyó leyeron oyó oyeron'],
 ['mental','sabía sabían quisieron creyó creyeron'],
 ['decir','dijeron dijo dice dicen decía decían']
])for(const v of lista.split(' '))formas.set(v,{tipo,inf:v})
// Admitir omisiones de tildes únicamente si hay un sujeto independiente.
const sinTildes=new Map([...formas].map(([v,f])=>[normal(v),f]))
const verbo=(p,i,conSujeto)=>{
 const f=formas.get(p[i])||(conSujeto&&sinTildes.get(normal(p[i])))
 if(!f)return null
 // «Para vender» y «para Marta» son complementos, no formas de parar.
 if(f.inf==='parar'&&normal(p[i])==='para'&&p[i+1]&&!/^(?:el|la|un|una|en|ahi|aqui|a|de|frente|junto)$/.test(normal(p[i+1])))return null
 if(f.auxiliar&&!/^(?:ha|han|habia|habian|esta|estan|estaba|estaban|sigue|siguen|seguia|seguian)$/.test(normal(p[i-1]||'')))return null
 // Algunos verbos de habla también denotan una acción sin proposición.
 if(f.tipo==='decir'&&['responder','escribir','señalar','contar'].includes(f.inf)&&!/^que$/.test(p[i+1]||''))return 'acto'
 if(f.tipo==='fin')return /^(?:para |que |de |(?:no )?[\p{L}]+(?:ar|er|ir)(?:se|nos|les?|las?|los?|me|te)?\b)/u.test(p.slice(i+1).join(' '))?'mental':'acto'
 return f.tipo
}

// Ninguna de estas formas es evidencia directa de la emoción de otra persona.
const estado=/\b(?:estaba[n]?|esta[n]?|parece[n]?|parecia[n]?|anda[n]?|andaba[n]?|se (?:puso|pusieron|quedo|quedaron|siente[n]?|sentia[n]?)|es|son|era[n]?) (?:muy |algo |un poco |bien |bastante |demasiado |mas |tan )?(?:convencid|segur|culpable|desconfiad|conscient|apenad|sorprendid|entusiasm|impacient|ilusionad|avergonzad|perplej|inquiet|euforic|satisfech|arrepentid|celos|envidios|nervios|furios|enfadad|enojad|molest|resentid|feliz|felices|triste|decepcionad|preocupad|angustiad|asustad|orgullos|disgustad|ansios|desesperad|frustrad|content|abrumad|sorprendid|preocupad|alegre|ocupad|ofendid|aburrid|arrepentid|incomod|avergonzad|dolido|confundid|agotad|cansad|insegur|interesad|dispuest|ilusionad|entusiasmad|rabios|satisfech|desanimad|aguitad|apenad|emocionad|hart|aliviad|sorprendid|indiferente|despistad|preparad)[\p{L}]*\b/u
const disposicion=/\b(?:(?:tiene[n]?|tenia[n]?|tuvo|tuvieron|siente[n]?|sentia[n]?|le (?:da|dio|tiene)) (?:much[oa]s? |un poco de |la |el )?(?:miedo|pena|celos|envidia|coraje|ansiedad|resentimiento|rabia|rencor|ganas|intencion|objetivo|proposito|plan|esperanza|verguenza|pavor|asco|odio|cariño)|su (?:intencion|objetivo|proposito|plan) (?:era|es|fue)|(?:le|les) (?:import|molest|interes)\w*)\b/
// Estas locuciones describen un estado privado aunque su verbo, aislado,
// también pueda denotar una acción concreta («hizo» o «dio»).
const estadoFigurado=/\b(?:se (?:hace|hacia|hizo|hacen|hacian|hicieron|ha hecho|han hecho) (?:el|la|los|las) (?:desentendid|distraid|tont|loc|inocente|sord|dormid|ofendid|indiferente|sorprendid|despistad|victima|que no|como que)[\p{L}]*|(?:se )?(?:muere[n]?|moria[n]?|murio|murieron|muert[oa]s?) de (?:ganas|verguenza|pena|celos|envidia|miedo|rabia|curiosidad)|(?:le|les) (?:dolia[n]?|dolio|dolieron|duele[n]?|asusta[n]?|molesta[n]?|preocupa[n]?|da[n]? (?:igual|pena|verguenza|asco|miedo|celos|rabia|envidia|coraje|ansiedad))|(?:se |les? )?(?:muestre[n]?|mostro|mostraron|muestra[n]?) (?:interesad|arrepentid|molest|confundid)[\p{L}]*|(?:no )?(?:ve|ven|mira[n]?) con (?:malos|buenos) ojos|no (?:soporta|aguanta)[n]?|(?:se )?(?:da[n]?|dio|dieron|daba[n]?) cuenta de que)\b/u
const cosa=/\b(?:software|programa|calculo|sistema|proceso|algoritmo|servidor|computadora|operacion|archivo|pantalla|reloj|bateria|maquina|motor|impresora|sensor|telefono|celular|dispositivo|sensor|timbre|grabadora|calculadora|cronometro|televisor|termometro|medidor)\b/
const pronombre=/^(?:el|ella|ellos|ellas|usted|ustedes|alguien|nadie|todos|todas|alguno|alguna|quien)$/
const articulo=/^(?:el|la|los|las|mi|mis|tu|tus|su|sus|un|una|unos|unas|ese|esa|esos|esas|este|esta|aquel|aquella|nuestro|nuestra|nuestros|nuestras|otro|otra)$/
function sujeto(s){
 const palabras=normal(s).split(' ')
 if(pronombre.test(normal(s)))return true
 if(palabras.length<2)return /^\p{Lu}[\p{L}’-]+$/u.test(s)&&!/^(?:yo|no|si|se|me|te|la|los|las|lo|mi|tu|mis|sus|nos|por|le|les|solo|ya|aun|ayer|ahora|hoy|entonces|primero|luego|quizas?|igual)$/.test(normal(s))
 if(/\b(?:porque|para|aunque|pero|asi que|que|segun|y|entonces)\b/.test(normal(s)))return false
 if(palabras.length>8||!/^[\p{L} ’-]+$/u.test(s))return false
 return articulo.test(palabras[0])||s.split(' ').every(x=>/^(?:\p{Lu}[\p{L}’-]*|de|del|la|los)$/u.test(x))
}
const puente=/^(?:me|te|nos|le|les|lo|la|los|las|se|ha|han|habia|habian|esta|estan|estaba|estaban|sigue|siguen|seguia|seguian|no|si|ya|nunca|tampoco|jamas|casi|solo|hasta|siempre|todavia|aun|tambien|finalmente|ayer|hoy|ahora|anoche)$/
function actor(s,i){
 const palabras=s.split(' ').slice(0,i)
 while(palabras.length&&puente.test(normal(palabras.at(-1))))palabras.pop()
 return palabras.join(' ').replace(/^(?:ayer|hoy|anoche|ahora|esta mañana|esa tarde|luego|después|entonces)[ ,]+/iu,'')
}
function predicado(s,explicita){
 const p=s.toLowerCase().split(' ')
 const n=normal(s)
 if(!explicita&&/^(?:(?:ya|no|nunca|aun|antes|ayer|me|nos) )*(?:era|estaba|tenia|parecia|queria|pensaba|creia|buscaba|intentaba|sentia|sabia|temia|estuve|tuve|quise|pense|crei|intente|senti)\b/.test(n))return null
 if(estado.test(n)||disposicion.test(n)||estadoFigurado.test(n))return 'mental'
 for(let i=0;i<p.length;i++){
  const agente=actor(s,i)
  const rol=verbo(p,i,sujeto(agente))
  if(!rol)continue
  if(!explicita&&!sujeto(agente)){
   if(agente||!(/^(?:no |me |se |nos |les? |lo |la |los |las )/u.test(n)||/[ó]$|(?:aron|ieron)$/.test(p[i])))continue
  }
  return rol
 }
 return null
}

// Una declaración retiene al hablante y nunca se convierte en observación.
const comillas=/["«»“”‘’„‟‹›'’]/u
// Un inciso de atribución puede preceder o seguir a lo dicho.
// Solo se extrae el hablante cuando su función gramatical está delimitada.
const origenIndirecto=/^(?:(?:por (?:boca|conducto|medio|parte|intermedio) de|a traves de|de (?:boca|labios) de) (.{1,88}?) (?:supe|supimos|me entere|nos enteramos|me llego|me entero|oi|escuche|averig[uü]e)|(?:me entere|nos enteramos|supe|supimos|me entero|lo se|escuche|oi) (?:por(?: (?:boca|medio|conducto|parte) de)?|a traves de|de (?:boca|labios) de) (.{1,88}?)) (?:de )?que (.+)$/du
const oidas=/^(?:(?:me |nos )?(?:llego|llegaron|corrio|corre|escuche|escuchamos|oi|oimos|circula[n]?|anda[n]? circulando|se (?:oye|escucha|corre|difundio)) (?:un(?:os)? |la |las |el |los )?(?:rumor(?:es)?|chisme[s]?|habladurias?|version(?:es)?|noticias?|cuento)|(?:se |me |nos )?(?:rumore[ao]|comenta[n]?|cuenta[n]?|dice[n]?|dijo|dijeron|comentaron|aseguran|oye|escucha|cuentan|anda[n]? diciendo|anda[n]? contando)) (?:de )?que /u
const descubrir=s=>limpiar(s).replace(/^[«"“‘‹']|[»"”’›']$/gu,'').trim()
function referencia(s){
 const n=normal(s)
 const origen=origenIndirecto.exec(n)
 if(origen){
  const [inicio,fin]=origen.indices[1]||origen.indices[2]
  const autor=s.slice(inicio,fin)
  return sujeto(autor)?declarada(autor,descubrir(s.slice(-origen[3].length))):duda('No encuentro un origen inequívoco.')
 }
 if(oidas.test(n))return duda('Parece algo oído o comentado. Falta una fuente identificable.')
 const coma=s.lastIndexOf(',')
 if(coma>0){
  const contenido=descubrir(s.slice(0,coma)),inciso=limpiar(s.slice(coma+1))
  const atrib=/^(?:segun |tal como |como |eso |asi )?(?:(?:me|nos|le|les|lo|la) ){0,3}([\p{L}]+) (.{1,85})$/u.exec(normal(inciso))
  if(atrib&&sinTildes.get(atrib[1])?.tipo==='decir'){
   const autor=inciso.slice(-atrib[2].length)
   if(sujeto(autor)&&contenido)return declarada(autor,contenido)
  }
  const segunFinal=/^(?:de acuerdo con|en palabras de|segun) (.{1,85})$/u.exec(normal(inciso))
  if(segunFinal){
   const autor=inciso.slice(-segunFinal[1].length)
   if(sujeto(autor)&&contenido)return declarada(autor,contenido)
  }
 }
 // La fuente puede ir pospuesta al verbo, o ser un documento.
 const escrita=/^(?:lei|vi|escuche|oi|encontre|vimos|leimos|escuchamos|he leido|he oido) (?:en|por|a traves de) (.{1,88}?) (?:que|decir que) (.+)$/u.exec(n)
 if(escrita){
  const inicio=n.indexOf(escrita[1],n.indexOf(' ')+1)
  const medio=s.slice(inicio,inicio+escrita[1].length)
  if(!/\b(?:resena|reseña|foro|comentario|informe|estudio|mensaje|redes|publicacion|noticia|radio|television|diario|periodico|internet|documento|correo|libro|articulo|pagina|canal|grupo|chat|video|revista|carta|aviso|cartel|nota|blog|podcast|entrevista|encuesta|red|boletin|anuncio|cronica|comunicado)\b/u.test(normal(medio)))return null
  return declarada(medio,descubrir(s.slice(-escrita[2].length)))
 }
 const invertida=/^([\p{L}]+) (.{1,70}?) que (.+)$/u.exec(n)
 if(invertida&&sinTildes.get(invertida[1])?.tipo==='decir'){
  const origen=s.slice(invertida[1].length+1,invertida[1].length+1+invertida[2].length)
  return sujeto(origen)?declarada(origen,descubrir(s.slice(-invertida[3].length))):duda('El origen de la declaración es ambiguo.')
 }
 const segun=/^(?:segun|de acuerdo con|en palabras de|al decir de|a decir de|por lo que (?:dijo|conto)) /.exec(n)
 if(segun){
  const resto=s.slice(segun[0].length)
  let fin=resto.search(/[,:]/u)
  if(fin<0){
   const p=resto.split(' ')
   fin=p.slice(0,articulo.test(normal(p[0]))?2:1).join(' ').length
  }
  const autor=resto.slice(0,fin)
  const contenido=descubrir(resto.slice(fin).replace(/^[,:] */u,''))
  if(normal(autor)==='yo')return null
  if(!sujeto(autor)||!contenido)return duda('Falta una fuente o una declaración clara.')
  return declarada(autor,contenido)
 }
 const palabras=s.toLowerCase().split(' ')
 for(let i=0;i<Math.min(palabras.length,12);i++){
  const v=palabras[i].replace(/[:,]$/u,'')
  // «Darse cuenta» no significa «contar algo».
  if(normal(v)==='cuenta'&&/\b(?:me|nos|se|te) (?:di|dimos|dieron|diste|da|dan|dio|doy|daba|daban|habia dado) cuenta\b/.test(n))continue
  const autor=actor(s,i)
  if((formas.get(v)||(sujeto(autor)&&sinTildes.get(normal(v))))?.tipo!=='decir')continue
  const desde=palabras.slice(0,i).join(' ').length+(i?1:0)+v.length
  const marca=/^(?: (?:de )?que |[:,] *| (?=[«"“‘‹']))/u.exec(n.slice(desde))
  if(!marca)continue
  if(!sujeto(autor)||/\b(?:no|nunca|tampoco|jamas)\b/.test(n.slice(0,desde)))return duda('No se identifica una fuente afirmativa.')
  const contenido=descubrir(s.slice(desde+marca[0].length))
  if(!contenido)return duda('Falta el contenido atribuido a la fuente.')
  return declarada(autor,contenido)
 }
 return null
}

const percepcion=/^(?:(?:vi|note|observe|percibi|intui|deduje|veo|noto|me di cuenta) (?:en|por|a traves de) (?:su|sus|la|el|los|las|un|una) (?:cara|expresion|gestos?|gesticulacion|mirada|ojos|tono(?: de voz)?|postura|manera de hablar|semblante|voz|actitud|sonrisa|silencio|forma de hablar)(?: de [\p{L}]+)? (?:de )?que |(?:vi|observe|note|escuche|oi|veo|noto|escucho|percibi|comprobe|descubri|alcance a ver|he (?:visto|notado|observado|oido|escuchado)|lo que (?:vi|observe|oi) fue|me di cuenta de|es un hecho|el hecho es|el dato es) que |(?:vi|observe|note|escuche|oi|veo) a (?=[\p{L}]+ ))/u
const especulacion=/^(?:(?:siento|pienso|supongo|creo|sospecho|interpreto|imagino|presiento|deduzco|me late|me parece|me imagino|se me hace|intuyo|asumo|estoy segur[oa] de) que |seguro que |seguramente |probablemente |sin duda |obviamente |al parecer )/
const omitir=/^(?:hola|buenas|buenos dias|que onda|gracias|adios|oye franky|franky|que|quien|quienes|como|cuando|por que|para que(?! [^,]+,)|donde|cuanto|cual|crees que|sabes|me puedes|puedes|dime|explica|ayuda|revisa|analiza|distingue|clasifica|compara|calcula|suma|resta|corrijo|rectifico|supongamos|imagina|haz de cuenta|finge|por ejemplo|es un ejemplo|quiero|quisiera|mi (?:intencion|meta|objetivo|impulso|proposito)|otra (?:posibilidad|alternativa|hipotesis)|tal vez|quizas?|a lo mejor|capaz que|me (?:dan|dieron|entran) ganas|traigo|tengo|estoy|ando|me siento|se me|me gustaria|me da|me dio|senti|(?:nunca|no|tampoco) (?:vi|observe|oi|creo|pienso|supongo|siento|quiero|tengo|estoy))\b/
const privacidad=/\b(?:solo escucha\w*|sin (?:notas|registrar|anotar|guardar)|no (?:lo |me |vayas a )?(?:guard\w*|anot\w*|registr\w*|apunt\w*|memori\w*|analices|recuerd\w*)|borra (?:esto|todo)|entre nosotros|es privado|en privado)\b/
const otraNota=/(?:, *| (?:y|pero|aunque|e) )(?:(?:yo|tambien|ahora|pero|y|aunque) )*(?:me siento|siento|mi (?:impulso|intencion|objetivo|meta)|quiero|me dan ganas|estoy|tengo ganas|traigo|tal vez|quizas?|otra posibilidad|a lo mejor|vi que|observe que)\b/
const relacion=/\b(?:(?:no )?(?:porque|ya que|puesto que|dado que|debido a(?: que)?|a causa de|a raiz de|por culpa de|para que|a fin de(?: que)?|con (?:la (?:intencion|finalidad|idea)|el (?:fin|proposito|objetivo)|ganas) de(?: que)?|con tal de(?: que)?|para(?= (?:no )?[\p{L}]+(?:ar|er|ir)(?:me|te|se|nos|les?|los?|las?)?\b)|por(?= (?:pura? |sus? |mi |la |el )?(?:miedo|celos|envidia|coraje|venganza|odio|rencor|rabia|enojo|orgullo|despecho|molestar\w*|fastidiar\w*)\b))|(?:y |pero )?(?:por eso|eso significa que|asi que|seguro que|creo que|supongo que|pienso que|deduzco que|debe (?:de )?ser que))\b/u
const adverbio=/\b(?:a proposito|a drede|adrede|a sabiendas|deliberadamente|intencionalmente|a conciencia|con (?:toda )?(?:mala fe|mala intencion|la intencion)|sin querer|a posta|por (?:pura? )?(?:maldad|gusto))\b/
const quitarCausa=/^(?:(?:porque|ya que|puesto que|dado que|debido a que|por eso|asi que|eso significa que|creo que|pienso que|supongo que|deduzco que|seguro que) |(?:y |pero )(?:creo que|pienso que|supongo que|deduzco que|seguro que) )/
function particion(s){
 const n=normal(s)
 const m=relacion.exec(n)
 if(m){
  let acto=limpiar(s.slice(0,m.index)),razon=s.slice(m.index)
  if(!acto){
   const coma=s.indexOf(',')
   if(coma<0)return null
   acto=limpiar(s.slice(coma+1))
   razon=limpiar(s.slice(0,coma))
  }else if(m.index&&s.slice(0,m.index).trim().endsWith(',')&&!predicado(acto,true)){
   const coma=s.indexOf(',',m.index)
   if(coma>0){
    acto+=' '+limpiar(s.slice(coma+1))
    razon=limpiar(s.slice(m.index,coma))
   }
  }
  const marca=quitarCausa.exec(normal(razon))
  if(marca)razon=razon.slice(marca[0].length)
  return {acto,razon}
 }
 const adv=adverbio.exec(n)
 if(adv){
  const antes=limpiar(s.slice(0,adv.index)),despues=limpiar(s.slice(adv.index+adv[0].length))
  return {acto:[antes,despues].filter(Boolean).join(' '),razon:s.slice(adv.index,adv.index+adv[0].length)}
 }
 for(const corte of n.matchAll(/,? (?:y|pero|aunque|e) |, /gu)){
  const resto=s.slice(corte.index+corte[0].length)
  const antes=limpiar(s.slice(0,corte.index))
  if(predicado(antes,true)==='acto'&&predicado(resto,true)==='mental')return {acto:antes,razon:resto}
  if(predicado(antes,true)==='mental'&&predicado(resto,false)==='acto')return {acto:resto,razon:antes}
 }
 return null
}

export function evidencia46(texto){
 if(typeof texto!=='string'||texto.length>1200||/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069¿?{}[\]\x60<>=+*\\/|^]|(?:\d\s*[-×:÷]\s*\d)/u.test(texto))return null
 let s=limpiar(texto.normalize('NFC').replace(/\s+/gu,' '))
 if(!s||/[;!]|\.(?= )/u.test(s))return null
 let n=normal(s)
 if(privacidad.test(n)||otraNota.test(n)||/(?:^|[ ,])si /u.test(s.toLowerCase())||/\b(?:const|var|function|def|return|console|import|print|while|select|class|codigo|python|javascript|ecuacion|integral|derivada)\b/.test(n))return null
 const pref=/^(?:(?:pues|pz|oye|la neta|la verdad|mira|fijate|yo)[ ,]+){1,4}/.exec(n)
 if(pref){s=s.slice(pref[0].length);n=normal(s)}
 if(!s||omitir.test(n))return null
 // Distinguir «según X, el sensor marca…» de una lectura directa.
 const externa=referencia(s)
 if(externa)return externa
 // La lectura instrumental es competencia del lector de medidas.
 if(/\b(?:bascula|cronometro|reloj|indicador|sensor|termometro|temporizador|medidor|contador|pantalla|tablero|marcador|monitor|panel|higrometro|barometro|velocimetro|display|balanza|manometro)\b/.test(n)&&/\b(?:dice|muestra|señala|marca|indica|registra|marco|indico|registro|arroja|da|mide|apunta)\b/.test(n)&&!relacion.test(n))return null
 const vi=percepcion.exec(n),creo=especulacion.exec(n)
 if(vi||creo){s=s.slice((vi||creo)[0].length);n=normal(s)}
 if(!s||/^(?:yo|nosotros|nosotras|quiero|tengo|siento|dije|estoy|ando|me siento|mi intencion|mi objetivo)\b/.test(n))return null
 const fuente=(vi||creo)&&referencia(s)
 if(fuente)return fuente
 if(comillas.test(s)||/[:]/u.test(s))return null
 if(/^(?:a proposito de|a favor de) /u.test(n))return null
 const partes=particion(s)
 const base=partes?.acto??s
 const rol=predicado(base,!!vi)
 if(!rol){
  if(partes&&/^(?:el|ella|mi|la|los|las|un|una|alguien|mis|su|sus) /.test(normal(base)))return duda('Falta identificar qué conducta se observó.')
  return null
 }
 if(rol==='decir')return duda('Falta distinguir lo dicho de lo ocurrido.')
 if(cosa.test(normal(base).split(' ').slice(0,2).join(' '))&&(rol==='mental'||(partes&&predicado(partes.razon,true)==='mental')))return duda('No está claro a quién se atribuye ese motivo.')
 if(creo||rol==='mental')return interna(s)
 if(!partes)return salida('observacion','Se relata una conducta concreta. Su causa sigue abierta.',s)
 if(!partes.razon||/^(?:porque|para|por|ya que|puesto que|debido a|para que|no porque|no para)$/u.test(normal(partes.razon)))return duda('La explicación está incompleta.')
 return separada(partes.acto,partes.razon)
}
