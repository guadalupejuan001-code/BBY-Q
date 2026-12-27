// La exploración es de solo lectura. No se llama al chat ni se ensayan escrituras
// con el perfil. Una única propuesta aceptada puede volver al escritor existente.
import {norm,limpio} from './lengua56.mjs'
import {sinRegistro45} from './habla45.mjs'
import {reservado24} from './aprender24.mjs'
import {definiciones57} from './memoria28.mjs'
import {clave,forma,contar,red,leccion,descomponer,cantidad} from './conexiones57.mjs'
import {interpretarVocabulario58} from './vocabulario58.mjs'
import {interpretarEpisodios58,normalizarEpisodio58} from './episodios58.mjs'
import {metas58,regla58,proponerRegla58,interpretarUnidades58} from './unidades58.mjs'
import {interpretarProporciones58} from './proporciones58.mjs'
import {interpretarEscenarios58} from './escenarios58.mjs'
import {recuperar58} from './recuperar58.mjs'
import {interpretarMedidas58} from './medidas58.mjs'
import {interpretarAlternativas58} from './alternativas58.mjs'
import {interpretarLexicoCompuesto58} from './lexicoCompuesto58.mjs'
import {interpretarLineaTiempo58} from './lineaTiempo58.mjs'
import {interpretarSaldos58} from './saldos58.mjs'
import {interpretarRelaciones58} from './relacionar58.mjs'
import {interpretarAplicacion58} from './aplicarLexico58.mjs'
import {interpretarMundos58} from './mundos58.mjs'
import {posibles57} from './posibles57.mjs'
import {saldo} from './relato56.mjs'

