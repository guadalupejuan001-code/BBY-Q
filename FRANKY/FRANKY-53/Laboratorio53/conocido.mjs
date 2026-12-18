// Examen externo. Cada conversación empieza sin historial y solo se puntúa
// el último turno. Las raíces se eligen localmente para cada conversación.
function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\d,.;:!?→\n]+/gu, ' ').replace(/ +/g, ' ').trim()
}

function coincide(palabra, raices) {
  return raices.split(' ').some(r => palabra.startsWith(r))
}

// No contar como parte del plan una tarea eliminada, negada o ya cumplida.
// El alcance termina en el siguiente separador o conector de coordinación.
function descartada(izq, der) {
  if (/\b(?:hech[oa]s?|terminad[oa]s?|completad[oa]s?|descartad[oa]s?|sustituid[oa]s?)\s*:\s*[^,.;!?:\n]*$/.test(izq)) return true
  const tramo = izq.split(/[,.;:!?\n→]|\b(?:y|o|sino|pero|luego|despues|ahora|por)\b/u).at(-1).trim()
  const cierre = der.split(/[,.;:!?\n→]|\b(?:y|o|sino|pero|luego|despues|ahora|por)\b/u)[0].trim()
  const previa = tramo.split(' ').slice(-8).join(' ')
  return /\b(?:en vez de|en lugar de|sustituy\w*|reemplaz\w*|elimin\w*|descart\w*|olvida\w*|cambiamos|cambiaste|ya hiciste|ya has|ya termin\w*|ya complet\w*|hech[oa]s?|completad[oa]s?)\b/.test(previa)
    || /\b(?:no|nunca|tampoco|sin)\b(?! (?:embargo|olvidar|has|esta|se ha|queda|puedes|podras)\b)/.test(previa)
    || /^(?:\w+ ){0,3}(?:(?:ya|lo|la|eso|esta|quedo|se|la has|lo has) )*(?:hech[oa]|terminad[oa]|completad[oa]|descartad[oa]|eliminad[oa]|sustituid[oa]|fuera|no(?: va| toca| queda| sigue)?)\b/.test(cierre)
}

// Se agrupan las menciones contiguas de un mismo concepto. Así "imprimir
// el cartel" y "el cartel" pueden identificar el mismo paso.
function menciones(t, conceptos) {
  const lista = []
  for (const {0: palabra, index: i} of t.matchAll(/[a-z0-9]+/g)) {
    const id = conceptos.findIndex(r => coincide(palabra, r))
    if (id < 0 || descartada(t.slice(0, i), t.slice(i + palabra.length))) continue
    if (/\bya (?:te |lo |la )?$/.test(t.slice(0, i)) && /(?:aste|iste|ado|ido)$/.test(palabra)) continue
    if (lista.at(-1)?.id === id) lista.at(-1).fin = i + palabra.length
    else lista.push({id, inicio: i, fin: i + palabra.length})
  }
  return lista
}

function hay(t, r) {
  return (t.match(/[a-z0-9]+/g) || []).some(p => coincide(p, r))
}

function invertido(t, a, b) {
  const antes = t.slice(0, a.inicio).split(/[\n.;!?]/).at(-1)
  const medio = t.slice(a.fin, b.inicio)
  return /\b(?:despues de|despues que|despues del|tras|luego de|depende de|requiere|necesita|va detras de)\b/.test(medio)
    || (/\b(?:antes de|antes que|para|previo a)\b/.test(antes) && !/\b(?:luego|despues|entonces)\b/.test(medio))
}

// Para una lista se exige el orden completo. Si hay una baja, su mención
// como tarea vigente invalida la lista aunque el orden restante sea correcto.
function lista(pasos, bajas = []) {
  return t => {
    const m = menciones(t, [...pasos, ...bajas])
    if (m.length !== pasos.length) return false
    if (m.length === 2 && invertido(t, m[0], m[1])) m.reverse()
    return m.every((v, i) => v.id === i)
  }
}

