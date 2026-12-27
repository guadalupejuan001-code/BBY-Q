// Bitácora oral de un solo cambio. Solo recibe intervenciones del chat manual.
// Se distingue lo dicho por el interlocutor de lo que el motor puede comprobar.
import {normal59 as n} from './indice59.mjs'
const numero=s=>{
 const m=s.match(/^\s*(-?\d+(?:[.,]\d+)?)\s*([\p{L}%/²³]+(?: [\p{L}]+)?)?\s*$/u)
 if(!m)return null
 return {numero:Number(m[1].replace(',','.')),unidad:m[2]||''}
}
const limpiar=s=>s.trim().replace(/[!.]+$/,'')
function cotejar(a,b){
 if(!a||!b)return ''
 const x=numero(a),y=numero(b)
 if(x&&y&&x.unidad===y.unidad&&Number.isFinite(x.numero)&&Number.isFinite(y.numero)){
  return x.numero===y.numero?'Los valores que me diste coinciden. Un acierto aislado no valida todo el cambio.':
    'Los valores que me diste son distintos. Necesito comprobar que corresponden a la misma prueba antes de aceptar el cambio.'
 }
 if(a===b)return 'Las dos descripciones coinciden. Necesito una comprobación independiente.'
 return 'Aún necesito verificar si se cumplieron las condiciones y si lo observado corresponde a lo esperado.'
}
export function leccion62(){
 let paso,propia
 const borrar=()=>{paso=null;propia=null}
 function medir(dato){propia=dato}
 function medida(){
  if(!propia)return ''
  const cuenta=propia.bien+' aciertos'
  return 'Ejecuté la práctica local '+propia.seed+' y medí '+propia.bien+' aciertos de '+propia.n+'. '+
   (paso?.dato?('El dato comunicado por '+paso.voz+' fue «'+paso.dato+'». '+cotejar(paso.dato,cuenta)+' '):'')+
   'Esta medición solo cubre las frases de esa práctica.'
 }
 function repaso(){
  if(!paso)return medida()||'No hay una explicación de trabajo abierta en este hilo.'
  const {voz,accion,fin,espera,dato}=paso
  return [voz+' me explicó el cambio «'+accion+'»'+(fin?' y su finalidad «'+fin+'».':'.'),
    espera?'Predicción comunicada · '+espera+'.':'Todavía falta una predicción.',
    dato?'Observación comunicada · '+dato+'.':'Falta el resultado de una prueba.',
    cotejar(espera,dato),medida()||'Solo recibí el relato de '+voz+'. No ejecuté esa prueba por mi cuenta.'].filter(Boolean).join(' ')
 }
 function turno(q,agente){
  const t=n(q)
  if(q==='/leccion62')return repaso()
  const entrada=limpiar(q)
  const m=entrada.match(/^(?:franky[, ]+)?(?:(?:te explico(?: el cambio)?|te cuento lo que hago|cambio en curso)[, :]+)?((?:estoy|vamos a|voy a) (?:revis|correg|corrig|modific|conect|edit|integr|compar|comprob|prob|mejor|cambi|enseñ|separ|a[ñn]ad|actualiz|ajust|program|prepar|Midi|escrib|protegi)[^.!?]{1,210}?) (?:para (?:que )?|porque )([^.!?]{2,240})(?:[.!].*)?$/iu)
  if(m&&(agente||/^(?:franky )?(?:te explico|te cuento lo que hago|cambio en curso)/.test(t))){
   propia=null
   paso={voz:agente?'ChatGPT':'Mi interlocutor',accion:m[1],fin:m[2]}
   return 'Entiendo la finalidad que me explicas, «'+paso.fin+'». ¿Qué resultado esperas y qué observación te haría corregir el cambio?'
  }
  if(propia&&/^(?:lo comprobaste tu|que mediste|que comprobaste|que resultado obtuviste|que resultados obtuviste|quien (?:hizo|ejecuto) la prueba|como te fue en la practica)$/.test(t))return medida()
  if(!paso)return null
  if(/^(?:que (?:te )?(?:estoy|esta|estamos|esta chatgpt) (?:haciendo|cambiando|enseñando|explicando|modificando|corrigiendo|probando|revisando)|que (?:te )?(?:acabo de explicar|explique|explico chatgpt|explico el agente|entendiste|has entendido|aprendiste|cambiamos|dijo chatgpt)|por que (?:lo haces|lo estamos haciendo)|que falta comprobar|quien te explico (?:eso|el cambio)|quien (?:hizo|ejecuto) la prueba|lo comprobaste tu|cual fue la prediccion|cual es la diferencia)\b/.test(t))return repaso()
  if(/[?¿]/.test(q))return null
  const e=entrada.match(/^(?:espero(?: que)?|predigo(?: que)?|resultado esperado|mi predicci[oó]n(?: es)?|esperaba)[ :]+(.{1,250})$/iu)
  if(e){propia=null;paso.espera=e[1];delete paso.dato;return 'La predicción es «'+e[1]+'». ¿Qué observaste al probarlo?'}
  const o=entrada.match(/^(?:observ[eé](?: que)?|comprob[eé](?: que)?|obtuve|el resultado fue|resultado observado|en la prueba obtuve|med[ií])[ :]+(.{1,250})$/iu)
  if(o){paso.dato=o[1];return repaso()}
  return null
 }
 return {turno,borrar,medir}
}
