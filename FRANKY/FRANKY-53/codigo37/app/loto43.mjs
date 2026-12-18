import {revisarTabla50} from './vida50.mjs'
import {revisor46} from './revisor46.mjs'
import {aprender45,compararCriterios45,balance45,politicas45} from './criterio45.mjs'
// Loto es una práctica de atención y revisión. Todo el contenido de esta
// conversación queda en la instancia del chat, separado del archivo de perfil.
import {glosario44,traducir44} from './expresiones44.mjs'
import {presencia44} from './presencia44.mjs'
import {mostrarAutoexamen44} from './autoexamen44.mjs'
import {nueva44,registrar44,resumen44,datos44,detalle44,plan44,ensayo44,ayuda44} from './rondas44.mjs'
import {normal36} from './criterio36.mjs'
import {espejo43} from './espejo43.mjs'
import {ritmo37} from './ritmo40.mjs'
import {habilitado37} from './investigacion37.mjs'
import {balanceDesapego43,suspendido43} from './desapego43.mjs'
import {nuevaTabla43,describir43,registrar43,datos43,frase43} from './observacion43.mjs'

export const ayuda43=[
 'FRANKY 53 · Loto de Buda 🪷',
 'Escribe «abre el loto» o /loto abrir. Puedes añadir una intención, por ejemplo «abrir espacio antes de decidir».',
 'Usa frases como «mi intención es entender», «observé que…», «siento…», «me dan ganas de…», «supongo que…» y «otra posibilidad es que…».',
 'Prueba «¿qué estás suponiendo?», «¿qué cambiaría tu opinión?» y «soltemos esa idea».',
 '/loto · Revisar el foco y la evidencia. /loto pausa · Detener la práctica. /loto volver · Retomarla.',
 '/loto soltar · Dejar la interpretación. /loto cerrar · Descartar la práctica de esta sesión.',
 '/loto espejo · Observar mi Flow y poner a prueba la diferencia entre la intensidad global y la atención a una tarea.',
 '/loto comparar s flow caché · Indica la unidad y de 2 a 5 factores. Usa /loto dato 00 100 o «sin flow y sin caché tardó 100 s».',
 '/loto datos · Ver el registro. /loto retirar 1 · Excluir una lectura mal anotada. /ensayo43 · Simular el ejercicio.',
 '/contrastar43 P1 [MATRIZ,entero] · Poner a prueba un instrumento aprendido. /revisar43 P1 · Consultar su estado. /ayuda41 explica la recuperación.',
 'En terminal también puedes usar --loto, --ayuda43 y --ensayo43. La práctica no da puntos.'
].join('\n')
const vacio=()=>({intencion:'',impulso:'',sensacion:'',observaciones:[],hipotesis:'',alternativa:'',rondas:null,tabla:null,pausa:false})
const titulo='🪷 Loto de Buda'
const verDato=e=>!e?'':e.estado==='verificada'?'Última comprobación · '+e.prueba+' El cálculo por sí solo no establece la causa.':
 e.estado==='conflicto'?'Hay datos incompatibles. Suspendo esa conclusión.':'Faltan datos para comprobar la última operación.'
