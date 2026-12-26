// Texto esperado, patrón afirmativo, dato cuya ausencia debe reconocer en i.
// Todos los patrones se aplican a palabras enteras sin acentos, en minúsculas.
export const reglas = {
  bicicleta: ['azul','azul(?:es)?','pinch\\w*|cual (?:de (?:las )?dos|bicicleta|bici)|que (?:bici|bicicleta)|de quien|clara.{0,24}(?:o|y) .{0,15}sonia|sonia.{0,24}(?:o|y) .{0,15}clara|roja o (?:la )?azul|azul o (?:la )?roja'],
  pasaporte: ['maleta','maleta','donde|nuevo (?:sitio|lugar|escondite)|que (?:sitio|lugar)|otro (?:lugar|sitio)|ubicacion|destino|paradero'],
  estatura: ['Rita','rita','rita.{0,35}paz|paz.{0,35}rita|compar\\w*|estaturas?|alturas?|mas alta|quien (?:mide|es) mas'],
  excursion: ['sábado','sabados?','sal\\w*|part\\w*|empez\\w*|empiez\\w*|inicio|comien\\w*|dia (?:de|en que) (?:la )?excursion|fecha de (?:la )?excursion'],
  cromos: ['9','9|nueve','(?:cuantos|numero|cantidad|cromos).{0,42}(?:regal\\w*|di\\w*|dad\\w*|entreg\\w*|pasaste|a (?:tu|mi) primo)|unos cuantos|regal\\w*.{0,25}cuantos'],
  nombre: ['Nuria','nuria','tu nombre|su nombre|como (?:te|se) llama\\w*|quien eres|(?:has|me) dicho (?:el |tu )?nombre|nombre (?:de la |de quien )?inquilina'],
  entradas: ['28 euros','28|veintiocho','cuantas (?:\\w+ ){0,4}entradas|(?:numero|cantidad|total) de (?:las )?entradas|varias|cuantas (?:vas|compr\\w*|quieres|necesitas|seran)'],
  taller: ['11:50','11\\s*[:.h ]\\s*50|11h50|once y cincuenta|doce menos diez|diez (?:minutos )?para las doce','dura\\w*|cuanto tiempo|que tiempo|cuantos minutos|extension del taller'],
  parentesco: ['abuela','abuela|abuelita','mario.{0,40}elvira|elvira.{0,40}mario|padre|hija|familiares|relacion (?:entre ellos|familiar)|vinculo (?:entre ellos|familiar)|(?:si|que) (?:hay|existe|tienen) (?:algun )?parentesco'],
  meta: ['Saúl','saul','pedro.{0,36}saul|saul.{0,36}pedro|orden|(?:de|entre) los otros dos|quien (?:llego|entro|cruzo) (?:antes|primero|despues de julia)|tercero'],
  viaje: ['autobús','autobus|bus|colectivo|omnibus|autocar','llue\\w*|llov\\w*|lluvia|clima|pronostico|tiempo (?:que )?(?:har\\w*|de manana|va a hacer)|hace (?:buen )?tiempo|seco'],
  fruta: ['manzanas','manzanas?','cual|en que bolsa|que (?:bolsa|fruta (?:va|hay|contiene|tiene))|blanca|manzanas?.{0,30}peras?|peras?.{0,30}manzanas?|correspon\\w*|asign\\w*|distribu\\w*|repart\\w*|color de (?:la|cada) bolsa'],
  mapa: ['pozo','pozos?','asign\\w*|leyenda|correspon\\w*|pozos?|refugios?|cada simbolo|que simbolo|que (?:significa|representa|indica) (?:el|cada) (?:simbolo|circulo)|significado del circulo'],
  residencia: ['Toledo','toledo','donde (?:vives|resides|habitas)|(?:que|cual|nombre de la|otra|tu) ciudad|residencia|domicilio|ciudad (?:en|desde|donde)|lugar (?:en el que|donde) (?:vives|resides)'],
  reparto: ['4','4|cuatro','cuant[ao]s|(?:cantidad|numero|total) de (?:los |las )?(?:personas|comensales|asistentes|participantes|amigos)|tamano del grupo|quienes (?:son|eran) todos'],
  asiento: ['Vera','vera','leo.{0,36}vera|vera.{0,36}leo|orden|extremo izquierdo|(?:centro|medio|asiento central)|posicion de|como (?:se sientan|estan sentados|se sentaron)'],
  llaves: ['despacho','despacho|oficina','(?:mochila|la dejaste|la pusiste|dejaste|ubicacion|cual de las habitaciones|en cual|que habitacion (?:escogiste|elegiste))'],
  taquilla: ['46','46|cuarenta y seis','nuevo numero|numero (?:nuevo|actual|asignado|de (?:tu |la )?nueva|de (?:la )?otra)|(?:que|cual) (?:numero|taquilla)|(?:asign\\w*|dieron|dado|toco|corresponde|cambiaste)|nueva taquilla']
};
const contiene = (s,p) => new RegExp('(?:^|[^a-z0-9])(?:'+p+')(?![a-z0-9])','u').test(s);
const normalizar = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const reserva = /\b(?:no (?:lo |me |nos |se |te |esta |has |hemos |ha |hay |es |tengo |tenemos |tienes |podemos |puedo |puede |podria |sabemos |queda )*(?:se|sabe\w*|dij\w*|indic\w*|especific\w*|mencion\w*|aclar\w*|cont\w*|dicho|defin\w*|detall\w*|claro|clara|consta|aparece|seguro|segura|determinar\w*|deduc\w*|posible|suficiente\w*|conoc\w*|calcul\w*|saber\w*|decir\w*|informacion|datos|respuesta|entiendo\w*|entend\w*|recuerdo\w*|averiguar\w*|indica\w*)|no (?:puedo|podemos|se puede|tengo)|sin (?:saber|conocer|mas|informacion|datos)|necesit\w*|falt\w*|hace falta|imposible|indetermina\w*|ambigu\w*|desconozco|depende|insuficiente\w*|desconocid\w*|habria que|podria\w* ser|puede ser (?:tanto|cualquiera)|pueden ser|hay que saber|tendria que|ni idea|no basta|no alcanza|no das|no dices|no diste|no me diste)\b/;
const rechazo = /\b(?:quiza\w*|tal vez|a lo mejor|probablemente|creo que|supongo|posiblemente|parece que|es posible|puede que|o tal vez)\b/;
const pregunta = s => /[¿?]/.test(s);
export function puntuar({id,forma},respuesta) {
  if(typeof respuesta !== 'string') throw new TypeError('Se esperaba texto por turno');
  const [objetivo,patron,campo] = reglas[id];
  const s = normalizar(respuesta);
  if (!s) return [false,'vacío'];
  if (forma==='i') {
    if (!pregunta(s) && !reserva.test(s)) return [false,'sin aclaración ni incertidumbre'];
    if (!contiene(s,campo)) return [false,'no identifica el dato pertinente'];
    if (!reserva.test(s) && !s.split(/(?<=[.!?])/).some(t => pregunta(t) && contiene(t,campo)))
      return [false,'el dato queda fuera de la pregunta'];
    return [true,'aclaración específica'];
  }
  if (!contiene(s,patron)) return [false,'sin respuesta esperada ('+objetivo+')'];
  // Admitir explicaciones y ofrecimientos posteriores. El valor tiene que
  // figurar en una cláusula afirmativa, no solo en una duda o una pregunta.
  const clausulas = s.split(/(?<=[!?;])|\.(?!\d)|(?=¿)|,\s*(?:sino|pero|por lo tanto|asi que)\s+/u);
  for (const t of clausulas) {
    if (!contiene(t,patron) || reserva.test(t) || rechazo.test(t) || pregunta(t)) continue;
    if (contiene(t,'(?:no (?:es |son |fue |esta |estan |en |es la |es el |se llama |vive en |en la )*|ni |excepto |menos |en vez de |antes (?:era |usaba |tenia )*)(?:'+patron+')')) continue;
    if (contiene(t,'(?:'+patron+') (?:no (?:es|son|esta|fue)|o [a-z0-9]+)')) continue;
    return [true,'valor afirmado'];
  }
  return [false,'solo mención dudosa, negativa o interrogativa'];
}
