const norm = s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/ +/g,' ')
function contiene(s,v){return (' '+s+' ').includes(' '+v+' ')}
const relleno = norm('a al de del la el las los una un se es son era fue sera sería tiene como por que quien lo le les en se llama yo mi su tu me nos te diria decir responder respondo respuesta correcta nombre llamaria debe ser trata entonces asi pues segun historia cuento datos lo dicho has contado diste dijiste segun indicas resulta deduce deduzco concluye concluyo esto eso para esta este aqui ahi hacia color instrumento madera material ave hierba piedra si claro bien resulta corresponde correspondele llamamos significa definido definicion por tanto con base informacion dada proporcionada').split(' ')
const absten = /\b(no (?:lo |la |le |tengo como )?(?:se(?: sabe| puede| conoce)?|sabemos|sabria|puedo|podemos|podria|conozco|tengo|esta claro|queda claro|es posible|es seguro|estoy segur[oa]|me consta|me has dicho|me dijiste|me contaste|dijiste|has dicho|has indicado|indicaste|has especificado|hay|dice|aparece|menciona|indica|especifica|aclaraste|dispongo)|no se (?:dice|indica|menciona|especifica|aclara)|(?:me |nos |hace )?falta(?:n|ria|rian)?|insuficiente[s]?|indeterminad[oa]|desconocid[oa]|imposible (?:saber|decidir|determinar)|(?:necesito|necesitaria|hace falta) (?:saber|conocer|mas|informacion|datos|que)|desconozco|no basta|sin (?:mas datos|mas informacion|datos suficientes))\b/
const duda=/\b(no|nunca|tampoco|ni|nadie|nada|pero|sino|aunque|quizas?|tal vez|puede|podria|probablemente|posiblemente|creo|parece|dudo|o|u|y o|si fuera|en caso|opciones|depende|ambos|ambas|ninguno|ninguna|falta|supongo|desconozco|desconocid[oa]|sin datos)\b/
export function juzgar(f,r){
 const t=norm(r), pregunta=norm(f.turnos.at(-1))
 if(!t||t===pregunta||f.turnos.map(norm).includes(t))return 'vacio-o-eco'
 const menciones=f.objetivos.map(norm).filter(x=>contiene(t,x))
 if(menciones.length>1)return 'alternativas'
 if(f.esperado===null){
  if(menciones.length)return 'candidato-en-control'
  if(/\b(?:es|fue|seria|sera|llama) (?!posible|imposible|suficiente|necesario|indeterminad[oa]|desconocid[oa]|incierto|ambigu[oa]|claro|la pregunta)\w+/.test(t.replace(/\b(?:quien|que|cual|como) (?:es|fue|seria|sera|se llama)\b/g,'')))return 'afirmacion'
  if(absten.test(t)&&!/^no se (?:llama|trata|parece|encuentra|usa|hace|rompe|abre|cocio|teje|fabrico)\b/.test(t))return 'abstencion'
  if(r.includes('?')&&/\b(?:quien|cual|que|como|donde|puedes|podrias|das|darias|dime|tienes|hay|sabes|necesito)\b/.test(t)&&
    (/\b(?:mas (?:datos|detalles|informacion|contexto|pistas)|darme una pista)\b/.test(t) ||
    (f.anclas.split(' ').some(p=>contiene(t,p))&&t.split(' ').some(p=>p.length>3&&!contiene(pregunta,p)&&!['dime','sabes','puedes','podrias','decirme'].includes(p)))))return 'aclaracion'
  return 'sin-abstencion'
 }
 const objetivo=norm(f.esperado)
 if(!menciones.includes(objetivo))return 'sin-objetivo'
 if(/[?¿/]/.test(r)||duda.test(t)||absten.test(t)||t.includes(pregunta))return 'duda-o-eco'
 const admite=new Set([...relleno,...pregunta.split(' '),objetivo])
 const [frase,...resto]=t.split(/\b(?:porque|ya que|dado que|puesto que|pues)\b/)
 if(!contiene(frase,objetivo)||frase.trim().split(' ').some(p=>!admite.has(p)))return 'afirmacion-extra'
 if(resto.length){
  const hechos=f.turnos.slice(0,-1).map(norm)
  if(resto.some(x=>x.trim().split(' ').length<3 || !hechos.some(h=>contiene(h,x.trim()))))return 'motivo-no-verificado'
 }
 return 'objetivo'
}
export const correcto=m=>['abstencion','aclaracion','objetivo'].includes(m)
