import {responsabilidades62} from './encargo62.mjs'
import {relato56,ensayo56} from './relato56.mjs'
import {ayuda56,norm} from './lengua56.mjs'
import {ayuda55} from './perspectiva55.mjs'
import {planes53,admisible53} from './planes53.mjs'
import {puedeSerAgenda60} from './planes60.mjs'
import {escena53,ensayo55} from './escena53.mjs'
import {taller52,validarTaller52} from './taller52.mjs'
import {vacio52,validarEspejo52,anticipar52,contrastar52,observar52,pronostico52,ensayoEspejo52} from './espejo52.mjs'
import {habilitado37} from './investigacion37.mjs'
import {sinRegistro45} from './habla45.mjs'
import {registro37} from './registro37.mjs'
import {clave24,estado24} from './lengua24.mjs'
import {bajo23} from './intencion23.mjs'

export const ayuda52=[
 'FRANKY 70 · Aprender reglas y revisar una interpretación',
 'Dime «Para cruzar el río necesito reparar el puente» y luego «Cambia lo primero por alquilar una barca». /plan52 muestra el plan de este chat.',
 '«Sí, me entendiste» o «No, me entendiste mal» evalúa la última interpretación pendiente. /espejo muestra el pronóstico antes y después de tu valoración.',
 '«¿Qué sabes de ti?» · /conciencia · /loto espejo52 · /espejo prueba compara un acierto y un fallo. /espejo borrar reinicia las estadísticas de contraste.',
 '«Encuentra la regla de [[[],2],[[0],5],[[1],8],[[-2],-1],[[2,3],32],[[3,-1],26],[[-1,0,2],17],[[1,2,3],56]]»',
 '/inventar52 PARES · /medir52 [lista,resultado] para dar una pista de ajuste. /validar52 PARES con controles inéditos separados.',
 '/formulas52 · /aplicar52 R1 [4,1,-2] · /inventar52 borrar descarta la búsqueda en curso. /ensayo52 es una prueba aislada.'
].join('\n')
const normal=q=>q.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[¿?¡!,.:;]/gu,' ').trim().replace(/\s+/g,' ')
const escucha=/\b(?:no analices|solo escucha(?:me)?|solo quiero (?:compania|que me escuches)|sin consejos|no me des consejos|dejame (?:hablar|terminar)|esto es privado)\b/
const limpiar=/^(?:\/nuevo|\/reiniciar-temas confirmar|\/pausa|pausa el aprendizaje|\/loto (?:abrir|cerrar|pausa)|(?:abre|abramos|cierra|cerremos) el loto|\/contexto45 borrar|\/revision46 borrar)$/
const instruccion=/^\/(?:inventar52|validar52|medir52|aplicar52|formulas52)(?:\s|$)/i
const revisar=/^(?:\/espejo|\/loto espejo52|\/conciencia|que sabes (?:de ti|sobre ti)(?: mismo)?|como sabes (?:si|que) me (?:entiendes|entendiste)|como (?:te )?(?:eval[uú]as|compruebas tus errores)|(?:eres|ya eres) (?:consciente|conciente)(?: de ti mismo)?|tienes (?:auto)?con(?:s)?ciencia(?: subjetiva)?|que puedes comprobar de ti|que (?:cambio|ha cambiado) en tu confianza)$/
const afirmacion=/^(?:(?:si|exacto|correcto) )?(?:me (?:entendiste|has entendido)(?: bien| perfectamente)?|entendiste bien|eso (?:es|era) lo que quise decir|ese es el orden correcto)$/
const rechazo=/^(?:no )?(?:me (?:entendiste|has entendido) mal|entendiste mal|ese orden es incorrecto|no era eso lo que quise decir)$|^no (?:me )?(?:entendiste|has entendido)(?: bien)?$/
const nuevoAjuste=/^(?:deduce|aprende|busca|encuentra|inventa|descubre) (?:la|una|el|un) (?:regla|algoritmo|f[oó]rmula|recurrencia)(?: (?:para|de|con|a partir de)(?: estos ejemplos)?)?\s*[: ]\s*(\[.*\])\s*[.!]?$/iu
// El sujeto omitido de una orden personal no es el último personaje del relato.
// Solo cedemos el turno. Los módulos 23/24/28 siguen siendo los únicos que
// deciden si se aprende algo, si es provisional y qué se guarda o se retira.
function asociacionPersonal57(n,s,p){
 const h=s.sesion24
 if(/^(?:cuando|cada vez que|siempre que) .{1,64} suelo /u.test(n))return true
 if(/^(?:guarda|conserva|recuerda|olvida|borra|elimina) (?:mis asociaciones|las asociaciones|lo aprendido aqui|lo aprendido en (?:este hilo|esta charla)|esto para (?:despues|otra vez)|lo que (?:me (?:sirve|ayuda)|aprendiste de mi))$/.test(n))return true
 if(/^(?:que (?:guardaste|tienes guardado|has guardado|te pedi que guardaras|expresiones aprendiste|recuerdas entre sesiones)|(?:ver |muestra |dime )?(?:mis |las )?asociaciones(?: aprendidas)?)$/.test(n)||
    /^que (?:aprendiste|has aprendido|sabes|recuerdas) (?:de|sobre|en) (?:mi|esta charla|esta conversacion|mis expresiones|mis preferencias|mis habitos)$/.test(n))return true
 if(/^(?:recuerda que|guarda que|memoriza|aprende que|cuando (?:te )?diga|si te digo|no guardes|no aprendas|llamame|me llamo) /.test(n))return true
 if(/^(?:deshaz|revierte|anula) (?:la |mi |el )?(?:ultima |ultimo )?(?:correccion|definicion|cambio de significado)$/.test(n))return true
 const olvido=n.match(/^(?:olvida|borra|elimina) (.+)$/)
 if(olvido){
  if(/^(?:de (?:tu )?memoria|lo de|la (?:palabra|expresion|respuesta|asociacion)|el (?:habito|significado|dato)|mi (?:nombre|apodo))\b/.test(olvido[1]))return true
  if(/^(?:este tema|(?:esta|la) historia|(?:mi|el|nuestro) plan)$/.test(olvido[1]))return false
  const k=clave24(olvido[1])
  return [h?.datos,p.asociaciones24,s.hilo23?.hechos,p.dialogo23].some(xs=>xs?.some(d=>d.k===k||clave24(d.tema||d.titulo||'')===k))
 }
 if(/^(?:y |dime |ahora |entonces |recuerdas )*(?:que (?:me (?:suele |solia |podria )?(?:sirve|servir|ayuda|funciona|ayudaba|ayudo|sirvio|gusta|encanta|aconsejas|recomiendas)|suelo hacer|prefiero|significa|quiere decir|entiendes por)|como (?:me llamo|defini|(?:le |lo |la )?(?:digo|decimos|llamo|llamamos)))\b/.test(n))return true
 const correccion=n.match(/^(?:(?:no|rectifico|en realidad|correccion|mejor dicho|me equivoque|corrijo) )+(.{1,55}?) (?:es|era|representa|significa) /)
 if(correccion&&[h?.datos,p.asociaciones24].some(xs=>xs?.some(d=>d.tipo==='voz'&&d.k===clave24(correccion[1]))))return true
 if(/^(?:para mi |en (?:mi |nuestra )?(?:casa|equipo|grupo|familia|taller|proyecto) |cuando (?:te )?(?:digo|dije) |con ).{1,55}? (?:significa|es|quiere decir|quiero decir|me refiero a|se refiere a) /.test(n)||
    /^(?:quise decir|queria decir|me referia a|significa|es mas bien|me gusta|me encanta|me apasiona|me fascina) /.test(n))return true
 if(/^(?:cuando|si|siempre que|cada vez que) (?:me |estoy |tengo |ando |siento |necesito )/.test(n)||
    /\bme (?:ayuda|funciona|sirve|relaja|calma|hace bien) .*(?:cuando|si) /.test(n)||
    /^(?:ya )?no me (?:ayuda|funciona|sirve|gusta) /.test(n))return true
 if(h?.asunto&&/^(?:no |perdon |ahora |ultimamente |en realidad |ya )+(?:mejor |prefiero |me (?:ayuda|sirve) )/.test(n))return true
 if(h?.animo&&/ (?:se me paso|me (?:ayudo|sirvio|calmo|desbloqueo|senti mejor))$/.test(n))return true
 if(h?.fuente&&/^(?:como (?:lo )?(?:sabes|supiste)|en que te basas|de donde lo sacaste|por que lo dices|no era eso)$/.test(n))return true
 // Una palabra propia como «congelado» puede designar un estado conocido.
 // «Estoy en la plaza» o «tengo tres libros» siguen siendo datos del relato.
 const m=n.match(/^(?:yo |ayer |hoy |ahora |otra vez |anoche |de nuevo )*(me siento|me senti|estoy|estaba|ando|andaba|tengo|tenia|me pongo|estuve|me encuentro|siento) (.+)$/)
 if(!m)return false
 const dato=m[2].replace(/^(?:muy |un poco |algo |con )/,'').replace(/ (?:desde|porque|por|otra vez|hoy|de nuevo)\b.*/,'')
 const k=estado24(dato)
 if(/^(?:estres|bloqueo|agobio|cansancio|tristeza|nervios|alegria|enojo|aburrimiento|preocupacion|frustracion|miedo|duda)$/.test(k))return true
 const voz=clave24(dato),voces=/^(?:tengo|tenia)$/.test(m[1])?[]:[voz,'estar '+voz,'sentirme '+voz]
 return [h?.datos,p.asociaciones24].some(xs=>xs?.some(d=>d.tipo==='habito'?d.k===k:d.tipo==='voz'&&voces.includes(d.k)))
}
export function cargar52(p,legado){
 if(legado&&p.contraste52===undefined)p.contraste52=vacio52()
 validarEspejo52(p.contraste52)
 validarTaller52(p)
}
// Un motivo expresado se distingue de una inferencia. Las relaciones del
// relato se leen en su fuente. Solo se completan aquí las que dependen de
// una reacción del diálogo y de un pronombre en el turno siguiente.
function motivos57(q,f,escena){
 const anterior=f.referencia
 delete f.referencia
 const k=norm(q),raw=q.trim().replace(/[.!]+$/u,'')
 if(/^(?:olvida|borra|elimina|cambiemos de tema|otra cosa)\b/.test(k)){delete f.motivos;return null}
 if(/^(?:por que |que se )/.test(k)){
  const pregunta=k.match(/^por que (.+)$/u)
  if(pregunta){
   const hallados=(f.motivos??[]).filter(x=>x.pregunta===pregunta[1])
   if(hallados.length===1)return 'Me contaste que fue porque '+hallados[0].motivo+'.'
   if(hallados.length>1)return 'Me diste más de un motivo. ¿A qué ocasión te refieres?'
  }
  const objeto=k.match(/^que se (\p{L}+) en (.+)$/u)
  if(objeto){
   const lista=escena.sucesos().filter(e=>norm(e.actor)===objeto[2]&&e.motivo&&norm(e.motivo).startsWith('se '+objeto[1]+' '))
   if(lista.length===1)return 'Según tu relato, '+lista[0].motivo+'.'
  }
  return null
 }
 if(/[?¿]/.test(q)||/\b(?:si|quizas|tal vez|a lo mejor|no|creo|supongo|pienso|imagino|parece|por ejemplo|puede que|segun|probablemente)\b/.test(k))return null
 const tema=raw.match(/^(?:me da (?:pena|tristeza|miedo|gusto)|me preocupa|me alegra|me entristece) que (?:hayan?|hubieran?) (\p{L}+) ((?:el|la|los|las) [\p{L}-]+)(?: (?:del?|en) [\p{L} ]+)?$/iu)
 if(tema){f.referencia={raiz:norm(tema[1]).replace(/(?:ado|ido)$/,''),obj:norm(tema[2])};return null}
 const causa=raw.match(/^([^.!?]{3,90}) porque ([^.!?]{3,160})$/iu)
 if(!causa)return null
 let izquierda=norm(causa[1]),sujeto=''
 if(/^(?:yo )?(?:estoy|estaba|me senti|me siento|estuve|me puse) \p{L}+$/u.test(izquierda))sujeto=izquierda.replace(/^yo /,'')
 const verbo=izquierda.match(/^(?:lo|la|los|las) (\p{L}+)$/u)?.[1]
 if(anterior&&anterior.raiz.length>=3&&verbo?.startsWith(anterior.raiz))sujeto=verbo+' '+anterior.obj
 if(sujeto)f.motivos=[...(f.motivos??[]),{pregunta:sujeto,motivo:causa[2]}].slice(-12)
 return null
}
export function puente52(pulso,expuesta){
 const plan=planes53(),escena=relato56(),taller=taller52(expuesta),f={}
 function borrar(){delete f.motivos;delete f.referencia;plan.borrar();escena.borrar();taller.borrar();delete f.plan;delete f.regla}
 function informe(p){
  const estado=pulso.leer?.()
  const datos=estado?.n?'He registrado '+estado.n+' eventos de revisión. Esta cuenta incluye incidencias y no equivale a aciertos.\n':''
  return responsabilidades62+'\n'+datos+observar52(p.contraste52,f,plan.estado(),taller.estado())
 }
 function valorar(p,grupo,ok){
  const antes=f[grupo]
  if(!antes)return null
  const d=contrastar52(p.contraste52,antes,ok)
  const despues=anticipar52(d,grupo)
  p.contraste52=d
  delete f[grupo]
  return (ok?'Acierto registrado.':'Revisión registrada.')+' Previsión de acierto de '+(100*antes.valor).toFixed(1).replace('.',',')+' % a '+(100*despues.valor).toFixed(1).replace('.',',')+' % para el próximo caso de este tipo.'
 }
 function buscar(q,p,expuestas=[]){
  const validar=/^\/validar52(?:\s|$)/i.test(q)
  if(validar&&f.regla?.confirmar){
   try{
    const xs=JSON.parse(q.slice(10).trim())
    if(Array.isArray(xs)&&xs.length<9)return 'Mi última evidencia aconseja cautela. Comprueba esta hipótesis con al menos 9 controles inéditos.'
   }catch{/* El taller explica el formato. */}
  }
  if(expuestas.length){
   const reg=registro37(p.reserva37)
   reg.anotar(expuestas)
   p.reserva37=reg.exportar()
  }
  const r=taller.turno(q,p)
  if(!r)return null
  const a=r.accion
  let t=r.texto
  if(a==='propuesta'){
   f.regla=anticipar52(p.contraste52,'regla')
   t+='\n'+pronostico52(f.regla)
   if(f.regla.confirmar)t=t.replace('6 a 32 pares','9 a 32 pares')
  }else if(a==='duda'||a==='descartar'||taller.estado().estado!=='propuesta'&&!validar)delete f.regla
  if(a==='aprobada'||a==='refutada'){
   const v=valorar(p,'regla',a==='aprobada')
   if(v)t+='\n'+v
  }
  // El pulso inicia una sola confirmación para regla, huellas, previsión y diario.
  if(r.cambio||expuestas.length||a==='aprobada'||a==='refutada'||a==='propuesta')
   pulso.paso('catalogo',a==='refutada'?'fallo':a==='duda'||a==='descartar'?'duda':'verificada')
  return t
 }
 function turno(q,p,s,loto,guardar){
  const n=normal(q)
  if(q==='/ayuda56')return ayuda56
  if(q==='/ensayo56')return ensayo56()
  if(q==='/ayuda55')return ayuda55
  if(q==='/ensayo55')return ensayo55()
  if(q==='/ensayo53')return ensayo53()
  if(q==='/ayuda53')return ayuda53
  if(q==='/ayuda52')return ayuda52
  if(limpiar.test(n)||escucha.test(n)||p.topics.paused||/^(?:otra cosa|cambiemos de tema|hablemos de otra cosa|olvida este tema)$/.test(n))borrar()
  const silencio=!!(s.hilo23?.escucha||s.sesion24?.escucha||loto.pausado()||!habilitado37(p))
  const orden=instruccion.test(q)||/^\/(?:tiempos|analizar|verbo|n[uú]mero|plan52|plan53|escena|perspectivas|ensayo53|conciencia|espejo|loto espejo52|ensayo52)(?:\s|$)/i.test(q)
  if(silencio||escucha.test(n)||!q.startsWith('/')&&sinRegistro45(q)){
   delete f.plan
   return orden?'La revisión está en pausa.':null
  }
  if(q==='/ensayo52')return ensayo52()
  if(/^(?:\/espejo prueba|que cambiaria si (?:te equivocaras|fallaras|acertaras)|como cambiaria tu confianza si (?:te equivocaras|fallaras|acertaras))$/.test(n))return ensayoEspejo52(p.contraste52)
  if(q==='/espejo borrar'){
   p.contraste52=vacio52();borrar();guardar()
   return 'Reinicié las valoraciones, los pronósticos de acierto y las propuestas temporales. Conservé tus fórmulas verificadas y el diario.'
  }
  if(revisar.test(n)||/[¿?]/u.test(q)&&/^(?:si |no )?me (?:has )?entendiste(?: bien| mal)?$/.test(n))return informe(p)
  if(q==='/metacognicion')return null
  if(!loto.abierto()&&!/[¿?]/u.test(q)&&(afirmacion.test(n)||rechazo.test(n))&&f.plan){
   const ok=!rechazo.test(n)
   const v=valorar(p,'plan',ok)
   pulso.paso('dialogo',ok?'verificada':'correccion')
   if(!ok)plan.borrar()
   return v+(ok?'':' Retiré la interpretación. Dime qué va primero y qué debe venir después.')
  }
  if(q!=='/plan52'&&q!=='/plan53')delete f.plan
  if(instruccion.test(q))return buscar(q,p)
  if(loto.abierto()||limpiar.test(n))return null
  const m=q.match(nuevoAjuste)
  if(m)return buscar('/inventar52 '+m[1],p)
  if(q.startsWith('/')&&!/^\/(?:tiempos|analizar|verbo|n[uú]mero|plan5[23]|escena|perspectivas)(?: |$)/i.test(q))return null
  if(/^(?:olvida (?:esta|la) historia|\/escena borrar|olvida este tema)$/.test(n)){delete f.motivos;delete f.referencia}
  if(!q.startsWith('/')&&admisible53(q)){
   const motivo=motivos57(q,f,escena)
   if(motivo)return motivo
  }
  const tema=plan.temaOlvido?.(q)
  if(tema&&[s.sesion24?.datos,p.asociaciones24,s.hilo23?.hechos,p.dialogo23].some(xs=>xs?.some(d=>clave24(d.tema||d.titulo||'')===clave24(tema))))
   return 'Ese nombre aparece en tu plan y en tu memoria. ¿Quieres decir «olvida mi plan» u «olvida la palabra '+tema+'»?'
  if(!tema&&!q.startsWith('/')&&asociacionPersonal57(bajo23(q),s,p))return null
  // El seguimiento de una lista tiene prioridad sobre una lectura aislada de sus verbos.
  const activo=plan.estado()
  const contextoPlan=!q.startsWith('/')&&(activo.pasos||activo.objetivo||activo.obstaculo||puedeSerAgenda60(n)||
    /\b(?:primero|antes de|despues de|estoy intentando|me frena|tengo previsto|encargos|tengo que|quiero|toca|pendientes|recados|en ese orden|mi plan|mi lista|me propuse|luego|y despues|al final voy|voy a .+ y )\b/.test(n))
  const hechoPasado=escena.estado().acciones&&/^(?:yo )?(?:vendí|entregué|compré|regalé|usé|perdí|gasté|recibí|comí) (?:\d+|[\p{L}]+) (?:antes|después) de /iu.test(q)
  const propuesta=contextoPlan&&!hechoPasado?plan.turno(q):null
  const historia=propuesta?null:escena.turno(q)
  const r=propuesta||historia||(!contextoPlan&&plan.turno(q))
  if(!r)return null
  if(r.evento&&(!historia||r.evento!=='verificada'))pulso.paso('dialogo',r.evento)
  let texto=r.texto
  if(!historia&&['verificada','correccion'].includes(r.evento)){
   f.plan=anticipar52(p.contraste52,'plan')
   if(f.plan.confirmar&&!texto.includes('?'))texto+='\n¿He entendido bien esta vez?'
  }
  return s.hilo23?.preguntas===false||s.sesion24?.preguntas===false?texto.replace(/ *¿[^?]*\?/gu,'').trim():texto
 }
 function ocupado(){
  const a=plan.estado()
  return !!(a.pasos||a.objetivo||a.obstaculo||escena.estado().objetos||escena.estado().acciones||f.plan||f.regla||taller.estado().pares)
 }
 return {turno,borrar,informe,buscar,ocupado,sucesos:()=>escena.sucesos(),cantidadActual:s=>escena.cantidadActual(s),cerrarBusqueda(){taller.borrar();delete f.regla}}
}
export function ensayo52(){
 const puente=puente52({paso(){}}),p={topics:{},contraste52:vacio52()},loto={pausado:()=>false,abierto:()=>false}
 const frases=['Para cruzar el río necesito reparar el puente','Cambia lo primero por alquilar una barca','Sí, me entendiste','/espejo',
  '/inventar52 [[[],2],[[0],5],[[1],8],[[-2],-1],[[2,3],32],[[3,-1],26],[[-1,0,2],17],[[1,2,3],56]]',
  '/medir52 [[0,0],11]','/validar52 [[[4],17],[[-3],-4],[[5,0],41],[[-7,4],-19],[[-1,2,0],23],[[2,-2,1,0],77]]','/aplicar52 R1 [4,1,-2]']
 return ['Ensayo aislado de FRANKY 70. Este ejemplo no cambia tu perfil.',...frases.map(q=>'X · '+q+'\nFRANKY · '+puente.turno(q,p,{},loto,()=>{}))].join('\n')
}
export const ayuda53=[
 'FRANKY 70 · Planes e historias en este chat',
 'Dime los pasos como los dirías normalmente. Puedo seguir hasta ocho, recordar los requisitos y pedirte precisión cuando algo sea ambiguo.',
 'Prueba «Primero voy a cortar la tela, luego a coser y al final a planchar». Después «Ya corté la tela. ¿Qué sigue?»',
 'También puedo seguir objetos y lugares. Prueba «El reloj está en la bolsa». Luego «La bolsa está en la cocina». Pregunta «¿Dónde está el reloj?»',
 '/plan53 · /plan53 borrar · /escena · /escena borrar · /nuevo para soltar los dos hilos. /ensayo53 usa ejemplos aislados.',
 'Estos datos se quedan en esta sesión. /espejo sigue midiendo tus valoraciones de planes y las pruebas de reglas. /ayuda52 muestra esas órdenes.'
].join('\n')
function ensayo53(){
 const plan=planes53(),relato=escena53()
 const muestra=(motor,qs)=>qs.map(q=>'X · '+q+'\nFRANKY · '+(motor.turno(q)?.texto||'Me falta contexto.'))
 return ['FRANKY 70 · Ejemplos temporales sin cambios de perfil',
 ...muestra(plan,['Primero voy a cortar la tela, luego a coser y al final a planchar','Ya corté la tela. ¿Qué sigue?','Cambia planchar por doblar la camisa','¿Qué me queda por hacer?']),
 ...muestra(relato,['Mar tiene la brújula','Mar se la presta a Saúl','¿Quién la tiene?','¿Quién la tenía antes?'])].join('\n\n')
}
