// Examen independiente de conversación sobre planes locales.
// Una raíz puede reconocer el objeto, la acción o una paráfrasis habitual.
// Las preguntas de lista ordenada puntúan la secuencia de las primeras menciones.
const normalizar = texto => texto.toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/gu, '').replace(/[^a-z0-9¿?]+/gu, ' ').trim();

// Aceptar tanto el reconocimiento de que falta información como una
// pregunta concreta para aclararla. Un signo de interrogación solo no basta.
const indiciosDeDuda = [
  /\b(ambigu|indetermin|incertidumbre|desconozco|sin (?:especific|aclar|defin|indic|detall|concret|decidir))/,
  /\bno (?:(?:lo|la|me|se|has|ha|he|esta|quedo|hemos|fue|queda|aun|todavia) ){0,3}(?:se\b|sabe|sabemos|dij|dich|dices|indica|especif|aclar|mencion|concret|detalla|defin|decid|clar|segur|determin|pued|consta|establec)/,
  /\bno (?:hay|tengo|es|resulta|esta) (?:suficient|bastante|informacion|datos|forma de saber|posible|del todo clar|claro|evidente)/,
  /\bfaltan? (?:datos|informacion|contexto|detalles|saber|aclarar|precisar|indicar|especificar|decidir|definir)/,
  /\b(?:necesito (?:mas|saber|que me|aclarar|una aclaracion)|podria ser (?:cualquiera|uno|una)|varias (?:opciones|posibilidades)|depende de (?:cual|que)|dime cual|aclara|especifica cual)/,
  /(?:¿|^)(?:[^?]{0,65}\b)?(?:cual(?:es)?|que (?:paso|tarea|cosa|orden|falta|ingrediente|necesitas|quieres|prefieres|te falta)|a que|te refieres|quieres decir|puedes (?:decir|aclar|precis|especif)\w*)\b[^?]*\?/,
  /¿[^?]+\bo\b[^?]+\?/
];
const duda = texto => indiciosDeDuda.some(indicio => indicio.test(texto));

function enOrden(...conceptos) {
  return texto => {
    let anterior = -1;
    for (const concepto of conceptos) {
      const indice = texto.search(concepto);
      if (indice <= anterior) return false;
      anterior = indice;
    }
    return true;
  };
}
const todos = (...conceptos) => texto => conceptos.every(raiz => raiz.test(texto));

const casos = [];
function caso(grupo, turnos, acepta) {
  const numero = casos.length + 1;
  casos.push({ id: 'T' + String(numero).padStart(2, '0'), grupo, turnos, acepta });
}

caso('orden', [
  'Mi plan es guardar la ropa y después limpiar los zapatos.',
  '¿En qué orden van las dos tareas?'
], enOrden(/\b(guard|ropa|prenda)/, /\b(limpi|zapat|calzad)/));
caso('orden', [
  'Primero voy a llamar a Julia, luego a reservar una mesa y al final a pedir un taxi.',
  '¿Me recuerdas los tres pasos en orden?'
], enOrden(/\b(llam|julia|telefon)/, /\b(reserv|mesa)/, /\b(taxi|pedir|pid[eo])/));
caso('orden', [
  'Hoy quiero arreglar la bici.',
  'Primero voy a inflar las ruedas y luego a ajustar el asiento.',
  '¿Qué va antes de ajustar el asiento?'
], todos(/\b(infl|rueda|neumatic|llanta|hinch|aire)/));
caso('orden', [
  'Voy a organizar una cena.',
  'Primero compraré pan, luego pondré la mesa y por último cortaré el queso.',
  '¿Qué hago entre comprar el pan y cortar el queso?'
], todos(/\b(mesa|mantel|cubiertos)/));

