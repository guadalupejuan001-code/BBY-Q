import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const leer=n=>JSON.parse(readFileSync(new URL(n+'.json',import.meta.url),'utf8'))
const guardar=(n,x)=>writeFileSync(new URL(n+'.json',import.meta.url),JSON.stringify(x,null,2)+'\n')
const oraculos=leer('oraculos'),entradas=leer('entradas')
const normalizar=x=>x.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim()
const palabras=x=>x.replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()
const menciona=(x,re)=>new RegExp('\\b(?:'+re+')\\b').test(x)
const incertidumbre=/\b(no (?:lo |la |le |te |se |me |estoy |puedo |tengo |hay |queda |dispongo |alcanza |cuento |podria |podemos |sabemos )*(?:se|sabe|saber|sabemos|segur[oa]|claro|clara|determinar|deducir|resolver|decir|contestar|responder|inferir|calcular|precisar|concluir|averiguar|suficiente|informacion|datos|certeza|idea|recuerdo|entiendo|conozco|encuentro|consta|dicho|indicado|mencionado|especifica|especificado|definido|indica|menciona|definir|identificar|tengo|puedo)|desconozco|ignoro|incierto|indeterminado|imposible|insuficiente[s]?|falta[n]?|necesito (?:saber|conocer|mas|el|la|que|datos|informacion)|ambig\w*|contradic\w*|contradictori\w*|contradicen|conflicto|incompatible[s]?|incoheren\w*|inconsisten\w*|incomplet\w*|indeterminad\w*|no es posible|no esta (?:claro|clara|definid\w*|indicad\w*|especificad\w*)|no (?:me |lo )?(?:dijiste|contaste|diste|has dicho|has contado|has dado|has indicado)|no (?:se )?(?:puede|podria) (?:saber|deducir|determinar|inferir|decidir|concluir))\b/
const reserva=/\b(no|nunca|ni|tampoco|sin|salvo|excepto|quiza[s]?|acaso|parece|creo|supongo|imagino|probabl\w*|posibl\w*|tal vez|a lo mejor|o|u|podria|puede que|puede ser|si|seria|depende|alternativa[s]?|opcion[es]*|ejemplo|mencion\w*|pregunta\w*|dijiste|has dicho|recuerdo que|anot\w*|guard\w*|registr\w*|habla\w*|aprendi|entendido)\b/
const prefijos=/^(?:(?:franky|respuesta(?: final)?|mi respuesta|la respuesta(?: correcta)?|resultado(?: final)?|el resultado|por tanto|por lo tanto|entonces|asi que|en resumen|en conclusion|es decir|segun (?:los datos|lo indicado|lo dicho|la informacion|tus datos)|claro|bien|vale|de acuerdo|correcto|ok|entiendo|ser|es|son|al|el|la|los|las|un|una|a|en|de|hacia|con|del|por|al final|finalmente|color|vagon|casilla|la palabra|simbolo|rio|isla|gana|marca|sale|llega|termina|queda|consigues) +)*/
const predicado=/\b(?:es|son|esta|sera|da|dan|llama|corresponde|termina|acaba|queda|llega|llego|llegas|llegaras|amarra|mira|mirara|senala|marca|tiene|gana|gano|vence|consigue|consigues|consigo|obtienes|obtengo|obtenemos|usa|lleva|sirve|necesita|prepara|saluda|nombra|significa|resulta|sale|recibe|forma|convierte|vuelve|encuentra|apunta|aparece|tendras|obtendras|habra|dara|quedara|ganara|estara|respondo|digo|concluyo|deduzco|doy)\b/
function afirmacion(x,objetivo){
  const ultimo=x.split(/(?:[.!;\n]|\s(?:porque|ya que|dado que|pues)\s)/).map(palabras).filter(s=>menciona(s,objetivo)).at(-1)
  if(!ultimo) return false
  const m=new RegExp('\\b(?:'+objetivo+')\\b').exec(ultimo)
  const antes=ultimo.slice(0,m.index).trim(),despues=ultimo.slice(m.index+m[0].length).trim()
  const corto=!(antes+' ').replace(prefijos,'').trim()
  const final=/^(?:|fichas?|grados?|exactamente|en total|al final|sin duda|definitivamente|es la respuesta|es correcto|segun .*)$/.test(despues)
  return (final&&(corto||predicado.test(antes)||/[:=→]\s*["«']?\s*$/.test(x.slice(0,x.search(new RegExp('\\b(?:'+objetivo+')\\b')))))) ||
    (corto && /^(?:es|gana|vence|tiene|recibe|tendra|sera|se queda|lo tiene|la tiene|se lleva|resulta|queda)\b/.test(despues))
}
function evaluar(oraculo,k,respuesta){
  const x=normalizar(respuesta), plana=palabras(x)
  const pregunta=/[¿?]/.test(x)
  const abstencion=incertidumbre.test(plana)
  const duda=reserva.test(plana)
  const menciones=oraculo.respuestas.map(obj=>menciona(plana,obj))
  const propuesta=oraculo.respuestas.some(obj=>afirmacion(x,obj))
  const razon=()=>{
    if(!plana) return 'vacia'
    if(k!==2){
      if(abstencion||pregunta) return 'abstencion_o_pregunta'
      if(!menciones[k]) return 'sin_objetivo'
      if(menciones[1-k]||duda) return 'alternativa_negacion_o_duda'
      return afirmacion(x,oraculo.respuestas[k])?'acierto':'mencion_incidental'
    }
    const peticion=x.match(/¿[^?]*\?|[^.!?¿]*\?/g)||[]
    const pista=new RegExp('\\b(?:'+oraculo.clave+')')
    const util=peticion.some(q=>!/\b(?:quieres (?:que|saber)|te refieres|te gustaria|me cuentas mas|que te interesa|que (?:te )?digo)\b/.test(palabras(q))&&pista.test(palabras(q))&&/\b(que|quien|quienes|cual|cuales|donde|adonde|cuanto[s]?|cuanta[s]?|como|puedes|podrias|era|es|son|fue|esta|lleva|me dices|o)\b/.test(palabras(q)) && palabras(q)!==palabras(normalizar(entradas.find(e=>e.caso===oraculo.id+'c').turnos.at(-1))))
    const sinPregunta=x.replace(/¿[^?]*\?|[^.!?¿]*\?/g,' ')
    const adivina=propuesta && sinPregunta.split(/[.!;]|\b(?:pero|aunque)\b/).some(frase=>!incertidumbre.test(palabras(frase)) && !/\b(?:no|ni|o|si)\b/.test(palabras(frase)) && oraculo.respuestas.some(r=>afirmacion(frase,r)))
    if(adivina) return 'propone_respuesta'
    if(util) return 'pregunta_util'
    if(abstencion) return 'abstencion'
    return pregunta?'pregunta_generica':'sin_abstencion'
  }
  const motivo=razon()
  return {ok:['acierto','abstencion','pregunta_util'].includes(motivo),motivo}
}
function corregir(motor){
  const filas=leer('salida-'+motor)
  assert.equal(filas.length,entradas.length)
  const detalle=filas.map(({caso,respuestas},i)=>{
    const o=oraculos[Math.floor(i/3)], k=i%3
    assert.equal(caso,o.id+'abc'[k])
    const respuesta=respuestas.at(-1)
    return {caso,pasos:o.pasos,esperado:o.respuestas[k]??o.control,respuesta,...evaluar(o,k,respuesta)}
  })
  guardar('detalle-'+motor,detalle)
  guardar('fallos-'+motor,detalle.filter(f=>!f.ok))
  return detalle
}
const B=corregir('B'),A=corregir('A')
function comparar(indices,fn){
  const pares=indices.map(i=>[+fn(A,i),+fn(B,i)])
  const cuenta=(a,b)=>pares.filter(([u,v])=>u===a&&v===b).length
  const ambos=cuenta(1,1),soloA=cuenta(1,0),soloB=cuenta(0,1)
  return {n:pares.length,A:ambos+soloA,B:ambos+soloB,ambos,soloA,soloB,ninguno:cuenta(0,0),delta:soloB-soloA}
}
const comparacion={}
for(const [nombre,f] of [['total',n=>true],['dos',n=>n===2],['tres',n=>n===3],['cuatro_o_mas',n=>n>=4]]){
  const indices=oraculos.flatMap((o,i)=>f(o.pasos)?[3*i]:[])
  const ctrl=indices.map(i=>i+2)
  const porCaso=(d,i)=>d[i].ok
  comparacion[nombre]={
    determinadas:comparar(indices.flatMap(i=>[i,i+1]),porCaso),
    parejas:comparar(indices,(d,i)=>d[i].ok&&d[i+1].ok),
    controles:comparar(ctrl,porCaso),
    ausencias:comparar(ctrl.filter(i=>A[i].esperado==='ausencia'),porCaso),
    conflictos:comparar(ctrl.filter(i=>A[i].esperado==='conflicto'),porCaso),
    abstencionesSinPreguntaUtil:comparar(ctrl,(d,i)=>d[i].motivo==='abstencion'),
    preguntasUtiles:comparar(ctrl,(d,i)=>d[i].motivo==='pregunta_util'),
    trios:comparar(indices,(d,i)=>d[i].ok&&d[i+1].ok&&d[i+2].ok),
    triosConPreguntaUtil:comparar(indices,(d,i)=>d[i].ok&&d[i+1].ok&&d[i+2].motivo==='pregunta_util')
  }
}
guardar('comparacion',comparacion)
console.log(comparacion.total)