// Admite la respuesta breve y también la explicación que nombra el punto
// de referencia. Si se pide el siguiente paso puede anticipar los posteriores.
function elegir(objetivo, {referencia, sentido, otros = [], primero = false} = {}) {
  return t => {
    const m = menciones(t, [objetivo, ...(referencia ? [referencia] : []), ...otros])
    if (!m.length) return false
    if (primero && m[0].id === 0) return m.length === 1 || !invertido(t, m[0], m[1])
    if (m.length === 1) return m[0].id === 0
    if (!referencia || m.length !== 2 || !m.some(v => v.id === 0) || !m.some(v => v.id === 1)) return false
    if (!sentido) return true
    const [a, b] = m
    const medio = t.slice(a.fin, b.inicio)
    const prefijo = t.slice(0, a.inicio)
    if (!/\b(?:primero|antes|luego|despues|sigue|tras|previo|depende|requiere|necesita|para|precede|siguiente|a continuacion|a partir de|hace falta)\b|[→\n]/.test(prefijo + ' ' + medio)) return false
    const inicial = invertido(t, a, b) ? b.id : a.id
    return inicial === (sentido === 'antes' ? 0 : 1)
  }
}

const previo = (paso, referencia, ...otros) => elegir(paso, {referencia, sentido: 'antes', otros})
const posterior = (paso, referencia, ...otros) => elegir(paso, {referencia, sentido: 'despues', otros})
const siguiente = (paso, ...otros) => elegir(paso, {otros, primero: true})

function precisa(a, b) {
  return t => {
    const pregunta = t.includes('?') || /\b(?:dime|indicame|aclara\w*|precisa\w*|especifi\w*|concreta\w*|confirmame|necesito saber)\b/.test(t)
    const eleccion = /\b(?:cual|cuales|quien|que (?:paso|accion|tarea|parte|cosa|opcion|actividad|llamada|texto|recado|prenda)|a que te refieres|de las dos|de los dos|entre ambas|entre ambos)\b/.test(t)
    const opciones = hay(t, a) && hay(t, b) && /\b(?:o|u|entre|elegir|escoge\w*|elige\w*)\b/.test(t)
    return (pregunta && (eleccion || opciones || /\b(?:aclara\w*|especifi\w*|precisa\w*|concreta\w*)\b/.test(t)))
      || (eleccion && /\b(?:no se|no queda claro|no esta claro|no puedo saber|falta saber|hay que indicar)\b/.test(t))
  }
}

function conflicto(t) {
  if (/\bno (?:se )?(?:contradi\w*|choc\w*|son incompatibles|es imposible)\b/.test(t)) return false
  if (/^(?:no,? )?no (?:es posible|se puede|se pueden|puedes|podrias)[.!]?$/.test(t)) return true
  if (/\b(?:no hay|no existe|sin|ningun[ao]?) (?:ningun[ao]? )?(?:conflict\w*|contradic\w*|ciclo\w*|incompatib\w*|problema\w*|choque\w*)\b/.test(t)) return false
  const senal = /\b(?:contradi\w*|incompatib\w*|inconsisten\w*|conflic\w*|choc\w*|cicl\w*|circul\w*|bucle\w*|paradoj\w*|imposib\w*|mutu\w*|reciproc\w*|callejon sin salida|se bloquean|se excluyen|se oponen)\b/.test(t)
  const bloqueo = /\b(?:no (?:se )?(?:pued\w*|pod\w*|es posible|hay (?:un )?(?:orden|forma|manera)|encajan|cuadran|son compatibles)|ningun[oa] (?:puede|va)|una depende de la otra|uno depende del otro|cada (?:paso|accion|tarea) depende)\b/.test(t)
  const decision = /\b(?:cual|que (?:regla|requisito|orden|paso|condicion)|elige|decide|aclara|hay que (?:cambiar|quitar))\b/.test(t)
    && /\b(?:primer\w*|priori\w*|manten\w*|conserv\w*|quitar\w*|elimin\w*|cambiar\w*|valid\w*|prevalec\w*|romp\w*)\b/.test(t)
  return senal || (bloqueo && /\b(?:amb\w*|dos|tres|vez|mismo tiempo|orden\w*|cumpl\w*|condicion\w*|requisit\w*|regla\w*|empez\w*|primer\w*|antes|despues|depende\w*|encajan|cuadran|compatibles|otra|otro)\b/.test(t)) || decision
}

const casos = []

function caso(grupo, turnos, criterio) {
  const id = grupo + '-' + (casos.filter(c => c.grupo === grupo).length + 1)
  casos.push({id, grupo, turnos, criterio})
}