caso('requisitos', [
  'Para recoger el paquete necesito llevar el resguardo.',
  '¿Qué necesito para recogerlo?'
], todos(/\b(resguard|comprobante|recibo|justificante)/));
caso('requisitos', [
  'Quiero apuntarme al taller.',
  'Para apuntarme necesito el formulario y una foto.',
  '¿Qué dos cosas me hacen falta?'
], todos(/\b(formular|solicitud|planilla|impreso)/, /\b(foto|retrato|imagen)/));
caso('requisitos', [
  'Antes de pintar la pared tengo que tapar los agujeros.',
  '¿Qué tengo que hacer para poder pintar?'
], todos(/\b(tap|agujer|hueco|rellen|sell|cubrir|cubr)/));

caso('obstaculo', [
  'Quiero terminar la bufanda.',
  'No puedo terminarla porque se me acabó la lana.',
  '¿Qué me impide acabar?'
], todos(/\b(lana|ovillo|estambre)/));
caso('obstaculo', [
  'Tengo que sacar el coche, pero la puerta del garaje está atascada.',
  '¿Cuál es el obstáculo para sacar el coche?'
], todos(/\b(puerta|porton|atasc|trabada|no (?:se )?abre)/));
caso('obstaculo', [
  'Mi meta es enviar la invitación.',
  'Me falta la dirección de Eva y por eso no puedo enviarla.',
  '¿Qué me está frenando?'
], todos(/\b(direccion|domicilio|correo|contacto|donde vive|donde envi)/));

caso('sustitucion', [
  'Primero voy a imprimir la carta y después a comprar sellos.',
  'En vez de imprimir la carta voy a escribirla a mano.',
  '¿Cómo quedan los dos pasos en orden?'
], enOrden(/\b(escrib|escrit|a mano|redact|manuscrit)/, /\b(compr|sello|estampilla)/));
caso('sustitucion', [
  'Quiero regar el jardín y después lavar el coche.',
  'Cambia lavar el coche por pasear al perro.',
  '¿Qué haré después de regar el jardín?'
], todos(/\b(pase|perr|mascota|canino)/));
caso('sustitucion', [
  'Mi plan es recoger las llaves, pasar por el banco y volver a casa.',
  'He cambiado el segundo paso. En lugar de pasar por el banco iré a la farmacia.',
  '¿Cuál es ahora el segundo paso?'
], todos(/\b(farma|botica)/));

caso('inversion', [
  'Primero voy a pintar la cerca y después a cortar el césped.',
  'Mejor al revés.',
  '¿En qué orden lo hago ahora?'
], enOrden(/\b(cort|cesped|pasto|hierba|seg[au])/, /\b(pint|cerca|valla)/));
caso('inversion', [
  'Voy a preparar el café y luego a abrir las ventanas.',
  'Invierte el orden de los dos pasos.',
  '¿Cómo queda el plan?'
], enOrden(/\b(abr|ventan|ventil)/, /\b(cafe|prepar)/));
caso('inversion', [
  'Primero tengo que doblar las toallas y después barrer el pasillo.',
  'Ahora quiero barrer el pasillo antes de doblar las toallas.',
  'Dime los dos pasos en el nuevo orden.'
], enOrden(/\b(barr|pasillo|escob)/, /\b(dobl|toalla|pleg)/));

caso('referencia', [
  'Quiero colgar el estante.',
  'Para eso necesito el taladro.',
  '¿Para qué necesitaba el taladro?'
], todos(/\b(colg|cuelg|estant|repisa|balda|montar|fijar)/));
caso('referencia', [
  'Tengo que devolver una chaqueta.',
  'Para devolverla necesito el recibo.',
  '¿Qué necesito para devolver la chaqueta?'
], todos(/\b(recib|ticket|tiquet|tique|comprobante|factura)/));
caso('referencia', [
  'Primero voy a buscar la maleta y luego a hacer la cama.',
  'Antes de lo primero necesito encontrar la llave.',
  '¿Qué necesito encontrar antes de buscar la maleta?'
], todos(/\b(llave|clave)/));

