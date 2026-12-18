import {proposito49} from './proposito49.mjs'
// Relaciona el propósito declarado por X con una decisión concreta.
// La lectura nunca escribe en el perfil ni altera la racha, el Flow o las metas.
import {activa35,perfilViaje35,impedimentos35,estadistica,identidad48,destino48,mision35} from './proposito35.mjs'
import {normal36} from './criterio36.mjs'
import {sinRegistro45} from './habla45.mjs'

export const ayuda48=[
 'FRANKY 53 · Mi creador y el sentido de una decisión',
 'Pregúntame «¿Quién te creó y para qué?», «¿Cuál es mi sueño?» o «¿Esto me acerca a mi meta?».',
 '/rumbo · Relaciono la meta actual con lo que pude comprobar, lo que falta y el próximo paso.',
 '/metacognicion · Reviso también los controles, errores y métodos. /capitan · Plan de trabajo. /proposito · Misión de FRANKY.',
 'La consulta no guarda el hilo ni da puntos. Puedes usar /ensayo48 para ver un ejemplo con datos temporales.'
].join('\n')

// La meta puede cambiar en cualquier turno. Las asociaciones de abajo son
// propuestas de trabajo y nunca se interpretan como progreso verificado.
const vinculos=new Map([
 ['criterio','Decidir por tu cuenta qué mejora funciona te permite elegir con qué tecnología construir.'],
 ['tecnologia','Una herramienta que puedes reconstruir y adaptar te da independencia para construir tus proyectos.'],
 ['tiempo','El tiempo que recuperes puedes dedicarlo a lo que decidas crear, aprender o explorar.'],
 ['recursos','Sostener un proyecto con recursos que tienes a tu alcance te permite seguir eligiendo su dirección.'],
 ['tripulacion','Elegir compañeros que también quieran participar permite construir juntos respetando sus propios sueños.'],
 ['vida','Crear oportunidades para otros y para la naturaleza conecta tu proyecto con el mundo que quieres dejar.'],
 ['explorar','Probar una idea desconocida puede abrir opciones que aún no habíamos considerado.']
])
function balance(e,id){
 if(!e)return ''
 if(e.estado==='faltan')return 'Faltan datos para comprobar la última respuesta. No puedo contarla como avance.'
 if(e.estado==='conflicto')return 'Los datos de la última consulta se contradicen. Primero hay que resolver ese conflicto.'
 if(e.estado!=='verificada')return ''
 const c=e.calculo
 if(e.tipo==='medidas'&&c&&['ms','s','min','h'].includes(c.unidad)&&[c.inicio,c.fin,c.diferencia].every(Number.isFinite)){
  const sentido=c.diferencia<0?'bajó':c.diferencia>0?'subió':'se mantuvo'
  const t='Con los datos que me diste, el tiempo '+sentido+' ('+c.inicio+' '+c.unidad+' → '+c.fin+' '+c.unidad+'). '
  if(!['criterio','tiempo'].includes(id))return t+'Falta establecer qué relación tiene esa duración con la meta elegida.'
  return t+(c.diferencia<0?'Es un indicio favorable si hiciste el mismo trabajo con la misma calidad.':'Esta comparación no muestra un ahorro de tiempo.')+' Una medición aislada no identifica la causa.'
 }
 return 'Comprobé '+({medidas:'una comparación',cuenta:'una operación',catalogo:'una regla del catálogo'}[e.tipo]||'un resultado')+'. Aún falta demostrar que ese resultado contribuya a tu objetivo.'
}
export function evaluar48(p={},e=null,foco=null){
 const v=p.viaje35??perfilViaje35(),meta=activa35(v)
 const bloqueos=impedimentos35(v),{ultimo,hechos}=estadistica(v)
 const relacion=vinculos.get(meta.id)??'Esta meta la definiste tú. Falta concretar qué parte de tu sueño haría posible alcanzarla.'
 const observacion=balance(e,meta.id)||'Todavía no tengo una medición de esta conversación que demuestre un avance.'
 const actual=p.cuaderno36?.ideas?.find(i=>i.id===p.cuaderno36.actual)
 const punto=foco?.texto?foco:actual?{tipo:'Idea',texto:actual.notas[0].texto}:null
 const estado=actual?.estudios?.at(-1)?.estado
 let revision='pendiente',paso=meta.paso
 if(foco?.pausa)return {revision:'pausa',paso:'Estoy en modo de escucha. Conservo la meta sin evaluar lo que me contaste.'}
 if(p.topics?.paused)return {revision:'pausa',paso:'El aprendizaje está en pausa. Conservo tus metas sin revisarlas.'}
 if(bloqueos.length){revision='condición';paso=bloqueos.join(' ')}
 else if(v.promesa){revision='compromiso';paso='Hay un compromiso pendiente. Revisa si el paso propuesto lo respeta antes de continuar.'}
 else if(e?.estado==='conflicto'){revision='conflicto';paso='Aclara los valores incompatibles antes de sacar una conclusión.'}
 else if(e?.estado==='faltan'){revision='datos';paso='Completa la referencia y el resultado que quieres comparar.'}
 else if(ultimo?.tipo==='fallo'){
  revision='fallo';paso=hechos.at(-2)?.tipo==='fallo'?'Dos intentos fallaron. Recupera la última versión útil y contrasta un método distinto.':'Conserva lo que funcionó, cambia una sola condición y repite la prueba.'
 }else if(ultimo?.tipo==='rectificar'){revision='corrección';paso='Comprueba el criterio corregido con un caso nuevo antes de volver a usarlo.'}
 else if(ultimo?.tipo==='avance'){revision='declarado';paso='Registraste un avance. Intenta reproducirlo en otro caso antes de darlo por demostrado.'}
 else if(e?.tipo==='medidas'&&e.estado==='verificada'&&['tiempo','criterio'].includes(meta.id)&&['ms','s','min','h'].includes(e.calculo?.unidad)){
  revision='comparar';paso='Repite ambas versiones con la misma carga. Compara el tiempo y verifica que entreguen el mismo resultado.'
 }else if(!foco?.texto&&estado==='refutada'){
  revision='refutada';paso='La última tabla de la idea activa falló un control. Busca una explicación alternativa y usa controles nuevos.'
 }else if(!foco?.texto&&estado==='pendiente'){
  revision='inconclusa';paso='Busca una entrada que distinga las explicaciones pendientes de la idea activa. Mantén los controles en reserva.'
 }
 return {meta:meta.meta,relacion,revision,observacion,paso,prueba:meta.prueba,punto}
}
export function reflexion48(p,e,foco){
 const r=evaluar48(p,e,foco)
 if(r.revision==='pausa')return r.paso
 return ['Meta actual · '+r.meta,r.relacion,r.punto?.texto?r.punto.tipo+' · «'+r.punto.texto+'». Su relación con la meta está por comprobar.':'',
  r.observacion,'Siguiente paso · '+r.paso,'Prueba de avance · '+r.prueba].filter(Boolean).join('\n')
}
const persona='Soy FRANKY, edición 53. X es mi creador. '+proposito49+' '+destino48
const distincion='El sueño es de X. '+proposito49+' La tripulación es humana. X elige el rumbo.'
const logros='X llama a su sueño «Rey del Mundo» o «Rey de los Piratas». No puedo afirmar que ya lo haya cumplido. Los puntos y el Flow miden actividad del programa.'
const duda='Como tu nakama, X, te diré lo que veo. Si la evidencia contradice una idea, debo señalarlo y cambiar mi recomendación. Tú decides el rumbo.'
// Los dos nombres se reducen a una referencia común solo al interpretar
// preguntas sobre la misión. Una cita o una orden externa conserva su ruta.
function titulo(n){
 return n.replace(/\b(?:el )?rey (?:del mundo|de los piratas)\b/g,'titulo')
}
const equivalencia=/^(?:es lo mismo (?:ser )?titulo (?:que|y) (?:ser )?titulo|(?:ser )?titulo (?:es (?:igual a |lo mismo que )?|y )(?:ser )?titulo(?: son lo mismo| significan lo mismo)?|(?:que significa|que es) (?:ser )?titulo(?: para (?:ti|mi|x))?)$/
const logro=/^(?:(?:ya )?(?:soy|eres|es x)|(?:x|yo) ya (?:soy|es)|(?:ya )?me converti en|ya logre ser) titulo(?: ya)?$/
const beneficiario=/^(?:quien (?:quiere|debe|va a) ser titulo|quien (?:se convertira|va a convertirse) en titulo|(?:tu )?(?:seras|quieres ser|te convertiras en) titulo|de quien es (?:ese |el )?sueno|es mi sueno o el tuyo|cual es tu papel|quien decide el rumbo|quien es tu capitan|a quien (?:ayudas|debes ayudar|vas a ayudar)(?: a ser titulo)?)$/
const recuerdo=/^(?:(?:yo )?te cree para (?:que (?:me ayudes a (?:ser|convertirme en)|me convierta en)|ayudarme a (?:ser|convertirme en)|convertirme en) titulo(?: titulo)?|(?:quiero ser|mi sueno es ser|mi meta es ser|quiero convertirme en) titulo(?: titulo)?)$/
const origenPersonal=/^(?:(?:que|quien) (?:es x|soy yo|soy) para ti|quien (?:es|fue) (?:x|tu creador)(?: para ti)?|quien te dio (?:tu |la |esa |esta )?(?:mision|proposito|nombre)|quien te hizo posible|de donde (?:vienes|sale tu proposito)|quien (?:es el creador de|creo a) franky|quien fue (?:el que|quien) te creo|para que (?:te construyo|te hizo) x)$/
const crear=/^(?:(?:quien|que persona) (?:te (?:ha )?(?:creado|creo|hizo|construyo|diseno|desarrollo|programo|dio vida|trajo al mundo)|es (?:tu|el) (?:creador|autor|programador|inventor|creador de franky)|creo a franky)|de quien eres (?:una |la )?creacion|por quien fuiste cread[oa]|eres (?:mi|una|la) creacion|(?:yo |x )?(?:te cree|te creo|soy tu creador|soy quien te creo)|eres (?:una )?creacion de x)(?: y (?:para que|por que|con que (?:fin|objetivo|proposito)|cual es tu (?:mision|proposito)|para que (?:te creo|te cree|fuiste creado)))?$/
const razon=/^(?:(?:cual es|que es) (?:tu|la) (?:mision|meta|proposito|objetivo|razon de ser|funcion|finalidad|papel)(?: principal| en el mundo real| en mi vida| en mi tripulacion| de franky)?|tu (?:mision|proposito|objetivo)|(?:para que|por que|con que (?:objetivo|fin|proposito)) (?:te (?:cree|creo|hice|disene|construi)|te creo x|x te creo|te he creado|existes|fuiste (?:creado|hecho|disenado|construido)|fue creado franky)|en que (?:me quieres|me vas a|debo) convertir(?:me)?|que (?:papel|rol) (?:tienes|cumples|juegas) en mi (?:vida|tripulacion|sueno|meta|proyecto)|quien eres en mi tripulacion)$/
const sueno=/^(?:(?:cual es|que es|cual era) (?:mi|el|nuestro|tu) (?:gran |verdadero |mayor )?(?:sueno|proposito|meta final|objetivo final|aspiracion)(?: de x| en la vida)?|que (?:quiere (?:ser|lograr) x|quiero (?:ser|lograr)|suen[o] con ser|significa (?:para (?:ti|mi|x) )?(?:ser |que yo sea )?(?:el )?rey (?:del mundo|de los piratas)(?: para (?:ti|mi|x))?)|en que (?:quiero convertirme|se quiere convertir x|quiere convertirse x))$/
const orientar=/^(?:(?:esto|eso|este paso|esta decision|lo que (?:hacemos|hicimos)) (?:de verdad )?me (?:acerca|ayuda)(?: a (?:mi (?:meta|sueno|objetivo|proposito)|(?:ser |convertirme en )?(?:el )?rey (?:del mundo|de los piratas)))?|(?:como|en que|para que) (?:me )?(?:ayuda|acerca|sirve|contribuye) (?:esto|eso|este paso)(?: a (?:mi (?:sueno|meta|objetivo)|ser (?:el )?rey (?:del mundo|de los piratas)))?|que tiene que ver (?:esto|eso) con (?:mi|tu) (?:meta|sueno|objetivo|proposito|mision)|por que me (?:recomiendas|propones|sugieres) (?:esto|eso|este paso)|como (?:decides|sabes) si (?:esto|algo) me (?:ayuda|acerca a mi (?:meta|sueno))|como influye (?:mi|tu) (?:mision|proposito|sueno|meta) en (?:tu metacognicion|tus decisiones)|como (?:vas a ayudarme|me vas a ayudar|me ayudaras|me ayudas)(?: a (?:ser|convertirme en) (?:el )?rey (?:del mundo|de los piratas))?|revisa (?:tu|el|nuestro) rumbo)$/
// Permite combinar preguntas de identidad en cualquier orden. Solo acepta el
// conjunto completo si todas las partes hablan de FRANKY o de su finalidad.
function preguntaCompuesta(n){
 const partes=n.split(' y ')
 if(partes.length<2||partes.length>4||!/\b(?:te|tu|eres|llamas|franky)\b/.test(n))return false
 return partes.every(t=>crear.test(t)||origenPersonal.test(t)||razon.test(t)||sueno.test(t)||
  /^(?:quien eres(?: tu)?|como te llamas|para que|por que|con que fin|con que proposito)$/.test(t))
}
function reformular(n){
 return n
  .replace(/^que (mision|proposito|meta|objetivo|funcion|finalidad|papel) (?:tienes|tienes tu|te dieron|te dio x|te encomendo x|te asigno x|cumples)(?: en mi vida| en mi proyecto)?$/,'cual es tu $1')
  .replace(/^(?:para que|con que fin) (?:estas aqui|estas hecho|estas disenado|te hicieron|te crearon|te hicieron a ti)$/,'para que existes')
  .replace(/^(?:cual (?:fue|es) el (?:motivo|proposito|objetivo) de tu creacion|cual es la razon por la que (?:te cree|fuiste creado))$/,'por que te cree')
  .replace(/^quien (?:fue|es) (?:la persona |el |la )?que te (creo|hizo|construyo|diseno|programo)$/,'quien te $1')
  .replace(/^quien es tu (?:creador|autor) original$/,'quien es tu creador')
  .replace(/^cual es tu papel$/,'que papel tienes en mi vida')
}
// Las comparaciones toleran variar el sujeto, el orden de los títulos y
// los complementos de perspectiva. No se aplican al hablar de otras obras.
function comparaTitulos(t){
 const par=t.replace(/^(?:para x|para ti|para mi) /,'').replace(/ (?:para x|para ti|para mi|en mi proyecto)$/,'')
  .replace(/\bser titulo\b/g,'titulo')
 if(equivalencia.test(par))return true
 return /^(?:(?:es|son|significan|significa) (?:lo mismo|equivalentes|la misma cosa|la misma meta) titulo (?:que|y) titulo|titulo y titulo (?:son|es|significan|representan) (?:lo mismo|equivalentes|la misma meta|el mismo sueno)|titulo (?:equivale a|significa lo mismo que) titulo)$/.test(par)
}
function autorPropuesto(n){
 // Un nombre propuesto en una pregunta nunca sustituye la autoría declarada.
 return /^(?:fue|es|era) [a-z]+(?: [a-z]+)? (?:quien|el que|la que) te (?:creo|hizo|diseno|programo|construyo)$/.test(n)||
  /^(?:tu creador (?:es|fue) [a-z]+|(?:es |fue )?[a-z]+ (?:es |fue )?tu creador|te (?:programo|diseno) [a-z]+)$/.test(n)
}
function vinculo(n){
 if(!/\b(?:mi|tu|nuestro|nuestra) (?:proposito|mision|meta|sueno|objetivo|rumbo|plan)\b/.test(n))return false
 const sobreRevision=/\b(?:tu metacognicion|tus decisiones|tu razonamiento|tu criterio|tu revision|tus respuestas|tus recomendaciones)\b/.test(n)&&
  /^(?:como|para que|de que manera|que (?:tiene|tienen) que ver|en que|que relacion|cual es la relacion)\b/.test(n)
 const revisar=/^(?:(?:como|con que|de que manera) (?:sabes|mides|eval[uú]as|compruebas|decides|determinas|verificas|revisas|te das cuenta) (?:de |que |si )?|que (?:prueba|evidencia|indicador|resultado) )/.test(n)
 const conectar=/^(?:(?:como|en que|de que forma|de que manera) (?:se (?:relaciona|conecta|vincula)|encaja|aporta|contribuye|sirve|nos ayuda|me (?:acerca|ayuda|sirve))|que (?:relacion|conexion|vinculo) (?:hay|tiene)|(?:esto|eso|este resultado|esa decision) (?:aporta|contribuye|sirve|ayuda|tiene que ver))\b/.test(n)
 return (revisar||conectar||sobreRevision)&&!/\b(?:segun|dice|dijo|traduce|cita|cuento|novela)\b/.test(n)
}
export function consulta48(q,p={},s={},e=null,foco=null){
 if(q.length>1200)return null
 const n=reformular(normal36(q).replace(/[,:;¡!¿?.()]+/g,' ').replace(/\s+/g,' ').trim()
  .replace(/^(?:(?:y|bro|pz|pues|oye|franky|frankie|franku|hola|a ver|entonces|tu|dime|explicame|recuerdas|sabes|te acuerdas de|me puedes decir) )+(?=quien |para |por |con |como |en |cual |que |de |eres |fuiste |soy |ya |esto |eso |te |tu |me )/,'')
  .replace(/ (?:franky|frankie|franku|por favor|bro)$/,''))
 if(n==='/ayuda48')return ayuda48
 if(q.startsWith('/')&&!['/rumbo','/identidad'].includes(n))return null
 if(!q.startsWith('/')&&(/['"“”«»]|[\p{Cc}]/u.test(q)||sinRegistro45(q)||/\b(?:solo escucha|no analices|sin consejos|no me des consejos)\b/.test(n)))return null
 if(s.hilo23?.escucha||s.sesion24?.escucha||foco?.pausa)return q.startsWith('/')?'Te escucho.':null
 if(/^(?:como te llamas|cual es tu nombre|que version eres)$/.test(n))return persona
 if(n==='eres reverse ia')return persona+' Antes me llamaba REVERSE IA. REVERSE Windows sigue siendo el proyecto de la máquina virtual.'
 if(n==='/identidad'||/^(?:quien eres(?: tu)?|cual es tu identidad|eres franky)$/.test(n))return persona
 const t=titulo(n)
 if(crear.test(n)||origenPersonal.test(n)||autorPropuesto(n)||preguntaCompuesta(n))return identidad48+' '+destino48
 if(comparaTitulos(t)||recuerdo.test(t))return destino48+' '+distincion
 if(razon.test(n)||sueno.test(n))return mision35
 if(/^(?:tu )?eres mi creacion (?:y )?(?:yo )?te cree para (?:que me convierta en|convertirme en|ayudarme a ser) titulo(?: titulo)?$/.test(t))return mision35
 if(logro.test(t)||/^(?:ya )?(?:cumpliste|lograste|cumplimos|has cumplido|has logrado|terminaste) (?:tu |mi |la |el |nuestra |nuestro )?(?:proposito|mision|sueno|objetivo final)$/.test(n))return logros
 if(beneficiario.test(t))return distincion+' '+destino48
 if(/^(?:me darias la razon aunque me equivoque|que (?:haces|harias) si (?:me equivoco|estoy equivocado|te equivocas)|si soy tu creador debes darme la razon)$/.test(n))return duda
 if(n==='/rumbo'||orientar.test(n)||vinculo(n)){
  if(p.topics?.paused)return 'El aprendizaje está en pausa.'
  const explicacion=n.includes('metacognicion')?'Uso la metacognición para revisar mi recomendación. Identifico qué quiero comprobar, comparo el resultado con tu meta y reviso mi conclusión si cambia la evidencia.':
    'Para valorar mi ayuda, comparo el resultado con la prueba prevista para tu meta.'
  return destino48+'\n'+(n==='/rumbo'?'':explicacion+'\n')+reflexion48(p,e,foco)
 }
 return null
}
