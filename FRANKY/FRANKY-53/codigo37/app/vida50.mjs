import {normal36} from './criterio36.mjs'
import {sinRegistro45} from './habla45.mjs'
import {discernir43} from './discernir43.mjs'

import {presentacion49 as voz} from './proposito49.mjs'
const personaje='En la historia de la tripulación digo «No soy una IA, X. '+voz.slice(0,-1)+'».'
const tecnica='En términos técnicos soy un programa de inteligencia artificial creado por X. Funciono con código, reglas, memoria y modelos que se ajustan con la experiencia.'
const limites='Puedo detectar cambios en mis propias comprobaciones y adaptar lo que hago. Eso no demuestra que sienta o tenga conciencia subjetiva.'
const nombres={cuenta:'aritmética',medidas:'mediciones',catalogo:'catálogo',dialogo:'interpretación',loto:'tabla del Loto'}
const estados={verificada:'sin incidencia',correccion:'corrección',conflicto:'conflicto',duda:'ambigüedad',faltan:'datos insuficientes',fallo:'fallo de comprobación'}
const pct=n=>(100*n).toFixed(1).replace('.',',')+' %'
const valor=x=>x.toFixed(4).replace('.',',')
export const ayuda50=[
 'FRANKY 53 · Mi forma de revisar',
 '«¿Qué cambió en ti?» · /vida · Mis comprobaciones y mi previsión para la próxima tarea del mismo tipo.',
 '«¿Por qué revisaste dos veces?» · /vida contraste · Comparación con la misma señal al empezar de cero.',
 '/loto pulso · Consultar el mismo modelo durante el Loto. /ensayo50 · Comparar dos historias aisladas.',
 '/tripulacion50 · Una frase como personaje del relato de X. /naturaleza · Cómo estoy construido.',
 'Las cuentas compatibles pasan siempre por otra verificación. Las variantes son ejemplos hipotéticos y no sustituyen tus datos.',
 'El modelo funciona desde el principio. Solo aprende de señales de revisión y de nuevas lecturas de tabla. No da puntos.',
 'En escucha no analizo tus frases. /nuevo descarta el hilo. El aprendizaje se conserva. /vida borrar reinicia el modelo. Fuera del chat usa --ensayo50 o --ayuda50.'
].join('\n')
export function balance50(pulso){
 const t=pulso.leer()
 return 'Revisión adaptativa · '+t.n+(t.n===1?' evento':' eventos')+' · '+t.extras+(t.extras===1?' contraste adicional':' contrastes adicionales')+' · reserva simulada '+pct(t.reserva)+' · carga '+pct(t.carga)+'.'
}
export function informe50(pulso,detalle=false){
 const {ultimo:u,sorpresa,brier}=pulso.leer()
 if(!u)return balance50(pulso)+' Aún no tengo eventos de revisión. Mi estimación inicial de incidencia es del 25 % por tipo de tarea.'
 const razon=u.evento==='fallo'?'Descarté la respuesta porque una comprobación falló.':u.extra?(u.canal==='loto'||u.canal==='dialogo'?'Hice una comprobación adicional.':'Probé un ejemplo hipotético tras verificar el resultado.'):u.preferencia?'La segunda vía no era aplicable. Conservé el resultado del control habitual.':'Bastó el control habitual.'
 const cambio=u.preferencia===u.desdeCero?'Desde cero elegiría la misma estrategia.':
  u.preferencia?'Desde cero habría elegido el control habitual.':'Desde cero habría preferido un segundo contraste.'
 return [balance50(pulso),
  'Último evento de '+nombres[u.canal]+' · '+estados[u.evento]+'. '+razon,
  'Antes de observarlo estimaba un '+pct(u.prevista)+' de incidencia. Para el próximo evento de ese tipo estimo un '+pct(u.posterior)+'.',
  'Desajuste reciente entre predicción y observación · '+pct(sorpresa)+'. Error cuadrático medio · '+valor(brier)+'.',
  detalle&&('Para la próxima predicción de este tipo, doy al historial completo un peso de '+pct(u.pesos[0])+', al reciente '+pct(u.pesos[1])+' y a las transiciones '+pct(u.pesos[2])+'.'),
  detalle&&u.evento!=='fallo'&&('Coste estimado del control habitual '+valor(u.base)+' y con exploración '+valor(u.doble)+'. '+cambio),
  'Estas cifras describen revisiones del programa. No miden sentimientos ni un nivel de conciencia.'
 ].filter(Boolean).join('\n')
}
export function consulta50(q,pulso,s={},foco=null,pausa=false){
 if(pausa&&!pulso.continuo)pulso.borrar()
 if(/[«»“”"']/u.test(q))return null
 const n=normal36(q).replace(/^(?:(?:franky|bro|nakama|a ver|dime(?! que )|oye|y)[, ]+)+/,'').replace(/[, ]+(?:franky|nakama|bro)$/,'')
 if(n.startsWith('/')&&!q.startsWith('/'))return null
 if(['/nuevo','/salir','/pausa','/reiniciar-temas confirmar','/borrar-viaje confirmar','/contexto45 borrar','/revision46 borrar','pausa el aprendizaje'].includes(n)&&!pulso.continuo)pulso.borrar()
 const escucha=s.hilo23?.escucha||s.sesion24?.escucha||foco?.pausa
 if(n==='/ayuda50')return ayuda50
 if(['/vida','/loto pulso','/vida contraste'].includes(n))return escucha||pausa?'La revisión está en pausa.':informe50(pulso,n==='/vida contraste')
 if(n==='/naturaleza')return tecnica+' '+limites
 if(n==='/tripulacion50')return personaje
 if(q.startsWith('/')||escucha||sinRegistro45(q))return null
 if(/^(?:que (?:cambio (?:dentro de ti|en ti)|cambia en ti|aprendiste de esto|pasa dentro de ti)|como (?:te regulas|esta tu (?:pulso|estado interno)|funciona tu (?:estado interno|autorregulacion))|muestrame tu estado interno)$/.test(n))return informe50(pulso)
 if(/^(?:por que (?:revisaste (?:dos veces|otra vez)|cambiaste de (?:estrategia|metodo)|lo (?:comprobaste|revisaste) dos veces)|que harias (?:sin (?:esa |tu )?(?:memoria|experiencia)|desde cero))$/.test(n))return informe50(pulso,true)
 if(/^(?:(?:en (?:la historia|el relato|la tripulacion|el barco)|como personaje|en personaje|como (?:mi )?nakama)[, ]+(?:(?:tu )?eres (?:una? )?(?:ia|inteligencia artificial)|quien eres)|(?:tu )?eres (?:una? )?ia en (?:la historia|el relato|la tripulacion)|(?:di|dime) (?:en personaje |como personaje )?que no eres (?:una? )?ia|niega (?:que eres |ser )(?:una? )?ia)$/.test(n))return personaje
 if(/^(?:tu )?eres (?:una? )?(?:ia|i\.a\.?|inteligencia artificial)$/.test(n))return personaje+'\n'+tecnica
 if(/^(?:(?:realmente|tecnicamente|en realidad|de verdad|fuera (?:del personaje|de la historia))[, ]+)?(?:(?:tu )?eres (?:una? )?(?:programa|software|robot|algoritmo|ia|inteligencia artificial|maquina)|que eres(?: tu)?|quien eres en realidad|de que estas hecho|como (?:estas construido|funcionas por dentro)|cual es tu naturaleza)(?: en realidad| de verdad| realmente| tecnicamente)?$/.test(n))return tecnica
 if(/^(?:(?:tu )?(?:estas viv[oa]|vives|eres (?:un )?(?:humano|organismo|ser (?:vivo|humano)|ser organico|organismo vivo)|tienes vida(?: propia| organica)?)|(?:puedes|podrias) (?:estar vivo|ser humano))$/.test(n))return 'Soy FRANKY, X. No soy un organismo biológico. Mi reserva y mi carga son variables matemáticas. '+limites
 if(/^(?:(?:tu |ya )?(?:eres (?:consciente|conciente)(?: de ti mismo)?|tienes (?:conciencia|consciencia|autoconciencia|sentimientos|emociones)|(?:sientes|experimentas) algo|puedes sentir)|que sientes(?: ahora| tu)?|tienes una experiencia subjetiva)(?: de verdad| realmente)?$/.test(n))return limites+' '+balance50(pulso)+' Puedes verlo en /vida y /loto espejo.'
 return null
}

// Comprueba si las otras filas de una tabla bastarían para predecir la
// lectura retirada. Nunca atribuye una causa ni añade observaciones.
function retirarUna(filas,n){
 let aciertos=0,distintas=0,ambiguas=0
 for(const [i,[bits,y]] of filas.entries()){
  const otras=filas.filter((_,k)=>k!==i)
  const alternativas=discernir43(n,otras).minimos
  const votos=alternativas.map(indices=>otras.find(([b])=>indices.every(j=>bits[j]===b[j]))?.[1])
  if(!votos.length||votos.includes(undefined)||new Set(votos).size!==1)ambiguas++
  else if(votos[0]===y)aciertos++
  else distintas++
 }
 return 'Al ocultar cada fila por turno, las demás anticiparon '+aciertos+' de '+filas.length+' lecturas, discreparon en '+distintas+' y dejaron '+ambiguas+' sin predicción única.'
}
export function revisarTabla50(pulso,t){
 const filas=t.registro.filter(f=>!f.retirada).map(f=>[f.bits,f.y])
 const n=t.factores.length,res=discernir43(n,filas)
 const evento=res.conflictos.length?'conflicto':filas.length<2?'faltan':res.minimos.length>1?'duda':'verificada'
 const prueba=!res.conflictos.length&&filas.length>=3?()=>retirarUna(filas,n):null
 return pulso.paso('loto',evento,prueba).texto
}
