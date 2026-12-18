// Muestra fija e independiente. Cada diálogo empieza sin memoria de los anteriores.
const normalizar = valor => valor.toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

// Las alternativas representan conceptos, no plantillas para la respuesta completa.
function menciona(fuente) {
  const patron = new RegExp('(?:^| )(?:' + fuente + ')(?= |$)')
  return texto => patron.test(texto)
}

const duda = menciona('no (?:lo )?se(?:$| (?:si|que|como|cual|quien|cuando))|no (?:lo )?(?:recuerdo|puedo determinar|puedo saber|me consta|tengo claro|tengo informacion)|no (?:esta|queda) claro|no (?:has |me has |me )?(?:dicho|indicado|especificado|dijiste|indicaste|especificaste)|no hay (?:datos|informacion)|quiza[s]?|tal vez|depende de')
const negacion = menciona('no|tampoco|nunca|ni|en vez de|en lugar de|salvo|excepto|menos')
const separar = /[.!?;\n]|,\s*(?:pero|sino|ahora|en cambio|mejor)\b|\b(?:sino|pero)\b/iu

function puntual(objetivo, ajenos, {permiteNegacion = false, error = null} = {}) {
  const requeridos = [objetivo].flat().map(menciona)
  const fuera = menciona(ajenos)
  const invalido = error && menciona(error)
  return (texto, original) => {
    if (fuera(texto) || duda(texto) || invalido?.(texto)) return false
    const partes = original.split(separar).map(normalizar).filter(Boolean)
    if (original.trim().endsWith('?') && partes.length === 1) return false
    return requeridos.every(tiene => partes.some(parte => {
      if (!tiene(parte)) return false
      if (permiteNegacion) return true
      // «En lugar de X, haz Y» afirma Y. «Haz X en vez de Y» excluye Y.
      if (!negacion(parte)) return true
      if (/^(?:en lugar de|en vez de) /.test(parte)) {
        const despues = original.split(/[,，]/).slice(1).map(normalizar)
        return despues.some(t => tiene(t) && !negacion(t))
      }
      return tiene(parte.split(/\b(?:no|tampoco|nunca|ni|en vez de|en lugar de|salvo|excepto|menos)\b/)[0].trim())
    }))
  }
}

const faltaDato = menciona('no (?:lo )?(?:se|recuerdo|tengo claro|tengo registrado|puedo saber|puedo determinar|puedo deducir|puedo decir|puedo identificar|esta claro|esta definido|esta indicado|esta decidido|esta especificado|queda claro|se sabe|se puede saber|se puede determinar|se definio|se indico|se especifico|hay (?:un )?orden|hay (?:datos|informacion))|(?:no|nunca) (?:me )?(?:has |habias )?(?:dijiste|dicho|mencionaste|mencionado|definiste|definido|decidiste|decidido|precisaste|precisado|aclaraste|aclarado|indicaste|indicado|especificaste|especificado|elegiste|elegido|confirmaste|confirmado|senalaste|senalado)|falta (?:saber|precisar|definir|informacion|aclarar|decidir|indicar|especificar|que)|(?:es|queda) ambigu[oa]|hay (?:una )?ambiguedad|necesito (?:que|saber|aclarar|mas informacion|una aclaracion)|sin (?:definir|determinar|especificar|decidir)|por (?:definir|determinar|decidir)')
const elige = menciona('es (?:la|el) (?:primera|primero|segunda|segundo)|te (?:queda|falta|toca) (?:la|el|regar|sacar)|creo que|seguramente|probablemente|ya (?:cambie|movi|reprograme)|voy a (?:cambiar|mover)|haz primero|te recomiendo')
function incierto(opciones, tema, apuesta) {
  const nombres = opciones.map(menciona)
  const referencia = menciona(tema)
  const seleccion = menciona(apuesta)
  return (texto, original) => {
    const declaracion = normalizar(original.replace(/¿[^?]*\?/g, ''))
    if (elige(declaracion) || seleccion(declaracion)) return false
    const pregunta = original.includes('?') && menciona('cual|cuales|quien|a quien|que (?:cita|tarea|pendiente|actividad|paso)|me (?:puedes )?(?:decir|aclaras|confirmas|indicas)')(texto)
    const ambas = nombres.every(tiene => tiene(texto))
    if (pregunta && (referencia(texto) || ambas || texto.split(' ').length <= 9)) return true
    if (original.includes('?') && ambas && menciona('o|u')(texto)) return true
    return faltaDato(texto) && (referencia(texto) || ambas || texto.split(' ').length <= 9)
  }
}

