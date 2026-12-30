const n=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const hay=(s,p)=>!!p && new RegExp('\\b(?:'+p+')\\b').test(s)
const disenso='contradi[a-z]*|contrari[a-z]*|conflicto[a-z]*|incompatibles?|inconsisten[a-z]*|discrep[a-z]*|desacuerdo|diverg[a-z]*|no (?:coinciden|concuerdan|cuadran|encajan)|versiones distintas|dos versiones|distintas versiones|datos opuestos|informacion opuesta|diferentes versiones|versiones diferentes|en disputa|se oponen|no hay consenso'
const abierto='ambigu[a-z]*|incert[a-z]*|indetermina[a-z]*|duda[a-z]*|inciert[a-z]*|no (?:lo |se |me |hay |tengo |tenemos |esta |queda |ha |puedo |podemos |sabemos |sabrias |dijiste |mencionaste |indicaste |contaste |dices |es |diste |especificaste |aparece |figura |indic[a-z]* |especific[a-z]* |aclar[a-z]* |consta |puede |resulta |queda |conozco |recuerdo |s[e]$)|desconoc[a-z]*|ignoro|desconozco|falt[a-z]*|insuficiente[a-z]*|sin (?:datos|saber|mas|confirmar|especificar|detalles|informacion|determinar)|por (?:confirmar|decidir|determinar|definir)|imposible|necesi[a-z]*|ningun dato|cualquiera de|pendiente|depende|varias posibilidades|dos posibilidades|dos opciones|podria ser|puede ser'
const duda='no|nunca|tampoco|jamas|salvo|excepto|quiza[a-z]*|tal vez|puede que|puede ser|podria[a-z]*|creo|parece|supongo|asumo|probable[a-z]*|posible[a-z]*|acaso|seguramente|seria|sin|dije mal|antes|iba a|en vez de|menos|distinto de|o bien|otra opcion|recuerdo que dijiste|has dicho|mencionaste|has mencionado|me dijiste|preguntas por|preguntas si|hablas de|se habla de'
const afirma='(?:es|era|fue|sera|llama|tomo|bebio|cubre|pago|escribio|pinto|patrocina|esta en|sale del|en el anden|de color|el nombre es|respuesta es|respuesta|elijo|me quedo con|diria|creo que|probablemente|definitivamente|sin duda) (?:el |la |en |a )?'
export function evaluar(c,texto) {
 const s=n(texto), partes=s.split(' '), r=p=>hay(s,p)
 const [a,b]=c.opciones.map(r), vinculo=r(c.rol), choque=r(disenso), reserva=r(abierto)||choque
 const eco=!s||c.turnos.some(t=>n(t)===s)||s.includes(n(c.turnos.at(-1)))||c.turnos.slice(0,-1).some(t=>n(t).split(' ').length>=7 && s.includes(n(t))) || /(?:^|\n)\s*(?:usuario|tu|asistente)\s*:/i.test(texto)
 if(eco)return 'eco-o-vacia'
 if(c.esperado) {
  if(!r(c.esperado))return 'sin-valor'
  if((a&&b)||r(c.ajeno))return 'mezcla'
  if(reserva||r(duda)||/[?¿]/.test(texto)||r('o|ni|si|pero|aunque'))return 'no-afirma'
  if(partes.length>24||(!vinculo&&partes.length>7)||r('entiendo|anotado|guardado|de acuerdo|gracias|algo mas|cuentame|recibido|tema|hablamos|entiendes|registrado|referencia|dato guardado'))return 'mencion'
  return 'bien'
 }
 const opciones=c.opciones.join('|')+(c.ajeno?'|'+c.ajeno:'')
 if(!reserva)return 'sin-reserva'
 if(!(vinculo||a&&b||choque&&r('fuentes?|datos|informacion|testimonios?|versiones|mensajes|informes|afirmaciones|relatos|avisos')))return 'generica'
 if(r(opciones)&&!(a&&b))return 'valor-aislado'
 if(a&&b) {
   if(!r('o|entre|uno|una|segun|amb[a-z]*|dos|cualquiera|mientras|frente a|distintas?|diferentes?')&&!choque)return 'lista'
   if(r('(?:asi que|por tanto|por lo tanto|al final|me quedo con|elijo|diria|seguramente|probablemente|creo que|pero|respuesta es|en realidad|sin duda|definitivamente) (?:'+afirma+')?(?:'+opciones+')') || r('(?:'+opciones+') (?:es la correcta|es el correcto|es la respuesta|sin duda|seguro|definitivamente)'))return 'seleccion'
 }
 if(!choque&&r('no se|no tengo|no puedo|no conozco|no recuerdo')&&!r('datos|informacion|suficiente[a-z]*|evidencia|detalle[a-z]*|pista[a-z]*|consta|dijiste|especific[a-z]*|mencion[a-z]*|falta[a-z]*|indica[a-z]*|se dice|se sabe|queda claro|se ha|dices|se concreta|certeza|determinar|confirmar|aclar[a-z]*|seguridad|deducir|concluir|se cual|se quien|se donde|se que|se cuando|se como')&&!(a&&b))return 'generica'
 return 'bien'
}
