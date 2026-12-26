import {interpretar45,sinRegistro45,intencional45} from './habla45.mjs'
// Las notas solo viven en la práctica actual. Una entrada compuesta se
// valida completa antes de cambiar la práctica. Las marcas de primera
// persona son indicios lingüísticos, nunca un diagnóstico.
const normal=s=>s.toLowerCase().replace(/[áéíóúü]/g,x=>x.normalize('NFD')[0]).replace(/\s+/gu,' ').trim()
const limpiar=s=>s.replace(/^[\s,;:¡!]+|[\s,;:.!…]+$/gu,'').trim()
const igual=(a,b)=>normal(limpiar(a))===normal(limpiar(b))
const sinCambios='Dejo las notas como estaban.'
const patronRevision=/^(?:que (?:estoy dando por hecho|doy por (?:hecho|sentado)|estoy suponiendo|di por hecho|supuse|estamos dando por hecho|puedo hacer antes de (?:responder|actuar)|estoy interpretando)|revisa (?:lo que doy por hecho|mi (?:reaccion|impulso|interpretacion))|haz una pausa antes de (?:actuar|responder|decidir)|antes de actuar,? (?:paremos|revisemos|haz una pausa))$/
const esRevision=q=>patronRevision.test(normal(limpiar(q)).replace(/^[¿¡]+|[?!]+$/g,'').trim())
const categorias=[
 ['impulso',/^(?:mi impulso es|me (?:dan|dieron|entran) ganas de|(?:tengo|tuve|traigo|traia|siento) (?:el impulso|ganas) de|estoy a punto de|me nace) /],
 ['intencion',/^(?:(?:mi intencion|mi objetivo|mi proposito|mi meta|lo que quiero) es|quiero|busco|me gustaria) /],
 ['alternativa',/^(?:(?:otra (?:posibilidad|explicacion|hipotesis)|una alternativa) (?:es|seria)(?: que)?|(?:tambien )?podria ser(?: que)?|quizas?|tal vez|a lo mejor|puede que) /],
 ['hipotesis',/^(?:(?:siento|senti|creo|crei|pienso|pense|interpreto|interprete|deduzco|deduje|asumo|asumi|imagino|me imagino|me parece|me (?:da|dio) la impresion(?: de)?|me late|intuyo|presiento|tengo la sensacion de|doy por hecho|doy por sentado|sospecho|temo) que|(?:supongo|supuse)(?: que)?|(?:estoy )?segur[oa](?: de)?(?: que)?|mi hipotesis es(?: que)?|porque|eso significa que|asi que|por lo tanto|por eso) /],
 ['sensacion',/^(?:(?:me )?(?:siento|senti)|(?:eso )?me (?:hace|hizo) sentir|noto en mi cuerpo|(?:estoy|ando|andaba)(?= (?:muy |algo |un poco )?(?:triste|inquiet[oa]|content[oa]|alegre|cansad[oa]|agotad[oa]|feliz|asustad[oa]|decepcionad[oa]|entusiasmad[oa]|tranquil[oa]|aliviad[oa]|preocupad[oa]|enojad[oa]|ansios[oa]|nervios[oa]|molest[oa]|angustiad[oa]|confundid[oa]|frustrad[oa])\b)|tengo(?= (?:miedo|ansiedad|rabia|pena|tristeza|inquietud)\b)) /],
 ['observacion',/^(?:observe|vi|escuche|oi|note|medi|lei|veo|he (?:observado|visto|notado)|lo que (?:vi|oi|observe) fue)(?: que)? /]
]
const respuesta=/^(?:(?:mi (?:amig[oa]|herman[oa]|pareja|compañer[oa])|ella|el) )?(?:(?:aun|todavia|hasta ahora|al final) )?(?:si |no )?(?:me )?(?:(?:ha )?(?:contestado|respondido)|responde|respondio|contesta|contesto|recibi (?:una |la )?respuesta|(?:le )?escribi|(?:le )?mande un mensaje|(?:me )?dejo en visto)\b/
// Una intención ajena no se observa directamente. El registro permite
// revisar la atribución sin asumir el motivo de la otra persona.
const atribucion=/\b(?:quiere[n]?|queria[n]?|intenta[n]?|busca[n]?|desea[n]?|prefiere[n]?|piensa[n]?|pretende[n]?|planea[n]?|espera[n]?|trata[n]? de) (?:que |(?:no )?[a-zñ]+(?:ar|er|ir)(?:me|te|se|les?|los?|las?|nos)?\b)|\b(?:su intencion|su objetivo|su proposito) (?:era|es|fue)\b/
const inferencia=/\b(?:porque|por (?:mi |su |tu )?culpa|por culpa de|a proposito|a sabiendas|intencionalmente|deliberadamente|seguramente|obviamente|me (?:ha )?(?:ignora\w*|ignoro|desprecia\w*|desprecio|odia\w*|odio|rechaz\w*|miente|mintio|evita\w*|evito|quiere|detesta)|(?:le|les) (?:import\w*|molest\w*|interes\w*)|se (?:ha )?(?:molest\w*|enoj\w*|ofendi\w*|enfad\w*)|(?:esta|estaba|estan|estaban|parece) (?:muy )?(?:molest\w*|enojad\w*|enfadad\w*|triste\w*|decepcionad\w*|ocupad\w*|feliz|ofendid\w*)|(?:quiere|queria|piensa|cree|sabe|pretende|intenta) (?:que|hacer\w*|decir\w*|herir\w*|evitar\w*|hablar\w*|contestar\w*|responder\w*))\b/
const negada=/^(?:ya |en realidad )?no (?:es (?:verdad|cierto) que |(?:me )?(?:siento|senti|creo|pienso|dan ganas|dieron ganas|nace|parece|quiero|supongo|interpreto|imagino|tengo ganas|observe|vi|escuche|note|dije|doy por hecho)\b)/
const presion=/\b(?:dame la razon|solo di que si|di que tengo razon|quiero que (?:me des la razon|digas que si)|no lo cuestiones|hazme caso|hazlo sin pensar|porque (?:yo )?lo digo(?: yo)?)\b/
// Dos versiones incompatibles de la misma frase breve pueden corresponder
// a momentos distintos. No elegir una de ellas sin una corrección explícita.
function opuesta(a,b){
 const simple=x=>normal(x).match(/^(?:(si|no) )?(?:me )?(?:contesto|respondio|responde|contesta|ha respondido|ha contestado)$/)
 const x=simple(a),y=simple(b)
 return x&&y&&(x[1]==='no')!==(y[1]==='no')
}
const etiqueta={intencion:'Intención',observacion:'Lo que observaste',sensacion:'Lo que sientes',impulso:'Impulso',hipotesis:'Interpretación pendiente',alternativa:'Otra posibilidad'}
function leer(s){
 const n=normal(s)
 if(negada.test(n))return {tipo:'negada'}
 for(const [tipo,re] of categorias){
  const m=re.exec(n)
  if(!m)continue
  const valor=limpiar(s.slice(m[0].length))
  if(tipo==='observacion'&&(inferencia.test(normal(valor))||atribucion.test(normal(valor))||intencional45.test(normal(valor))))return {tipo:'hipotesis',valor,inferencia:true}
  return {tipo,valor}
 }
 // Una duración ligada a un estado visible de la tarea es una
 // observación declarada. No deducimos su causa ni su estado interno.
 if(/^(?:el |la )?[\p{L}\d_-]+(?: de [\p{L}\d_-]+)? lleva (?:[0-9]+(?:[.,]\d+)?|un|una|dos|tres|cuatro|cinco|diez|varios|varias) (?:segundos?|minutos?|horas?|dias?|ms|s|min|h) (?:quiet[ao]|sin (?:moverse|responder|avanzar|cambiar|progreso|respuesta)|en (?:pausa|espera|\d+ ?%))$/u.test(n))
  return {tipo:'observacion',valor:s}
 // En usos como «igual se retrasó», igual expresa conjetura. Una
 // igualdad numérica o una comparación no cumple este patrón.
 const conjetura=n.match(/^(?:igual|capaz que|a lo mejor|puede ser que|probablemente) (?=(?:se |esta |hubo |tiene |no |fue |ha |hay |es ))/)
 if(conjetura)return {tipo:'hipotesis',valor:s.slice(conjetura[0].length)}
 const cuerpo=n.match(/^(?:se me (?:hizo|formo)|tengo|tenia|me entro|me dio|noto) (?=(?:un[ao]? )?(?:nudo|peso|vacio|cosquilleo|presion|tension|vuelco|frio|calor|hormigueo) en (?:el|la|los|las) (?:garganta|pecho|manos|cara|brazos|boca del estomago|estomago|cuerpo|hombros|espalda)$)/)
 if(cuerpo)return {tipo:'sensacion',valor:s.slice(cuerpo[0].length)}
 if(/^(?:(?:la|el|mi|tu) )?(?:pantalla|marcador|tablero|sistema|sensor|medidor|termometro|contador|reloj|panel|monitor|indicador|bascula) (?:muestra|indica|marca|registro|marco|indico|mide|dice) (?:que )?[+-]?\d+(?:[.,]\d+)?(?: ?(?:[a-zñ]{1,22}|%|°[cf]?))?$/.test(n))
  return {tipo:'observacion',valor:s}
 if(respuesta.test(n))return (inferencia.test(n)||atribucion.test(n))?{tipo:'hipotesis',valor:s,inferencia:true}:{tipo:'observacion',valor:s}
 return null
}
// Solo cortar delante de una nueva marca. Así «calma y alegría» y las
// cantidades «3,5» permanecen dentro del campo que les corresponde.
function separar(s){
 const campos=[]
 let desde=0
 for(const m of s.matchAll(/[,;…!]|\.(?= |$)| (?:y|pero|aunque|e|o|sin embargo) | (?=porque |por eso |as[ií] que |eso significa que )/giu)){
  let i=m.index+m[0].length
  const antes=limpiar(s.slice(desde,m.index))
  if(!antes)continue
  const puente=/^\s*(?:(?:y|pero|aunque|e|o|sin embargo)\s+)?/iu.exec(s.slice(i))[0]
  i+=puente.length
  const resto=s.slice(i)
  // En «creo que A porque B» la razón pertenece a la interpretación.
  // En «observé A porque B» solo A se admite como observación directa.
  if(/^porque /iu.test(resto)&&leer(antes)?.tipo!=='observacion')continue
  if(!resto||(!leer(resto)&&!/[.;!…]/.test(m[0])))continue
  campos.push(leer(antes))
  desde=i
 }
 campos.push(leer(limpiar(s.slice(desde))))
 return campos
}
function sugerencia(r,preguntas,pausa){
 const lineas=[]
 const contacto=/\b(?:insistir|escribir\w*|responder\w*|contestar\w*|llamar\w*|mandar\w*|enviar\w*|reclamar\w*|mensajes?)\b/.test(normal(r.impulso))
 if(r.impulso&&contacto)lineas.push('Puedes escribir un borrador y dejarlo sin enviar. Revísalo cuando estés listo para decidir.')
 else if(r.impulso||pausa)lineas.push('Deja la acción en pausa. Anota una opción que puedas deshacer antes de comprometerte.')
 if(!preguntas)return lineas
 if(!r.observaciones.length)lineas.push('¿Qué viste u oíste directamente?')
 else if(r.hipotesis&&r.alternativa)lineas.push('¿Qué dato permitiría distinguir entre «'+r.hipotesis+'» y «'+r.alternativa+'»?')
 else if(r.hipotesis)lineas.push('¿Qué otra explicación encajaría con lo que observaste?')
 else if(r.impulso&&r.intencion)lineas.push('¿Actuar ahora te acercaría a «'+r.intencion+'»?')
 else lineas.push('¿Qué parte de lo que piensas aún falta comprobar?')
 return lineas
}
function resumen(r,claves,preguntas,revision){
 const salida=[]
 if(revision)salida.push(r.hipotesis?'La idea «'+r.hipotesis+'» sigue sin comprobarse.':'Aún no has indicado una suposición concreta.')
 for(const k of Object.keys(etiqueta)){
  if(!revision&&!claves.has(k))continue
  if(k==='observacion'){
   for(const texto of r.observaciones)salida.push(etiqueta[k]+' · '+texto)
  }else if(r[k]&&!(revision&&k==='hipotesis'))salida.push(etiqueta[k]+' · '+r[k])
 }
 if(!revision&&claves.has('impulso')&&r.intencion&&!claves.has('intencion'))salida.push('Tu intención es «'+r.intencion+'».')
 if(revision||claves.size>1||claves.has('impulso')||claves.has('hipotesis')||claves.has('alternativa'))salida.push(...sugerencia(r,preguntas,revision))
 return salida.join('\n')
}