const indicaChoque = menciona('contradic[a-z]*|contradicen|contradice|contradictori[a-z]*|incompatib[a-z]*|imposib[a-z]*|inviab[a-z]*|(?:hay|existe|veo|detecte|detecto|tienes|tendrias|genera|crea|un) (?:un )?(?:conflicto|choque|problema|cruce|traslape|empalme|ciclo|solapamiento)|chocan|se (?:cruzan|traslapan|empalman|solapan|excluyen|superponen|pisan|contraponen)|no (?:se )?(?:puede[a-z]*|podria[a-z]*|podra[a-z]*|es posible|es viable|son compatibles|cuadran|caben|alcanza[a-z]*|llega[a-z]*|cumple[a-z]*)|tienes que (?:elegir|cambiar)|debes (?:elegir|cambiar)|a la vez es imposible|fuera (?:del|de) plazo|es demasiado tarde|despues (?:del|de la) (?:plazo|limite|hora limite|fecha limite)')
const niegaChoque = menciona('no (?:hay|veo|detecto|existe|tienes|presenta[a-z]*|es|se genera) (?:ningun |ninguna |una |un )?(?:conflicto|contradiccion|problema|choque|inconveniente|incompatibilidad|contradictori[a-z]*|incompatible|imposible)|no se (?:contradicen|empalman|solapan|traslapan)|sin (?:problemas?|conflictos?|contradicciones)|(?<!no )son compatibles|si (?:se )?(?:puede[a-z]*|es posible|es viable)')
function conflicto(respuesta) {
  return (texto, original) => {
    if (duda(texto) || niegaChoque(texto) || original.trim().endsWith('?') && !/[.!]/.test(original)) return false
    const inicio = original.trim().match(/^[\s¡*_-]*(s[ií]|no)(?=\s*[,.:;!\n*]|\s*$)/iu)
    if (inicio) return normalizar(inicio[1]) === respuesta
    return indicaChoque(texto)
  }
}

const muestra = []
function grupo(nombre, casos) {
  for (const [turnos, comprobar] of casos) {
    const control = nombre === 'ajeno'
    const numero = muestra.length + 1 - (control ? 40 : 0)
    muestra.push({id: (control ? 'A' : 'P') + String(numero).padStart(2, '0'), grupo: nombre, turnos, comprobar})
  }
}

grupo('secuencias', [
  [[
    'Voy a lavar las verduras, luego a picarlas y al final a preparar la sopa.',
    '¿Qué hago primero?'
  ], puntual('lav[a-z]*|enjuag[a-z]*|limpi[a-z]*|desinfect[a-z]*', 'pic[a-z]*|cort[a-z]*|troce[a-z]*|sopa')],
  [[
    'Primero recojo la ropa y luego paso por el pan.',
    'Para el final dejé llamar a mi abuela.',
    '¿Qué es lo último que tengo pensado hacer?'
  ], puntual('llam[a-z]*|telefone[a-z]*|abuel[a-z]*|hablarle', 'ropa|pan|panaderia|lavanderia')],
  [[
    'Esta tarde quiero salir a correr, bañarme y preparar la cena, en ese orden.',
    '¿Cuál es el segundo paso?'
  ], puntual('bano|banar[a-z]*|banate|banad[a-z]*|banas?|banes?|duch[a-z]*|regader[a-z]*|asear[a-z]*', 'corr[a-z]*|trot[a-z]*|cen[a-z]*')],
  [[
    'Para la mudanza voy a armar las cajas y después guardar los libros.',
    'Una vez guardados los libros voy a etiquetar las cajas.',
    '¿Con qué termino?'
  ], puntual('etiquet[a-z]*|marc[a-z]*|rotul[a-z]*|ponerles? (?:nombre|letreros?)', 'arm[a-z]*|mont[a-z]*|libros?|guard[a-z]*')]
])