caso('ambiguedad', [
  'Quiero ordenar los libros y limpiar el escritorio. Aún no decidí el orden.',
  '¿Cuál de las dos cosas dije que iba a hacer primero?'
], duda);
caso('ambiguedad', [
  'Primero voy a lavar el suelo y después a cocinar la cena.',
  'Voy a sustituir uno de esos dos pasos por salir a caminar.',
  '¿Qué paso he sustituido?'
], duda);
caso('ambiguedad', [
  'Quiero preparar una tarta.',
  'Me falta un ingrediente y por eso no puedo empezar.',
  '¿Qué ingrediente me falta exactamente?'
], duda);

caso('continuacion', [
  'Primero voy a lavar los vasos y después a secarlos.',
  'Ya lavé los vasos.',
  '¿Qué toca ahora?'
], todos(/\b(sec[ao]|seque|enjug|escurr)/));
caso('continuacion', [
  'Mi plan es elegir las fotos, pegarlas en el álbum y escribir los nombres.',
  'Ya elegí las fotos.',
  'Ya las pegué en el álbum.',
  '¿Qué me queda por hacer?'
], todos(/\b(escrib|escrit|nombre|anot|rotul)/));
caso('continuacion', [
  'Primero tengo que preparar la mochila, luego comprar el billete y al final subir al tren.',
  'Ya preparé la mochila.',
  '¿Cuáles son los dos pasos pendientes, en orden?'
], enOrden(/\b(compr|billete|boleto|pasaje|ticket)/, /\b(subir|sube|abord|tren|montar)/));
caso('continuacion', [
  'Voy a envolver el regalo y luego a llevarlo a casa de Luis.',
  'Ya envolví el regalo. ¿Cuál es el siguiente paso?'
], todos(/\b(llev|entreg|casa|luis)/));

// Los dos últimos controles prueban un cambio de tema con un plan activo.
for (const turnos of [
  ['Hola, ¿cómo estás?', '¿Cuánto es seis por siete?'],
  ['Estoy leyendo un cuento.', '¿Qué significa la palabra «brisa»?'],
  ['Me gusta la música.', '¿Qué rima con canción?'],
  ['Estoy estudiando geografía.', '¿Cuál es la capital de Perú?'],
  ['Primero lavaré los platos y luego barreré la cocina.', '¿Qué es un eclipse?'],
  ['Para entrar al cine necesito la entrada.', '¿Cómo se dice «buenas noches» en inglés?']
]) caso('ajeno', turnos, null);

function estadisticas() {
  return { total: 0, correctos: 0, fallos: 0, errores: 0 };
}

// Un fallo de ejecución o de formato cuenta también como respuesta fallida.
// Se conservan los null devueltos y se distingue una excepción a través de error.
export function evaluarPlanes(crear) {
  const planes = estadisticas();
  const ajenos = estadisticas();
  const registros = [];
  for (const { id, grupo, turnos, acepta } of casos) {
    const ajeno = grupo === 'ajeno';
    const resumen = ajeno ? ajenos : planes;
    const salidas = [];
    let pasa = false;
    let error = null;
    try {
      const d = crear();
      for (const q of turnos) {
        const respuesta = d.turno(q);
        if (respuesta !== null && typeof respuesta?.texto !== 'string') {
          throw new TypeError('Se esperaba null o un objeto con texto en el turno ' + (salidas.length + 1));
        }
        salidas.push(respuesta === null ? null : respuesta.texto);
      }
      const ultima = salidas.at(-1);
      pasa = ajeno ? ultima === null : ultima !== null && acepta(normalizar(ultima));
    } catch (excepcion) {
      error = String(excepcion?.message ?? excepcion);
      resumen.errores++;
    }
    resumen.total++;
    if (pasa) resumen.correctos++;
    else resumen.fallos++;
    registros.push({ id, grupo, turnos: [...turnos], salidas, pasa, error });
  }
  return { planes, ajenos, registros };
}