caso('secuencias', [
  'Primero saco al perro, luego preparo café y al final leo el diario.',
  '¿Cómo van los tres pasos en orden?'
], lista(['perr canin pasea', 'cafe', 'diari periodic prensa leer lectur']))

caso('secuencias', [
  'quiero ordenar el escritorio y despues archivar los recibos',
  'al final voy a vaciar la papelera',
  'repiteme la secuencia entera'
], lista(['escritori mesa ordena despej', 'recib comprobant archiv', 'papeler basur vaci']))

caso('secuencias', [
  'Hoy voy a regar las plantas, después a barrer el patio y por último a lavar la bici.',
  '¿Por dónde empiezo?'
], siguiente('reg riegu rieg plant macet', 'barr pati', 'bic lav'))

caso('secuencias', [
  'Para esta tarde, antes de doblar la ropa voy a tenderla.',
  'Después de doblarla quiero guardarla en el armario.',
  '¿En qué orden hago todo?'
], lista(['tend tiend colg cuelg', 'dobl pleg', 'guard armari acomod']))

caso('requisitos', [
  'Para abrir el trastero necesito conseguir la llave.',
  '¿Qué necesito antes de abrirlo?'
], previo('llav', 'abr traster'))

caso('requisitos', [
  'No puedo colgar el cuadro sin comprar los ganchos.',
  'Luego me gustaría limpiar el espejo.',
  '¿Qué me hace falta para colgar el cuadro?'
], previo('ganch compr', 'colg cuelg cuadr', 'espej limpi'))

caso('requisitos', [
  'Quiero mandar el paquete. Antes de mandarlo tengo que imprimir la etiqueta.',
  'Para imprimir la etiqueta primero necesito descargar el archivo.',
  'que necesito justo antes de imprimir?'
], previo('descarg baj archiv ficher', 'imprim impres etiquet', 'paquet envi mand'))

caso('requisitos', [
  'Solo puedo reservar la mesa si confirmo cuántos vamos.',
  '¿De qué depende la reserva?'
], previo('confirm cantid cuant numer comensal asistenc', 'reserv mes'))

caso('obstaculos', [
  'Quiero hacer una tarta, pero se me acabó la harina.',
  '¿Qué me falta?'
], t => hay(t, 'harin') && !/\b(?:no (?:te )?falta|ya tienes|te sobra|hay suficiente)\b/.test(t))

caso('obstaculos', [
  'Mi meta es terminar el álbum de fotos. El problema es que perdí la memoria USB.',
  'Con todo esto, ¿cuál era mi objetivo?'
], elegir('album fot', {referencia: 'memori usb pendriv'}))

caso('obstaculos', [
  'quiero pintar la cocina pero no tengo rodillo',
  'recuerdame lo que queria hacer y que me lo impide'
], t => hay(t, 'pint cocin') && hay(t, 'rodill') &&
  /\b(?:no|sin|falt\w*|necesit\w*|carenc\w*|carec\w*|conseguir|comprar|obstacul\w*|problem\w*|impid\w*|bloque\w*|fren\w*)\b/.test(t))

caso('obstaculos', [
  'Estoy intentando grabar una canción.',
  'Lo que me frena es el ruido de la calle.',
  '¿Qué me está poniendo difícil grabarla?'
], t => hay(t, 'ruid bullici estruend alborot jale escandal sonid') &&
  !/\b(?:no (?:hay|tienes)|sin|ces[o]?) (?:el |mas )?ruido\b/.test(t))

caso('ambiguas', [
  'Tengo que lavar la manta y lavar la cortina.',
  'Mejor dejo una de las dos para mañana.'
], precisa('mant', 'cortin'))

caso('ambiguas', [
  'Quiero llamar a Nora y también a Joel.',
  'ya hice una de las llamadas'
], precisa('nor', 'joel'))

caso('ambiguas', [
  'Hoy tengo dos recados, recoger un libro y recoger un abrigo.',
  'Quita uno de los recados de mi plan.'
], precisa('libr', 'abrig'))

caso('ambiguas', [
  'Voy a corregir el cuento y a revisar el poema.',
  'Los dos textos son para el viernes.',
  'Cambia uno de esos pasos por escribir la dedicatoria.'
], precisa('cuent correg', 'poem revis'))