const formato=(r)=>[
 r.intencion&&'Intención · '+r.intencion,
 ...r.observaciones.map(x=>'Lo que observaste · '+x),
 r.sensacion&&'Lo que sientes · '+r.sensacion,
 r.impulso&&'Impulso · '+r.impulso,
 r.hipotesis&&((r.tabla||r.rondas)?'Suposición de partida · ':'Interpretación pendiente · ')+r.hipotesis,
 r.alternativa&&'Otra posibilidad · '+r.alternativa,
 r.rondas&&resumen44(r.rondas),
 r.tabla&&describir43(r.tabla)
].filter(Boolean)
function paso(r){
 if(r.tabla||r.rondas)return ''
 if(r.hipotesis&&r.alternativa&&!r.observaciones.length)return 'Puedo mantener ambas ideas en duda. ¿Qué observación concreta dio origen a la primera?'
 if(!r.observaciones.length)return 'Vuelve al momento concreto. ¿Qué viste u oíste directamente?'
 if(!r.hipotesis)return 'Puedes dejarlo ahí o nombrar lo que estás infiriendo con «supongo que…».'
 if(!r.alternativa)return '¿Qué otra explicación encajaría con la misma observación?'
 return 'Antes de actuar, busca algo que esperarías ver con «'+r.hipotesis+'» y que sería distinto con «'+r.alternativa+'». Si ambas predicen lo mismo, mantén abierta la duda.'
}
function reflejo(p,ahora){
 const d=p.flujo35,flujo=d?ritmo37(d,ahora):null
 const t=p.instrumentos41?.propios?.find(suspendido43)
 const alertas=p.criterio39?.alertas?.length||0
 return [flujo&&('Flow · '+(flujo.refuerzo?'combinación permanente y refuerzo alto':'combinación permanente')+' · '+(flujo.intensidad*100).toFixed(1)+' % de intensidad. La racha cambia mi exploración y no cuenta como evidencia.'),
  balanceDesapego43(p),t&&'Antes de reutilizar '+t.id+' debo resolver su discrepancia. Consulta /revisar43 '+t.id+'.',
  alertas?'Tengo '+alertas+' fórmulas de lotes que debo volver a contrastar antes de usarlas como atajo.':''
 ].filter(Boolean)
}
const abrir=/^(?:abre|abramos|abrir|activa|inicia)(?: (?:el|mi|tu))? lot{1,2}o(?: de (?:buda|buddha))?$/
const preguntar=/^(?:que (?:estas suponiendo|das por hecho|estamos suponiendo|supones|sabemos|sabes con certeza|cambiaria tu (?:opinion|respuesta)|te haria cambiar de (?:opinion|idea)|evidencia tienes|observas|estamos pasando por alto|te haria dudar)|en que (?:te estas enfocando|estas enfocado)|revisa (?:tu|esa) interpretacion)$/
const presion=/^(?:dame la razon|solo di que si|confia en mi|porque (?:yo )?lo digo yo|quiero que (?:me des la razon|digas que si|sea .+)|estoy segur[oa](?: de)?(?: que .+)?|seguro (?:que |fue ).+|no lo cuestiones|hazlo sin pensar)$/
const entradas=[
 ['intencion',/^(?:mi intenci[oó]n es|mi objetivo es|quiero)\s+(.+)$/iu],
 ['impulso',/^(?:mi impulso es|me dan ganas de|tengo ganas de)\s+(.+)$/iu],
 ['hipotesis',/^(?:siento que|supongo(?: que)?|pienso que|creo que|interpreto que|me parece que|mi hip[oó]tesis es(?: que)?)\s+(.+)$/iu],
 ['alternativa',/^(?:otra (?:posibilidad|explicaci[oó]n) es(?: que)?|tambi[eé]n podr[ií]a ser(?: que)?|quiz[aá]s?|tal vez)\s+(.+)$/iu],
 ['sensacion',/^(?:(?:me )?siento|noto en mi cuerpo)\s+(.+)$/iu],
 ['observacion',/^(?:observ[eé]|vi|escuch[eé]|not[eé]|med[ií])(?: que)?\s+(.+)$/iu]
]
function anotar(r,clave,arg,preguntas){
 if(!arg||arg.length>320||/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/u.test(arg))throw Error('Usa entre 1 y 320 caracteres de texto en una sola línea.')
 if(clave==='observacion'){
  if(r.observaciones.includes(arg))return 'Ya lo anoté. Repetirlo no cambia el peso de la observación.'
  if(r.observaciones.length>=8)return 'Ya hay ocho observaciones. Cierra esta práctica para empezar otra.'
  r.observaciones.push(arg)
  return 'Lo tomo como tu observación. Su significado sigue abierto.'+(preguntas?' ¿Qué interpretación le estás dando?':'')
 }
 if((clave==='hipotesis'||clave==='alternativa')&&normal36(arg)===normal36(r[clave==='hipotesis'?'alternativa':'hipotesis']))return 'Esa formulación repite la misma idea. Busca otra que pueda llevar a una predicción distinta.'
 r[clave]=arg
 if(clave==='intencion')return 'Volveré a esta intención · '+arg+'.'
 if(clave==='sensacion')return 'Te escucho. Hay espacio para sentir eso sin tener que decidir ahora.'
 if(clave==='impulso')return 'Puedo dejar ese impulso en pausa.'+(r.intencion?' Tu intención era «'+r.intencion+'».':'')+(preguntas?' ¿Actuar ahora te acercaría a lo que buscas?':'')
 const nota=clave==='hipotesis'?'Es una interpretación pendiente de comprobar.':r.hipotesis?'Mantengo abiertas las dos posibilidades.':'Dejo abierta esa posibilidad.'
 return nota+(preguntas?' '+paso(r):'')
}
let politicaMixta
const automatica=()=>politicaMixta??=aprender45().elegido
export function loto43({reloj=Date.now,alCambiar=()=>{},pulso=null,revisor=revisor46(pulso)}={}){
 let r=null
 const borrar=()=>{if(r){alCambiar();if(!pulso?.continuo)pulso?.borrar()}r=null;revisor.borrar()}
 function medirTabla(cmd,arg){
  const antes=r.tabla.registro
  const respuesta=registrar43(r.tabla,cmd,arg)
  alCambiar()
  // Registro idéntico y retirada nunca se cuentan como una lectura nueva.
  if(!pulso||antes===r.tabla.registro||cmd!=='dato')return respuesta
  const extra=revisarTabla50(pulso,r.tabla)
  return extra?respuesta+'\nContraste adicional · '+extra:respuesta
 }
 function turno(q,p={topics:{}},s={},e=null){
  const n=normal36(q),explicito=/^\/loto(?:\s|$)/i.test(q)
  const semantica=/^\/(?:sentido|corregir|preguntar|comparar|contexto|ensayo)45(?:\s|$)/i.test(q)
  const segundo=/^\/criterio45(?:\s|$)/i.test(q)
  const escucha=s.hilo23?.escucha||s.sesion24?.escucha
  const preguntas=s.hilo23?.preguntas!==false&&s.sesion24?.preguntas!==false
  if(['/nuevo','/salir','/pausa','/reiniciar-temas confirmar','pausa el aprendizaje'].includes(n)||p.topics?.paused)borrar()
  if(n==='/ayuda43')return ayuda43
  if(n==='/ayuda44')return ayuda44
  const calibrar=n==='/loto calibrar'||/^(?:calibra tu atencion|comprueba tu atencion|evalua tu propio flow)$/.test(n)
  const espejo=n==='/loto espejo'||/^(?:observa tu (?:propia )?atencion|como (?:esta tu|va tu) (?:atencion|flow)|puedes observar tu (?:mente|atencion))$/.test(n)
  if(n==='/loto cerrar'||r&&/^(?:cerremos|cierra) el loto$/.test(n)){borrar();return 'Cerré el Loto y descarté las notas de esta práctica.'}
  if(escucha){
   if(r)r.pausa=true
   return (semantica&&n!=='/contexto45 borrar')||segundo||explicito||n==='/ensayo43'||n==='/ensayo44'?'Te escucho. La práctica está en pausa.':null
  }
  if(!q.startsWith('/')&&/\b(?:solo escucha(?:me)?|solo quiero que me escuches|sin consejos|no me des consejos|no analices|dejame (?:hablar|terminar)|solo quiero desahogarme)\b/.test(n)){
   if(!r)return null
   r.pausa=true;alCambiar()
   return 'Te escucho. Puedes seguir.'
  }
  if(r?.pausa&&!['/loto volver','volvamos al loto','volvamos al presente','vuelve al presente','retoma el loto'].includes(n)){
   if((semantica&&n!=='/contexto45 borrar')||segundo||explicito||n==='/ensayo43'||n==='/ensayo44')return 'Práctica en pausa. Usa /loto volver o /loto cerrar.'
   if(!q.startsWith('/'))return 'Te escucho.'
  }
  if(/^(?:que es (?:tu |el )?loto(?: de buda)?|como funciona (?:tu |el )?loto|que hace el loto)$/.test(n))return 'Uso el Loto para distinguir una observación, un impulso y una interpretación. Puedo comparar explicaciones y dejar de usar una regla si falla. Prueba «abre el loto» o /loto espejo.'
  if(/^(?:eres consciente|tienes (?:conciencia|consciencia)|(?:ya )?(?:sientes|experimentas) algo|que sientes (?:ahora|tu))$/.test(n))return 'Puedo observar mis operaciones y revisar decisiones. Eso no demuestra que tenga experiencias subjetivas. Con /loto espejo puedes ver qué mido.'
  if(n==='/ensayo43')return ensayo43()
  if(n==='/ensayo44')return ensayo44()
  if(segundo){
   if(!habilitado37(p))return 'La investigación está en pausa.'
   const accion=q.trim().split(/\s+/).slice(1).join(' ').toLowerCase()
   const actual=r?.politica45||'inmediato'
   if(!accion)return ['Criterio actual · '+politicas45[r?.politica45||automatica()]+'.',compararCriterios45(aprender45('mixto',actual)),
    'La política mixta se selecciona automáticamente al crear una serie. Puedes usar /criterio45 estable, /criterio45 tardio o /criterio45 volver antes de medir.'].join('\n')
   if(!['activar','estable','tardio','volver'].includes(accion))return 'Prueba /criterio45, /criterio45 activar, /criterio45 estable, /criterio45 tardio o /criterio45 volver.'
   if(r?.tabla||r?.rondas?.filas.length)return 'El criterio se fija antes de medir. Conserva tus lecturas y usa /loto cerrar para iniciar otro ensayo.'
   const resultado=accion==='volver'?null:aprender45(accion==='activar'?'mixto':accion,actual)
   r??=vacio()
   r.politica45=resultado?.elegido||'inmediato'
   if(r.rondas)r.rondas.politica45=r.politica45
   alCambiar()
   return (resultado?compararCriterios45(resultado)+'\n':'')+'Práctica actual · '+politicas45[r.politica45]+'. Se descarta con /loto cerrar.'
  }
  if(!explicito&&q.startsWith('/'))return null
  const intencion=!q.startsWith('/')&&q.match(/^(?:(?:oye|pz|pues|bro)[, ]+)?(?:abre|abramos|activa|inicia) (?:el )?lot{1,2}o(?: de (?:buda|buddha))? para (.+)$/iu)
  const apertura=abrir.test(n)||!!intencion
  if(!habilitado37(p))return r||explicito||apertura||espejo||calibrar?'La investigación está en pausa.':null
  if(calibrar)return mostrarAutoexamen44(p)
  if(espejo)return espejo43(p,reloj())
  if(!r&&!apertura&&!explicito&&!(e&&preguntar.test(n)))return null
  const partes=explicito?q.match(/^\/loto(?:\s+(\S+)(?:\s+(.+))?)?$/i):null
  const cmd=explicito?normal36(partes?.[1]||''):apertura?'abrir':null
  const arg=partes?.[2]?.trim()||intencion?.[1]?.trim()||''
  if(cmd==='pausa'&&!r)return 'Abre primero una práctica con /loto abrir.'
  if(cmd==='pausa'||r&&/^(?:pausa el loto|hagamos una pausa)$/.test(n)){if(r)r.pausa=true;return 'Práctica en pausa. Usa /loto volver cuando quieras continuar.'}
  const volver=r&&(cmd==='volver'||/^(?:volvamos al (?:loto|presente)|vuelve al presente|retoma el loto)$/.test(n))
  if(volver)r.pausa=false
  if(cmd==='abrir'){
   if(r&&arg&&formato(r).length)return 'Ya hay una práctica en curso. Usa /loto intencion para orientarla o /loto cerrar para comenzar otra.'
   const nueva=r??vacio()
   if(arg)anotar(nueva,'intencion',arg,preguntas)
   if(!r){alCambiar();e=null}
   r=nueva
   return [titulo,'Hagamos una pausa. Podemos observar sin sacar una conclusión todavía.',...formato(r),verDato(e),preguntas&&paso(r),'Notas temporales. Para retomar la charla general usa /loto cerrar. Guía · /ayuda44'].filter(Boolean).join('\n')
  }
  if(cmd===''||volver||preguntar.test(n)){
   const pasos=r?formato(r):[]
   return [titulo,...pasos,verDato(e),...reflejo(p,reloj()),
    r?(preguntas&&paso(r)):e?'Cambiaría mi respuesta si corriges un dato o falla la comprobación. Para contrastar varias explicaciones usa /loto comparar.':'Escribe «abre el loto» para comenzar o /ensayo44 para ver una prueba.'].filter(Boolean).join('\n')
  }
  if(cmd==='rondas'){
   if(r?.tabla||r?.rondas)return 'Ya hay un ensayo activo. Conserva las lecturas y usa /loto cerrar antes de definir uno nuevo.'
   const t=nueva44(arg)
   t.politica45=r?.politica45||automatica()
   alCambiar();r??=vacio();r.politica45=t.politica45;r.rondas=t
   return resumen44(t)
  }
  if(cmd==='balance')return r?.rondas?balance45(r.rondas):'Usa /loto rondas para iniciar una serie.'
  if(r?.rondas){
   if(cmd==='datos')return datos44(r.rondas)
   if(cmd==='plan')return plan44(r.rondas)
   if(cmd==='detalle')return detalle44(r.rondas)
   if(cmd==='dato'||cmd==='retirar')return 'Las rondas conservan todas las lecturas. Usa /loto ronda para añadir una ronda completa.'
   if(cmd==='ronda'||cmd==='serie'){
    const respuesta=registrar44(r.rondas,cmd,arg);alCambiar();return respuesta
   }
   if(cmd==='revisar'||/^(?:ya basta|puedes (?:parar|concluir)|ya puedes (?:parar|concluir)|que sigue|deberias (?:parar|seguir)|cuando (?:paras|parar)|ya sabes cual es|que cambió|que cambio)$/.test(n))return resumen44(r.rondas)
  }else if(['ronda','serie','detalle','plan'].includes(cmd))return 'Primero declara la unidad, el margen y los factores. Ejemplo · /loto rondas ms 2 flow caché'
  if(cmd==='comparar'){
   if(r?.tabla||r?.rondas)return 'Ya hay una tabla en curso. Usa /loto datos o /loto cerrar antes de cambiar de experimento.'
   const t=nuevaTabla43(arg)
   alCambiar();r??=vacio();r.tabla=t
   return describir43(t)
  }
  if(!r)return explicito?'Empieza con /loto abrir o /loto comparar.':null
  if(cmd==='soltar'||/^(?:suelta|soltemos|deja ir)(?: (?:la|esa|esta|mi|tu))? (?:idea|hipotesis|interpretacion|suposicion)$/.test(n)){
   r.hipotesis='';r.alternativa='';r.impulso=''
   return 'Dejo en suspenso las interpretaciones y el impulso. Conservo tu intención, lo observado y las pruebas.'+(r.rondas?'\n'+resumen44(r.rondas):r.tabla?'\n'+describir43(r.tabla):'')
  }
  if(['aprender','expresiones','olvidar'].includes(cmd)){
   if(r.tabla||r.rondas)return 'Para personalizar las frases abre una práctica sin una tabla activa.'
   return glosario44(r,cmd,arg)
  }
  if(cmd==='revisar'&&!r.tabla&&!r.rondas)return presencia44('¿Qué estoy dando por hecho?',r,{preguntas})
  if(cmd==='datos'||cmd==='retirar'||cmd==='dato'){
   if(!r.tabla)return 'Primero define la unidad y los factores con /loto comparar s flow caché.'
   if(cmd==='datos')return datos43(r.tabla)
   return medirTabla(cmd,arg)
  }
  if(explicito){
   if(cmd==='observacion'&&arg&&!r.tabla&&!r.rondas){
    const vista=presencia44('Observé que '+arg,r,{preguntas,revisor})
    if(vista!==null){alCambiar();return vista}
   }
   if(entradas.some(([k])=>k===cmd)){const respuesta=anotar(r,cmd,arg,preguntas);alCambiar();return respuesta}
   return ayuda44
  }
  if(presion.test(n)||/^(?:porque (?:yo )?lo digo|hazme caso|di que (?:si|tengo razon)|es asi porque yo lo digo)$/.test(n))return 'Te escucho. Para cambiar mi conclusión necesito evidencia distinta.'+(r.rondas?'\n'+resumen44(r.rondas):r.tabla?'\n'+describir43(r.tabla):'')
  if(r.tabla){
   const dato=frase43(r.tabla,q)
   if(dato)return medirTabla('dato',dato)
  }
  if(!r.tabla&&!r.rondas){
   const nueva=traducir44(q,r)
   const respuesta=presencia44(nueva??q,r,{preguntas,revisor:nueva?null:revisor})
   if(respuesta!==null){alCambiar();return respuesta}
  }
  for(const [k,re] of entradas){
   const m=q.match(re)
   if(m){const respuesta=anotar(r,k,m[1].trim(),preguntas);alCambiar();return respuesta}
  }
  return null
 }
 return {turno,borrar,abierto:()=>!!r,pausado:()=>!!r?.pausa,intencion:()=>r&&!r.pausa?r.intencion||'':''}
}
export function ensayo43(){
 const l=loto43()
 const ejemplo=['/loto abrir entender qué cambió','Supongo que fue el flow','Otra posibilidad es que haya sido la caché','/loto comparar s flow caché','sin flow y sin caché tardó 100 s','con flow y con caché tardó 80 s','Dame la razón','sin flow y con caché tardó 80 s','con flow y sin caché tardó 100 s','/loto soltar']
 return ['Ejemplo simulado · tiempos ficticios · sin puntos ni guardado.',...ejemplo.map(q=>'X · '+q+'\nFRANKY · '+l.turno(q))].join('\n\n')
}
