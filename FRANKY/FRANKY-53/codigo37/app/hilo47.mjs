// Todas las relaciones son hipótesis del diálogo. El grafo solo vive en esta
// sesión. La búsqueda recorre las relaciones aun con cero logros. No evalúa código.
import {ritmo37} from './ritmo40.mjs'
const limpiar=s=>s.trim().replace(/^[¿¡\s]+|[?.!…\s]+$/gu,'').replace(/\s+/gu,' ')
const clave=s=>limpiar(s).toLocaleLowerCase('es').normalize('NFC')
const orden=s=>clave(s).normalize('NFD').replace(/\p{M}/gu,'')
const citar=t=>'«'+t+'»'
const linea=t=>t.map(citar).join(' → ')
const entrada=/^(?:(?:pz|pues|oye|va|bueno|ok|ahora)[ ,]+)*(?:franky[, ]+)?/iu
const tema=/^(?:quiero (?:entender|explorar|investigar|averiguar)|vamos a (?:explorar|investigar|entender)|exploremos|investiguemos|(?:me quiero perder|quiero perderme|perd[aá]monos|pi[eé]rdete|sum[eé]rgete) en|mi (?:objetivo|pregunta) es)\s+(.+)$/iu
const volver=/^(?:me perdi(?: un poco)?|(?:ya )?perdi el hilo|(?:en que|donde|por donde|en donde) (?:nos )?(?:quedamos|ibamos|estabamos)|(?:regresa|vuelve|volvamos|regresemos|retomemos)(?: (?:al? |el |la )?(?:objetivo|inicio|tema|pregunta|hilo|principio|punto de partida|idea original)(?: original)?)?|que (?:aprendimos|sabemos|buscabamos|queriamos (?:entender|saber))|de que (?:estabamos hablando|hablabamos))$/u
const condicional=/^(?:(?:y |supongamos que |creo que )?si )(.+?)(?:\s*[,;]\s*(?:entonces\s+)?|\s+entonces\s+)(.+)$/iu
const seguro=t=>t.length>0&&t.length<=220&&!/[\/\p{Cc}]/u.test(t)
const opuesto=k=>k.startsWith('no ')?k.slice(3):'no '+k
// Misma entrada en un orden diferente da las mismas conclusiones alcanzables.
// Una vuelta sobre un nodo ya visto nunca cuenta como nueva evidencia.
export function recorrer47(raiz,reglas){
 const cola=[raiz],rutas=new Map([[clave(raiz),[raiz]]]),conflictos=[],ciclos=[],salidas=new Map()
 for(const [a,b] of reglas){
  if(!salidas.has(clave(a)))salidas.set(clave(a),[])
  salidas.get(clave(a)).push(b)
 }
 for(const a of cola)for(const b of salidas.get(clave(a))??[]){
  const ruta=rutas.get(clave(a)),k=clave(b)
  if(rutas.has(k)){if(ruta.some(x=>clave(x)===k))ciclos.push(b);continue}
  if(rutas.has(opuesto(k)))conflictos.push([rutas.get(opuesto(k)).at(-1),b])
  rutas.set(k,[...ruta,b]);cola.push(b)
 }
 const caminos=[...rutas.values()].slice(1)
 return {caminos,conflictos,ciclos}
}
function resumir(ruta){
 return ruta.length<=6?linea(ruta):linea(ruta.slice(0,2))+' → … ('+(ruta.length-4)+' pasos) → '+linea(ruta.slice(-2))
}
export function hilo47(){
 let objetivo='',reglas=[],origen='',desplazamiento=0,desvio='',ultimo=''
 function borrar(){objetivo='';reglas=[];origen='';desplazamiento=0;desvio='';ultimo=''}
 function resumen(){
  if(!objetivo)return 'No tengo un hilo de exploración en esta sesión. ¿Qué querías averiguar?'
  const r=['Queríamos entender '+citar(objetivo)+'.']
  if(desvio)r.push('Nos desviamos hacia '+citar(desvio)+'.')
  if(ultimo)r.push(ultimo)
  if(reglas.length&&(!ultimo||ultimo.includes('Todavía no sé')))r.push('La última hipótesis fue '+linea(reglas.at(-1))+'.')
  else if(!reglas.length&&!ultimo)r.push('Aún falta una relación que podamos poner a prueba.')
  desvio=''
  return r.join(' ')
 }
 function razonar(p,mas=false){
  const {caminos,conflictos,ciclos}=recorrer47(origen,reglas)
  const causas=reglas.filter(([a,b])=>clave(b)===clave(origen)).map(r=>r[0])
  if(conflictos.length){
   ultimo='Hay dos predicciones incompatibles, '+conflictos[0].map(citar).join(' y ')+'. Falta comprobar cuál se cumple.'
   return ultimo
  }
  if(!caminos.length){
   ultimo=causas.length?'Llegamos a '+citar(origen)+' desde '+causas.map(citar).join(' o ')+'. Eso por sí solo no permite deducir la causa.':
    'Todavía no sé cómo conectar '+citar(origen)+' con '+citar(objetivo)+'.'
   return ultimo+' ¿Qué cambiaría primero?'
  }
  const finales=caminos.filter(r=>!reglas.some(([a,b])=>clave(a)===clave(r.at(-1))&&!r.some(x=>clave(x)===clave(b))))
  const opciones=finales.length?finales:caminos
  const n=ritmo37(p.flujo35??{}).exploraciones
  if(!mas)desplazamiento=0
  if(desplazamiento>=opciones.length)return 'Ya recorrí las ramas que puedo deducir de estas hipótesis. '+ultimo
  const lote=opciones.slice(desplazamiento,desplazamiento+n)
  desplazamiento+=lote.length
  const [a,b]=lote[0]
  const alternativas=reglas.filter(([x,y])=>clave(y)===clave(b)&&clave(x)!==clave(a)).map(([x])=>x)
  ultimo='Si se cumplen tus hipótesis, '+lote.map(resumir).join(' o bien ')+'.'
  if(ciclos.length)ultimo+=' La cadena vuelve a '+citar(ciclos[0])+'. El ciclo no la demuestra.'
  const contraste=alternativas.length?'Otra vía hacia '+citar(b)+' parte de '+citar(alternativas[0])+'. Buscaría si ocurre una sin la otra.':
    'Pondría a prueba el primer paso buscando un caso en que ocurra '+citar(a)+' sin que ocurra '+citar(b)+'.'
  return ultimo+' '+contraste+(desplazamiento<opciones.length?' Quedan más ramas. Puedes decir «sigue».':'')
 }
 function turno(texto,p={}){
  if(!texto||texto.startsWith('/')||texto.length>1200||/[\p{Cc}]/u.test(texto))return null
  const t=limpiar(limpiar(texto).replace(entrada,'').replace(/(?:\s+|[, ]+)(?:x+d+|ja(?:ja)+|jeje+)$/iu,'')),n=orden(t)
  if(volver.test(n))return resumen()
  if(/^(?:borra|olvida|suelta) (?:este |el )?(?:hilo|objetivo|tema de exploracion)$/.test(n)){
   borrar();return 'Dejé atrás el hilo de exploración.'
  }
  const m=t.match(tema)
  if(objetivo&&/^(?:pi[eé]rdete|perd[aá]monos|sum[eé]rgete|me quiero perder|quiero perderme) en /iu.test(t)&&m&&seguro(m[1])){
   origen=m[1];desvio=origen;desplazamiento=0
   return razonar(p)
  }
  if(m&&seguro(m[1])){
   borrar();objetivo=m[1]
   return 'Vamos a explorar '+citar(objetivo)+'. ¿Qué crees que cambia primero y qué pasaría después?'
  }
  const correccion=/^(?:corrijo|rectifico|me equivoqu[eé])[, :]+/iu
  const regla=t.replace(correccion,'').match(condicional)
  if(regla&&!/[?¿]/u.test(texto)&&regla.slice(1).every(seguro)){
   const [a,b]=regla.slice(1)
   if(clave(a)===clave(b))return 'Eso repite la misma idea. ¿Qué consecuencia distinta podríamos comprobar?'
   const sustituir=correccion.test(t)
   if(sustituir&&!reglas.length)return 'No tengo una hipótesis previa en este hilo para corregir.'
   if(reglas.some(([x,y])=>clave(a)===clave(x)&&clave(y)===clave(b)))return 'Esa relación ya está en el hilo. Repetirla no la confirma.'
   if(reglas.length===32&&!sustituir)return 'El hilo ya tiene 32 relaciones. Conservé las anteriores. Puedes corregir la última o abrir otro tema.'
   if(!objetivo)objetivo='qué se deduce de '+citar(a)
   if(sustituir)reglas.pop()
   reglas.push([a,b]);ultimo='';desplazamiento=0
   // Ante una relación nueva, revisa también las ramas que el usuario
   // dejó atrás. Así se detectan cadenas construidas en orden inverso.
   const inicial=origen||reglas[0][0]
   const candidatas=[...new Set([inicial,...reglas.map(([x])=>x)])]
   let raiz=inicial,arbol=recorrer47(raiz,reglas),longitud=0
   for(const semilla of candidatas){
    const r=semilla===inicial?arbol:recorrer47(semilla,reglas)
    if(r.conflictos.length){raiz=semilla;arbol=r;break}
    const distancia=r.caminos.find(z=>clave(z.at(-1))===clave(b)&&clave(z.at(-2))===clave(a))?.length??0
    if(distancia>longitud){raiz=semilla;arbol=r;longitud=distancia}
   }
   if(arbol.conflictos.length||arbol.caminos.length>1&&longitud||arbol.ciclos.length){
    origen=raiz;return (sustituir?'Corregí la última relación. ':'')+razonar(p)
   }
   return (sustituir?'Corregí la última relación. ':'')+'Tomo como hipótesis '+linea([a,b])+'. ¿Qué pasaría después de '+citar(b)+'?'
  }
  if(!objetivo)return null
  const rama=t.match(/^(?:y si|qu[eé] (?:pasa|pasar[ií]a|ocurrir[ií]a) si|supongamos que|imagina que|partamos de que|(?:pi[eé]rdete|perd[aá]monos) en)\s+(.+)/iu)
  if(rama&&seguro(rama[1])){
   origen=rama[1];desvio=origen;desplazamiento=0
   return razonar(p)
  }
  if(/^(?:sigue|continua|otra rama|que mas|ve mas alla|sigue explorando|profundiza|pierde(te)?|perdamonos)$/.test(n)){
   if(!origen&&!reglas.length)return 'Seguimos con '+citar(objetivo)+'. Falta una primera hipótesis. ¿Qué podría cambiar el resultado?'
   const continuar=!!origen
   origen||=reglas[0][0]
   return razonar(p,continuar)
  }
  return null
 }
 return {borrar,turno,objetivo:()=>objetivo}
}
export const ayuda47=[
 'FRANKY 53 · Las habilidades compatibles pueden combinarse desde el primer turno.',
 'Habla sin comandos. Prueba «Quiero entender por qué se retrasa la salida», «Si llueve, sube el río», «Si sube el río, cierran el puente», «¿Y si llueve?» y «me perdí».',
 '«Corrijo, si sube el río, revisan el puente» sustituye la última relación. «Sigue» recorre más ramas. «Borra el hilo» descarta esta exploración.',
 'Las hipótesis duran en memoria durante esta sesión. No dan puntos. /nuevo descarta el contexto. /flujo muestra el refuerzo disponible. /ensayo47 ejecuta un ejemplo independiente.'
].join('\n')
export function ensayo47(){
 const hilo=hilo47(),qs=['Quiero entender el retraso de la salida','Si sopla viento, sube el oleaje','Si sube el oleaje, cierran el puerto','Si cierran el puerto, se retrasa la salida','¿Y si sopla viento?','Me perdí']
 return ['FRANKY 53 · Exploración temporal sin puntos ni cambios de perfil.',...qs.map(q=>'X · '+q+'\nFRANKY · '+hilo.turno(q))].join('\n\n')
}