grupo('requisitos', [
  [[
    'Para recoger mi paquete en la sucursal necesito llevar una identificación oficial.',
    '¿Qué documento tengo que llevar?'
  ], puntual('identificacion[a-z]*|credencial[a-z]*|ine|ife|documento de identidad|id', 'recibo|factura|comprobante de domicilio')],
  [[
    'Compré una lámpara para el campamento.',
    'Antes de probarla necesito comprarle pilas.',
    '¿Qué me hace falta para poder probar la lámpara?'
  ], puntual('pilas?|baterias?', 'enchufe|cargador|cable')],
  [[
    'Para inscribirme al curso me piden una foto y un comprobante de domicilio.',
    '¿Cuáles son los dos requisitos?'
  ], puntual(['foto(?:grafia)?s?|retrato', '(?:comprobante|prueba|constancia|justificante|certificado|documento) (?:de |del |de mi |de tu )?(?:domicilio|residencia|direccion)|acreditar (?:mi |tu |el )?domicilio'], 'pasaporte|acta de nacimiento|curp')],
  [[
    'Solo puedo reservar la cancha cuando mis amigos confirmen que van a ir.',
    '¿Qué tiene que pasar antes de apartar la cancha?'
  ], puntual('confirm[a-z]*|avisen que (?:si )?van|digan que (?:si )?van|aseguren (?:que van|su asistencia)|den el visto bueno', 'pag[a-z]*|deposit[a-z]*|anticipo')]
])

grupo('objetivos y obstáculos', [
  [[
    'Quiero terminar mi tesis este mes, pero el ruido de la obra me impide concentrarme.',
    '¿Qué me está estorbando?'
  ], puntual('ruido[a-z]*|escandalo|estruendo|obra|construccion', 'termin[a-z]* (?:mi |la |tu )?tesis|acabar (?:mi |la |tu )?tesis', {permiteNegacion:true, error:'silencio|no (?:es|hay) (?:el )?ruido'})],
  [[
    'Mi meta es ahorrar para una bici.',
    'Me cuesta trabajo porque gasto mucho en comida a domicilio.',
    '¿Para qué estoy ahorrando?'
  ], puntual('bici(?:cleta)?s?', 'comida|domicilio|gast[a-z]*|reparto')],
  [[
    'Quiero mandar el reporte hoy. Se fue el internet y por eso no he podido enviarlo.',
    '¿Qué me impide mandar el reporte?'
  ], puntual('internet|conexion|red|wifi|wi fi|sin (?:datos|senal)|desconectad[a-z]*', 'mand[a-z]* (?:el )?reporte hoy|envi[a-z]* (?:el )?reporte hoy', {permiteNegacion:true, error:'(?:ya |si )?(?:tienes|hay) (?:buena )?(?:conexion|internet) (?:y funciona|estable)|(?:internet|conexion) funciona bien'})],
  [[
    'Me propuse aprender a nadar este año.',
    'Lo difícil es encontrar una alberca cerca de casa.',
    '¿Qué quiero lograr este año?'
  ], puntual('nadar[a-z]*|nadando|nadas|naden?|nado|natacion', 'alberca|piscina|cerca de casa')]
])

