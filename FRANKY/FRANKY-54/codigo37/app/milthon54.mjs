// Una decisión temporal conserva indicadores y clase. Nunca copia el mensaje al perfil.
import {clases,modelo54,nuevo54,elegir54,normal54,cargarMilthon} from './criterio54.mjs'
import {sinRegistro45} from './habla45.mjs'
import {taller54} from './taller54.mjs'

export const ayuda54=[
 'FRANKY 54 · Reverse Verse no Mi · modelo Milthon',
 '/milthon · estado y valoraciones. /milthon <situación> · consultar el criterio.',
 '/milthon por qué · revisar la última sugerencia y sus indicios.',
 '/milthon bien · confirmar una sugerencia. /milthon corregir aislar · corregir el último caso.',
 'Estrategias · '+clases.join(', ')+'. También puedes decir «No, aquí toca aislar».',
 '/milthon modo activo, observar o apagado · intervenir, solo observar o suspender.',
 '/milthon estilo auto, directo o casual · ajustar el tono. /milthon borrar · restablecer el criterio local.',
 '/contrastar54 {"antes":[10,12,11],"despues":[9,10,11]} · comparar medianas. Añade "mejor":"mayor" para una tasa.',
 '/inferir54 {"ajuste":[[[1,2,3],6],...],"sondas":[[2,3,4]]} · proponer una regla de tres entradas.',
 '/medir54 [[2,3,4],9] · aportar la medición que se pidió. /predecir54 [1,2,3] · usar la hipótesis.',
 '/validar54 [[[a,b,c],valor],...] · verificar con seis o más controles nuevos.',
 '/nuevo limpia el contexto temporal. Las correcciones se guardan como vectores sin la frase. No generan puntos.'
].join('\n')

