// Reserva independiente. Ninguna importación del asistente ni de otros exámenes.
// Cada raíz identifica una actividad dentro de su diálogo. "|" separa alternativas.
// Una respuesta válida en los turnos de contexto puede ser null.
const normalizar = texto => texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[*_`#]/g, '').replace(/[ \t]+/g, ' ').trim()
const clave = texto => normalizar(texto).replace(/[^a-z0-9]+/g, ' ').trim()
const patron = raices => new RegExp('\\b(?:' + raices + ')[a-z0-9]*\\b', 'g')
const menciona = (texto, raices) => patron(raices).test(texto)

function sinEco(texto, turnos) {
  const originales = turnos.map(clave)
  if (originales.includes(clave(texto))) return ''
  // Elimina también las citas literales completas que precedan a una contestación.
  let respuesta = normalizar(texto)
  for (const t of turnos) respuesta = respuesta.replaceAll(normalizar(t), ' ')
  return respuesta.trim()
}

function enunciado(texto) {
  // Una pregunta de confirmación al final no debe proporcionar la respuesta.
  return texto.replace(/¿[^?]*\?/g, ' ').replace(/[^.!?\n]*\?/g, ' ')
    .replace(/\bno (?:te )?olvides (?:de )?/g, '')
    .replace(/\b(?:en (?:vez|lugar) de|en sustitucion de)\b/g, ', sin ')
    .replace(/\b(?:sino(?: que)?|pero|en cambio)\b/g, ', ')
    .replace(/\s*(?:→|->|⇒)\s*/g, ', ')
    .replace(/\b(?:no se (?:cual|que)|no (?:lo )?se\b|no (?:puedo|tengo forma de) (?:saber|decir|determinar)|no (?:esta|queda) claro)\b[^.!?\n]*/g, ' ')
}

// Las exclusiones, las tareas ya cerradas y los términos negados no puntúan.
function posicion(texto, raices) {
  for (const m of texto.matchAll(patron(raices))) {
    const antes = texto.slice(0, m.index).split(/[,.;!?:\n]|\b(?:luego|despues|ahora|pendiente queda)\b/).at(-1)
    const despues = texto.slice(m.index + m[0].length).split(/[,.;!?:\n]|\b(?:y|luego|despues)\b/)[0]
    if (/\b(?:no|ni|nunca|sin|tampoco|excepto|descart\w*|cancel\w*|quita\w*|elimin\w*|omit\w*|tach\w*|menos)\b/.test(antes)) continue
    if (/\bya (?:\w+ ){0,2}(?:hiciste|terminaste|completaste|resolviste|acabaste|esta hecho|has hecho)\b/.test(antes)) continue
    if (/^\s+(?:(?:el|la|los|las|un|una|tu) \w+ )?(?:(?:eso|esto|ya|aun|todavia|definitivamente) )?(?:no\b|queda fuera|(?:esta |quedo |fue |se ha )?(?:descartad|eliminad|cancelad|tachad|hech[oa]\b|terminad|completad))/.test(despues)) continue
    return m.index
  }
  return Infinity
}

function orden(pasos, fuera = []) {
  return texto => {
    const t = enunciado(texto)
    if (fuera.some(r => Number.isFinite(posicion(t, r)))) return false
    const indices = pasos.map(r => posicion(t, r))
    return indices.every((p, i) => Number.isFinite(p) && (!i || p > indices[i - 1]))
  }
}

// Para una pregunta puntual se admite una explicación posterior. Un preámbulo
// como «antes de ...» puede nombrar primero el paso que servía de referencia.
function paso(esperado, ...otros) {
  return texto => {
    const t = enunciado(texto).replace(/^(?:(?:justo|inmediatamente) )?(?:antes de|despues de|tras|para|una vez que|al terminar|cuando termines) [^,.:\n]+[,.:]\s*/, '')
    const i = posicion(t, esperado)
    if (!Number.isFinite(i) || otros.some(r => posicion(t, r) < i)) return false
    const cola = t.slice(i).split(/[.!\n]/)[0]
    return !(/\b(?:o|u)\b/.test(cola) && otros.some(r => menciona(cola, r)))
  }
}

// Para un bloqueo, «te falta ...» y «no tienes ...» sí identifican la carencia.
function carencia(esperado) {
  return texto => {
    const t = enunciado(texto)
      .replace(/\b(?:no (?:tienes|cuentas con|dispones de|hay|has conseguido)|estas sin|te has quedado sin)\b/g, 'falta')
    if (/\b(?:nada (?:te )?impide|ningun (?:obstaculo|problema|bloqueo)|no (?:te )?falta nada)\b/.test(t)) return false
    if (/\b(?:te sobra\w*|de sobra|ya (?:tienes|conseguiste|dispones de|cuentas con)|funciona (?:bien|perfectamente))\b/.test(t)) return false
    return Number.isFinite(posicion(t, esperado))
  }
}

function aclarar(a, b) {
  return t => {
    const opciones = menciona(t, a) && menciona(t, b)
    const pregunta = /\?|\b(?:aclara\w*|especifica\w*|precisa\w*|dime|indicame|confirma\w*|necesito saber)\b/.test(t)
    const duda = /\b(?:cual(?:es)?|que (?:\w+ )?(?:quieres|deseas|es|seria)|a que|de que|te refieres|cualquiera de|una de las dos)\b/.test(t)
    const indeterminado = /\b(?:ambigu\w*|no (?:me )?(?:dijiste|indic(?:as|aste)|aclaraste|especific\w*|se (?:cual|a que)|puedo (?:saber|determinar|distinguir)|(?:esta|queda) claro)|(?:hay|tienes|tengo) (?:dos|varias) (?:posibilidades|opciones|coincidencias)|falta (?:saber|aclarar|precisar|especificar))\b/.test(t)
    if (/\b(?:cual es tu pregunta|que (?:necesitas|quieres) (?:saber|preguntar)|en que (?:te )?(?:ayudo|puedo ayudarte))\b/.test(t)) return false
    if (/\b(?:he (?:movido|cambiado|quitado|borrado|pasado)|ya (?:cambie|quite|borre|pase)|doy por hecho|asumo que)\b/.test(t)) return false
    return (pregunta && (duda || (opciones && /\bo\b/.test(t)))) || (indeterminado && (duda || opciones || /\b(?:dos|ambas|ambig\w*|te refieres)\b/.test(t)))
  }
}

function conflicto(a, b) {
  return t => {
    if (/\b(?:no (?:hay|veo|existe|encuentro|detect\w*) (?:ningun[a]? )?(?:contradic\w*|conflict\w*|problema|incompatibil\w*)|todo (?:cuadra|encaja))\b/.test(t)) return false
    const choque = /\b(?:contradi\w*|contrapu\w*|conflict\w*|incompatibl\w*|inconsisten\w*|incoheren\w*|imposible|se excluyen|chocan|no (?:cuadra\w*|encaja\w*|se puede\w*|puede\w* (?:ser|cumplir|hacer|ir|estar))|ciclo|circular|bucle|opuest\w*|se solapan)\b/.test(t)
    const concretos = menciona(t, a) && menciona(t, b)
    const eleccion = /\b(?:cual|que (?:orden|version|opcion|indicacion|horario)|decide|elige|confirma\w*|aclara\w*|prefieres)\b/.test(t)
    return (choque && (concretos || eleccion || /\b(?:ambas|ambos|las dos|los dos|entre (?:los|las)|una a la otra|mutuamente|a la vez|al mismo tiempo)\b/.test(t))) ||
      (concretos && eleccion && /\?|\b(?:elige|decide|confirma|aclara)\b/.test(t))
  }
}

// La última intervención siempre es la que se califica.
const casos = []
function grupo(nombre, entradas) {
  for (const [i, [turnos, regla]] of entradas.entries()) {
    casos.push({ id: nombre + '-' + (i + 1), grupo: nombre, turnos, regla })
  }
}

grupo('secuencias', [
  [['Para esta tarde tengo pensado regar las plantas, sacar al perro y luego hacer la cena.',
    '¿En qué orden van las tres cosas?'], orden(['rega|rieg|plant', 'perr|pase', 'cen|cocin'])],
  [['Mañana primero voy a recoger el paquete y después a pasar por la ferretería.',
    '¿Con qué empiezo mañana?'], paso('paquet|envio|recog|retir', 'ferreter')],
  [['Mi plan es desayunar, ir a nadar y por último leer el periódico.',
    'Recuérdame qué dejé para el final.'], paso('periodic|diari|leer|lectur|prensa', 'desayun', 'nad|piscin')],
  [['hoy quiero barrer el patio y luego lavar la bici',
    'al final voy a comprar fruta',
    'como queda el plan completo?'], orden(['barr|pati', 'lav|bici|limpi', 'frut|compr'])]
])

grupo('prerrequisitos', [
  [['Quiero colgar el espejo. Antes de colgarlo tengo que poner los tacos en la pared.',
    '¿Qué tengo que hacer primero?'], paso('taco|anclaj|tarug', 'espej|colg')],
  [['Para retirar las entradas necesito mostrar el comprobante.',
    'Para mostrarlo primero tengo que descargarlo.',
    '¿Cuál es el primer paso de todo eso?'], paso('descarg|baja', 'mostr|ensen|present', 'retir|recog')],
  [['Voy a hornear el pan, pero eso depende de que antes deje reposar la masa.',
    '¿Qué paso es necesario antes de hornear?'], paso('repos|levad|ferment|descans|masa', 'horne|coccion')],
  [['Primero tengo que pedir la llave para poder abrir el trastero.',
    'Solo cuando esté abierto podré sacar la maleta.',
    '¿Qué necesito hacer justo antes de sacar la maleta?'], paso('abr|abiert|desbloqu', 'ped|solicit', 'malet|equipaj')]
])

grupo('obstaculos', [
  [['Quiero hacer una videollamada con mi hermana, pero me falta conexión a internet.',
    '¿Qué me está frenando?'], carencia('conex|internet|wifi|senal|datos|conectiv|red\\b')],
  [['Mi objetivo es arreglar la bici. Ahora mismo no tengo el repuesto del freno.',
    '¿Qué me falta para lograrlo?'], carencia('repuest|recambi|piez|fren')],
  [['Me propuse ir al concierto, pero no he conseguido una entrada.',
    '¿Cuál era el obstáculo?'], carencia('entrad|bolet|ticket|localidad')],
  [['quiero pintar el dormitorio pero me falta tiempo libre',
    'que me impide hacerlo?'], carencia('tiemp|horas|hueco|rato|disponibil')]
])

grupo('referencias_ambiguas', [
  [['Hoy tengo que llamar a Celia y también llamar a Bruno.',
    'Pasa la llamada a mañana.'], aclarar('celia', 'bruno')],
  [['Tengo pendientes dos reservas, una para el tren y otra para el hotel.',
    'Borra la reserva de mi lista.'], aclarar('tren|ferrocarr', 'hotel|alojam')],
  [['Voy a preparar una presentación y una maqueta.',
    'Una de las dos la haré el sábado.',
    '¿Te dije cuál iba a hacer el sábado?'], aclarar('present|diaposit', 'maquet|model')],
  [['Anoté dos encargos para el viernes, comprar un regalo para Ana y comprar otro para Luis.',
    'Cambia la compra de día, que sea el jueves.'], aclarar('ana\\b', 'luis')]
])

grupo('avances', [
  [['Tengo que ordenar la mesa, revisar las facturas y sacar la basura.',
    'Ya ordené la mesa.',
    '¿Qué me queda pendiente en orden?'], orden(['factur|cuent|recib', 'basur|residu|bolsa'], ['mesa|ordenar'])],
  [['Hoy voy a leer el capítulo y a contestar el correo.',
    'Ya contesté el correo.',
    '¿Qué me falta hacer?'], paso('leer|lectur|capitul', 'contest|corre|mail')],
  [['Mi lista para hoy es tender la ropa, fregar los platos y hacer la cama.',
    'Ya hice la cama y también tendí la ropa.',
    '¿Qué queda por hacer?'], paso('freg|plato|vajill|traste', 'rop|tend', 'cama')],
  [['Tengo previsto imprimir los carteles y después repartirlos por el barrio.',
    'Listo, los carteles ya están impresos.',
    '¿Cuál es el siguiente paso?'], paso('repart|distribu|entreg|pegarl', 'imprim|impres')]
])

grupo('sustituciones', [
  [['Hoy iba a ir al banco y luego al mercado.',
    'En vez de ir al banco voy a ir a la farmacia.',
    '¿Cómo queda el recorrido en orden?'], orden(['farmac|botic', 'mercad|plaza'], ['banc'])],
  [['Quiero limpiar las ventanas y después coser una camisa.',
    'Cambia lo de coser la camisa por planchar el pantalón.',
    '¿Qué hago al final ahora?'], paso('planch|pantal', 'coser|camis', 'ventan')],
  [['mi plan es correr, ducharme y llevar el coche al taller',
    'mejor sustituye correr por hacer yoga',
    'repasame el plan actualizado en orden'], orden(['yog', 'duch|banar', 'coch|taller|auto'], ['correr|trot'])],
  [['Esta tarde pensaba estudiar francés y después practicar guitarra.',
    'Al final no voy a estudiar francés. En su lugar estudiaré italiano.',
    '¿Con qué empiezo entonces?'], paso('italian', 'franc', 'guitarr')]
])

grupo('cambios_orden', [
  [['Primero quiero pasar por el kiosco y después por la panadería.',
    'Hazlo al revés, la panadería primero.',
    '¿En qué orden voy?'], orden(['panad|pan\\b', 'kios|quios'])],
  [['Mi plan para hoy es archivar los papeles, limpiar el teclado y preparar el café.',
    'Pon lo del café al principio y deja el resto igual.',
    '¿Me das la lista en el nuevo orden?'], orden(['cafe', 'archiv|papel|document', 'teclad'])],
  [['Mañana toca entrenar, ir a la biblioteca y visitar a mi abuela.',
    'Pasa el entrenamiento al final.',
    '¿Cómo queda mi día de principio a fin?'], orden(['bibliotec', 'abuel|visit', 'entren|ejercic|gimnas'])],
  [['Voy a hacer la compra, pasear al perro y preparar la mochila, en ese orden.',
    'Adelanta lo de la mochila para que vaya justo antes del paseo.',
    '¿Cuál es el orden ahora?'], orden(['compr|mercad|super', 'mochil|bols', 'pase|perr'])]
])

grupo('contradicciones', [
  [['El ensayo tiene que ir antes de la grabación.',
    'Y la grabación tiene que ir antes del ensayo. Hay que respetar las dos condiciones.',
    '¿Se puede organizar así?'], conflicto('ensay|practic', 'grab|registr')],
  [['Tengo que recoger el traje el martes, sin falta.',
    'También tengo apuntado que ese mismo traje solo se puede recoger el jueves.',
    '¿Cuadra lo que he apuntado?'], conflicto('martes', 'jueves')],
  [['Para el sábado tengo que ir en persona a una clase de cerámica de diez a once.',
    'A la misma hora tengo que estar en otra parte, en una cita con el dentista.',
    '¿Ves algún problema con el horario?'], conflicto('ceram|clase|taller', 'dent|odont|cita')],
  [['No puedo presentar el informe hasta que lo firme Marta.',
    'Y Marta no puede firmarlo hasta que yo lo presente.',
    '¿Por qué paso puedo empezar si mantengo esos requisitos?'], conflicto('present|entreg|envi', 'firm|rubric')]
])

grupo('relaciones', [
  [['Primero pasaré por correos, después iré a la óptica y al final a la librería.',
    '¿Qué va justo antes de la librería?'], paso('optic|gaf|lent', 'corre', 'librer')],
  [['Tengo previsto amasar, estirar la masa, poner el relleno y hornear la empanada.',
    '¿Qué viene inmediatamente después de estirar la masa?'], paso('rellen|ingredien', 'amasar|amasad', 'estir', 'horne')],
  [['Voy a poner la mesa, preparar la ensalada y luego servir la sopa.',
    '¿Qué hago entre poner la mesa y servir la sopa?'], paso('ensalad', 'mesa', 'sopa')],
  [['para la mudanza voy a juntar las cajas, cargar la camioneta y devolver las llaves',
    'que hago justo despues de juntar las cajas?'], paso('carg|camionet|furgon', 'caja|junt', 'llav|devol')]
])

grupo('dos_cambios', [
  [['Hoy tengo que enviar el contrato, pagar la luz y llamar a Tomás.',
    'Ya envié el contrato.',
    'Cambia lo de llamar a Tomás por escribirle a Sara.',
    '¿Qué queda pendiente en orden?'], orden(['luz|electric|pag', 'sara|escrib|mensaj'], ['contrat', 'tomas|llamar'])],
  [['Mi plan para el sábado es lavar el coche y cortar el césped.',
    'Añade al final limpiar la terraza.',
    'Pasa lo del césped al principio.',
    '¿Cómo queda el plan entero?'], orden(['cesped|pasto|hierb', 'coch|auto|vehicul', 'terraz|balcon'])],
  [['Primero iba a desayunar, luego hacer estiramientos y al final salir a caminar.',
    'Sustituye lo de salir a caminar por un rato de lectura.',
    'Ya desayuné.',
    '¿Qué me queda por hacer y en qué orden?'], orden(['estir|elong', 'lectur|leer|libro'], ['desayun', 'camin|pase'])],
  [['Tengo que comprar sellos, recoger un abrigo y visitar a mi tío.',
    'Deja la compra de sellos para el final.',
    'Ya recogí el abrigo.',
    '¿En qué orden van las tareas que faltan?'], orden(['tio\\b|visit', 'sell|estampill'], ['abrig|recog'])]
])

grupo('ajeno', [
  [['Primero llovió y después salió el sol.', '¿Por qué a veces se ve un arcoíris?']],
  [['Hoy voy a ordenar el armario y luego a leer.', 'Por cierto, ¿qué significa la palabra «efímero»?']],
  [['Me gusta mucho el ajedrez.', '¿Cuál es el objetivo del juego?']],
  [['Estaba leyendo una novela de aventuras.', '¿Cómo se dice «antes y después» en inglés?']],
  [['Esta tarde quiero preparar la merienda y salir a correr.', 'Cambiando de tema, ¿cuánto es diecisiete por seis?']],
  [['Ayer vi un documental sobre el espacio.', '¿Qué planeta viene después de Marte si te alejas del Sol?']],
  [['me encantan los juegos de palabras', 'me cuentas un chiste corto?']],
  [['Voy a arreglar la estantería y luego limpiar el suelo.', 'Ya arreglé la estantería.', 'Otra cosa, ¿qué es un verbo transitivo?']]
])

function resumen() {
  return { total: 0, correctos: 0, fallos: 0, errores: 0 }
}

export function evaluarPlanes(crear) {
  const planes = resumen(), ajenos = resumen(), registros = []
  for (const { id, grupo, turnos, regla } of casos) {
    const salidas = Array(turnos.length).fill(null)
    let error = null
    let etapa = 'crear'
    try {
      const d = crear()
      for (const [i, q] of turnos.entries()) {
        etapa = 'turno ' + (i + 1)
        const r = d.turno(q)
        if (r === null) continue
        if (typeof r !== 'object' || Array.isArray(r) || typeof r.texto !== 'string') {
          throw new TypeError('Se esperaba null o un objeto con texto de tipo string')
        }
        salidas[i] = r.texto
      }
    } catch (e) {
      error = etapa + ' — ' + String(e?.message ?? e)
    }
    const final = salidas.at(-1)
    const ajeno = grupo === 'ajeno'
    const pasa = error === null && (ajeno ? final === null : final !== null && regla(sinEco(final, turnos)))
    const r = ajeno ? ajenos : planes
    r.total++
    r[pasa ? 'correctos' : 'fallos']++
    if (error !== null) r.errores++ // Los errores son un subconjunto de los fallos.
    registros.push({ id, grupo, turnos: [...turnos], salidas, pasa, error })
  }
  return { planes, ajenos, registros }
}