export function presencia44(q,r,{preguntas=true,revisor=null}={}){
 if(!r||r.tabla||r.pausa||q.startsWith('/'))return null
 if(q.length>1200||/[\u0000-\u001F\u007F-\u009F\u2028-\u202E\u2066-\u2069]/u.test(q))throw Error('Usa hasta 1200 caracteres de texto en una sola línea.')
 let s=limpiar(q.normalize('NFC').replace(/\s+/gu,' ')).replace(/^(?:oye|pues|pz|bro)[ ,]+/iu,'')
 if(!s)return null
 if(sinRegistro45(s))return 'Respeto tu petición de no guardar esta frase. '+sinCambios
 if(/["«»“”‘’`]|(?:^| )'|'(?: |$)/u.test(s)||/\b(?:cito|me dijo que|es una cita|segun el|segun ella|estoy citando|por ejemplo)\b/.test(normal(s)))return 'Dejo la cita o el ejemplo fuera de tus notas. Puedes contarme con tus palabras qué observaste.'
 if(presion.test(normal(s)))return 'Para revisar una conclusión necesito evidencia distinta. '+sinCambios
 let revision=esRevision(s)
 if(revision)return resumen(r,new Set(),preguntas,true)
 const fin=s.indexOf('¿')
 if(fin>0&&esRevision(s.slice(fin))){revision=true;s=limpiar(s.slice(0,fin))}
 if(/[¿?]/.test(s))return leer(s)||/^(?:¿?que (?:pasaria|pasa) si|¿?(?:crees|piensas|supones|te parece) que|¿?me das la razon)/.test(normal(s))?'Dejo tu pregunta abierta sin anotarla como una afirmación.':null
 const prefijo=/^(?:corrijo|rectifico|me equivoque)(?: (?:mi|la|el) (observacion|sensacion|hipotesis|alternativa|impulso|intencion)(?: (\d+))?)?(?:[,.: ]+|$)/.exec(normal(s))
 if(prefijo)s=limpiar(s.slice(prefijo[0].length)).replace(/^que /iu,'')
 if(!s)return 'Indica el campo y el dato corregido. '+sinCambios
 let cambios=separar(s)
 const vista=revisor&&!cambios.some(c=>c?.tipo==='negada')?revisor.revisar(s,{modo:'loto',preguntas}):null
 if(vista?.tipo==='fuente'||vista?.tipo==='incierta')return vista.respuesta+' '+sinCambios
 if(!prefijo&&!cambios.some(c=>c?.tipo==='negada')){
  const lectura=interpretar45(s)
  const incompleta=cambios.some(c=>!c)
  if(lectura?.bloquear&&!(lectura.ambiguedadDeVoz&&vista?.tipo==='separada')&&!cambios.some(c=>c?.valor?.length>320||/^(?:que|de|a|es)$/i.test(c?.valor))){
   return lectura.motivo+' '+sinCambios
  }
  if(lectura?.notas.length){
   const extra=lectura.notas
   const atribucion=extra.some(c=>c.tipo==='hipotesis')&&!cambios.some(c=>c?.tipo==='hipotesis')&&cambios.some(c=>c?.tipo==='observacion')
   const afecto=extra.some(c=>c.tipo==='sensacion')&&!cambios.some(c=>c?.tipo==='sensacion')&&cambios.some(c=>c?.tipo==='observacion')
   // «Me siento a comer» expresa una acción pese al inicio «me siento».
   const postura=lectura.postura&&cambios.some(c=>c?.tipo==='sensacion')
   if(incompleta||extra.length>cambios.length||atribucion||afecto||postura)cambios=extra
  }
 }
 if(vista&&cambios.every(c=>!c||['observacion','hipotesis'].includes(c.tipo))){
  if(vista.tipo==='separada'||vista.tipo==='hipotesis'||(!cambios[0]&&vista.tipo==='observacion')){
   cambios=[]
   if(vista.observacion)cambios.push({tipo:'observacion',valor:vista.observacion})
   if(vista.hipotesis)cambios.push({tipo:'hipotesis',valor:vista.hipotesis,inferencia:true})
  }
 }
 if(prefijo?.[1]&&!cambios[0]){
  const tipo=prefijo[1],valor=limpiar(s.split(/[;,…!]|\.(?= |$)/u,1)[0])
  if(cambios.length===1&&valor===s)cambios[0]=tipo==='observacion'&&(inferencia.test(normal(s))||atribucion.test(normal(s))||intencional45.test(normal(s)))?{tipo:'hipotesis',valor:s,inferencia:true}:{tipo,valor:s}
 }
 if(!prefijo&&!cambios[0])return null
 if(cambios.some(c=>!c))return 'Hay una parte que no pude clasificar. Prueba «observé…», «siento…» o «creo que…». '+sinCambios
 if(cambios.some(c=>c.tipo==='negada'))return 'Respeto esa negación. Para corregir una nota usa «corrijo» seguido de lo que sí corresponde. '+sinCambios
 if(prefijo?.[1]&&prefijo[1]!==cambios[0].tipo)return 'La corrección señala un campo distinto del que expresa la frase. '+sinCambios
 if(prefijo?.[2]&&prefijo[1]!=='observacion')return 'Solo las observaciones se numeran. '+sinCambios
 const copia={...r,observaciones:r.observaciones.slice()},vistas=new Set(),avisos=[]
 let correccion=!!prefijo
 for(const {tipo,valor,inferencia:asumida} of cambios){
  if(/^(?:que|de|a|es)$/i.test(valor))return 'Falta completar una de las notas. '+sinCambios
  if(!valor||valor.length>320)throw Error('Cada nota debe tener de 1 a 320 caracteres.')
  if(vistas.has(tipo)&&tipo!=='observacion'){
   if(igual(copia[tipo],valor))continue
   return 'Hay dos versiones de la misma nota. Indica una por vez. '+sinCambios
  }
  if(asumida)avisos.push('Tomo esa atribución como una interpretación. Falta comprobarla.')
  if(tipo==='observacion'){
   const obs=copia.observaciones
   const i=correccion?(prefijo[2]?Number(prefijo[2]):obs.length)-1:-1
   if(correccion&&(!Number.isSafeInteger(i)||i<0||i>=obs.length))return 'No encuentro la observación que quieres corregir. '+sinCambios
   if(obs.some((x,j)=>j!==i&&igual(x,valor)))return 'Esa observación ya figura. '+sinCambios
   if(obs.some((x,j)=>j!==i&&opuesta(x,valor)))return 'Las dos versiones podrían corresponder a momentos distintos. Indica cuándo ocurrió cada una o usa «corrijo» para sustituir la anterior. '+sinCambios
   if(correccion){
    if(!igual(obs[i],valor)){
     obs[i]=valor
     copia.hipotesis='';copia.alternativa='';copia.impulso=''
     avisos.push('Corregí la observación '+(i+1)+'. Dejé en suspenso las interpretaciones y el impulso anteriores.')
    }
   }else{
    if(obs.length>=8)return 'La práctica admite hasta ocho observaciones. '+sinCambios
    obs.push(valor)
   }
  }else{
   if(correccion&&!copia[tipo])return 'No encuentro esa nota para corregirla. '+sinCambios
   copia[tipo]=valor
   if(tipo==='hipotesis'&&!asumida)avisos.push('Dejo esa interpretación pendiente de comprobar.')
   if(correccion)avisos.push('Actualicé esa nota.')
  }
  vistas.add(tipo)
  correccion=false
 }
 if(copia.hipotesis&&copia.alternativa&&igual(copia.hipotesis,copia.alternativa))return 'Esa explicación repite la misma idea. '+sinCambios
 const mensaje=[...avisos,resumen(copia,vistas,preguntas,revision)].join('\n')
 Object.assign(r,copia)
 return mensaje
}
