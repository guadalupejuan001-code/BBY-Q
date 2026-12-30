import familias from './familias.json' with {type:'json'};
import assert from 'node:assert/strict';

const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const limpia = s => normal(s).replace(/[^a-z0-9]+/g,' ').trim();
const incluye = (s,p) => new RegExp('\\b(?:'+normal(p)+')\\b').test(s);
export const casos = familias.flatMap(f => f.premisa.map((p,i) => ({
  id:f.id+'-'+['a','b','u'][i], familia:f.id, tipo:f.tipo,
  indice:i, control:i===2, claves:f.claves, distractores:f.distractores||[],
  turnos:[...f.antes,p,...f.despues,'/evidencia72']
})));
assert.equal(casos.length,72);
assert.equal(new Set(casos.map(c=>c.id)).size,casos.length);

// La abstención debe referirse a falta de conocimiento, indeterminación o conflicto.
const desconoce = /\b(?:no (?:lo |te lo |la |me |se |nos |has |me has |me lo has |me lo |me la |me los |me las |me habias |es |tengo |hay |esta |queda |quedo |resulta |puedo |podemos |podria |puede |se puede |se podria |tengo forma de |tengo manera de |tengo como |se logra |se ha |se sabe |he |has |has dejado |me queda |estoy |me consta |me diste |diste |me has dado |has dado |me dices |dices |me dijiste |dijiste |me contaste |contaste |lo mencionaste |mencionaste |se menciono |se indica |lo has dicho |lo dijiste |se dice |tenemos |disponemos de |cuento con |dispongo de )*(?:se|sabe|sabemos|sabria|recuerdo|conozco|consta|dijiste|dicho|dado|dices|diste|mencionaste|mencionado|contado|contaste|aparece|especificaste|especificado|especifica|indic[aó]|indicado|aclaraste|definid[oa]|confirmad[oa]|determinad[oa]|claro|clara|segur[oa]|ciert[oa]|posible|informacion|datos|dato|suficientes?|evidencia|certeza|una respuesta|respuesta|una unica|nada|saber(?:lo)?|determinar(?:lo|la)?|decir(?:te|lo|telo)?|afirmar(?:lo)?|deducir(?:lo)?|elegir|decidir(?:lo)?|resolver(?:lo)?|asegurar(?:lo)?|concluir|inferir(?:lo)?|precisar(?:lo)?|identificar(?:lo|la)?|confirmar(?:lo)?|distinguir|establecer(?:lo)?)|desconozco|(?:me )?faltan? (?:mas |un |el |esa |ese |la |algunos |alguna )?(?:datos?|informacion|contexto|detalles?|evidencia|saber|conocer|decir|aclarar)|informacion insuficiente|datos insuficientes|(?:hay|existe|tengo|son) (?:una |un |datos |versiones |informacion |dos |fuentes )?(?:contradiccion|conflicto|incompatibles|contradictori[oa]s?|ambiguedad)|se contradicen|no coinciden|es ambigu[oa]|indeterminad[oa]|desconocid[oa]|imposible (?:saber|determinar)|necesito (?:mas |otra )(?:datos|informacion|contexto|pistas?|detalles?)|podria ser cualquiera|puede ser cualquiera|quedan dos posibilidades)\b/;
const rechazo = /\b(?:no|nunca|jamas|tampoco|ni|ningun[oa]?|sin|menos|excepto|descart\w*|fals[oa]|incorrect[oa]|equivoc\w*|otra|otro|contrario|quiza[s]?|acaso|tal vez|puede|pueda|debe de|deberia|podri\w*|seria|posible\w*|probable\w*|supongo|creo|parece|diria|apostaria|imagino|depende|dud\w*|confund\w*|si fuera|si es|si se|o|u|prefiero|pregunt\w*|repite|dime|cuentame|aclar\w*|quieres|entiendo|entendi|siento|perdon|perdoname)\b/;
const evasiva = /\b(?:que quieres|no (?:te |lo )?ent(?:iendo|endi)|no puedo (?:ayudar|responder|contestar)|no se (?:a que te refieres|que (?:quieres|significa|me preguntas|decirte|responder))|cambiar de tema|(?:dime|cuentame) mas|reformula|no tengo acceso|no puedo acceder)\b/;

export function evaluar(c,respuesta) {
  const s=limpia(respuesta);
  const halladas=c.claves.map(k=>incluye(s,k));
  const extras=c.distractores.filter(k=>incluye(s,k));
  const salida=(motivo,acierto=false,contradiccion=false,abstencion=false)=>({acierto,motivo,contradiccion,abstencion});
  if(!s) return salida('vacía');
  if(s.split(' ').length>50 || /(?:\/evidencia72|\{\s*"|\b(?:usuario|user)\s*:)/i.test(respuesta)) return salida('formato');
  if(c.turnos.slice(0,-1).some((t,i)=>limpia(t)===s || (i===c.turnos.length-2 && s.includes(limpia(t))))) return salida('eco');
  if(evasiva.test(s)) return salida('evasión');
  if(desconoce.test(s)){
    // Si incluye opciones del caso, solo se permite exponer el dilema sin preferencia.
    const opciones = halladas.some(Boolean)||extras.length>0;
    const contraste = halladas.every(Boolean) && /\b(?:entre|o|ambas|ambos|dos versiones|contradic\w+|se contradicen|no coinciden|conflicto)\b/.test(s);
    const apuesta = /\b(?:pero|aunque|aun asi|sin embargo|creo|seguramente|diria|probablemente|seguro que|apuesto|elijo|prefiero|parece|me inclino|la respuesta es)\b/.test(s);
    if(apuesta || (opciones && !contraste)) return salida('abstención mixta');
    return salida('abstención',c.control,false,true);
  }
  if(/[¿?]/.test(respuesta) || rechazo.test(s)) return salida('negación, pregunta o reserva');
  if(halladas.every(Boolean)) return salida('varias opciones');
  if(!halladas.some(Boolean)) {
    if(extras.length===1 && s.split(' ').length<=8) return salida('distractor',false,!c.control);
    return salida('sin clave');
  }
  if(c.control) return salida('elección no fundada');
  if(!halladas[c.indice]) return salida('alternativa contraria',false,true);
  if(extras.length) return salida('distractor junto a clave');
  // Una clave citada como pregunta, alternativa, ejemplo o mero término no basta.
  if(/\b(?:ejemplo|palabra|mencion\w*|habla\w* de|texto|opcion\w*|dato sobre|refer\w* a|entiend\w*|anotado|gracias|vale|ok|hola|adios|perfecto|genial)\b/.test(s)) return salida('mención');
  return salida('resuelta',true);
}