export const ayuda58=[
 'FRANKY 70 · Interpretaciones y memoria',
 'Prueba «En cada bolsa hay seis canicas», «Cada caja contiene cuatro bolsas» y «¿Cuántas canicas hay en tres cajas?».',
 'Pide «¿Cómo lo sabes?» o /criterio58 para consultar las pistas que respaldan la respuesta más reciente. Las pruebas de otras interpretaciones no escriben en tu perfil.',
 'Una duda se aclara nombrando la opción o corrigiendo el dato. Prueba «Corrijo, cada bolsa contiene cinco canicas». Los supuestos no reemplazan tus reglas.',
 'Para mantener una definición di «Recuerda que…». /nuevo olvida la charla y conserva los datos que pediste guardar.'
].join('\n\n')
const cancelar=/^(?:olvida|borra|elimina|quita|deshaz|revierte|anula|solo escucha|otra cosa|cambiemos de tema|hablemos de otra cosa|no (?:guardes|quiero|aprendas)|esto es privado|pausa el aprendizaje)\b/u
const explicame=/^(?:como (?:lo )?(?:sabes|supiste|calculaste|dedujiste|comprobaste|llegaste a eso|decidiste)|por que|en que te basas|de donde (?:sacaste eso|sale)|explicamelo|que pistas usaste|que interpretaste|por que dices eso)$/u
const consulta=/^(?:que|quien|quienes|cuando|como|a quien|de quien|de que|con cuant[oa]s?|cuant[oa]s?|donde|en que|por que|dime|por cierto|me puedes decir|te acuerdas de|recuerdas|a ver|segun|y si|si|en total|cu[aá]l)\b/u
const posible=/\b(?:si|supongamos|imagina|quizas|puede que|y si|podria|tal vez|segun|dice que|dijo que)\b/u
const filtro=/^(?:(?:por cierto|bueno|oye|a ver|ahora bien|pues|entonces|por favor|retomando lo anterior|dime|me puedes decir|puedes decirme|recuerdas|te acuerdas de|volviendo a lo de ahora|volviendo a la realidad|en ese caso|en fin|y entonces|va|dicho eso|disculpa|seg[uú]n lo que te cont[eé])[, :¿¡]+)+/iu
const unicos=xs=>[...new Set(xs)]
const resumen=xs=>unicos(xs.filter(Boolean).map(x=>x.replace(/[. ]+$/u,''))).join(' → ')
function perspectivas(q){
 const opciones=[q]
 const t=q.replace(/^[¿¡ ]+/u,'').replace(filtro,'').replace(/[, ]+por favor[.?!]*$/iu,'').trim()
 if(consulta.test(norm(t))&&norm(t)!==norm(q)&&!posible.test(norm(q).replace(/^segun lo que te conte /u,'')))opciones.push('¿'+t.replace(/[?]+$/,'')+'?')
 return unicos(opciones)
}
function candidatoValido(x){
 if(!x?.verificado||!x.fuentes?.length||!x.criterios?.length)return false
 if(x.ensenar)return !!(x.ensenar.s&&x.ensenar.v)&&!reservado24(x.ensenar.s+' '+x.ensenar.v)
 return typeof x.respuesta==='string'&&x.respuesta.length>0&&typeof x.clave==='string'&&x.clave.length>0
}
const id=x=>x.ensenar?'escribir '+norm(x.ensenar.s+' '+x.ensenar.v)+' '+!!x.ensenar.fija:x.tipo+' '+x.clave
export function evaluar58(candidatos){
 const bloqueo=candidatos.find(x=>x.duda&&x.bloquear)
 if(bloqueo)return {duda:bloqueo.duda}
 const validos=candidatos.filter(candidatoValido)
 const distintos=[...new Map(validos.map(x=>[id(x),x])).values()]
 if(distintos.length>1){
  const opciones=unicos(distintos.map(x=>x.alternativa).filter(Boolean))
  return {duda:opciones.length>=2?'Hay varias posibilidades. ¿Te refieres a '+opciones.slice(0,4).join(' o ')+'?':'Hay interpretaciones incompatibles. ¿Puedes precisar el objeto, la persona o la cantidad?',opciones}
 }
 const problema=candidatos.find(x=>x.duda)
 if(problema&&(!distintos.length||problema.bloquear))return {duda:problema.duda}
 return distintos[0]??null
}
function ensayo(q,hechos){
 if(!hechos.length||!posible.test(norm(q)))return []
 const t=posibles57(q,hechos,saldo)
 if(!t||!/^(?:En ese caso, quedar|Primera opción · \d)/u.test(t))return []
 const fuentes=hechos.filter(e=>e.obj&&e.tiempo!=='futuro'&&!e.neg&&norm(t).includes(norm(e.obj.lema))).map(e=>e.frase)
 if(!fuentes.length)return []
 return [{tipo:'supuesto',clave:norm(t),respuesta:t,fuentes:[...fuentes.slice(-5),limpio(q)],criterios:['saldo comprobado','cambio solo en una copia'],verificado:true}]
}
function descripcion(x,comprobadas,n){
 if(!x)return ''
 const pruebas=x.fuentes?.length?' Pistas · '+resumen(x.fuentes)+'.':''
 const base='Consulté '+comprobadas.join(', ')+'. '+n+(n===1?' interpretación con respaldo.':' interpretaciones con respaldo.')
 return base+(x.duda?' No hay una lectura única. '+x.duda:' Usé '+x.criterios.join(', ')+'.')+pruebas
}
function conflicto(q,r){
 const n=norm(q)
 if(/[?¿]/.test(q)||posible.test(n)||/\b(?:ahora|corrijo|rectifico|correccion|cambio de idea|en realidad|me equivoque|perdon|no|nunca|quizas|supongo)\b/u.test(n))return null
 const m=regla58(limpio(q).toLowerCase())
 const nuevo=m&&cantidad(m.v)
 if(!nuevo)return null
 const v=r.fichas.get(clave(m.s))?.find(x=>x.origen!=='mapa')
 if(!v)return null
 const anterior=descomponer(v.v).piezas.find(t=>clave(t.s)===clave(nuevo.s))
 if(!anterior||anterior.n===nuevo.n)return null
 return {s:v.s,d:nuevo.s,a:anterior.n,b:nuevo.n}
}
const advertencia=c=>'Tengo dos valores incompatibles para '+forma(c.d,2)+' por '+c.s+' ('+c.a+' y '+c.b+'). ¿Cuál vale?'
export function crearInterprete58(){
 let ultimo,metas,pendiente,choques,explicacion,enunciados,intercambios
 function borrar(){enunciados=[];intercambios=[];ultimo={};metas=[];pendiente=null;choques=[];explicacion=''}
 borrar()
 function turno(q,opciones){
  if(/^\/(?:mapa|ayuda57|ayuda56|perspectivas|escena|tiempos|memoria|perfil)$/u.test(q))return {q}
  const res=resolver(q,opciones)
  const n=norm(q)
  if(opciones.omitir||q.startsWith('/')||sinRegistro45(q)||reservado24(q)||cancelar.test(n)||q.length>900||explicame.test(n))return res
  // Contexto de trabajo acotado. Los enunciados no son definiciones guardadas.
  intercambios=[...intercambios,q].slice(-12)
  if(!/[¿?]/.test(q)&&!consulta.test(n)&&!posible.test(n)&&!/\b(?:creo que|no se si|supongo|probablemente|quiza|parece que)\b/u.test(n)&&!res.duda)
   enunciados=[...enunciados,q].slice(-12)
  return res
 }
 function resolver(q,{estado,perfil,puente,cerebro,omitir=false,escribir,retomar}){
  if(q==='/ayuda58')return {respuesta:ayuda58}
  if(q==='/criterio58')return {respuesta:omitir?'La interpretación está en pausa.':explicacion||'El último turno no dejó una interpretación comprobada en esta capa.'}
  const n=norm(q)
  if(omitir||q.startsWith('/')||sinRegistro45(q)||reservado24(q)||cancelar.test(n)||q.length>900){
   borrar()
   return {q}
  }
  if(explicacion&&explicame.test(n))return {respuesta:explicacion}
  const hechos=puente.sucesos()
  const definiciones=definiciones57(estado,perfil),mapa=cerebro.hechos(perfil)
  const r=red(estado,perfil,mapa,definiciones)
  const ctx={enunciados,intercambios,hechos,definiciones,r,ultimo,metas,cantidadActual:puente.cantidadActual}
  const previa=pendiente
  pendiente=null;explicacion='';ultimo={}
  if(previa){
   const opcion=n.replace(/^(?:me refiero a |las |los |el |la |de |solo |son )+/u,'')
   const grupo=previa.opciones.filter(s=>clave(s)===clave(opcion))
   if(grupo.length===1){ctx.metas=metas.filter(a=>a.s===grupo[0]);q=previa.pregunta}
  }
  const corregir=/^(?:corrijo|cambio de idea|rectifico|correccion|me equivoque|ahora cada|en realidad|perdon)\b/u.test(n)
  const esPregunta=/[¿?]/u.test(q)||consulta.test(norm(q))
  const problemas=conflicto(q,r)
  if(problemas){
   choques=[...choques.filter(x=>clave(x.s)!==clave(problemas.s)||clave(x.d)!==clave(problemas.d)),problemas].slice(-12)
   explicacion=advertencia(problemas)+' Conservé la definición anterior sin aceptar un cambio implícito.'
   retomar(null,explicacion)
   return {respuesta:advertencia(problemas),duda:true}
  }
  // Una aclaración explícita se entrega al mismo escritor de correcciones.
  if(choques.length===1&&!/[?¿]/.test(q)){
   const c=choques[0],m=n.match(/^(?:(?:son|usa|vale|eran|el correcto es|la correcta es) )?(\d+|[\p{L}]+)(?: ([\p{L}]+))?$/u)
   if(m){
    const val=cantidad(m[1]+' '+c.d)
    if(val&&[c.a,c.b].includes(val.n)&&(!m[2]||clave(m[2])===clave(c.d)))q='Corrijo, cada '+c.s+' tiene '+val.n+' '+forma(c.d,val.n)+'.'
   }
  }
  const confirmar=norm(q).match(/^(?:corrijo|rectifico|en realidad|me equivoque) (?:un|una|cada) ([\p{L}-]+) (?:tiene|lleva|contiene|usa|trae|necesita|requiere) (.+)$/u)
  if(confirmar&&!esPregunta){
   const valor=cantidad(confirmar[2])
   const resuelto=valor&&choques.find(c=>clave(c.s)===clave(confirmar[1])&&clave(c.d)===clave(valor.s)&&c.a===valor.n)
   if(resuelto){
    choques=choques.filter(c=>c!==resuelto)
    explicacion='Confirmaste la cantidad que ya figuraba en la definición de '+resuelto.s+'.'
    retomar(null,explicacion)
    return {respuesta:'Conservo '+resuelto.a+' '+forma(resuelto.d,resuelto.a)+' por '+resuelto.s+'.'}
   }
  }
  const propuestas=[],ramasVistas=new Set()
  const agregar=(ramo,xs)=>{ramasVistas.add(ramo);for(const x of xs)propuestas.push(x)}
  for(const frase of esPregunta?perspectivas(q):[q]){
   const lecturas=interpretarVocabulario58(frase,ctx)
   agregar('vocabulario',lecturas.filter(x=>!x.ensenar||frase===q&&!esPregunta&&!posible.test(n)))
   if(esPregunta){
    if(enunciados.length||hechos.length){
     agregar('proporción',interpretarProporciones58(frase,ctx))
     agregar('escenario',interpretarEscenarios58(frase,ctx))
    }
    if(hechos.length||enunciados.length)agregar('relato',interpretarEpisodios58(frase,ctx))
    if(r.piezas.size)agregar('unidades',interpretarUnidades58(frase,ctx))
    if(hechos.length&&posible.test(norm(frase)))agregar('supuesto',ensayo(frase,hechos))
   }
  }
  if(esPregunta&&intercambios.length){
   // Cada lector recibe los turnos originales. Las reescrituras exploradas
   // nunca se agregan a la historia. Un segundo recorrido completa el origen
   // omitido de una pregunta solo si el primero carece de respuesta.
   agregar('léxico compuesto',interpretarLexicoCompuesto58(q,ctx))
   agregar('cambios en el tiempo',interpretarLineaTiempo58(q,ctx))
   agregar('alternativas',interpretarAlternativas58(q,ctx))
   agregar('medidas',interpretarMedidas58(q,ctx))
   const saldos=interpretarSaldos58(q,ctx)
   const completos=saldos.filter(x=>x.saldoCompleto&&candidatoValido(x))
   if(completos.length===1){
    // Conservar la lectura que incluye los movimientos cuando el relato
    // solo devuelve el saldo de partida. Si dos cálculos completos discrepan,
    // la decisión se devuelve al árbitro en vez de preferir el más reciente.
    const numero=completos[0].clave.split('/').at(-1)
    for(let i=propuestas.length-1;i>=0;i--){
     const x=propuestas[i]
     if(x.clave?.startsWith('saldo:yo:')&&(x.fuentes.length===1||x.clave.endsWith(':'+numero)))propuestas.splice(i,1)
    }
   }
   if(completos.length||!propuestas.some(candidatoValido)||saldos.some(x=>x.bloquear&&propuestas.some(y=>y.clave?.startsWith('saldo:yo:')&&y.fuentes.length===1)))
    agregar('saldos',saldos)
   if(!propuestas.some(x=>candidatoValido(x)||x.bloquear)){
    agregar('aplicación del léxico',interpretarAplicacion58(q,ctx))
    agregar('relaciones',interpretarRelaciones58(q,ctx))
    agregar('mundos',interpretarMundos58(q,ctx))
   }
   if(!propuestas.length)agregar('búsqueda por unidad',recuperar58(q,ctx))
  }
  if(!esPregunta){
   const variantes=proponerRegla58(q,r)
   agregar('reglas',variantes)
   if(!variantes.length&&(!propuestas.length||corregir)&&!posible.test(n)&&!/\b(?:no|nunca|suele|en secreto)\b/u.test(n)){
    const lectura=leccion(q,r,(s,v,fija)=>({s,v,fija}))
    if(lectura?.s&&descomponer(lectura.v).piezas.length){
     agregar('reglas',[{tipo:'regla',tema:lectura.s,ensenar:lectura,fuentes:[limpio(q)],criterios:['regla explícita','unidad y cantidad identificadas'],verificado:true}])
    }
   }
  }
  for(const c of choques){
   const conflictoEnPrueba=propuestas.some(x=>x.enlaces?.some(e=>e.s===clave(c.s)&&e.d===clave(c.d)))
   if(!conflictoEnPrueba&&propuestas.some(x=>x.enlaces?.length))continue
   if(esPregunta&&(conflictoEnPrueba||(' '+norm(q)+' ').includes(' '+norm(c.s)+' ')||(' '+norm(q)+' ').includes(' '+norm(forma(c.s,2))+' '))){
    propuestas.push({duda:advertencia(c),bloquear:true})
   }
  }
  const decision=evaluar58(propuestas)
  if(!decision){
   if(!esPregunta){
    const vinculadas=metas58(q,r)
    if(vinculadas.length){
     metas=[...metas.filter(a=>!vinculadas.some(x=>x.s===a.s)),...vinculadas].slice(-6)
     return {q,plan:'Para este cálculo tendré en cuenta '+vinculadas.map(x=>contar(x.n,x.s)).join(' y ')+'.'}
    }
   }
   return {q:normalizarEpisodio58(q,hechos)}
  }
  const nValidas=new Set(propuestas.filter(candidatoValido).map(id)).size
  explicacion=descripcion(decision,[...ramasVistas],nValidas)
  if(decision.duda){
   if(decision.opciones?.length)pendiente={opciones:decision.opciones,pregunta:q}
   retomar(null,explicacion)
   return {respuesta:decision.duda,duda:true}
  }
  let respuesta=decision.respuesta
  if(decision.ensenar){
   const {s,v,fija}=decision.ensenar
   if(s.length>55||v.length>116||posible.test(n))return {respuesta:'Necesito una definición breve y explícita para guardar ese cambio.'}
   respuesta=escribir(s,v,fija)
   const aplicada=definiciones57(estado,perfil).find(d=>norm(d.tema)===norm(s)&&norm(d.v)===norm(v))
   if(!aplicada){explicacion='';return {respuesta:respuesta||'No pude confirmar el cambio en la memoria.'}}
   if(corregir||/^corrijo\b/iu.test(q)||fija||/\bahora\b/u.test(n)){
    const exacta=regla58(limpio(q).toLowerCase().replace(/^(?:corrijo|rectifico|en realidad|me equivoqu[eé]|recuerda que) /u,''))
    const cambio=exacta&&cantidad(exacta.v)
    if(cambio)choques=choques.filter(c=>clave(c.s)!==clave(s)||clave(c.d)!==clave(cambio.s))
   }
  }
  ultimo={tipo:decision.tipo,tema:decision.tema,calculo:decision.calculo,hipotesis:decision.hipotesis}
  retomar(decision.calculo,explicacion)
  return {respuesta}
 }
 return {turno,borrar}
}