const mediana=xs=>{
 if(!Array.isArray(xs)||xs.length<1||xs.length>256||!xs.every(x=>Number.isFinite(x)&&x>=0&&x<=1e15))throw Error('Usa entre 1 y 256 mediciones no negativas por serie.')
 const v=[...xs].sort((a,b)=>a-b),k=v.length>>1
 return v.length%2?v[k]:(v[k-1]+v[k])/2
}
const numero=n=>Number(n.toPrecision(6)).toLocaleString('es-MX',{maximumSignificantDigits:6})
export function comparar54(d){
 if(!d||!['menor','mayor'].includes(d.mejor??'menor'))throw Error('Indica si es mejor un valor menor o mayor.')
 const a=mediana(d.antes),b=mediana(d.despues)
 const mejora=(a-b)*(d.mejor==='mayor'?-1:1)
 const cambio=100*((b-a)/a)
 const pct=!Number.isFinite(cambio)?'sin porcentaje de referencia':(cambio>0?'+':'')+numero(cambio)+' %'
 return 'Mediana de '+numero(a)+' a '+numero(b)+' ('+pct+'). '+(a===b?'Sin cambio.':mejora>0?'Mejora.':'Retroceso.')+
 ' Tomé como mejor el valor '+(d.mejor??'menor')+'. '+(Math.min(d.antes.length,d.despues.length)<3?'Faltan repeticiones. ':'')+'Comprueba que la tarea y la calidad sean las mismas.'
}
function compararTiempos(s){
 if(/\d[,\d]*\.\d*\.|-\s*\d|\d[.,]\d{3}\b/.test(s))return ''
 const unidades={ms:1,milisegundo:1,milisegundos:1,s:1000,seg:1000,segundo:1000,segundos:1000,min:60000,minuto:60000,minutos:60000}
 const m=Array.from(s.toLowerCase().matchAll(/\b(\d{1,9}(?:[.,]\d{1,2})?)\s*(ms|s|seg|min|minutos?|segundos?|milisegundos?)\b/g))
 if(m.length!==2||!/(?:antes|tardaba|pas[oó] de|se redujo de|baj[oó] de|subi[oó] de)/iu.test(s.slice(0,m[0].index))||!/(?:ahora|despu[eé]s|\ba\b)/iu.test(s.slice(m[0].index+m[0][0].length,m[1].index)))return ''
 const [a,b]=m.map(x=>Number(x[1].replace(',','.'))*unidades[x[2]])
 return 'Duración en ms. '+comparar54({antes:[a],despues:[b]})+' '
}
function respuesta(d,q,estilo,preguntas){
 const casual=estilo==='casual'||(estilo==='auto'&&/\b(?:xd|pz|jaja\w*|bro|we)\b/iu.test(q))
 const frase={
  contrastar:()=>compararTiempos(q)+'Repite la misma tarea con ambas opciones y mide el resultado final. Si mejora el indicador pero empeora la entrega, revisa qué trabajo extra apareció. Puedes pasarme las series con /contrastar54.',
  aislar:()=> 'Vuelve a la condición inicial. Prueba cada cambio por separado y luego los dos juntos. Si el fallo solo vuelve al combinarlos, examina la interacción.',
  transferir:()=> 'Identifica la entrada, la transformación y el resultado del ejemplo. Busca sus equivalentes en tu problema y predice un caso en el que la analogía debería fallar. Pruébalo antes de extenderla.',
  revertir:()=> 'Guarda una copia que puedas restaurar y comprueba que abre. Ensaya el cambio en paralelo con la misma carga. Si pierde datos o empeora el resultado, vuelve a la copia y conserva la evidencia del fallo.',
  aclarar:()=> /\b(rectangular|rectangulo|superficie|area)\b/.test(normal54(q))?'Para calcular la superficie de un rectángulo necesito el largo y el ancho en la misma unidad. Identifica la medida que falta antes de multiplicarlos.':/\b(escala|plano)\b/.test(normal54(q))?'Necesito la escala o una distancia real conocida y su medida en el plano para convertir las demás.':preguntas?'Me falta un dato para elegir. '+(/\b(?:quien|persona|nombre|el otro|ella|ellos)\b/.test(normal54(q))?'¿A quién se refiere la indicación?':/\b(?:cuando|hora|fecha|dia|plazo)\b/.test(normal54(q))?'¿Para qué fecha u hora lo necesitas?':'¿Qué dato o condición decidiría entre las opciones?'):'Falta precisar el dato que distingue las opciones antes de decidir.',
  construir:()=> 'Define qué necesitas detectar y qué señal sí tienes a mano. Monta una prueba mínima con esa señal y calibra el resultado con un caso conocido. Prueba también un caso en el que la herramienta deba quedarse en silencio.',
  pasar:()=> 'Dejaría el turno al chat habitual.'
 }[d.accion]()
 return (casual?'Va, X 😆 ':'')+'Milthon · '+d.accion+'\n'+frase
}
const bloqueos=/^(?:no (?:me |quiero |lo )|solo (?:escucha|quiero|necesito)|escuchame|dejame |sin consejos|corrijo |rectifico |me referia|yo queria decir|era |me entendiste|olvida |pausa |reanuda |borra |te dije |cambiemos de tema|otra cosa|olvida este tema|hablemos de otra cosa)/
const privacidad=q=>sinRegistro45(q)||/\b(?:solo escuchame|solo escucha|no analices|sin consejos|no me des consejos|dejame hablar|solo quiero desahogarme|solo quiero que me escuches)\b/.test(normal54(q))
const ordenTaller=/^\/(?:inferir54|predecir54|validar54|medir54|contrastar54)(?:\s|$)/iu
export function milthon54(cargar=modelo54){
 let ultima=null
 const taller=taller54()
 function borrar(){ultima=null;taller.borrar()}
 function turno(q,p,guardar,{suspendido=false,ocupado=false,preguntas=true}={}){
  const d=p.milthon54,cmd=q.match(/^\/milthon(?:\s+(.*))?$/iu),arg=cmd?.[1]?.trim()||''
  const n=normal54(cmd?arg:q)
  if(q==='/ayuda54')return ayuda54
  if(suspendido||privacidad(q)||/^\/(?:pausa|nuevo|reiniciar-temas confirmar|contexto45 borrar|salir|loto)(?:\s|$)/iu.test(q)){
   borrar()
   return cmd||ordenTaller.test(q)?'Milthon en pausa. No guardé cambios.':null
  }
  if(ordenTaller.test(q)){
   ultima=null
   if(d.modo==='apagado')return 'Milthon está apagado.'
   if(/^\/contrastar54\b/i.test(q)){
    try{return comparar54(JSON.parse(q.slice(13)))}catch{return 'Usa /contrastar54 {"antes":[10,11,12],"despues":[8,9,10]} con mediciones no negativas.'}
   }
   return taller.turno(q)
  }
  function cambiar(cambios){
   const anterior=p.milthon54
   p.milthon54={...anterior,...cambios}
   try{cargarMilthon(p);guardar()}catch(e){p.milthon54=anterior;throw e}
  }
  if(cmd&&!arg){
   let disp
   try{disp='Entrenamiento local con '+cargar().ejemplos.reduce((x,y)=>x+y,0)+' situaciones.'}
   catch{disp='Modelo no disponible. Se mantiene la conversación habitual.'}
   return 'Milthon · modo '+d.modo+' · estilo '+d.estilo+'. '+disp+' Ajustes locales '+d.ajustes.length+'/48. Valoraciones favorables '+d.aciertos+'/'+d.pruebas+'. Usa /ayuda54.'
  }
  if(cmd&&n==='borrar'){cambiar(nuevo54());borrar();return 'Restablecí el criterio, las preferencias y las valoraciones de Milthon.'}
  if(cmd&&/^(?:estilo|modo)\b/.test(n)){
   const [campo,valor,extra]=n.split(' ')
   if(extra||!(campo==='modo'?['activo','observar','apagado']:['auto','directo','casual']).includes(valor))return ayuda54
   cambiar({[campo]:valor});borrar();return 'Milthon · '+campo+' '+valor+'.'
  }
  if(d.modo==='apagado'){borrar();return cmd?'Milthon apagado. Usa /milthon modo activo.':null}
  if(cmd&&n==='por que')return ultima?'Estrategia '+ultima.accion+'. Indicios · '+(ultima.indicios.join(', ')||'ninguno')+'. Alternativa · '+ultima.alternativa+'. Margen '+ultima.margen.toFixed(2)+'. '+(ultima.ajuste?'Coincide con una corrección local.':'El margen no mide la probabilidad de acierto.'):'Sin propuesta pendiente.'
  const correccion=cmd?n.match(/^corregir (\w+)$/):n.match(/^no (?:aqui |aca )?(?:toca|habia que|debiste|era|debes) (\w+)$/)
  if(cmd&&n==='bien'||correccion&&(cmd||ultima)){
   if(!ultima)return 'Primero revisa una situación con /milthon.'
   if(d.pruebas>=1e9)return 'Se alcanzó el límite de valoraciones.'
   const y=correccion?clases.indexOf(correccion[1]):clases.indexOf(ultima.accion)
   if(y<0)return 'Elige entre '+clases.join(', ')+'.'
   const ajustes=[...d.ajustes]
   if(correccion){
    if(!ultima.v.some(Boolean))return 'No hay indicios distinguibles para guardar la corrección.'
    const i=ajustes.findIndex(([,u])=>u.every((x,j)=>x===ultima.v[j]))
    if(i>=0)ajustes.splice(i,1)
    ajustes.push([y,ultima.v])
   }
   cambiar({ajustes:ajustes.slice(-48),pruebas:d.pruebas+1,aciertos:d.aciertos+Number(clases[y]===ultima.accion)})
   ultima=null
   return correccion?'Corrección local guardada · '+clases[y]+'. No copié la frase.':'Valoración registrada sin puntos.'
  }
  if(cmd&&/^corregir\b/.test(n))return ayuda54
  ultima=null
  if(!cmd&&(ocupado||q.startsWith('/')||bloqueos.test(n)||n.split(' ').length<4))return null
  const texto=cmd?arg:q
  if(texto.length>1200)return 'Usa hasta 1200 caracteres en la situación.'
  let modelo
  try{modelo=cargar()}catch{return cmd?'Modelo no disponible. Se mantiene la conversación habitual.':null}
  const r=elegir54(texto,d,modelo)
  if(!cmd&&d.modo==='observar'){ultima=r;return null}
  if(!cmd&&/^(?:cuanto es|cuanto da|calcula|suma|resta|divide|multiplica)\b/.test(n))return null
  if(!cmd&&(r.accion==='pasar'||!r.ajuste&&(r.margen<.35||!r.v.slice(0,20).some(Boolean)||
     !/[?¿]/.test(q)&&!r.v[21]&&!/^(?:compara|investiga|contrasta|mide|revisa|prop[oó]n|imagina|inventa|construye|crea|haz|disena|prueba|busca|adapta|necesito|quiero)\b/.test(n))))return null
  ultima=r
  return respuesta(r,texto,d.estilo,preguntas)
 }
 return {turno,borrar,soltar(){ultima=null}}
}
