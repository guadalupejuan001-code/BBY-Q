import {implicacion63,datoCondicional63,deducir63,compararEstados63} from './historias63.mjs'
import {interpretarRegla62,observar62,color62,opuesta62,dudoso62,lema62} from './regla62.mjs'
import {aprendeConcepto29,clasificar29} from './concepto29.mjs'
import {normal59 as n} from './indice59.mjs'

// La lección de X y ChatGPT de la 61, expresada como tabla de verdad.
// Es un respaldo de solo lectura. Jamás reemplaza conceptos del usuario.
const filas=[[1,1,1,0],[1,1,0,1],[1,0,1,1],[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,1,1,0],[0,0,0,0]]
const ejemplos=filas.map(([v,p,o,y])=>[{valido:!!v,predicho:!!p,observado:!!o},y])
const respaldo=aprendeConcepto29(ejemplos)
function criterio(lista){
 const c=lista.find(k=>k.nombre==='contraejemplo')
 if(c){
  const k=c.keys.includes('valido')?'valido':'comparable'
  const convertir=x=>({[k]:x.valido,predicho:x.predicho,observado:x.observado})
  if([k,'predicho','observado'].every(clave=>c.tipos[c.keys.indexOf(clave)]==='boolean')&&
   ejemplos.every(([x,y])=>clasificar29(c,convertir(x)).y===y))
    return {origen:'el criterio «contraejemplo» que aprendí en este perfil',eval:x=>clasificar29(c,convertir(x))}
 }
 return {origen:'el criterio de contraejemplo incluido en esta edición',eval:x=>clasificar29(respaldo,x)}
}
const palabraClave=/\b(?:contraejemplos?|excepcion|refuta\w*|desmiente\w*|desmentir\w*|invalida\w*|contradi\w*|contradecir\w*|rompe\w*|echa por tierra|tumba\w*|cuestiona\w*|rebate\w*|contraejemplo|choca\w*|confirma\w*|demuestra\w*|demostr\w*|falsa|se sostiene|regla|afirmacion|premisa|generalizacion|pueden ser verdad|encaja\w*|quien se equivoca|incompatible|sigue en pie|tengo razon|tiene razon|es cierto|sigue siendo|conclu\w*|deduc\w*|cumple|prueba que|te convence|que opinas|que piensas)\b/
const motivo=/^(?:por que|como (?:lo )?(?:dedujiste|comprobaste|sabes|demuestras|decidiste|supiste|llegaste a eso)|que (?:viste|observaste|dedujiste|aprendiste|evidencia tienes|datos usaste|dato falta|dato te falta|te falta)|en que te basas|explicamelo|explica(?:me)?(?: por que)?|que paso|como asi|cual es la razon|cual es tu criterio|de donde sacaste eso)$/
// Una petición de justificar o valorar lo anterior no aporta otra observación.
// Solo se reconoce con una regla pendiente y una pregunta independiente.
function revision(t){
 const x=t.replace(/^(?:(?:y|entonces|ahora|pues|oye|con la correccion|tras la correccion|con ese dato|en ese caso|aun asi) )+/,'')
 if(/^(?:(?:me |nos )?(?:lo |la |eso )(?:explicas?|explicarias|aclaras|justificas|demuestras|resumes|repites)|(?:puedes |podrias )?(?:explicarmelo|explicamelo|explicarlo|justificarlo|aclararlo)|que (?:conclu\w*|deduc\w*|implica eso|significa eso|consecuencias tiene eso)|(?:eso |esto |lo anterior )(?:basta|alcanza|es suficiente|prueba|implica|demuestra)|(?:es |estoy )?(?:un error|equivocad[oa]))\b/.test(x))return true
 const juicio=/^(?:como (?:afecta|cambia|influye|encaja|queda)|(?:puedo|podemos|se puede) (?:asegurar|generalizar|inferir|afirmar|concluir|decir|dar por)|(?:tengo que|debo|hay que|deberia) (?:retirar|corregir|revisar|cambiar|descartar|rechazar|modificar))\b/
 return juicio.test(x)&&/\b(?:eso|lo que|esto|mi afirmacion|la regla|tod[oa]s|ningun[oa]?|el caso|este caso|mi conclusion|lo anterior|la historia|mi frase)\b/.test(x)
}
const cambio=/^(?:(?:pero|y|ahora|perdon|no|oye|entonces) )?(?:corrijo|correccion|en realidad|rectifico|me equivoque|quise decir|quise poner|me confundi|queria decir|perdon|olvida lo ultimo|te corrijo)\b/
const condicional=/^(?:y |pero |entonces )?(?:(?:que (?:pasaria|cambiaria|pasa|sucederia|ocurriria)|que tal) )?si (?!te digo|afirmo|todos |todas |ningun)|^(?:imagina que|supongamos que|que tal si) /
const original=/\b(?:el original|la original|al principio|caso (?:inicial|real|original)|que paso en realidad|realmente|la lectura original|historia (?:real|original)|sin (?:el )?supuesto|en la realidad|ejemplo (?:real|original)|el de antes|antes de eso)\b/
const plural=/\b(?:todos?|todas?|ninguno?|ninguna|cada|cualquier|algunos?|algunas?|casi todos|casi todas|la mayoria|nunca|siempre)\b/
const nombrePredicado={ser:'es',estar:'está',tener:'tiene',llevar:'lleva',poder:'puede',deber:'debe',necesitar:'necesita',usar:'usa',accion:''}
function frase(v){
 const verbo=nombrePredicado[v.modo]??''
 const x=v.modo==='ser'&&color62(v.valor)?'de color '+v.valor:v.valor
 return [v.negativo?'no':'',verbo,x].filter(Boolean).join(' ')
}
function equivalente(e,d){
 if(e.modo===d.modo)return true
 if([e.modo,d.modo].every(v=>['ser','estar'].includes(v))&&(color62(e.valor)||e.valor===d.valor||opuesta62(e.valor,d.valor)))return true
 return ['tener','llevar'].includes(e.modo)&&['tener','llevar'].includes(d.modo)&&e.valor===d.valor
}
function dictamen(r,h,lista){
 const e=r.espera, d=h?.dato
 const decir=(estado,texto,prueba='')=>({estado,texto,razon:prueba||texto})
 const falta=s=>decir('incompleto',s)
 const sujeto=h?.nombre||'el caso observado'
 const leer='«'+r.cita+'»'
 if(r.parcial)return decir('parcial','La frase '+leer+' no afirma que todos los casos sean iguales. Un solo caso diferente puede coexistir con esa afirmación. Por sí solo no la refuta.')
 if(r.excepcion)return falta('La regla '+leer+' incluye una excepción o condición. Necesito saber si este caso queda dentro de la regla antes de juzgarlo.')
 const p=frase(e)
 if(!h)return falta('La regla '+leer+' predice que cada caso del grupo '+p+'. Me falta un caso concreto y qué observaste en él.')
 if(!h.miembro){
  if(h.retirada)return decir('fuera','Retiro la suposición de que '+sujeto+' pertenece al grupo «'+r.grupo+'». La corrección dice «'+h.cita+'». Por eso este caso no sirve para refutar '+leer+'.')
  if(h.presunta)return falta('La pertenencia de '+sujeto+' al grupo «'+r.grupo+'» es una suposición. Hasta confirmarla no puedo usar este caso para refutar la regla.')
  if(h.ajeno)return decir('fuera','No basta para refutar '+leer+'. «'+h.cita+'» queda fuera del grupo indicado o falta demostrar que pertenece a él. Necesito un caso de «'+r.grupo+'».')
  return falta('Me falta saber si '+sujeto+' pertenece al grupo «'+r.grupo+'». Sin ese vínculo no puedo tomarlo como contraejemplo.')
 }
 if(h.excluido)return decir('fuera','«'+h.cita+'» queda fuera del grupo «'+r.grupo+'». Falta la condición «'+r.alcance+'», así que este caso no refuta la regla.')
 if(!h.grupo)return falta('La regla se limita a «'+r.grupo+'». ¿Este caso también cumple la condición «'+r.alcance+'»? Fuera de ese grupo no la contradice.')
 if(h.duda)return falta('«'+h.cita+'» es una observación incierta. Antes de llamarla contraejemplo necesito confirmar qué ocurre con '+sujeto+'.')
 if(r.fecha&&r.fecha!==h.fecha||!r.fecha&&e.tiempo&&d&&e.tiempo!==d.tiempo||!r.fecha&&d?.tiempo==='futuro'&&!e.tiempo){
  return falta('La afirmación y la observación pueden referirse a momentos distintos ('+(r.fecha||e.tiempo||'presente')+' y '+(h.fecha||d?.tiempo||'sin precisar')+'). Este dato por sí solo no refuta la regla. Necesito comprobar el mismo momento.')
 }
 if(h.conflicto)return falta('Hay dos versiones incompatibles del mismo caso. ¿Cuál debo conservar? Puedes decir «Corrijo, …».')
 if(!d||!d.valor)return falta((h.nombre?h.nombre+' está':'Tengo un caso')+' en el grupo «'+r.grupo+'». La regla predice que '+p+'. Para revisarla necesito una observación independiente. '+(color62(e.valor)?'¿De qué color es?':'¿Qué observaste?'))
 if(h.par){
  const partes=h.par.map(x=>dictamen(r,x,lista))
  const cual=partes.map((x,i)=>x.estado==='refutado'?i:-1).filter(x=>x>=0)
  if(!cual.length&&partes.every(x=>x.estado==='compatible')&&h.muestra){
   return decir('coincide','«'+h.cita+'». Los dos casos coinciden con la predicción. Dos casos favorables no demuestran que la regla se cumpla para todo el grupo. '+(h.quedan?'Todavía quedan casos sin revisar.':'Habría que revisar el resto del grupo.'))
  }
  const evaluacion=cual.length===2?'Ambos casos contradicen la regla. ':cual.length?'El '+(cual[0]?'segundo':'primer')+' caso contradice la regla. ':''
  if(r.estado&&partes.every(x=>['compatible','refutado'].includes(x.estado))){
   const contrarios=cual.length
   const juicio=contrarios===2?'Ambos casos contradicen la regla. ':contrarios?'El '+(cual[0]?'segundo':'primer')+' caso contradice la regla. ':'Ambos casos coinciden con la regla, aunque no la demuestran. '
   const resumen=h.par.map((x,i)=>'«'+x.cita+'» '+(cual.includes(i)?'es un contraejemplo.':'sí encaja.')).join(' ')
   return decir('par',juicio+resumen+' La regla era «'+r.cita+'».')
  }
  return decir('par',evaluacion+partes.map((x,i)=>(i?'Segundo':'Primer')+' caso «'+h.par[i].cita+'». '+x.texto).join(' '))
 }
 if(h.multiple&&color62(e.valor))return falta('Puede tener más de un color. Para decidir necesito saber si también es de color '+e.valor+' y si hablamos de un único color.')
 let observado=null,extra=''
 if(equivalente(e,d)){
  if(d.valor===e.valor)observado=!d.negativo
  else if(!d.negativo&&opuesta62(d.valor,e.valor)){
   observado=false
   if(color62(e.valor))extra=' Tomo ambos colores como únicos en ese momento.'
  }
 }
 if(observado===null)return falta('El dato «'+h.cita+'» no determina si '+sujeto+' '+p+'. Falta comprobar ese rasgo en el mismo caso. No puedo concluir que haya una contradicción.')
 const c=criterio(lista)
 const v=c.eval({valido:true,predicho:!e.negativo,observado})
 const nexo=h.nombre?h.nombre+' pertenece al grupo «'+r.grupo+'». ':''
 const info=nexo+'La regla '+leer+' predice que '+p+'. '+(h.nombre?'En el caso de «'+h.nombre+'» ':'En ese caso ')+'observaste que '+frase(d)+'.'+extra
 const razon=info+' Con '+c.origen+' contrasté lo esperado con lo observado para un caso incluido en la regla.'
 if(v.y===1)return decir('refutado','Hay un contraejemplo. '+info+' Ese caso contradice la regla general.',razon+' Un solo caso incompatible basta para refutar una afirmación universal.')
 return decir('compatible','Este caso es compatible con la regla. '+info+' No es un contraejemplo. Un caso que encaja no demuestra que la regla sea cierta para todos.',razon+' El caso coincide. No he revisado todos los demás.')
}
function separar(t){
 return t.replace(/([.!?;:¿¡])\s*/gu,'|').replace(/,\s*(?=(?:pero|si |en cambio|sin embargo|luego|vi |vimos |hay |observ|un[ao]? |aun |entonces |yo |tengo |me |hoy |otra? |que |y |no |aunque |encontre |ahora |y si |[A-ZÁÉÍÓÚÑ]))/gu,'|')
 .split(/\||\s+(?:pero|sin embargo|aunque|y en cambio|y luego(?! otr[oa] )|y (?=(?:yo )?(?:vimos|vi|ves|vemos|observo|observamos|encontr|hay|veo|no |no tiene|es |esta |lleva |tiene |aparece|result[oó]|[a-záéíóú]+ (?:es|tiene|no es) )))\s*/iu).map(z=>z.trim()).filter(Boolean)
}
const cortaPrefijo=t=>t.replace(/^(?:(?:no|y|entonces|oye|perd[oó]n|ahora|pero)[ ,]+)?(?:corrijo|correcci[oó]n|rectifico|en realidad|me equivoqu[eé]|quise decir|me confund[ií]|quer[ií]a decir|perd[oó]n|te corrijo)[ ,:]+/iu,'')
export function crearCotejo62(){
 let regla=null,caso=null,ultimo=null,anterior=null,edad=0,condicion=null
 function borrar(){regla=caso=ultimo=anterior=condicion=null;edad=0}
 function turno(q,lista=[]){
  const t=n(q)
  if(!t||/^(?:terminamos|cambiemos de tema|otra cosa|cambio de tema|reinicia|hablemos de otra cosa|olvida|nuevo ejemplo|otra historia)\b/.test(t)){borrar();return null}
  if(++edad>8)borrar()
  const si=implicacion63(q)
  if(si){borrar();condicion=si;return deducir63(si,null)}
  if(condicion){
   const dato=!/[¿?]/.test(q)&&datoCondicional63(condicion,cortaPrefijo(q),cambio.test(t)?null:caso)
   const pregunta=/[¿?]/.test(q)&&[condicion.p,condicion.q].some(x=>t.endsWith(' '+x))
   if(dato||pregunta||motivo.test(t)||revision(t)||palabraClave.test(t)&&/[¿?]/.test(q)){
    if(dato)caso=dato
    const texto=deducir63(condicion,caso,dato?'':q)
    ultimo={razon:texto}
    return texto
   }
   borrar()
  }
  if(!regla&&!plural.test(t))return null
  if(caso?.muestra&&/^(?:todavia |aun |pero |y )*(?:quedan|hay mas|faltan) /.test(t)&&t.split(' ').some(x=>lema62(x)===regla.clase)){
   caso={...caso,quedan:true}
   ultimo=dictamen(regla,caso,lista)
   return ultimo.texto
  }
  if(/\b(?:cuant[ao]s?|calcula|multiplica|suma|divide|resuelve)\b/.test(t)&&!palabraClave.test(t))return null
  if(regla&&caso&&color62(regla.espera.valor)&&/^(?:de que color es|cual es el color de|que color tiene) /.test(t)){
   const quien=t.replace(/^(?:de que color es|cual es el color de|que color tiene) /,'')
   if(caso.nombre&&quien===n(caso.nombre)||lema62(quien)===regla.clase){
    if(caso.conflicto)return 'Falta aclarar cuál de las dos observaciones de color es correcta.'
    if(caso.dato&&color62(caso.dato.valor)&&!caso.duda&&!caso.multiple)return 'Según lo que me contaste, '+(caso.nombre||'el caso observado')+' '+frase(caso.dato)+'.'
    return 'La regla predice que '+frase(regla.espera)+'. Todavía no tengo una observación clara del color de '+(caso.nombre||'ese caso')+'.'
   }
  }
  if(/^¿/.test(q)&&!regla&&!/\b(?:vimos|vi|hay|vemos|encuentro|encontramos|observamos|si te digo)\b/.test(t))return null
  if(ultimo&&(motivo.test(t)||/^(?:en que (?:me equivoque|falle|te basaste)|donde (?:esta el error|falle|me equivoque)|por que (?:dices eso|lo dices)|como lo explicas|que (?:prueba|demuestra) eso)$/.test(t)))return ultimo.razon
  if(regla&&/^(?:eso (?:paso|ocurrio)|(?:eso )?lo vimos|(?:ya )?(?:lo )?(?:vimos|encontramos|observamos|viste)|tenemos (?:un caso|alguno))\b.*\b(?:de verdad|en realidad|real|realmente|o solo|o era)\b/.test(t)){
   return caso?'En el relato original consta «'+caso.cita+'». '+dictamen(regla,caso,lista).texto:'Todavía no me has dado un caso real. Un supuesto no cuenta como una observación.'
  }
  if(regla&&/^[^.!?¿]*(?:¿[^?¿]+\??|\?)$/.test(q)&&revision(t)&&!condicional.test(t)){
   ultimo=dictamen(regla,caso,lista)
   return ultimo.texto
  }
  const rec=!!regla&&original.test(t)&&/[¿?]/.test(q)
  if(rec){ultimo=dictamen(regla,caso,lista);return 'Vuelvo al caso original. '+ultimo.texto}
  const corr=cambio.test(t),sup=!!regla&&condicional.test(t)&&!corr
  if(regla&&/^(?:deshaz|revierte) (?:la (?:ultima )?)?correccion$/.test(t)&&anterior){
   ;({regla,caso}=anterior);anterior=null;ultimo=dictamen(regla,caso,lista)
   return 'Recuperé la versión anterior. '+ultimo.texto
  }
  const pregunta=palabraClave.test(t)||/\b(?:que (?:me )?dirias|que respondes|me crees|que piensas|como lo ves)\b/.test(t)
  let r=regla,h=caso,cambioR=false,cambioH=false,soloPregunta=false
  const enunciado=cortaPrefijo(q).replace(/^(en (?:el |la |los |las |mi |esta |este )?[\p{L}\d_-]+), (?=(?:cada|todos?|todas?|ning[uú]n[oa]?|cualquier|algun[ao]s?|casi|la mayor[ií]a) )/iu,'$1 ')
  const piezas=separar(enunciado.replace(/¿[^?]+[?]?/gu,x=>condicional.test(n(x))||plural.test(n(x))&&/\b(?:digo|dije|sostengo|vimos|hay|vemos|afirmo|observe)\b/.test(n(x))?x:' '))
  if(piezas.length>12)return null
  for(let f of piezas){
   const k=n(f)
   if(!k)continue
   if(/^(?:es (?:eso|esto|un contraejemplo)|y si (?:es )?un contraejemplo|hay (?:(?:una|alguna) )?(?:contradiccion|excepcion|contraejemplo)|que |por que|quien |como |cual |lo (?:refuta|contradice|invalida)|eso |esto |basta |se (?:cumple|sostiene)|puedo |tengo razon|sigue |entonces que|me das |contradice |refuta |te parece |seria un contraejemplo|es verdad|significa que |puede ser|podemos )/.test(k)&&!/^que tal si /.test(k)){soloPregunta=true;continue}
   const nueva=interpretarRegla62(f)
   if(nueva){
    if(cambioR)return 'Hay más de una regla. Vamos por partes. ¿Cuál quieres comprobar primero?'
    r=nueva;h=corr&&r.clase===regla?.clase?caso:null;cambioR=true;continue
   }
   if(!r)continue
   if((motivo.test(k)||palabraClave.test(k))&&!/^(?:vi|hay|vimos|encontre|[a-z]+ es|observamos) /.test(k)){soloPregunta=true;continue}
   f=f.replace(/^(?:y |pero )?(?:qu[eé] (?:pasar[ií]a|pasa|cambia(?:r[ií]a)?) |qu[eé] tal )?si /iu,'').trim()
   // Dos testigos de una regla se analizan por separado. «Roja y azul»
   // sigue describiendo un solo objeto, «roja y otra azul» describe dos.
   if(r.estado&&!dudoso62(k)){
    const estados=compararEstados63(f,r,lema62)
    if(estados){h=estados;cambioH=true;continue}
   }
   const par=f.match(/^(.+?)\s+y\s+(?:luego |despu[eé]s )?(otr[oa] .+)$/iu)
   if(par){
    const izq=observar62(par[1],r,null)
    const der=observar62('Vi '+par[2],r,null)
    if(izq?.miembro&&der?.miembro&&izq.dato&&der.dato){
     // Solo una extracción del conjunto narrado permite heredar su
     // localización. Una observación genérica en otro lugar no lo permite.
     const muestra=/^(?:\p{L}+ )?(?:saco|extrajo|saque|extraje|retiro|retire) /u.test(k)
     if(muestra&&/^(?:de la |del |de los |de las )/.test(r.alcance)&&!/(?:^| )(?:de|del|en|fuera|otra parte) /.test(k)){
      izq.grupo=der.grupo=true
     }
     h={...izq,nombre:'',muestra,par:[izq,{...der,cita:par[2]}],cita:f};cambioH=true;continue
    }
   }
   if(sup&&!h&&/^(?:fuera|es|tiene|estuviera) /i.test(f))continue
   const z=observar62(f,r,h,corr||sup)
   if(z){
    if(z.nombre&&h?.nombre&&n(z.nombre)===n(h.nombre)&&h.dato&&z.dato&&!sup&&!corr&&z.fecha===h.fecha&&
        (opuesta62(z.dato.valor,h.dato.valor)||h.dato.valor===z.dato.valor&&h.dato.negativo!==z.dato.negativo))z.conflicto=true
    h=z;cambioH=true
   }
  }
  if(!r)return null
  if(!cambioH&&!cambioR&&!pregunta&&!(soloPregunta&&ultimo&&motivo.test(t)))return null
  if(!cambioR&&!cambioH&&/[¿?]/.test(q)===false&&!pregunta)return null
  if(!sup){
   if(corr&&(cambioR||cambioH))anterior={regla,caso}
   else if(cambioR)anterior=null
   regla=r;caso=h;edad=0
  }
  const res=dictamen(r,h,lista)
  if(cambioR&&!cambioH&&!pregunta&&!corr){
   ultimo=null
   // El módulo de clases de la edición 60 sigue recibiendo sus premisas.
   if(!r.parcial&&!r.excepcion&&!color62(r.espera.valor)&&/^(?:todos los|todas las|cada|ningun|ninguna) /.test(t)&&r.espera.modo!=='accion'&&!r.alcance)return null
   return r.parcial||r.excepcion?res.texto:'Voy a comprobar «'+r.cita+'». ¿Qué caso observaste?'
  }
  if(!pregunta&&!sup&&!corr&&!cambioR&&h?.miembro&&!h?.dato&&h?.nombre&&!color62(r.espera.valor))return null
  if(!pregunta&&!corr&&!sup&&!cambioR&&!h?.presunta&&(!h?.miembro||res.estado==='incompleto'&&h?.dato&&!color62(r.espera.valor)))return null
  ultimo=res
  if(sup){ultimo={...res,razon:'Solo en el supuesto. '+res.razon};return 'En ese supuesto, sin cambiar lo observado. '+res.texto}
  return (corr?'Revisé la corrección. ':'')+res.texto
 }
 return {borrar,turno,motivo:()=>ultimo?.razon}
}
