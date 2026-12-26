import {crearSilabas70} from './silabas70.mjs'
import {crearOrdenar70} from './ordenar70.mjs'
import {crearAtributo70} from './atributo70.mjs'
import {crearVigencia70} from './vigencia70.mjs'
import {crearEscala69} from './escalar69.mjs'
import {crearSeleccion69} from './seleccion69.mjs'
import {crearMapa69} from './mapear69.mjs'
import {crearFlujos69} from './flujos69.mjs'
import {crearInduccion69} from './inducir69.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {normal59 as n} from './indice59.mjs'
export const ayuda69=[
 'FRANKY 70 · Relaciones entre ejemplos',
 'Enséñame dos o más pares, por ejemplo «En el taller, 2 piezas dan 7 puntos, 4 piezas dan 11 puntos y 7 piezas dan 17 puntos».',
 'Prueba «Si traslado esa regla a mi huerto, ¿cuántos puntos me dan 9 semillas?» y «¿Dónde deja de funcionar?».',
 'También puedo seguir una regla de orden, comparar las funciones de objetos y distinguir etapas simultáneas de etapas sucesivas.',
 'Ensaya «Observa el patrón. A B C → B C A.» y luego «En otro juego tengo Azul Verde Rojo. ¿Cómo quedan con esa regla?».',
 '/regla69 · pista y relación. /prueba69 · comprobación. /limite69 · cuándo dejaría de aplicarse.',
 '/ancla69 nombre · conserva una hipótesis de números, posiciones u orden en este hilo. /retoma69 nombre · vuelve a ella. /anclas69 · lista. /olvida69 nombre · retira la hipótesis.',
 'Puedes decir «Guarda esa regla como faro» y «Retoma la regla faro». Las notas solo viven en este hilo. /nuevo o /pausa las eliminan.'
].join('\n')
const preguntaLimite=/^(?:y |pero |entonces )?(?:(?:donde|cuando|como|en que (?:caso|situacion|condiciones)|por que) (?:se rompe|dejaria de (?:funcionar|valer|aplicar|servir)|deja de (?:funcionar|servir|aplicar|valer)|falla|fallaria|no (?:vale|funciona|sirve|aplica))(?: (?:esa |esta |ese |este |el |la )?(?:relacion|idea|patron|regla|analogia|eso|comparacion))?|cuales son (?:sus |los )?limites|que (?:invalidaria|romperia|refutaria) (?:ese |esa |la |el )?(?:patron|regla|analogia|idea|hipotesis)|dame un contraejemplo|y si (?:hay|tienen?|cambia|existe) (?:una? )?(?:prioridad|limite|excepcion|tope))$/
const preguntaPrueba=/^(?:y |pero |entonces )?(?:como (?:lo )?(?:sabes|comprobaste|calculaste|demuestras|supiste|verificaste|dedujiste|compruebas|inferiste)|como llegaste a (?:eso|ese resultado)|por que|de donde (?:lo )?(?:sacaste|salio)|en que te basas|explica(?:me)? (?:eso|tu respuesta|el calculo)|compruebalo|demuestralo|verificalo)$/
const preguntaRegla=/^(?:y |entonces )?(?:que (?:regla|patron|idea|relacion) (?:viste|usaste|encontraste|descubriste|aprendiste|seguiste|aplicaste|se mantiene|se conserva)|que se conserva|cual (?:fue|es) (?:la |el )?(?:regla|patron|relacion)|(?:explicame|dime|recuerda) (?:la regla|el patron))$/
const pista=r=>[r.regla||r.patron,r.fuente?'Me basé en «'+r.fuente+'».':''].filter(Boolean).join(' ')
const sinRegla='No tengo una relación activa de esta edición. Dime los ejemplos o el criterio de partida.'
export function crearCruce69(){
 const mapa=crearMapa69(),flujos=crearFlujos69(),induccion=crearInduccion69()
 const ordenar=crearOrdenar70()
 const silabas=crearSilabas70()
 const marca=crearAtributo70(),vigencia=crearVigencia70(),escala=crearEscala69(),seleccion=crearSeleccion69()
 const anclas=new Map()
 let ultimo=null
 function soltar(){silabas.borrar();ordenar.borrar();marca.borrar();vigencia.borrar();escala.borrar();seleccion.borrar();mapa.borrar();flujos.borrar();induccion.borrar();ultimo=null}
 function borrar(){soltar();anclas.clear()}
 function turno(q){
  if(typeof q!=='string'||q.length>850||/[\p{C}]/u.test(q)||reservado24(q)||sinRegistro45(q)){soltar();return null}
  const t=n(q)
  if(q==='/ayuda69')return ayuda69
  const breve=t.replace(/^(?:(?:oye|franky|pz|pues|ok|va|a ver|bro) )+/,'').replace(/ (?:xd|bro)$/,'')
  if(induccion.copiar()?.tipo==='pares'&&!/\d/.test(t)){
   if(/^(?:(?:no me convence|no estoy segur[oa]|lo dudo|tengo dudas|no te creo)(?: y )?)?(?:si te (?:estas equivocando|equivocas|equivocaste)|estas segur[oa]|y si te equivocas|como lo (?:verificas|comprobar[ií]as))$/.test(breve)||/^(?:lo dudo|no me convence|no estoy segur[oa]|y si estas mal|puedes estar equivocado)$/.test(breve))
    return 'Es razonable dudar. Conservo los ejemplos como los diste. '+induccion.contrastar()
   if(/^(?:y )?como (?:la |lo )?(?:pondrias a prueba|comprobarias|verificarias|probar[ií]as)(?: (?:sin|con|usando|dejando) .*)?$/.test(breve))return induccion.contrastar()
  }
  if(q==='/contrasta70'||induccion.copiar()?.tipo==='pares'&&/^(?:y |entonces )?(?:que (?:dato|ejemplo|observacion|resultado|prueba) (?:te haria cambiar de opinion|(?:refutaria|contradiria|invalidaria) (?:tu|esa|la) (?:regla|hipotesis|prediccion))|(?:pon|ponla|ponlo) a prueba(?: (?:esa|la) regla)?|como (?:comprobarias|verificarias|probar[ií]as|pondr[ií]as a prueba) (?:esa|tu|la) (?:hipotesis|regla|prediccion)(?: sin .*)?|(?:prop[oó]n|dime|dame) (?:una prueba nueva|un caso nuevo|un contraejemplo))$/.test(t))return induccion.contrastar()
  if(q==='/anclas69')return anclas.size?'Solo en este hilo guardé '+[...anclas.keys()].join(', ')+'.':'No tengo reglas con nombre en este hilo.'
  if(['/regla69','/prueba69','/limite69'].includes(q))return !ultimo?sinRegla:q==='/regla69'?pista(ultimo):q==='/prueba69'?ultimo.prueba:ultimo.limite
  let m=q.match(/^\/(ancla|retoma|olvida)69 (.{1,28})$/u)
  if(!m)m=t.match(/^(guarda|nombra|recuerda|anota) (?:esta|esa|la) (?:regla|hipotesis|relacion) (?:con el nombre de |como )([a-zñ0-9 ]{1,28})$/u)||t.match(/^(retoma|recupera|olvida) (?:la |esa )?(?:regla|hipotesis|relacion) ([a-zñ0-9 ]{1,28})$/u)
  if(m){
   const k=n(m[2])
   if(!/^[\p{L}][\p{L}\d ]{0,27}$/u.test(k))return 'Elige un nombre corto que comience con una letra.'
   if(m[1]==='olvida'){
    const existe=anclas.delete(k)
    soltar()
    return existe?'Retiré «'+k+'» y solté la regla activa.':'No tenía «'+k+'».'
   }
   if(m[1]==='retoma'||m[1]==='recupera'){
    soltar()
    if(!anclas.has(k))return 'No tengo una regla llamada «'+k+'» en este hilo.'
    const {h,r}=anclas.get(k)
    induccion.restaurar(h)
    ultimo=r
    if(r.duda)return 'La hipótesis «'+k+'» sigue en duda. '+r.texto
    return 'Retomo «'+k+'». '+pista(r)
   }
   const h=induccion.copiar()
   if(!h||!ultimo||ultimo.duda)return 'Puedo conservar una regla de pares numéricos, posiciones u orden cuando el ejemplo la respalde.'
   if(anclas.has(k))return 'Ya existe «'+k+'». Si quieres cambiarla, retírala con /olvida69 '+k+'.'
   if(anclas.size>=8)return 'Este hilo ya tiene ocho reglas con nombre. Retira una para incluir otra.'
   anclas.set(k,{h,r:ultimo})
   return 'Llamaré «'+k+'» a esta hipótesis mientras dure el hilo. '+ultimo.patron
  }
  if(q.startsWith('/')){soltar();return null}
  if(/^(?:borr\w*|olvid\w*|elimin\w*|descart\w*) (?:todo|las (?:reglas|asociaciones)|mis asociaciones|lo anterior|el hilo)/.test(t)){borrar();return null}
  if(/^(?:otro tema|cambiemos (?:de tema|el tema)|cambio de tema|otra cosa|olvida (?:eso|la regla)|ya no uses esa regla|pasemos a otra cosa)/.test(t)){soltar();return null}
  if(ultimo){
   if(preguntaPrueba.test(t))return ultimo.prueba
   if(preguntaLimite.test(t))return ultimo.limite
   if(preguntaRegla.test(t))return pista(ultimo)
  }
  const rordenar=ordenar.turno(q)
  const rsilabas=silabas.turno(q)
  const etiqueta=marca.turno(q),v=vigencia.turno(q)
  const e=escala.turno(q),s=seleccion.turno(q)
  const r=induccion.turno(q)
  const f=flujos.turno(q)
  const a=mapa.turno(q)
  // Una relación estructural con ambos extremos identificados es más informativa
  // que una duda genérica sobre una regla que falta.
  const salida=rsilabas||rordenar||etiqueta||v||s||e||(r&&!r.duda?r:null)||f||a||r
  if(salida?.texto){
   // Una corrección o contradicción del mismo episodio debe viajar también
   // con las copias nombradas. Cambiar de dominio no altera la nota original.
   if(salida===r&&r.enmienda){
    for(const [nombre,guardada] of anclas){
     if(guardada.h.tipo==='pares'&&guardada.r.fuente===r.enmienda)anclas.set(nombre,{h:induccion.copiar(),r})
    }
   }
   if(salida!==rordenar)ordenar.borrar()
   if(salida!==rsilabas)silabas.borrar()
   if(salida!==etiqueta)marca.borrar()
   if(salida!==v)vigencia.borrar()
   if(salida!==e)escala.borrar()
   if(salida!==s)seleccion.borrar()
   if(salida!==r)induccion.borrar()
   if(salida!==f)flujos.borrar()
   if(salida!==a)mapa.borrar()
   ultimo=salida
   return salida.texto
  }
  if(!induccion.copiar()&&!vigencia.activa())ultimo=null
  return null
 }
 return {turno,soltar,borrar}
}

