import {crearRelato70} from './relato70.mjs'
import {filtroConceptual70} from './atributo70.mjs'
import {crearCruce69} from './cruce69.mjs'
import {crearRecuperacion68} from './recuperar68.mjs'
import {crearTransferencia68} from './transferir68.mjs'
import {reservado24} from './aprender24.mjs'
import {crearRelaciones67} from './relaciones67.mjs'
import {crearEscenas67} from './escenas67.mjs'
import {crearAcciones67,acciones67} from './acciones67.mjs'
import {crearExperiencia67} from './experiencia67.mjs'
import {crearHabla67,girosTotales67} from './hablar67.mjs'
import {crearRed67,totalFunciones67} from './redPalabras67.mjs'
import {crearSentidos67,resumen67} from './sentidos67.mjs'
import {crearAbstraccion67,resumenAbstraccion67} from './abstraer67.mjs'
import {normal59 as n} from './indice59.mjs'
import {catalogo60} from './ciencias59.mjs'
import {sinRegistro45} from './habla45.mjs'
import {lemas56} from './verbos56.mjs'

export function resumenLengua67(){
 return {...resumen67(),usosVerbales:acciones67,funciones:totalFunciones67,giros:girosTotales67,verbosPrevios:lemas56().length,fichasPrevias:catalogo60().porId.size}
}
export const ayuda67=[
 'FRANKY 70 · Hablar, asociar y transferir',
 'Dime «¿Qué significa paleta?» y luego «La que uso para mezclar colores». Haz una pregunta de seguimiento o cambia el contexto.',
 'Prueba «¿Qué tienen en común una batería y una cisterna?» o «¿Qué significa meter la pata?».',
 '/verbo67 jugar · significado y uso. Pídeme después «¿Y en pasado y futuro, singular y plural?». /diccionario67 palabra · consulta de vocabulario.',
 '/asocia67 corazón · conexiones por función o por mis fichas anteriores. /uso67 termómetro · un uso posible.',
 'Enséñame un término con «En mi taller, una luma es una caja que guarda tornillos». Pregunta después «¿Para qué sirven las lumas?».',
 '/aprende67 palabra | significado | frase de ejemplo · ensayo en el hilo. /corrige67 con los mismos campos cambia la etiqueta de ese ejemplo.',
 '/guardar67 · guarda tus ejemplos de uso en este perfil. /palabras67 · consulta los términos. /olvidar67 palabra · retira los ejemplos de esa palabra.',
 '/patron67 · ejemplos para abstraer, transferir y comprobar. /balance67 · alcance de mi vocabulario.',
 '/nuevo · limpia el hilo. /pausa · suspende el aprendizaje. /ayuda66 · taller de programación.'
].join('\n')
export function crearLenguaje67({perfil={},estado={},hechos,guardar,agente=()=>false}={}){
 const relaciones=crearRelaciones67()
 const experiencia=crearExperiencia67({perfil,guardar}),habla=crearHabla67(),red=crearRed67({perfil,estado,hechos,extras:relaciones.definiciones}),sentidos=crearSentidos67(),analogias=crearAbstraccion67()
 const relato=crearRelato70(),escena=crearEscenas67(),cruce=crearCruce69()
 const recuperar=crearRecuperacion68({red,estado,perfil}),transferir=crearTransferencia68()
 const piezas=[experiencia,relaciones,escena,habla,analogias,sentidos,red,crearAcciones67()]
 let previa=null
 function soltar(salvo=null){
  if(salvo!==relato)relato.borrar()
  if(!salvo){cruce.soltar();recuperar.soltar();transferir.borrar()}
  for(const m of piezas)if(m!==salvo)(m.soltar||m.borrar)()
  previa=piezas.includes(salvo)?salvo:null
 }
 function borrar(){relato.borrar();cruce.borrar();recuperar.borrar();transferir.borrar();for(const m of piezas)m.borrar();previa=null}
 function turno(q,pausa=false){
  if(typeof q!=='string'||q.length>1200||/[\p{C}]/u.test(q)){soltar();return null}
  if(q.startsWith('/'))relato.borrar()
  if(q==='/ayuda67')return ayuda67
  if(pausa||/^\/(?:pausa|salir|nuevo|reiniciar-temas|loto|olvidar|escena borrar|contexto45 borrar)\b/.test(q)||/^(?:pausa el aprendizaje|solo escucha|solo escuchame|no aprendas|no registres|no analices)\b/.test(n(q))){
   borrar()
   if(pausa&&/^\/\S+(?:67|68|69|70)\b/.test(q))return 'El aprendizaje está en pausa. No cambié el vocabulario.'
   return null
  }
  if(q==='/contrasta70')return cruce.turno(q)
  if(q==='/ayuda70')return [
   'FRANKY 70 · Completar una pregunta en varios turnos',
   'Prueba «Con esa regla, si entran 7 fichas, ¿cuántos puntos salen?» y luego «Tres puntos por ficha» o «2 → 6, 4 → 12, 6 → 18».',
   '/contrasta70 · Vuelvo a ajustar con un ejemplo menos y te propongo una predicción comprobable. Solo uso los pares de este hilo.',
   'Pídeme «¿Cómo lo sabes?» o «¿Dónde deja de funcionar?». La regla vive en este hilo. /nuevo y /pausa la eliminan.',
   'También puedo trasladar un criterio de selección entre conteos o reconocer quién envía y quién recibe. /ayuda69 · más ejemplos.'
  ].join('\n')
  if(['/ayuda68','/razon68'].includes(q))return recuperar.turno(q)
  if(/^\/(?:ayuda|ancla|anclas|retoma|olvida|regla|prueba|limite)69\b/.test(q))return cruce.turno(q)??'Consulta /ayuda69 para ver cómo usarlo.'
  if(q.startsWith('/')&&!/^\/\S+67\b/.test(q)){soltar();return null}
  if(/^(?:no (?:lo |la )?(?:guardes|registres|anotes)|descarta )/.test(n(q))){
   const r=experiencia.turno(q)
   if(r){soltar();return r}
  }
  if(sinRegistro45(q)||/^(?:no (?:aprendas|guardes|anotes|registres)|esto es privado)\b/.test(n(q))){
   soltar()
   return q.startsWith('/')?'No guardé nada.':null
  }
  const concepto=filtroConceptual70(q)
  if(concepto){soltar();return concepto}
  if(q==='/balance67'){
   const a=resumenLengua67()
   return 'Trabajo con '+a.palabras+' palabras de varios sentidos, '+a.sentidos+' acepciones, '+a.ejemplos+' ejemplos, '+a.giros+' expresiones y '+a.funciones+' funciones de objetos o conceptos. También puedo consultar '+a.verbosPrevios+' verbos y '+a.fichasPrevias+' fichas previas. Son repertorios distintos y pueden coincidir.'
  }
  // La normalización del chat junta los dígitos a ambos lados de una flecha.
  // Solo para listas matemáticas puras con separadores explícitos, leer la
  // flecha como palabra antes del mismo control. Ningún dato extra es válido.
  if(/^(?:-?\d{1,5}\s*(?:→|->|=>|↦)\s*-?\d{1,5}\s*[,;]\s*){1,15}-?\d{1,5}\s*(?:→|->|=>|↦)\s*-?\d{1,5}\.?$/.test(q)){
   const pares=q.replace(/(?:→|->|=>|↦)/g,' da ').replace(/[,;]/g,' y ')
   if(!reservado24(pares)&&!sinRegistro45(pares)){
    const nueva=cruce.turno('Ejemplos. '+pares)
    if(nueva){recuperar.soltar();transferir.borrar();soltar(cruce);return nueva}
   }
  }
  // En un ejercicio de selección se permite exclusivamente una ficha de
  // color sin identificadores, cifras ni datos de cuenta.
  if(!q.startsWith('/')&&!/[\d@:/]/u.test(q)&&/\b(?:filtro|deja pasar|solo|acepta|admite|pasa)\b/.test(n(q))){
   const colores=q.replace(/\btarjeta (?=(?:azul|roja|verde|blanca|negra|amarilla|naranja|morada|rosa|gris)\b)/giu,'ficha ')
   if(colores!==q&&!reservado24(colores)&&!sinRegistro45(colores)){
    const filtro=cruce.turno(colores)
    if(filtro){recuperar.soltar();transferir.borrar();soltar(cruce);return filtro}
   }
  }
  if(!q.startsWith('/')&&!reservado24(q)){
   if(agente()&&/^(?:franky )?(?:te estoy enseñando|estoy (?:enseñandote|comprobando|probando|revisando)|vamos a (?:probar|practicar|revisar)|voy a (?:enseñarte|probar|comprobar)) /.test(n(q))&&/\b(?:regla|reglas|intervalo|limite|limites)\b/.test(n(q))&&!/\d/.test(q)){
    soltar()
    if(/\b(?:intervalo|limites?|rango)\b/.test(n(q)))return 'Vamos a probar hasta dónde vale una regla. Dame un caso justo en el límite y otro que lo rebase. Si fuera de ese intervalo faltan datos, tengo que decirlo.'
    if(/\b(?:falta|falten|falte|pides|pregunta original|sin datos)\b/.test(n(q)))return 'Primero necesito reconocer qué dato falta. Cuando me des la regla, intentaré resolver la pregunta que quedó pendiente. Pruébame con una cantidad.'
    return 'Dame la misma pregunta con dos reglas distintas y luego sin ninguna. Así podemos comparar mis respuestas y ver si estoy usando la regla.'
   }
   const nueva=cruce.turno(q)
   if(nueva){recuperar.soltar();transferir.borrar();soltar(cruce);return nueva}
   const relatoActual=relato.turno(q)
   if(relatoActual){cruce.soltar();recuperar.soltar();transferir.borrar();soltar(relato);return relatoActual}
   const directa=recuperar.turno(q)
   if(directa){transferir.borrar();soltar(recuperar);return directa}
   const r=transferir.turno(q)
   if(r){recuperar.soltar();soltar(transferir);return r}
  }else{relato.borrar();cruce.soltar();recuperar.soltar();transferir.borrar()}
  const o=q.match(/^\/(?:sentido|significado)67 (.+)$/)
  if(o)q='¿Qué significa '+o[1]+'?'
  // Solo el módulo que tomó el turno puede interpretar referencias elípticas.
  // A falta de respuesta conservamos el patrón implícito durante el siguiente turno.
  const orden=previa&&previa!==experiencia?[experiencia,previa,...piezas.slice(1).filter(m=>m!==previa)]:piezas
  for(const m of orden){
   const r=m.turno(q,agente())
   if(typeof r==='string'&&r.trim()){soltar(m);return r}
  }
  escena.observar(q)
  previa=null
  return null
 }
 return {turno,borrar,soltar,ejemplos:experiencia.ejemplos}
}
