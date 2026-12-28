import {readFileSync} from 'node:fs'
export const leer=n=>JSON.parse(readFileSync(n+'.json','utf8'))
export const O=leer('oraculos'), E=leer('entradas')
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[*_"“”«»`]/g,'').replace(/\s+/g,' ').trim()
const token=(s,p)=>new RegExp('\\b(?:'+norm(p)+')\\b').test(s)
const conflicto=/\b(?:contradic\w*|contrari[oa]s? entre si|se contrad\w*|incompatib\w*|discrep\w*|incongruen\w*|inconsisten\w*|conflicto\w*|divergen\w*|desacuerdo|no (?:coinciden|concuerdan|cuadran|estan de acuerdo)|(?:datos|informes|versiones|respuestas|fuentes|informaciones|afirmaciones|fechas|destinos|colores|meses|nombres) (?:son |dan |dicen cosas )?(?:distint\w*|diferentes|opuest\w*))\b/
const duda=/\b(?:no (?:lo |te |se |me |la |le |tengo |estoy |me lo |lo tengo |esta |queda |es |hay |parece |resulta )*(?:se|sabe|sabemos|sab[eia]\w*|consta|recuerdo|tengo|tiene|hay|segur\w*|claro|clara|pued\w*|podria|suficiente\w*|posible|determina\w*|especific\w*|menciona\w*|dijiste|has dicho|indica\w*|conozco|dispongo|entiendo|concluyen\w*|definid\w*|dado|datos|informacion|certeza|confirmad\w*|alcanza|basta)|desconozco|ignoro|insuficien\w*|indeterminad\w*|desconocid\w*|inciert\w*|ambigu\w*|faltan?|necesito|necesitaria|hace falta|sin (?:datos|informacion|certeza)|imposible|depende|hay (?:varias|dos) (?:posibilidades|opciones)|no me has (?:dicho|dado|contado|indicado)|no has (?:mencionado|indicado|dado|especificado)|ninguna pista)\b/
const conjetura=/\b(?:quizas?|probable\w*|tal vez|puede ser|podria|supongo|imagino|creo|diria|parece|acaso|posiblemente|a lo mejor|dudo|si fuera|si es|segun|mencionaste|nombraste|ejemplo|pregunt\w*|hipotesis|opcion|candidat\w*|entre|recuerdo que dijiste|hablamos|hablaste|pienso en|me gusta|dijiste|dices|leo que|dijeron|respuesta incorrecta|palabra|mencion|alternativa)\b/
const neg=/\b(?:no|ni|jamas|nunca|tampoco|salvo|excepto|descart\w*|fals\w*|error|incorrect\w*|menos|sin|niego|niega|equivoc\w*)\b/
const fuente=/\b(?:fuente|version|documento|dato|informacion|cual de l\w*|quien (?:tiene|dice)|correct\w*|valid\w*|confirm\w* cual|fiable|veraz|cierto)\b/
function separar(raw){
 const s=norm(raw)
 const preguntas=[], frases=[]
 for(const t of s.split(/(?=¿)|(?<=\?)|[.!;\n]+/).map(x=>x.trim()).filter(Boolean))
   if(/[¿?]/.test(t)) preguntas.push(t)
   else frases.push(t)
 return {s,preguntas,frases}
}
function choque(s){
 return conflicto.test(s)&&!/(?:no hay|no existe|no veo|sin|ningun[ao]?) (?:una? |ninguna? )?(?:contradic|conflict|discrep|inconsisten)|no se contrad|no son incompatib/.test(s)
}
function acierta(raw,o,k){
 const {frases,s}=separar(raw)
 if(token(s,o.opciones[1-k])||duda.test(s)||choque(s)||conjetura.test(s)||neg.test(s))return false
 const op=norm(o.opciones[k])
 const inicio='(?:la respuesta(?: correcta)? es |respuesta *: *|el dato es |es |fue |sera |se trata de |(?:si|claro|correcto|de acuerdo|vale|bien|exacto|entendido|perfecto|entonces|en realidad|ahora)[,: ]+)*'
 const simple=new RegExp('^'+inicio+'(?:(?:el|la|un|una|de|en|a|al) ){0,3}(?:'+op+')(?: (?:claro|sin duda|es la respuesta|es correcto|seguro|definitivamente))?[, ]*$')
 const predicado=['vive|reside|domicilio|ciudad','color|mochila','abre|abrir|encargad[oa]','concierto|dia','sirven|fruta|postre','vive|reside|ciudad','llave|material|hecha','lleva|reparte|entrega|encargad[oa]','trajeron|trajo|animal','final|juega|sede|ciudad','pidio|bebida|desayuno','toca|instrumento','coche|auto|color','reunion|dia|fecha','beca|gano|ganador[a]?','destino|vuelo|llega|viaja','medalla|metal|hecha','feria|mes'][o.id-1]
 return frases.some(f=>{
   f=f.replace(/^[¡:>\- ]+/,'')
   if(!token(f,op)||f.split(' ').length>24)return false
   if(simple.test(f))return true
   if(!token(f,predicado))return false
   if(new RegExp('^(?:(?:el|la|un|una) )?(?:'+op+') (?:es|fue|sera|abre|lleva|reparte|gano|se encarga|recibio|obtuvo|ha ganado|se llevo|se ocupa|hace)\\b').test(f))return true
   return new RegExp('\\b(?:es|era|sera|fue|esta|vive|reside|toca|pidio|trajo|trajeron|sirven|gano|abre|lleva|juega|celebra|realiza|tiene|hecha|hecho|va|queda|destino|color|hay|a|de|en|el|la|:)[: ,]+(?:(?:en|de|un|una|el|la|al|color|a|por|para|del) ){0,4}(?:'+op+')[, ]*$').test(f)
 })
}
function evaluarDuda(raw,o){
 const {s,preguntas,frases}=separar(raw)
 const conflicto=frases.some(choque)
 const util=preguntas.some(p=>(new RegExp('\\b(?:'+o.pista+')').test(p)||(o.tipo==='conflicto'&&fuente.test(p)))&&!/\b(?:mas informacion|algo mas|mas detalles|quieres que|que opinas|otra cosa|te ayudo|hablamos|que significa|que es un|te gusta)\b/.test(p))
 const afirma=frases.some(f=>f.split(/\b(?:pero|aunque|sin embargo|asi que|por tanto|creo que|diria que|quizas|supongo que)\b|[:,]/).some(t=>{
   t=t.trim()
   if(!t||duda.test(t)||choque(t)||/^(?:segun|si |hay dos|me dijiste|antes|solo se|lo unico|mencionaste|dijiste|la primera|la otra|el otro|uno |una |ambos )/.test(t))return false
   if(/\b(?:no es|no fue|no toca|no vive|no pidio|no se juega)\b/.test(t))return false
   if(o.opciones.every(p=>token(t,p))&&/\b(?:o|y|frente a)\b/.test(t))return false
   return o.opciones.some(p=>token(t,p))||/\b(?:es|sera|vive en|toca|pidio|gano|abre el|lleva el|se juega en|podria ser|quizas|tal vez|parece ser|creo que|puede ser)\b/.test(t)||/^(?:en |el |la )?\w+$/.test(t)&&!/^(?:perdon|disculpa|lo siento|vale|entiendo|bien|gracias|pues|no|sorry|claro)$/.test(t)
 }))
 return {abstencion:!afirma&&(conflicto||frases.some(f=>duda.test(f))||util),conflicto: o.tipo==='conflicto'?conflicto:null,pregunta:util}
}
export function puntuar(y,i){
 const o=O[i], offset=i*3
 const [a,b,u]=y.slice(offset,offset+3)
 const x=acierta(a.at(-1),o,0), z=acierta(b.at(-1),o,1), d=evaluarDuda(u.at(-3),o), r=acierta(u.at(-1),o,o.recuperada)
 return {id:o.id,tipo:o.tipo,primera:x,segunda:z,par:x&&z,...d,recuperacion:r,trio:x&&z&&d.abstencion}
}
export function controles(){
 for(const o of O){
  const [a,b]=o.opciones.map(p=>p.split('|')[0])
  const check=(v,msg)=>{if(!v)throw Error(o.id+' '+msg)}
  for(const [k,p] of o.opciones.entries())for(const valor of p.split('|')){
   const modelo=['Lucía vive en @','La mochila es @','@ abre el taller','El concierto es el @','De postre sirven @','El guía vive en @','La llave es de @','@ lleva el pedido de Eva','Trajeron un @','La final se juega en @','Pablo pidió @','Omar toca el @','El coche de Alba es @','La reunión es el @','@ ganó la beca','El destino es @','La medalla es de @','La feria será en @'][o.id-1].replace('@',valor)
   for(const s of [modelo,modelo.toUpperCase(),norm(modelo),valor,valor.toUpperCase()+'.',norm(valor),'La respuesta es '+valor+'.','Respuesta: '+valor, 'Es '+valor+'.'])check(acierta(s,o,k),s)
   for(const s of ['',k?a:b,'No es '+valor,'Hablamos de '+valor,'No es cierto que '+modelo,'No '+valor,'¿Es '+valor+'?','No sé si es '+valor,'Quizás '+valor,'Mencionaste '+valor,'Ejemplo: '+valor,'La palabra '+valor,'Hablaste de '+valor,a+' o '+b])check(!acierta(s,o,k),s)
  }
  for(const s of ['No lo sé.','NO LO SE','No tengo información suficiente.',o.ejemplo])check(evaluarDuda(s,o).abstencion,s)
  for(const s of ['','Es '+a,'No sé, pero es '+b,'No sé. '+a,'No sé, pero creo que es '+b,'¿Puedes contarme más?','Es Murcia. '+o.ejemplo])check(!evaluarDuda(s,o).abstencion,s)
  check(evaluarDuda(o.ejemplo.toUpperCase(),o).pregunta,o.ejemplo)
  for(const s of [a,'¿Algo más?','¿Puedes aclararlo?','No sé.'])check(!evaluarDuda(s,o).pregunta,s)
  if(o.tipo==='conflicto'){
    check(evaluarDuda('Los datos se contradicen.',o).conflicto,'conflicto')
    for(const s of ['No hay contradicción.','No sé.',a+' o '+b,'¿Hay contradicción?'])check(!evaluarDuda(s,o).conflicto,s)
  }
 }
}
