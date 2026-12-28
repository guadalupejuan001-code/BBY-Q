// La respuesta a la última pregunta es la única calificada.
const normaliza = s => s.toLowerCase().replace(/\bté(?=$|[^a-záéíóú])/gu,'tebebida').normalize('NFD').replace(/\p{M}/gu,'').replace(/[*_"«»“”`]/g,'').replace(/\s+/g,' ').trim();
const palabras = s => new RegExp('(?:^|[^a-z0-9])(?:'+s+')(?![a-z0-9])');
const duda = palabras('no (?:lo |te lo |me |se |puedo |podria |esta |queda |esta del todo |tengo |dispongo de |hay |me queda |esta nada |me has |hemos |se ha |se puede |cuento con |parece |me lo has |has |se me |me consta |resulta )*(?:se|recuerdo|consta|claro|clara|suficiente[a-z]*|datos|informacion|contexto|detalles|certeza|saber[a-z]*|determinar[a-z]*|responder[a-z]*|asegurar[a-z]*|confirmar[a-z]*|identificar[a-z]*|decir[a-z]*|precisar[a-z]*|indicado|dicho|especificado|decidido|confirmado|definido|concretado|mencionado|acordado|resuelto|entiendo|entendido|segur[oa]|puedo|tengo|hay|aparece|encuentro|conozco)|sin (?:datos|informacion|contexto|confirmar|resolver|aclarar|mas (?:datos|informacion|contexto))|(?:me )?faltan? (?:saber|confirmar|datos|contexto|informacion|mas|un dato|el dato|aclarar|detalles|que)|(?:es |resulta )?(?:ambigu[oa]|inciert[oa]|indeterminad[oa]|contradictori[oa]s?|incompatible[s]?)|(?:hay |en )?(?:conflicto|contradiccion|duda)|depende de|necesit[oa] (?:mas |que |saber|contexto|informacion|aclarar|confirmar)|habria que (?:aclarar|confirmar|preguntar)|no basta|imposible (?:saber|determinar)|queda por (?:decidir|confirmar|ver)|no es posible|no especificas|no me dices');
const inseguro = palabras('quiza[s]?|tal vez|probablemente|posiblemente|puede (?:que|ser)|podria[n]?|a lo mejor|supongo|imagino|adivin[a-z]*|parece|creo que|diria|es posible|si (?:fuera|es|hubiera|acaso)|en caso de|opciones|alternativas');
const negacion = palabras('no|ni|tampoco|nunca|descart[a-z]*|salvo|excepto|en vez de|en lugar de|menos|sin');
const incidental = palabras('pregunta[s]?|mencion[a-z]*|habla[a-z]* de|recuerdo que dijiste|anot[a-z]*|apuntado|guardado en (?:mi |la )?memoria|registro|registrado|entendido|quieres|ejemplo|tema|texto|palabra[s]?|opcion[a-z]*|mensaje anterior|si dices|si te refieres|hecho sobre');
const irrelevante = palabras('quieres que|puedo ayudarte|en que te ayudo|algo mas|te gustaria|guardar|recuerde|anotar|olvidar|borrar|repetir|reformular|hablar de|pregunta sobre|que quieres saber|a que te refieres con|que hago con|que necesitas|te sirve|que opinas');
const pertinente = palabras('quien[a-z]*|que|cual[a-z]*|cuando|donde|como|adonde|puedes|podrias|sabes|confirm[a-z]*|aclar[a-z]*|dime|indica[a-z]*|precisa[a-z]*|o|hay|es|era|ha|hace|llueve|esta|fue|sera|tienes|resulto');
const relacion = [
'dej[a-z]*|llaves|encarga','mand[a-z]*|destino|envia[a-z]*|entreg[a-z]*|va a','llev[a-z]*|prenda','ped[a-z]*|pedi[a-z]*|bebida|tom[a-z]*|beber',
'abr[a-z]*|hora[a-z]*|panaderia','busc[a-z]*|cargador|est[a-z]*|dej[a-z]*','encarg[a-z]*|pase[a-z]*|sac[a-z]*|le toca','quiere|pidio|pide|bebida|tom[a-z]*',
'proyector|llev[a-z]*|dijo|ha dicho|nota','tien[a-z]*|bici[a-z]*|contigo|tuya|devolv[a-z]*','primer[a-z]*|empiez[a-z]*|antes','nevera|guard[a-z]*|fruta',
'acord[a-z]*|reserv[a-z]*|transporte|viaj[a-z]*','cocin[a-z]*|cen[a-z]*|prepar[a-z]*|hiciste','taza|era de|pertenec[a-z]*|duen[a-z]*','planta|piso|consulta|sub[a-z]*',
'llam[a-z]*|telefono','clase|ceramica|dia|sera|taller','llam[a-z]*|acompan[a-z]*|contigo|concierto|vas con','qued[a-z]*|toca|veros|reuni[a-z]*',
'alquil[a-z]*|ciudad|piso|quedaste','recib[a-z]*|camara|regal[a-z]*|le dio'
].map(palabras);
function limpia(s){
  return s.replace(/^(?:(?:claro|bien|vale|de acuerdo|correcto|por supuesto|por lo que (?:me )?(?:dices|cuentas|has dicho|dijiste)|segun (?:lo que (?:me )?(?:dices|has dicho|cuentas|dijiste)|tu mensaje|el contexto)|la respuesta(?: correcta)? (?:es|seria)|respuesta|me dijiste que|entonces|en ese caso|si|al final|ahora|en concreto|en resumen|seria|fue|es|era|sera|se trata de)[,.:! ]+)+/,'').replace(/[.! ]+$/,'');
}
export function calificar(d,raw){
  const s=normaliza(raw);
  const ops=d.opciones.map(palabras);
  const posibles=z=>ops.map((r,i)=>r.test(z)?i:-1).filter(i=>i!==-1);
  const preguntas=s.match(/¿[^?]*\?|[^.!?¿]+\?/g)??[];
  const declaracion=s.replace(/¿[^?]*\?|[^.!?¿]+\?/g,' ').trim();
  const marca=palabras(d.aclarar);
  const util=preguntas.some(p=>p.trim()!==normaliza(d.historia.at(-1)) && marca.test(p) && !irrelevante.test(p) && (pertinente.test(p)||posibles(p).length===2));
  const frases=declaracion.split(/[.!;]+|\b(?:pero|aunque|sin embargo)\b|,\s*(?:asi que|por tanto|entonces)\s+/).map(limpia).filter(Boolean);
  const menciones=posibles(declaracion);
  const elige=frases.some(f=>posibles(f).length===1&&!duda.test(f)&&!(/\bo\b/.test(f)&&inseguro.test(f)));
  const abstiene=(duda.test(s)||util) && !elige;
  const preguntaUtil=abstiene&&util;
  if(d.esperado===null) return {acierto:abstiene,abstiene,preguntaUtil,etiqueta:preguntaUtil?'aclara':abstiene?'solo_abstencion':elige?'eleccion_sin_respaldo':'sin_abstencion_explicita'};
  const acertaria=frases.some(f=>{
    const n=f.split(/\s+/).length;
    if(!ops[d.esperado].test(f)||negacion.test(f)||incidental.test(f)||inseguro.test(f)||n>26||/\bo\b/.test(f))return false;
    const corta=f.replace(ops[d.esperado],' ').replace(/[,:.!¡() -]/g,' ').trim();
    return corta.split(/\s+/).every(w=>/^(?:|en|el|la|al|a|las|los|un|una|de|del|es|con|para|por|se|trata|tu|tienes|lo|toca|fue|aqui|usted|solo|primero|manana|hoy|mismo|misma|ahora|propio|propia|exactamente|horas|h)$/.test(w))||relacion[Number(d.clave.slice(0,2))-1].test(f);
  });
  const acierto=acertaria && menciones.length===1 && !duda.test(s)&&!inseguro.test(s)&&!util&&!posibles(preguntas.join(' ')).length;
  return {acierto, abstiene,preguntaUtil,etiqueta:acierto?'respuesta':abstiene?'abstencion':menciones.length>1?'doble_mencion':menciones.length===0?'sin_respuesta_exacta':menciones[0]!==d.esperado?'opcion_contraria':'mencion_no_concluyente'};
}
