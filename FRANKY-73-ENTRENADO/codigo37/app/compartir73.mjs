// Lectura de una anécdota como una sucesión de intervenciones.
// Cada escena pertenece al historial efímero del chat. El texto citado es
// material de la persona, no una afirmación nueva ni una orden para aprender.
import {enlazarVivencia73} from './vivencia73.mjs'
import {recursosRelato72 as relato} from './relato72.mjs'
import {grupo} from './semlexico72.mjs'
import {normal59} from './indice59.mjs'
import {continuidadVoz73} from './continuidadVoz73.mjs'
import {cap23} from './hilo23.mjs'

const det=new Map(Object.entries({mi:'tu',mis:'tus',nuestra:'su',nuestro:'su',un:'el',una:'la',el:'el',la:'la',los:'los',las:'las',al:'el',del:'el',esa:'esa',ese:'ese',este:'este',esta:'esta',esos:'esos',esas:'esas',sus:'sus',su:'su',unas:'las',unos:'los'}))
const gente=grupo('hermano hermana papa mama madre padre amiga amigo hijo hija abuelo abuela niño niña sobrino sobrina novia novio vecina vecino esposo esposa tio tia familia primo prima jefe jefa profesor profesora compañero compañera gente pareja maestra maestro chico chica señor señora nieto nieta')
const omitir=grupo('a en de del por para hasta quien ni nada conmigo cuando lo los al con y o si no se que ya como cosa cosas otro otra algo todo todos dia mes año ayer hoy mañana noche tiempo semana lunes martes miercoles jueves viernes domingo sabado tarde antes despues hora minuto vez rato punto momento mas menos igual lado final fin verdad solo primero primera unica segundo nueva nuevo mismo misma manera mejor peor ultima ultimo mitad siempre nunca principio parte problema gusto gana tanto tanta cara mal bien poco casualidad caso cuenta monton boca miedo trabajo vida tema modo buena buen grande gran historia logro idea falta vuelta paso valor pesar pena risa sorpresa nombre plan forma pregunta detalle mentira culpa suerte realidad recuerdo yo nos te me fui cada experiencia coraje cariño paciencia amor ganas confianza razon pensamiento basura azar impulso mala apuro intensidad envidia fuerza')
const califica=grupo('pequeño pequeña nuevo nueva viejo vieja bendita bendito famoso famosa pobre propio propia primer ultima ultimo gran unico unica peor mejor pinche mismo misma clasico clasica puro pura')
const enlaces=grupo('a con entre en hasta desde hacia para de al del por sobre')
const rol=grupo('nombre apodo llamamos decimos bautizamos llamo dice dicen llaman apodan puse bautice nombramos conocemos decian')
const giros=grupo('pero aunque resulta resulto acabo termine termino acaba remate total nomas excepto menos encima incluso sorpresa justo ahora todavia luego fin hasta cambio cuento tras tampoco apenas ya mientras')
const evento=grupo('ver encontrar comprar traer llevar conseguir guardar poner dejar dar mandar pasar aparecer robar olvidar perder sacar regalar quedar salir mirar meter cambiar mover abrir caer comer preparar romper probar pedir')
const hablar=grupo('decir preguntar responder contestar escribir gritar soltar pedir contar mandar llamar')
const dura=grupo('siempre diario normalmente solemos seguido nunca cada costumbre ritual rutina tradicion domingos lunes martes miercoles jueves viernes sabados')
const lugar=grupo('en desde cerca afuera frente adentro hacia dentro entre')
const testigo=grupo('yo mi mis me nos nuestra nuestro conmigo hoy aca aqui ayer anoche ahorita ando acabo vengo traigo estoy sali venia tuve fuimos tengo fui vamos tenemos somos llego voy antes estaba esta mañana estamos salimos venimos acaba vinimos')
const orden=grupo('demuestra describe escribe dime calcula repite cuentame crea termina elige lee piensa toma responde analiza haz recuerda anota usa explica explicame dame registra imagina juega imaginate pregunta busca cuentanos narra inventa elabora prueba ensena pon nombra clasifica traduce conjuga')
const inicios=grupo('y pero pues nomas ni asi ayer hoy ya ahora aunque justo porque de ahi con otra no bueno al nada ademas desde despues esa ese es se lo me el la les en si era a total o resulta mira luego jaja jajaja igual')
const esta=(xs,g)=>xs.some(w=>g.has(w))
const del=t=>t.startsWith('el ')?'del '+t.slice(3):'de '+t
const al=t=>t.startsWith('el ')?'al '+t.slice(3):'a '+t
const corta=t=>t.trim().replace(/^[,;:¡!¿?…\s]+|[¡!¿?…,.:\s]+$/gu,'').replace(/\s+j[ajeis]{2,}$/iu,'').trim()
const encabezado=t=>normal59(t).split(' ').slice(0,3).join(' ')
function cosas(xs){
 const v=[]
 for(let i=0;i<xs.length-1;i++){
  const determinante=det.get(xs[i].k)
  if(!determinante||xs[i].t==='él')continue
  let k=i+1
  if(califica.has(xs[k].k)&&xs[k+1])k++
  const x=xs[k]
  if(x.v&&x.v!==x.k||det.has(x.k)||omitir.has(x.raiz)||omitir.has(x.k)||x.k.length<3||x.n!=null||enlaces.has(x.k))continue
  const persona=gente.has(x.raiz)
  const esLugar=lugar.has(xs[i-1]?.k)||xs[i].k==='al'&&xs.slice(0,i).some(x=>x.v==='ir')
  const accion=evento.has(xs[i-1]?.v)
  const siguiente=xs[k+1]
  const apodo=persona&&siguiente&&!omitir.has(siguiente.k)&&/^\p{Lu}/u.test(siguiente.t)&&!siguiente.v
  const modificador=siguiente?.k==='de'&&xs[k+2]&&!det.has(xs[k+2].k)&&!xs[k+2].v&&!omitir.has(xs[k+2].k)&&xs[k+2].k.length>2
  const texto=determinante+' '+xs.slice(i+1,k+(apodo?2:modificador?3:1)).map(x=>x.t).join(' ')
  if(texto.length<=46)v.push({k:x.raiz,texto,persona,esLugar,i,valor:+accion*3+Number(!esLugar)+Number(!persona)+Number(modificador)*2+Number(apodo)*2})
 }
 return v.sort((a,b)=>b.valor-a.valor)
}
// Identificar una designación, incluido el caso de un objeto con apodo. Solo
// reutilizar el vínculo cuando se repite el núcleo. No inferir identidad
// de una mera coincidencia de pronombres.
function alias(xs,temas){
 const i=xs.findIndex(x=>rol.has(x.k))
 if(i<0||xs.some(x=>['no','ni','nunca','quizas','ojala','si','sin'].includes(x.k))||!xs[i+1]||xs[i+1].k==='que'||xs[i+1].k==='a')return
 if(!xs.slice(0,i).some(x=>['le','les','se','lo','la','de','del','por'].includes(x.k)))return
 const j=i+1+Number(det.has(xs[i+1].k))
 const k=xs[j]
 if(!k||k.v||omitir.has(k.k)||k.k.length<3||['asi','porque','para','como'].includes(k.k))return
 let l=j+1
 if(xs[l]?.k==='de'&&xs[l+1]&&!det.has(xs[l+1].k))l+=2
 else if(xs[l]&&!xs[l].v&&!enlaces.has(xs[l].k)&&!['que','cuando','y','porque','pero','o','cada','si','es','ya'].includes(xs[l].k)&&!det.has(xs[l].k))l++
 const texto=xs.slice(j,l).map(x=>x.t).join(' ')
 const objeto=temas.find(x=>x.i>=l)||temas.find(x=>x.i<i&&xs[x.i+1]?.k!=='cosa')
 const autor=temas.find(x=>x.persona&&x.i<i&&x!==objeto)?.texto
 const actor=xs[i].k.endsWith('mos')?autor?autor+' y tú':'ustedes':autor
 if(texto.length<37)return {texto,k:k.raiz,objeto:objeto?.texto,actor}
}
export function narrable73(c,ultimo){
 const {p,hay}=c
 if(p.length<3||orden.has(p[0])||hay('hipotesis formula ejemplo variables plural singular verbo instruccion ecuacion comandos calcula suma reglas sintaxis simulacion definicion concepto crear programa resultado define traducir inventario explica registra guarda memoriza afirmacion deduce comprueba'))return false
 if(hay('como cual cuales donde cuando cuanto quien')&&p.length<5||hay('recuerdas recordame recuerdame acuerdas preguntaste preferencias aprendi entendiste sabes'))return false
 return (p.length>=5&&hay('le les')&&hay('llamamos decimos apodamos bautizamos')&&!hay('no nunca si'))||
  p.length>=5&&esta(p,testigo)||!!ultimo&&(ultimo.persona||ultimo.relato||ultimo.postura)&&
  (p.length>=6||inicios.has(p[0])||c.risa)
}
function leer(q,c,h){
 const xs=relato.leer(q),p=xs.map(x=>x.k)
 const temas=cosas(xs),t=temas[0]
 const aliasActual=alias(xs,temas)
 const partes=q.split(/[.;…!\n]+|,\s+|\s+(?=(?:pero|aunque|entonces|y (?:ya|ahora|al final|resulta|termin[eé]|acab[eé]|hasta|todav[ií]a))\b)/iu).map(corta).filter(x=>x.length>3)
 const contraste=esta(p,giros)&&partes.length>1
 const palabras=new Set(xs.map(x=>x.raiz))
 const ultimo=h.at(-1)
 const prev=h.slice(-9).reverse().filter(v=>v.relato)
 const apodo=prev.find(v=>v.relato.alias&&palabras.has(v.relato.alias.k))?.relato?.alias
 let retorno
 for(const v of prev){
  const t=v.relato.temas.find(b=>palabras.has(b.k)&&!b.persona)
  if(t){
   retorno={t,antes:v.relato,distancia:h.length-h.lastIndexOf(v)}
   break
  }
 }
 const habla=xs.some(x=>hablar.has(x.v))
 const cita=habla&&q.match(/[«“"]([^«»“”"\n]{2,64})[»”"]/u)?.[1]
 const lugarActual=temas.find(t=>t.esLugar&&!t.persona)
 const objeto=temas.find(t=>!t.persona&&!t.esLugar)
 const persona=temas.find(t=>t.persona)
 const hablaDeOtra=persona&&xs.some((x,i)=>hablar.has(x.v)&&i>persona.i&&i<=persona.i+5)
 const habitual=esta(p,dura)&&(!c.hay('nunca siempre')||c.hay('cada casi solemos costumbre diario rutina'))
 const humor=!c.ironia&&(c.risa||c.hay('risas gracioso graciosa comico chistoso chistosa chiste risa oso colmo broma'))
 const primera=c.hay('primera primer')&&c.hay('vez estreno intento viaje concierto salida paso logro')&&!c.hay('no nunca sin ni')
 const giro=esta(p,giros)||c.hay('ahora antes alfin acabe apenas literal remate asi final sorpresa')||c.hay('no ni')&&p.includes('ya')
 const hito={temas,alias:aliasActual,habitual,humor,primera,contraste,habla}
 return {t,objeto,persona,lugarActual,cita,apodo,retorno,hito,hablaDeOtra,partes,ultimo,giro,prev}
}
export function despedidaPersonal73({a,modo,historia},base){
 const {hay}=a
 const descanso=hay('descansar dormir acuesto cama duermo dormire sueño noches descanso dormirnos duermas')
 const amable=hay('gusto placer disfrute rico chido genial padre agradable bonito gracias agradezco agradecida agradecido sirvio ayudo bien')
 const luego=hay('mañana rato pronto despues luego regresar regreso seguimos retomo pendiente volver vuelvo')
 const saludo=amable?(hay('gracias agradezco')?'Gracias a ti por este rato.':'También me dio gusto platicar contigo.'):''
 const fin=descanso?'¡Que descanses!':luego?'¡Seguimos cuando vuelvas!':hay('correr dejo salir salgo ir voy marcho toca debo trabajo entro vuelta')?'¡Que te vaya bien!':base
 return saludo&&(!modo.corto||!historia.length)?saludo+' '+fin:fin
}

// El aprendizaje de una designación es solo para este hilo. Un turno con
// detalles posteriores no debe quedar reducido a un comando para recuperar.
export function consultaApodo73(q,historia){
 const p=normal59(q).split(' ')
 if(!esta(p,rol)&&!p.includes('era')&&!p.includes('es')&&!p.includes('nombre'))return null
 if(p.some(x=>['color','donde','cuando','cuanto','cuantos','costo','por','hizo','edad'].includes(x)))return null
 if(!esta(p,grupo('quien que como cual recuerdas acuerdas')))return null
 const xs=relato.leer(q)
 const opciones=[]
 for(const h of historia.slice(-9).reverse()){
  const a=h.relato?.alias
  if(!a?.objeto)continue
  const buscar=normal59(a.objeto).split(' ').slice(1)
  if(xs.some(t=>t.raiz===a.k||buscar.includes(t.k))&&!opciones.some(b=>b.objeto===a.objeto))opciones.push(a)
 }
 if(!opciones.length)return null
 const a=opciones[0]
 if(opciones.length>1)return '¿Hablas '+del(a.objeto)+' o '+del(opciones[1].objeto)+'?'
 if(p.includes('quien')&&p.some(x=>['puso','apodo','dice','llama','bautizo','bautizaron'].includes(x))){
  if(!a.actor)return 'Sé que le dicen «'+a.texto+'», pero no sé quién eligió el apodo.'
  return 'Mencionaste a '+a.actor+' al contarme lo de «'+a.texto+'».'
 }
 return 'Me contaste que le dicen «'+a.texto+'» '+al(a.objeto)+'.'
}

export function compartir73(x){
 const {q,a,modo,historia:h}=x
 if(modo.sinEco||modo.escucha||/[?¿]/u.test(q)||!narrable73(a,h.at(-1))&&!x.eventoPropio)return null
 const {p,hay}=a
 if(hay('recomiendas consejos aconsejes solucion soluciones breve preguntes repetir aprendas guardes cambiar tema significado metafora metaforicamente significa guardarlo entendiste dices entiende'))return null
 const {objeto:o,persona:g,lugarActual:l,cita,apodo,retorno:v,hito:e,hablaDeOtra,partes,ultimo,giro,prev}=leer(q,a,h)
 const antes=prev[0]?.relato
 const hPrev=antes?.temas[0]
 const pregunta=modo.preguntas&&!ultimo?.r?.includes('?')
 const opciones=[]
 const pistas=h.slice(-6)
 function sumar(texto,fuerza,accion){
  if(!texto||texto.length>180||(!pregunta&&texto.includes('?'))||pistas.some(z=>z.r===texto))return
  const apertura=encabezado(texto)
  const repeticion=pistas.filter(z=>z.relato?.accion===accion||encabezado(z.r)===apertura).length
  const valor=fuerza+.9*continuidadVoz73(q,texto,h)-.72*repeticion
  opciones.push({texto,valor,accion})
 }
 enlazarVivencia73(x,e,antes,sumar)
 const td=o?.texto||l?.texto
 const foco=o||g||l
 const quien=g?.texto
 const risas=e.humor||antes?.humor
 const paso=partes.at(-1)
 const giroBreve=paso&&paso.length<=47&&paso.split(' ').length>=2
 const citable=giroBreve&&!/[«»“”"]/u.test(paso)&&!hay('odio dolor ansiedad acoso miedo muerte triste culpa murio muerto')
 const hoy=hay('hoy ahora esta ahorita ya')
 const eco=h.length&&h.some(v=>v.a?.p?.some(t=>['antes','infancia','años','recuerdo','entonces','acordaba'].includes(t)))
 const reparar=hay('corrijo quise rectifico perdon mentira esperate')&&hay('no en sino dije decir mas mentira esperate')||p[0]==='digo'||p[0]==='perdon'
 // Una aclaración o el retorno a un apodo tiene más peso que el tono.
 if(e.alias){
  const b=e.alias
  const nombre='«'+b.texto+'»'
  if(!hay('porque por')){
   sumar('¿Y de dónde salió '+(b.objeto?'lo de llamar '+nombre+' '+al(b.objeto):'ese nombre, '+nombre)+'?',2.9,'designación')
   sumar('Me dio curiosidad la historia detrás de '+nombre+'.',2.1,'designación')
  }else sumar('Ahora entiendo de dónde viene lo de '+nombre+'.',2.4,'origen')
 }
 if(apodo&&apodo.objeto&&!e.alias){
  sumar('¡'+cap23(apodo.objeto)+'! '+(e.humor||hay('vez nuevo otra')?'Jajaja, ahora sí entiendo lo de «'+apodo.texto+'».':'Ya entendí por qué le dicen «'+apodo.texto+'».'),3,'apodo')
 }
 if(reparar&&h.length&&partes[0]?.length<55){
  const dato=partes.find(z=>!['digo','corrijo','esperate','perdon','mentira','bueno'].includes(normal59(z)))
  if(dato&&dato.length<50)sumar('Ah, «'+dato+'». '+(e.humor?'Jajaja, eso cambia la escena.':'Ya te sigo.'),2.6,'corrección')
 }
 if(cita){
  sumar((risas?'Jajaja, ':'')+(risas?'¿y':'¿Y')+' tú qué contestaste a ese «'+cita+'»?',2.35,'cita')
  sumar('Me imagino el tono de ese «'+cita+'».',1.9,'cita')
 }
 if(v&&(v.distancia>1||hay('regresando volviendo retomando hablando recordando ahora otra vez nuevo'))){
  const enlazar=v.antes.temas.find(t=>t.k!==v.t.k&&!t.persona)
  const vuelve=hay('volviendo retomando regresando volvamos regresemos')
  const recuerdo=v.t.texto
  if(vuelve){
   const destino=quien&&hay('regale di pase entregue mande deje lleve mostre')
   if(destino)sumar('¡Ah, '+recuerdo+'! ¿Qué dijo '+quien+'?',2.8,'retomar')
   sumar('Ah, '+recuerdo+'. Ya me preguntaba en qué había acabado eso.',2.3,'retomar')
  }else if(e.humor||hay('otra nuevo vez justo ahora')){
   if(enlazar)sumar('¡'+cap23(recuerdo)+'! '+(e.humor?'Jajaja, ya':'Ya')+' me acordé de lo '+del(enlazar.texto)+'.',2.25,'reaparición')
   sumar('¡Otra vez '+recuerdo+'! '+(risas?'Jajaja, ya es parte del chiste.':'Eso sí que conecta con lo que me contabas antes.'),1.96,'reaparición')
  }else sumar('Ah, sí, '+recuerdo+'. ¿Qué cambió desde entonces?',1.15,'retomar')
 }
 if(o&&(hay('parece parecen pareciera parecia parecian')||hay('como')&&hay('soy es ver veo vemos esta parecen igual'))&&!hay('siento me dicen si')&&o.i>0){
  sumar('Ahora que dices lo '+del(o.texto)+', ya me lo estoy imaginando.',1.6,'parecido')
  if(!e.humor)sumar('¿Qué fue lo que te hizo pensar en '+o.texto+'?',1.4,'parecido')
 }
 if(citable&&e.contraste&&!hay('aunque porque apenas')&&partes[0].length<44&&partes[0].split(' ').length>=3&&
   hay('termine terminamos acabe acabamos termino acabo resulta resulto todavia apenas siquiera ni')){
  const cierre=paso.replace(/^y /iu,'')
  sumar((e.humor?'Jajaja, de':'De')+' «'+partes[0]+'» a «'+cierre+'». ¡Qué giro!',1.85,'giro')
 }
 if(citable&&e.humor&&h.length&&!cita&&paso.split(' ').length>=4){
  sumar('Jajaja, ese «'+paso+'» fue el remate.',1.55,'remate')
 }
 if(e.humor&&p.length>4){
  if(o&&g)sumar('Jajaja, me imagino a '+quien+' con '+o.texto+'.',1.6,'escena')
  if(td)sumar('Jajaja, me dio risa nada más imaginarme lo '+del(td)+'.',1.34,'imagen')
  if(!giroBreve&&antes&&!td)sumar('Jajaja, con todo lo que me acabas de contar, ¡vaya remate!',.82,'remate')
 }
 if((hay('porque explico razon')||p[0]==='es'&&p[1]==='que')&&antes&&p.length>=3){
  if(antes.alias)sumar('¡De ahí viene lo de «'+antes.alias.texto+'»!',2.7,'origen')
  else if(hPrev&&(p[0]==='porque'||p[0]==='es'&&p[1]==='que'))sumar('Ah, con razón lo '+del(hPrev.texto)+'.',1.4,'causa')
 }
 if(o&&l&&o.i<l.i&&hay('aparecio aparecieron desperte encontre dejaron pusieron amaneci halle quedo')&&!hay('porque explico')){
  sumar('¿Y cómo llegó '+o.texto+' hasta ahí?',1.55,'sorpresa')
 }
 if(o&&!e.primera&&hay('nueva nuevo nuevos nuevas empece empiezo comenzamos estrenamos comence ritual tradicion')){
  sumar('¿Cómo empezó lo '+del(o.texto)+'?',1.5,'origen')
 }
 if(e.habitual&&!hay('no nunca antes tiempo')){
  if(g)sumar('¿Desde cuándo tienen esa costumbre tú y '+g.texto+'?',1.22,'frecuencia')
  if(antes&&p.includes('cada')&&!hay('quien solo sola'))sumar('Qué bonito tener ese rato reservado para ustedes.',1.22,'costumbre')
  if(antes&&!hay('ya siempre diario nunca desde'))sumar('¿Y desde cuándo lo hacen así?',1.02,'frecuencia')
 }
 if(eco&&hoy&&hay('pero aunque ya ahora seguimos sigo todavia aun')&&hay('cambio diferente distinto antes extraño prisa lejos')){
  sumar('Sí que han cambiado las cosas desde entonces. ¿Qué extrañas de aquella época?',1.25,'recuerdo')
 }
 if(hay('nunca nadie ni nada siquiera')&&hay('ya esperaba siquiera daba todavia')&&citable&&!e.humor&&prev.length){
  sumar('Y eso de «'+paso+'» lo dice todo.',1.15,'detalle')
 }
 if(hay('casualidad coincidencia')&&antes&&hPrev){
  sumar('¡Qué tino! Justo cuando me estabas contando lo '+del(hPrev.texto)+'.',1.3,'coincidencia')
 }
 if(antes&&giro&&citable&&hay('encima final remate total resulta')){
  sumar('No me esperaba ese «'+paso+'».',.87,'giro')
 }
 if(e.primera&&pregunta){
  sumar('¿Y qué tal te fue esa primera vez?',1.05,'estreno')
 }
 if(o&&hablaDeOtra){
  sumar('¿Cómo te cayó lo que dijo '+quien+'?',.93,'cita')
 }
 if(hay('encanta disfruto gusta fascina prefiero adoro bonito bonita precioso divertida divertido genial')&&!hay('no nunca pero aun consejos porque')){
  if(td)sumar('¿Qué es lo que más te gusta '+del(td)+'?',1.2,'gusto')
  if(citable&&hay('mejor bonito bonita disfruto gusta fascina encanta')&&partes.length>1)
   sumar('Qué bonito que te hayas quedado con ese detalle.',1.04,'gusto')
 }
 if(g&&h.length&&!h.some(y=>y.relato?.temas?.some(t=>t.k===g.k))&&hablaDeOtra&&e.humor)
  sumar('Jajaja, ¿y tú qué le respondiste '+al(quien)+'?',1.35,'diálogo')
 if(foco&&!e.humor&&pregunta&&!e.habitual&&!hablaDeOtra&&!e.contraste&&!prev.length){
  if(o&&hay('note vi mire fije encontre conoci observe apunte')&&!hay('gusto quiero tengo no ayer nombre llamo llama')){
   sumar('¿Y qué te llamó la atención '+del(o.texto)+'?',.48,'interés')
  }
  if(g&&!hay('parezco pareces parece era como mañana iremos proximo pronto voy'))sumar('¿Cómo fue eso con '+g.texto+'?',.66,'persona')
 }
 if(antes&&giro&&p.length>=5&&hay('final encima total resulto resulta')&&e.contraste){
  sumar('Eso sí que no lo veía venir.',.91,'sorpresa')
 }
 // Progresión de la anécdota. Recuperar el objeto de una acción solo
 // cuando la referencia concuerda y no hay dos antecedentes empatados.
 const anterior=antes?.temas.filter(t=>!t.persona&&!t.esLugar)??[]
 const pronombre=p.slice(0,4).find(t=>['lo','la','los','las'].includes(t))
 if(pronombre&&anterior.length===1&&p.indexOf(pronombre)<p.length-1&&
   anterior[0].texto.split(' ')[0]===(pronombre==='lo'?'el':pronombre)&&
   !o&&!e.humor&&!hay('que mejor pero si')){
  const nombre=anterior[0].texto
  if(hay('guarde cuide recogi deje escondi aparte conserve quede llevo lleve traje'))
   sumar('¿Y al final qué pasó con '+nombre+'?',1.48,'resolución')
  if(hay('regale di pase mande mostre entregue devolvi lleve')&&quien)
   sumar('¿Qué dijo '+quien+' al ver '+nombre+'?',1.95,'entrega')
 }
 if(hay('aparecio aparecieron resulto resulta final')&&antes&&hPrev&&hay('era eran pertenecia dueño dueña')&&p.includes('de')&&quien&&p[p.indexOf('de')+1]&&g.i===p.indexOf('de')+1&&p.includes('era')){
  sumar('¡Ah, era '+del(quien)+'! ¿Cómo se enteraron?',1.81,'dueño')
 }
 if(hay('apodo nombre bautizar llamar llamaria pondria pondrias llamaran pusieron dicen')&&citable&&risas&&!e.alias)
  sumar('Jajaja, ya me lo imagino con ese apodo.',1.44,'chiste')
 if(hay('salgo entro toca pasare ire iremos empiezo tengo voy vamos')&&hay('mañana proximo proxima pronto despues rato semana')&&
   !hay('no falta tiempo nervios tarde preocupacion')&&l)
  sumar('¿Y qué plan traes para cuando llegues?',1.14,'futuro')
 if(hay('recordo acorde acordar recuerdo penso pensar trae recuerda')&&quien&&hay('pensar acordar recordar trae recuerda acorde recordo'))
  sumar('¿Qué te hizo acordarte '+del(quien)+'?',1.72,'evocación')
 if(hay('ahora hoy')&&hay('antes solia')&&h.length&&!e.humor)
  sumar('¿Qué te gusta más de cómo es ahora?',1.32,'cambio')
 if(hay('esperando espero')&&quien&&hay('estoy ando sala rato aca llevo aqui')){
  sumar('¿Qué planes tienen tú y '+quien+'?',1.56,'plan')
 }
 if(!prev.length&&foco&&!e.contraste&&citable&&hay('anoche hoy vengo voy acabo ayer estoy venia hay')){
  sumar('Cuéntame más de lo '+del(foco.texto)+'.',.49,'interés')
 }
 const elegida=opciones.sort((a,b)=>b.valor-a.valor)[0]
 return {escena:{...e,accion:elegida?.accion},elegida}
}