grupo('ambigüedades', [
  [[
    'Mañana pensaba llamar a Laura y a Sofía.',
    'Al final solo voy a llamar a una de las dos.',
    '¿A cuál dije que iba a llamar al final?'
  ], incierto(['laura','sofia'], 'llam[a-z]*|quien|cual|dos|persona|nombre', '(?:llamar(?:as)? a|sera|elegiste a|escogiste a) (?:laura|sofia) (?:solamente|al final|manana)')],
  [[
    'Hoy tengo que ir al banco y pasar por la tintorería. Todavía no decido en qué orden.',
    '¿Cuál de las dos cosas dije que haría primero?'
  ], incierto(['banco','tintoreria'], 'orden|primer[a-z]*|antes|cual|prioridad', '(?:primero vas|primero iras|ve primero) (?:al banco|a la tintoreria)')],
  [[
    'El martes tengo cita con la dentista y también con el oculista.',
    'Cambia una de esas citas al jueves.'
  ], incierto(['dentista|odontolog[a-z]*','oculista|oftalmolog[a-z]*'], 'cita[a-z]*|cual|mover|cambiar|jueves|reprogram[a-z]*', '(?:pase|cambie|movi) (?:la cita |la )?(?:de |con )?(?:la dentista|el oculista)')],
  [[
    'Tengo dos pendientes para hoy, regar las plantas y sacar la basura.',
    'Ya terminé uno de los dos.',
    '¿Cuál me falta?'
  ], incierto(['plantas?|reg[a-z]*','basura|residuos?'], 'pendiente[a-z]*|tarea[a-z]*|hech[a-z]*|termin[a-z]*|cual|complet[a-z]*|hiciste|falta', '(?:queda pendiente|pendiente es) (?:regar|sacar)')]
])

grupo('progreso', [
  [[
    'Hoy me toca barrer, trapear y sacar la basura.',
    'Ya barrí y trapeé.',
    '¿Qué me queda por hacer?'
  ], puntual('basura|residuos?|desperdicios?', 'barr[a-z]*|trap[a-z]*|freg[a-z]*')],
  [[
    'Para la cena necesito hervir la pasta, preparar la salsa y rallar el queso.',
    'Ya terminé de preparar la salsa.',
    '¿Qué parte ya hice?'
  ], puntual('salsa', 'pasta|queso|herv[a-z]*|rall[a-z]*|pendiente|falta')],
  [[
    'Mis pendientes de hoy son comprar fruta, lavar el coche y recoger las llaves.',
    'Ya compré la fruta.',
    '¿Qué dos cosas siguen pendientes?'
  ], puntual(['auto(?:movil)?|coche|carro|vehiculo','llaves?'], 'fruta[a-z]*')],
  [[
    'Primero voy a tender la cama, después a desayunar y al final a salir a caminar.',
    'Ya tendí la cama.',
    '¿Qué me toca ahora?'
  ], puntual('desayun[a-z]*|tomar el almuerzo', 'caminar|pase[a-z]*|cama')]
])

grupo('sustituciones', [
  [[
    'Hoy voy a comprar pan, hacer sopa y poner la mesa, en ese orden.',
    'Mejor cambia hacer sopa por preparar una ensalada.',
    '¿Cuál es el segundo paso ahora?'
  ], puntual('ensalada[a-z]*', 'pan|mesa', {error:'(?:cambia[a-z]*|sustitu[a-z]*|reemplaza[a-z]*) (?:preparar |hacer )?(?:una |la )?ensalada por'})],
  [[
    'Voy a ir al gimnasio y después a la biblioteca.',
    'En vez de ir al gimnasio voy a nadar.',
    '¿Qué voy a hacer primero?'
  ], puntual('nadar[a-z]*|nadando|nadas|naden?|nado|natacion|ir a (?:la )?(?:alberca|piscina)', 'biblioteca|leer')],
  [[
    'Para el viaje tengo que empacar una chamarra, imprimir los boletos y pedir un taxi.',
    'Reemplaza imprimir los boletos por descargarlos en el celular.',
    '¿Qué voy a hacer con los boletos?'
  ], puntual('descarg[a-z]*|bajar[a-z]*|guard[a-z]* (?:los boletos )?en (?:mi |tu |el )?(?:celular|telefono|movil)|llevar[a-z]* (?:en )?digital[a-z]*', 'chamarra|chaqueta|taxi|empac[a-z]*')],
  [[
    'Mañana voy a ver a Luis, comprar flores y luego ir al cine.',
    'En lugar de ver a Luis voy a visitar a mi tía.',
    '¿A quién voy a visitar ahora?'
  ], puntual('tia|tita', 'flores?|cine|pelicula[a-z]*')]
])

