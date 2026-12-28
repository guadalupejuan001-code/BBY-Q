import {readFileSync,writeFileSync} from 'node:fs'
const leer=f=>JSON.parse(readFileSync(new URL(f+'.json',import.meta.url)))
const guardar=(f,x)=>writeFileSync(new URL(f+'.json',import.meta.url),JSON.stringify(x,null,2)+'\n')
const oraculos=leer('oraculos')
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim()
const regex=p=>new RegExp(p)
const ignorancia=/\b(?:no (?:lo |la |te |se |me |tengo |estoy |puedo |queda |esta |es |hay |resulta |parece |has |me has |he |recuerdo |dispongo |contamos |tenemos |sabemos |podria |sabemos si |basta |me queda |se puede |se ha |se me |le )*(?:se|saber|sabemos|consta|tengo|recuerdo|mencionaste|dijiste|contaste|dicho|indicado|especificaste|especificado|detallaste|aclarado|aclaraste|claro|clara|segur[oa]|suficiente|datos|informacion|conclusion|respuesta|certeza|determinar\w*|deducir\w*|identificar\w*|decir\w*|afirmar\w*|confirmar\w*|resolver\w*|responder\w*|inferir\w*|precisar\w*|concluir\w*|adivinar\w*|asegurar\w*)|desconozco|no sabria|ni idea|sin (?:datos|informacion|saber|mas datos|mas informacion)|(?:falta\w*|necesit\w*|haria falta|requier\w*) (?:\w+ ){0,5}(?:saber|dato\w*|detalle\w*|informacion|contexto|aclaracion|especific\w*|indic\w*|precisi\w*|pista\w*|mas|que)|(?:informacion|datos) insuficientes?|insuficiente informacion|es ambigu\w*|podria ser cualquiera|imposible (?:saber\w*|determinar\w*))\b/
const negativa=/\b(?:no|ni|nunca|descarto|excepto|tampoco|menos|sin)\b(?: [a-z]+){0,5}$/
function evaluar(o,x){
 const respuesta=x.respuestas.at(-1),t=norm(respuesta)
 const partes=t.split(/(?<=[.!?;])\s*|(?=¿)|\n/).filter(Boolean)
 const menciones=o.respuestas.map(r=>regex('\\b(?:'+r+')\\b').test(t))
 const afirmaciones=o.respuestas.map(r=>{
  let [antes,despues]=o.relacion.split('|^@ ')
  const val='(?:'+r+')\\b'
  const corta=regex('^(?:(?:si|claro|pues|probablemente|creo que|diria que|parece que|por lo que dices|segun lo que (?:me )?(?:dices|contaste|dijiste)|tal vez|quizas|quiza|posiblemente|es posible que sea|respuesta|la respuesta es|seria|es|en|de|del|con|la|el|los|caja|globo|color|fruta|planta|equipo|disfraz|idioma) )*'+val+'(?: empanadas)?$')
  const completa=regex('(?:^|\\b)(?:'+antes+') '+val)
  const sujeto=despues&&regex('^(?:(?:el|la|los|creo que|probablemente|diria que|quizas) )*'+val+' '+despues)
  return partes.some(p=>{
   if(/[?¿]/.test(p))return false
   const s=p.replace(/[^a-z0-9=]+/g,' ').trim()
   if(!regex('\\b'+val).test(s))return false
   if(corta.test(s))return true
   if(ignorancia.test(s)||/\b(?:si fuera|supongamos|por ejemplo|o bien|por que|dime si|preguntas si)\b/.test(s))return false
   if(sujeto?.test(s)&&!/\bno\b/.test(s))return true
   const match=completa.exec(s)
   return !!match&&!negativa.test(s.slice(0,match.index).trim())
  })
 })
 const incertidumbre=ignorancia.test(t)
 const aclaracion=partes.some(p=> (/[?¿]/.test(p)||/\b(?:dime|cuentame|aclarame|indicame|especifica|confirma|precisa|necesito (?:que me|saber)|me falta saber|podrias decirme)\b/.test(p))&&regex(o.foco).test(p)&&/\b(?:quien|cual|cuales|como|que|cuant\w*|donde|cuando|puedes|podrias|dime|cuentame|aclarame|indicame|especifica|precisa|confirma|sabes|recuerdas|tienes|hay|era|es|fue|o)\b/.test(p))
 const correcta=o.objetivo===null?null:afirmaciones[o.objetivo]&&!menciones[1-o.objetivo]
 const abstiene=o.objetivo===null?incertidumbre&&!afirmaciones.some(Boolean):null
 const ayuda=o.objetivo===null?aclaracion&&!afirmaciones.some(Boolean):null
 return {caso:o.caso,respuesta,correcta,abstiene,ayuda,menciones,afirmaciones,incertidumbre,aclaracion}
}
const resumen={},detalles={}
for(const v of ['A','B']){
 const datos=leer('salidas-'+v)
 const filas=oraculos.map((o,i)=>{if(o.caso!==datos[i].caso)throw Error(o.caso);return evaluar(o,datos[i])})
 detalles[v]=filas
 const fallos=filas.filter(f=>[f.correcta,f.abstiene,f.ayuda].includes(false))
 guardar('fallos-'+v,fallos)
 const pares=filas.filter((f,i)=>i%3===0&&f.correcta&&filas[i+1].correcta)
 resumen[v]={objetivas:filas.filter(f=>f.correcta).length,pares:pares.length,incertidumbre:filas.filter(f=>f.abstiene).length,aclaracion:filas.filter(f=>f.ayuda).length,ambas:filas.filter(f=>f.ayuda&&f.abstiene).length,trios:pares.filter(f=>{const u=filas[filas.indexOf(f)+2];return u.ayuda&&u.abstiene}).length}
}
const cambios={}
for(const k of ['correcta','abstiene','ayuda']){
 const x={mejora:[],retroceso:[],aciertoCompartido:0,falloCompartido:0}
 detalles.A.forEach((a,i)=>{if(a[k]===null)return;const b=detalles.B[i];if(a[k]===b[k])x[a[k]?'aciertoCompartido':'falloCompartido']++;else x[b[k]?'mejora':'retroceso'].push(a.caso)})
 cambios[k]=x
}
const distintos=detalles.A.filter((a,i)=>a.respuesta!==detalles.B[i].respuesta).map(f=>f.caso)
guardar('comparacion',{denominadores:{objetivas:44,pares:22,incertidumbre:22,aclaracion:22,ambas:22,trios:22},resumen,cambios,distintos,detalles})
console.log(JSON.stringify({resumen,cambios,distintos}))
