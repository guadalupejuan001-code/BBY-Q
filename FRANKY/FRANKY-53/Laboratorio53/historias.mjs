// Examen independiente. La única observación del diálogo es su salida pública.
const normalizar = s => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const palabras = s => normalizar(s).replace(/[^a-z0-9]+/g, " ").trim();
const contiene = (s, k) => (" " + s + " ").includes(" " + k + " ");
const negada = s => /\b(?:no|nunca|tampoco|jamas|ni)\b/.test(s);
const duda = s => /\b(?:tal vez|probablemente|quizas?|puede que|podria|supongo|creo que|posiblemente|a lo mejor|quiza sea)\b/.test(s);
const indiciosDeFalta = [
  /\bno (?:lo )?(?:se|sabemos)(?:$| (?:donde|quien|si|con|que|cual|nada|eso|aun|todavia)\b)/,
  /\bno (?:se )?(?:conoce|sabe|indico|dijo|menciono|especifico|puede|consta|figura|recuerdo|queda claro)\b/,
  /\bno (?:me )?(?:has )?(?:dijiste|dicho|contaste|contado|indicaste|indicado|diste|dado|mencionaste|mencionado|especificaste|especificado)\b/,
  /\bno (?:tengo|tenemos|hay) (?:el dato|datos|informacion|certeza|idea|suficiente|claro|clara|forma|manera|registro|evidencia|una respuesta|una ubicacion)\b/,
  /\bno (?:lo )?(?:puedo|podemos) (?:saber|decir|determinar|afirmar|deducir|inferir|confirmar|asegurar|ubicar|localizar|precisar|responder)\w*\b/,
  /\bno (?:esta (?:clar[oa]|indicad[oa]|registrad[oa]|especificad[oa])|estoy segur[oa]|basta|alcanza)\b/,
  /\b(?:desconozco|ignoro|se desconoce|sin (?:datos|informacion)|ni idea|nada indica)\b/,
  /\bfalta(?:n)? (?:saber|datos|informacion|el dato|un dato|la ubicacion|conocer)|\b(?:datos|informacion) insuficientes?\b/,
  /\b(?:solo|unicamente) (?:se|sabemos|consta|me has dicho|me dijiste|dijiste) que (?:\w+ ){0,4}no\b/,
];
const sinDato = s => indiciosDeFalta.some(re => re.test(s));
const pasado = /\b(?:antes|al principio|originalmente|en un inicio|primero|anteriormente|inicialmente|al comienzo|previo|anterior|estaba|estaban|tenia)\b/;
const presente = /\b(?:ahora|actualmente|al final|hoy|en este momento|actual)\b/;

// Admitimos una explicación con el estado anterior y el actual si se distinguen.
function dato(clave, descartados = [], historico = false) {
  return (s, original) => {
    if (!s || sinDato(s) || duda(s) || original.includes("?") || contiene(s, "o")) return false;
    let acierto = false;
    for (const tramo of normalizar(original).split(/[.,;!\n]+|\b(?:pero|sino)\b|\by\s+(?=(?:ahora|antes|al final|actualmente|no)\b)/)) {
      const p = palabras(tramo);
      if (!p) continue;
      const opuesto = historico ? presente.test(p) : pasado.test(p) && !presente.test(p);
      const coincide = contiene(p, clave);
      if (coincide && negada(p)) return false;
      if (coincide && !opuesto) acierto = true;
      if (!negada(p) && !opuesto && descartados.some(k => contiene(p, k))) return false;
    }
    return acierto;
  };
}

function negativo(s, original) {
  if (sinDato(s) || duda(s) || original.includes("?") || contiene(s, "si")) return false;
  return /^(?:no|negativo|falso|en absoluto|para nada|claro que no|eso es falso)$/.test(s)
    || /\b(?:no|tampoco|nunca) (?:lo |la |se |los |las )?(?:esta|tiene|es asi|es cierto|es verdad|es correcto)\b/.test(s)
    || /\b(?:caja|sara|silbato) no$/.test(s);
}