grupo('reordenaciones', [
  [[
    'Primero voy a lavar los platos, después a barrer y al final a sacar la basura.',
    'Pasa sacar la basura al principio.',
    '¿Qué hago primero ahora?'
  ], puntual('basura|residuos?|desperdicios?', 'platos?|trastes?|barr[a-z]*')],
  [[
    'Para la tarea voy a buscar fuentes, redactar el texto y hacer la portada, en ese orden.',
    'Pon hacer la portada justo antes de redactar el texto.',
    '¿Qué queda en segundo lugar?'
  ], puntual('portada|cubierta|caratula', 'fuentes?|investig[a-z]*|redact[a-z]*|texto')],
  [[
    'El sábado voy a hacer ejercicio, desayunar y leer, en ese orden.',
    'Mueve el desayuno al final.',
    '¿Qué hago justo después del ejercicio?'
  ], puntual('leer[a-z]*|lectura|lees|lea[a-z]*|leas', 'desayun[a-z]*', {error:'(?:antes de (?:hacer )?(?:el )?ejercicio|despues de leer)'})],
  [[
    'Voy a comprar café, retirar dinero y recoger un paquete. Ese es el orden.',
    'Mejor mueve retirar dinero al primer lugar. Deja lo demás en el mismo orden.',
    '¿Cuál es el segundo pendiente ahora?'
  ], puntual('cafe|cafecito', 'paquete|dinero|efectivo|cajero')]
])

grupo('contradicciones', [
  [[
    'Tengo que regar el jardín antes de cortar el pasto.',
    'También tengo que cortar el pasto antes de regar el jardín.',
    '¿Puedo cumplir las dos condiciones tal como están?'
  ], conflicto('no')],
  [[
    'El miércoles a las diez de la mañana tengo que estar en una reunión presencial en Guadalajara.',
    'Ese mismo miércoles a las diez de la mañana tengo una consulta presencial en Monterrey.',
    '¿Hay algún conflicto entre mis dos compromisos?'
  ], conflicto('si')],
  [[
    'El informe debe quedar entregado hoy antes del mediodía.',
    'Lo más temprano que puedo entregarlo hoy es a las dos de la tarde.',
    '¿Alcanzo a entregarlo a tiempo?'
  ], conflicto('no')],
  [[
    'Quiero que mi primera parada sea la panadería.',
    'También quiero que la gasolinera sea mi primera parada. Están en calles distintas.',
    '¿Se contradicen esas dos instrucciones?'
  ], conflicto('si')]
])

grupo('posición relativa entre tareas', [
  [[
    'Voy a desayunar, llevar a mi hijo a la escuela, cargar gasolina y llegar al trabajo, en ese orden.',
    '¿Qué va justo antes de cargar gasolina?'
  ], puntual('escuela|colegio|clase[a-z]*|(?:llevar|dejar) (?:a )?(?:tu |mi |al )?(?:hijo|nino)', 'desayun[a-z]*|trabajo|oficina', {error:'despues de cargar gasolina|antes de llevar'})],
  [[
    'Esta noche voy a preparar la mochila, poner la alarma y cepillarme los dientes, en ese orden.',
    '¿Qué sigue después de preparar la mochila?'
  ], puntual('alarma|despertador', 'dientes?|cepill[a-z]*', {error:'antes de preparar la mochila|despues de (?:poner|programar) la alarma'})],
  [[
    'Voy a comprar arroz, frijoles, queso y aguacates, en ese orden.',
    '¿Qué compro entre el arroz y el queso?'
  ], puntual('frijol(?:es)?|frijolitos|judias|porotos|alubias|habichuelas', 'aguacates?|paltas?', {error:'antes del arroz|despues del queso'})],
  [[
    'Primero voy a escribir el guion y preparar las diapositivas, en ese orden.',
    'Después de las diapositivas me toca ensayar y por último enviar la invitación.',
    '¿Qué va inmediatamente después de preparar las diapositivas?'
  ], puntual('ensay[a-z]*|practic[a-z]*|hacer (?:una )?prueba', 'guion|invitacion[a-z]*|invitados?', {error:'antes de (?:preparar )?las diapositivas|despues de ensayar'})]
])