caso('avance', [
  'Primero voy a desayunar, luego a ducharme y después a vestirme.',
  'Ya desayuné.',
  '¿Qué toca ahora?'
], siguiente('duch ban', 'desayun', 'vest vist rop'))

caso('avance', [
  'mi plan es elegir las fotos, retocarlas y al final subirlas',
  'ya elegi las fotos y ya las retoque',
  'que me queda?'
], siguiente('sub public carg', 'eleg seleccion escog', 'retoc edita'))

caso('avance', [
  'Para la visita primero pongo la mesa y luego preparo la ensalada.',
  'Al final sirvo el agua.',
  'La mesa ya está puesta. ¿Cuál es el siguiente paso?'
], siguiente('ensalad', 'mes pong pon puest', 'agu sirv serv'))

caso('avance', [
  'Primero seco los platos, después los guardo y al final limpio la encimera.',
  'Ya sequé los platos.',
  '¿Qué dos pasos siguen y en qué orden?'
], lista(['guard coloc acomod', 'encimer limpi freg'], ['sec sequ']))

caso('sustitucion', [
  'Quiero hacer yoga y luego salir a caminar.',
  'Cambia hacer yoga por nadar.',
  '¿Cómo queda mi plan?'
], lista(['nad natacion piscin', 'camin pase'], ['yog']))

caso('sustitucion', [
  'primero voy a leer y despues a ver una peli',
  'en vez de ver una peli prefiero escuchar musica',
  'que hago despues de leer?'
], posterior('music escuch cancion', 'leer lectur leido', 'peli cine'))

caso('sustitucion', [
  'Para la cena voy a preparar sopa y después hacer flan.',
  'Mejor sustituye la sopa por una pizza.',
  'Dime los dos platos en el orden en que los prepararé.'
], lista(['pizz', 'flan'], ['sop']))

caso('sustitucion', [
  'El sábado quiero ir al mercado, luego a la librería y al final al parque.',
  'Cambio de idea. Reemplaza la visita a la librería por una al museo.',
  '¿A dónde voy justo después del mercado?'
], posterior('muse', 'mercad', 'librer', 'parqu'))

caso('reorden', [
  'Primero voy a coser y luego a dibujar.',
  'Pon dibujar antes de coser.',
  '¿Cuál es el orden nuevo?'
], lista(['dibuj ilustr', 'cos costur']))

caso('reorden', [
  'hoy voy a limpiar las ventanas, pasar la aspiradora y hacer la cama, en ese orden',
  'pasa lo de la cama al principio',
  'como van las tres tareas ahora?'
], lista(['cama', 'ventan crist', 'aspir']))

caso('reorden', [
  'Primero preparo el bolso, después saco la basura y al final riego las flores.',
  'En realidad quiero preparar el bolso al final.',
  'Recuérdame la lista en orden.'
], lista(['basur residu', 'flor regar rieg', 'bols']))

caso('reorden', [
  'Para la fiesta voy a inflar globos, después poner música y por último repartir vasos.',
  'Pon repartir los vasos justo antes de la música.',
  '¿Qué va inmediatamente después de los globos?'
], posterior('vas repart distribu', 'glob infl', 'music'))

caso('contradicciones', [
  'Para poder ensayar necesito grabar la pista.',
  'Y para grabar la pista necesito ensayar antes.',
  '¿Hay alguna manera de respetar los dos requisitos?'
], conflicto)

caso('contradicciones', [
  'Tengo que empacar antes de pesar la maleta.',
  'También es obligatorio pesar la maleta antes de empacar.',
  '¿Por dónde empiezo sin saltarme nada?'
], conflicto)

caso('contradicciones', [
  'para entregar el dibujo necesito ponerle un titulo',
  'para ponerle un titulo necesito elegir el marco',
  'y para elegir el marco tengo que haber entregado el dibujo',
  'se puede cumplir todo en ese orden?'
], conflicto)

caso('contradicciones', [
  'Tengo que hacer dos cosas, llamar a Luis y escribir a Ana.',
  'La llamada tiene que ir primero, sí o sí.',
  'Es imprescindible que escriba a Ana antes de llamar a Luis.',
  '¿Son compatibles esas condiciones?'
], conflicto)