function falta(tipo) {
  return (s, original) => {
    const pide = original.includes("?") && contiene(s, tipo) &&
      /\b(?:dime|sabes|puedes|podrias|me dices|me cuentas|me indicas|me aclaras|me dirias)\b/.test(s);
    if (!sinDato(s) && !pide) return false;
    if (duda(s)) return false;
    // No conceder un acierto si junto a la carencia se inventa una ubicación o un portador.
    const tramos = normalizar(original).split(/[.,;!\n]+|\b(?:pero|aunque|sino)\b/);
    return !tramos.some(t => {
      const p = palabras(t);
      if (negada(p)) return false;
      if (tipo === "donde") return /\b(?:esta|queda|encuentra|deje) (?:en|sobre|junto|bajo|dentro|fuera)\b/.test(p);
      return /\b(?:la tiene (?!ahora|actualmente)\w+|\w+ (?:la tiene|tiene la brujula))\b/.test(p)
        && !contiene(p, "quien");
    });
  };
}

function aclarar(a, b, objeto) {
  return (s, original) => {
    const dos = contiene(s, a) && contiene(s, b);
    const precisa = dos || contiene(s, "color") || /\b(?:cual|que) (?:de (?:las|los) dos|de (?:ellas|ellos))\b/.test(s)
      || (contiene(s, objeto) && /\b(?:cual|que|especifica|aclara|indica|precisa)\b/.test(s));
    const solicita = original.includes("?") || /\b(?:dime|necesito|aclara|indica|especifica|precisa|me falta saber|debes elegir)\b/.test(s);
    return precisa && solicita && !/\b(?:supongo|asumo|seguramente|creo que)\b/.test(s);
  };
}

const relatos = [
  [["La linterna está en el cajón.", "¿Dónde está la linterna?"], dato("cajon")],
  [["Tomás tiene la pelota.", "¿Quién tiene la pelota?"], dato("tomas")],
  [["El cepillo está en el baño.", "La toalla está en el balcón.", "¿Dónde está el cepillo?"], dato("bano", ["balcon"])],
  [["Mónica tiene la libreta.", "Ramón tiene el paraguas.", "¿Qué tiene Mónica?"], dato("libreta", ["paraguas"])],

  [["Nora tiene la llave.", "Nora le da la llave a Bruno.", "¿Quién tiene la llave ahora?"], dato("bruno", ["nora"])],
  [["Lucas tiene un mapa.", "Se lo da a Inés.", "¿Quién tiene ahora el mapa?"], dato("ines", ["lucas"])],
  [["Elisa tiene el casco.", "Le entrega el casco a Víctor.", "Víctor se lo pasa a Olga.", "¿Quién tiene el casco al final?"], dato("olga", ["elisa", "victor"])],
  [["Dani tiene la cámara.", "Dani le entrega la cámara a Sonia.", "¿Quién tenía la cámara antes de la entrega?"], dato("dani", ["sonia"], true)],
  [["Paula tiene el abanico.", "Hugo tiene el reloj.", "Paula le da el abanico a Lara.", "¿Quién tiene el reloj?"], dato("hugo", ["paula", "lara"])],

  [["Guardo la bufanda en el armario.", "Luego la pongo en la maleta.", "¿Dónde está la bufanda ahora?"], dato("maleta", ["armario"])],
  [["La taza está en el escritorio.", "Muevo la taza al estante.", "¿Dónde estaba la taza antes de moverla?"], dato("escritorio", ["estante"], true)],
  [["El libro está en la mochila.", "Lo saco de la mochila y lo dejo en el sofá.", "Luego lo llevo a la cocina.", "¿Dónde está el libro ahora?"], dato("cocina", ["mochila", "sofa"])],
  [["El cuaderno está en la caja.", "Traslado el cuaderno a la mesa.", "Luego lo guardo en la mochila.", "¿Dónde estaba el cuaderno justo antes de guardarlo en la mochila?"], dato("mesa", ["caja", "mochila"], true)],
  [["Las gafas están en el banco.", "Perdón, me equivoqué. Están en el sillón.", "¿Dónde están las gafas?"], dato("sillon", ["banco"])],
  [["Rita tiene la guitarra.", "Corrijo, quien tiene la guitarra es Samuel.", "¿Quién tiene la guitarra?"], dato("samuel", ["rita"])],
  [["El peine está en el bolso.", "La moneda está en el bolsillo.", "Saco el peine del bolso y lo dejo en la repisa.", "¿Dónde sigue la moneda?"], dato("bolsillo", ["bolso", "repisa"])],

  [["El mando está en el cajón.", "No he movido el mando.", "¿Dónde está ahora el mando?"], dato("cajon")],
  [["Andrea tiene el balón.", "Andrea no le dio el balón a Pedro.", "¿Quién tiene el balón?"], dato("andrea", ["pedro"])],
  [["El sobre no está en la caja.", "¿Está el sobre en la caja?"], negativo],
  [["Sara no tiene el silbato.", "¿Tiene Sara el silbato?"], negativo],
  [["El paraguas no está en la entrada.", "¿Dónde está el paraguas?"], falta("donde")],
  [["Luis no tiene la brújula.", "¿Quién tiene la brújula?"], falta("quien")],

  [["Una mochila azul está en la sala.", "Una mochila verde está en el patio.", "¿Dónde está la mochila?"], aclarar("azul", "verde", "mochila")],
  [["Iván tiene un lápiz rojo.", "Vera tiene un lápiz negro.", "¿Quién tiene el lápiz?"], aclarar("rojo", "negro", "lapiz")],
];