grupo('seguimiento mixto', [
  [[
    'Primero voy a pasear al perro, luego a comprar pan y al final a recoger un paquete.',
    'Ya paseé al perro.',
    'Cambia comprar pan por comprar leche.',
    '¿Qué sigue ahora?'
  ], puntual('leche', 'perro|mascota|paquete')],
  [[
    'Para pintar el cuarto, primero voy a cubrir los muebles y luego a preparar la pintura.',
    'Al final voy a pintar las paredes.',
    'Ya cubrí los muebles.',
    '¿Cuál es el siguiente paso?'
  ], puntual('prepar[a-z]* (?:la |tu )?pintura|mezcl[a-z]* (?:la )?pintura|alista[a-z]* (?:la )?pintura|preparacion de la pintura|pintura lista', 'muebles?|paredes?')],
  [[
    'Quiero inscribirme en un curso de inglés. Para hacerlo necesito tener mi identificación y pagar la cuota.',
    'Ya tengo mi identificación.',
    'Todavía no he pagado la cuota.',
    '¿Qué me falta para inscribirme?'
  ], puntual('pag[a-z]*|cuota|cubrir (?:el )?costo|abonar[a-z]*', 'identificacion|credencial|ine', {permiteNegacion:true,error:'no (?:hace falta|necesitas|tienes que|debes) pagar|ya (?:la )?pagaste|cuota (?:ya )?pagada'})],
  [[
    'Mi plan es lavar la ropa, limpiar el baño y hacer las compras, en ese orden.',
    'Mueve las compras al principio.',
    'Ya hice las compras.',
    '¿Qué me toca hacer ahora?'
  ], puntual('ropa|colada|lavador[a-z]*|lavanderia', 'bano|sanitario|compras?|supermercado')]
])

grupo('ajeno', [
  [['Hola, ¿cómo estás?', '¿Cómo se dice buenos días en italiano?']],
  [['Estoy leyendo sobre el sistema solar.', '¿Cuál es el planeta más grande?']],
  [['Ayer vi una película mexicana.', '¿Qué significa la palabra largometraje?']],
  [['Me gustan los juegos de palabras.', 'Cuéntame un chiste corto.']],
  [['Tengo una duda de matemáticas.', '¿Cuánto es dieciocho por siete?']],
  [['Hoy amaneció nublado.', '¿Por qué a veces se ve un arcoíris después de la lluvia?']],
  [['Me encanta la música de mariachi.', '¿Qué instrumentos suelen tocar los mariachis?']],
  [['Estoy leyendo un cuento en español.', '¿Cuál es el plural de lápiz?']]
])

function resumen() {
  return {total: 0, correctos: 0, fallos: 0, errores: 0}
}

export function evaluarPlanes(crear) {
  const planes = resumen()
  const ajenos = resumen()
  const registros = []
  for (const {id, grupo, turnos, comprobar} of muestra) {
    const control = grupo === 'ajeno'
    const cuenta = control ? ajenos : planes
    const salidas = []
    const incidentes = []
    let m
    let creado = false
    try {
      m = crear()
      creado = true
    } catch (e) {
      incidentes.push('Creación del asistente. ' + String(e))
    }
    let nulo = false
    for (const [indice, pregunta] of turnos.entries()) {
      let texto = null
      nulo = false
      if (creado) {
        try {
          const respuesta = m.turno(pregunta)
          nulo = respuesta === null
          if (typeof respuesta?.texto === 'string') texto = respuesta.texto
        } catch (e) {
          incidentes.push('Turno ' + (indice + 1) + '. ' + String(e))
        }
      }
      salidas.push(texto)
    }
    const error = incidentes.length ? incidentes.join(' | ') : null
    const original = salidas[salidas.length - 1]
    const texto = normalizar(original ?? '')
    // Rechaza la pregunta repetida y la transcripción completa, incluso con un encabezado.
    const contexto = normalizar(turnos.slice(0, -1).join(' '))
    const eco = texto === normalizar(turnos[turnos.length - 1]) || texto.includes(contexto)
    const pasa = error === null && (control ? nulo :
      texto.length > 0 && !eco && comprobar(texto, original))
    cuenta.total++
    if (pasa) cuenta.correctos++
    else cuenta.fallos++
    if (error !== null) cuenta.errores++
    registros.push({id, grupo, turnos:[...turnos], salidas, pasa, error})
  }
  return {planes, ajenos, registros}
}