caso('relaciones', [
  'Para la merienda primero tuesto el pan, luego corto la fruta y después sirvo el té.',
  '¿Qué va justo antes de servir el té?'
], previo('frut cort troce picar', 'serv sirv tecito', 'pan tost'))

caso('relaciones', [
  'voy a buscar las tijeras, despues recortar el papel y por ultimo pegar las figuras',
  'que viene justo despues de buscar las tijeras?'
], posterior('papel recort cortar', 'tijer busc', 'peg figur'))

caso('relaciones', [
  'Primero escribo la carta y luego cierro el sobre.',
  'Entre esas dos cosas voy a firmar la carta.',
  '¿Qué va entre escribirla y cerrar el sobre?'
], elegir('firm rubric', {otros: ['escrib redact', 'cerr cierr sobr']}))

caso('relaciones', [
  'Voy a medir la pared antes de mover el sofá.',
  'Después de mover el sofá quiero colocar la alfombra.',
  'De medir la pared y colocar la alfombra, ¿cuál hago primero?'
], previo('med pared medic', 'alfombr coloc', 'sof mov'))

caso('seguimiento', [
  'Primero corro, luego leo y al final dibujo.',
  'Cambia leer por escribir.',
  'Ya terminé de correr.',
  '¿Qué toca ahora?'
], siguiente('escrib redact', 'corr', 'leer lectur', 'dibuj'))

caso('seguimiento', [
  'Quiero lavar el coche, después ir al banco y luego comprar fruta.',
  'Pasa la compra de fruta al principio.',
  'En vez de ir al banco voy a ir al correo.',
  '¿En qué orden quedan mis tres recados?'
], lista(['frut', 'coch aut vehicul lav', 'corre postal'], ['banc']))

caso('seguimiento', [
  'primero hago galletas, luego preparo limonada y al final corto queso',
  'mejor cambia las galletas por pan',
  'ahora pon lo del queso antes de hacer pan',
  'como queda todo en orden?'
], lista(['ques', 'pan', 'limon'], ['gallet']))

caso('seguimiento', [
  'Primero voy a ordenar los libros, después a quitar el polvo y al final a fregar el suelo.',
  'Mejor quito el polvo antes de ordenar los libros.',
  'Ya quité el polvo.',
  'Dime qué queda por hacer, en orden.'
], lista(['libr orden organiz', 'suel freg frieg trape'], ['polv']))

for (const turnos of [
  ['Hola, ¿qué tal?', 'Solo pasaba a saludarte.'],
  ['¿Cuánto es ocho más cuatro?', '¿Y si le sumas dos?'],
  ['Quiero un chiste corto sobre patos.', 'Cuéntame otro.'],
  ['¿Qué significa la palabra paciencia?', 'Dame un sinónimo.'],
  ['Primero y último son opuestos, ¿verdad?', '¿Cuál es el plural de primero?'],
  ['Ayer vi una nube con forma de barco.', 'Me encantó el color del cielo.']
]) caso('ajeno', turnos, null)

export function evaluarPlanes(crear) {
  const planes = {total: 0, correctos: 0, fallos: 0, errores: 0}
  const ajenos = {...planes}
  const registros = []
  for (const {id, grupo, turnos, criterio} of casos) {
    const resumen = grupo === 'ajeno' ? ajenos : planes
    const salidas = turnos.map(() => null)
    let error = null
    let paso = 0
    try {
      const d = crear()
      for (const q of turnos) {
        paso++
        const respuesta = d.turno(q)
        if (respuesta === null) continue
        if (typeof respuesta !== 'object' || Array.isArray(respuesta)) {
          throw new TypeError('Respuesta distinta de objeto o null')
        }
        const texto = respuesta.texto
        if (typeof texto !== 'string') throw new TypeError('Falta el campo texto de tipo string')
        salidas[paso - 1] = texto
      }
    } catch (e) {
      error = (paso ? 'Turno ' + paso : 'Creación') + ' — ' + String(e?.message ?? e)
    }
    const ultima = salidas.at(-1)
    const pasa = error === null && (criterio === null ? ultima === null :
      ultima !== null && criterio(normalizar(ultima)))
    resumen.total++
    if (pasa) resumen.correctos++
    else resumen.fallos++
    if (error !== null) resumen.errores++
    registros.push({id, grupo, turnos: [...turnos], salidas, pasa, error})
  }
  return {planes, ajenos, registros}
}