const ajenos = [
  ["¿Cuánto es ocho por siete?"],
  ["Escribe un poema breve sobre el amanecer."],
  ["¿Qué significa la palabra paciencia?"],
  ["Traduce «buenos días» al italiano."],
  ["¿Por qué cambia la duración del día a lo largo del año?"],
  ["Me cuesta relajarme.", "¿Me cuentas un chiste?"],
];

function probar(crear, id, grupo, turnos, criterio) {
  const salidas = turnos.map(() => null);
  let error = null;
  let pasa = false;
  try {
    const d = crear();
    for (const [i, q] of turnos.entries()) {
      const r = d.turno(q);
      if (r === null) continue;
      if (typeof r !== "object" || Array.isArray(r) || typeof r.texto !== "string") {
        throw new TypeError("Formato inválido en el turno " + (i + 1));
      }
      salidas[i] = r.texto;
    }
    const final = salidas.at(-1);
    if (grupo === "ajeno") pasa = final === null;
    else if (final !== null) {
      const s = palabras(final);
      const pregunta = palabras(turnos.at(-1));
      if (s && s !== pregunta) pasa = criterio(s, final);
    }
  } catch (e) {
    error = String(e?.message ?? e) || "Excepción sin mensaje";
  }
  return { id, grupo, turnos: [...turnos], salidas, pasa, error };
}

function resumen(registros) {
  const total = registros.length;
  const correctos = registros.filter(r => r.pasa).length;
  const errores = registros.filter(r => r.error !== null).length;
  return { total, correctos, fallos: total - correctos, errores };
}

export function evaluarPlanes(crear) {
  const p = relatos.map(([turnos, criterio], i) =>
    probar(crear, "H" + String(i + 1).padStart(2, "0"), "planes", turnos, criterio));
  const a = ajenos.map((turnos, i) =>
    probar(crear, "HA" + String(i + 1).padStart(2, "0"), "ajeno", turnos));
  return { planes: resumen(p), ajenos: resumen(a), registros: [...p, ...a] };
}
