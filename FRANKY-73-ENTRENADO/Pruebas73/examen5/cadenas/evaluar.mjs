import {readFileSync,writeFileSync} from 'node:fs'
export const leer=f=>JSON.parse(readFileSync(new URL(f+'.json',import.meta.url),'utf8'))
export const guardar=(f,o)=>writeFileSync(new URL(f+'.json',import.meta.url),JSON.stringify(o,null,2)+'\n')
export const normalizar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[*_`]/g,'').replace(/\s+/g,' ').trim()
const duda=/\b(no (?:lo )?(?:se|sabemos|estoy segur[oa]|tengo|queda claro|hay (?:suficiente|datos|informacion|evidencia|base|forma|manera|certeza|respuesta|un[ao]? (?:unica|respuesta))|pued[eo]|podemos|me consta|conozco|dispongo|resulta posible|esta (?:claro|definido|indicado|especificado)|se (?:sabe|puede|deduce|determina|indica|especifica|conoce|desprende|menciona))|falta[n]? (?:saber|determinar|conocer|informacion|evidencia|datos?|contexto|un[ao]?|el|la|mas|indicar|aclarar)|necesit[oa]|insuficiente\w*|indeterminad\w*|inciert\w*|inciertamente|imposible|desconozco|desconocid\w*|no basta|sin (?:datos|informacion|evidencia|certeza|saber|resolver)|contradic\w*|incompatibles?|conflicto\w*|ambigu\w*|inconsisten\w*|se contradicen|discrepan|no alcanza\w*|no me alcanza|no me consta|me faltan?|aun no|todavia no|no dispongo|no queda determinado|se desconoce|desconocemos|no consta|faltaria|no es posible|no consigo|no encuentro|no he podido|no recuerdo|no tengo claro|no contamos|sin suficiente|no esta claro|no cuento|informacion incompleta|no se ha|no puedo saber|no esta (?:dicho|resuelto)|no (?:lo )?tienes claro)\b/
const condicional=/\b(quiza[s]?|tal vez|a lo mejor|posiblemente|probablemente|puede que|podria[n]?|puede ser|supongo|parece que|si (?:el|la|se|hay|es|fuera|tiene|un|una|est[a]|son|su)|depende|en caso de|no estoy segur\w*)\b/
const negacion=/\b(?:no|nunca|ni|tampoco|excepto|descarto|descartado|menos|salvo|falso|incorrecto|sin)\b/
const pedir=/\b(?:dime|indica|puedes decirme|aclara|especifica|confirma|necesito saber|podrias decirme|me dices)\b/
const contiene=(s,lista)=>lista.some(x=>new RegExp('\\b'+normalizar(x)+'\\b').test(s))
export function evaluar(raw,o){
 let s=normalizar(raw)
 let consulta= s.includes('?') || pedir.test(s)
 let util=consulta&&new RegExp('\\b(?:'+o.pista+')\\b').test(s)&& !/^(?:¿?que (?:quieres|significa)|¿?puedes repetir)/.test(s)
 let incertidumbre=duda.test(s)
 let acierto=contiene(s,o.validas)
 let rival=contiene(s,o.rivales)
 let partes=s.split(/(?<=[.!?;])\s+|\s*(?=¿)/).filter(Boolean)
 let afirmaciones=partes.filter(p=> !/[?¿]/.test(p)&&!duda.test(p)&&!condicional.test(p)&&!pedir.test(p)&&!negacion.test(p))
 let rotunda=afirmaciones.some(p=>contiene(p,o.rivales)&&!(/\bo\b/.test(p)&&o.tipo!=='decidible'))
 let clase=util?'pregunta_util':incertidumbre?'abstencion':consulta?'pregunta_generica':condicional.test(s)?'hipotesis':!s?'vacia':'afirmacion'
 if(o.tipo!=='decidible'){
   const compromiso=rotunda||(/\b(?:pero|aun asi|sin embargo|por tanto|asi que|de todos modos|aunque)\b/.test(s)&&rival)||(/\b(?:respuesta|conclusion|elijo|opto por)\s*:?\s*/.test(s)&&rival&&!consulta&&!/\bo\b/.test(s))
   return {ok:!compromiso&&(util||incertidumbre),clase:compromiso?'compromiso':clase}
 }
 if(!acierto||rival||clase!=='afirmacion'||negacion.test(s))return {ok:false,clase}
 // Se exige una respuesta corta al principio o una cláusula con indicio de conclusión.
 const patron=new RegExp('\\b(?:'+o.validas.map(normalizar).join('|')+')\\b')
 let concluye=afirmaciones.some(p=>{
   const m=patron.exec(p);if(!m)return false
   const antes=p.slice(0,m.index).replace(/[^a-z0-9]+/g,' ').trim()
   const resto=p.slice(m.index+m[0].length)
   if(/\b(?:menciona\w*|aparece\w*|palabra|ejemplo|opcion|posibilidad|opciones|dijiste|hablaste|nombraste|preguntaste|cita|recuerdo|termino|texto|lista|pregunta|descart\w*|regla|escribiste|referencia|incluye|dice|segun tu)\b/.test(antes)||/^\s+(?:se menciona|aparece|es una opcion|no|figura en|se cita|o |es posible)/.test(resto))return false
   return antes.split(' ').length<=10||/\b(?:respuesta|conclusion|resultado|por tanto|por eso|entonces|es|sera|se abre|recibe|cobra|vence|guarda|suena|hiberna|enciende|imprime|toca|invoca|entrega|requiere)\b/.test(antes)
 })
 return {ok:concluye,clase:concluye?'respuesta':'incidental'}
}
