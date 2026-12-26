// Una regla de cardinalidad se contrasta con una sola instancia del mismo
// grupo. Las cuentas del tipo «cada caja ... ¿cuántas ...?» siguen su ruta.
import {cantidad56} from './numero56.mjs'
import {normal59} from './indice59.mjs'
import {lema62} from './regla62.mjs'

const pregunta=/^(?:(?:y|entonces|ahora) )?(?:por que|como lo sabes|como lo dedujiste|que observaste|que paso|que concluyes|(?:que |hay |ves |es |eso |se |esto |lo |algun |una? |se trata de )*(?:contradiccion|contradice|contradictorio|contraejemplo|excepcion|refuta|invalida|confirma|demuestra|cumple|se sostiene|sigue en pie|regla|encaja|choca|prueba)\b.*)$/
const prefijo=/^en (?:(?:la|el|ese|esa|este|esta|aquel|aquella|mi|tu|el mismo|la misma) )?([\p{L}]+(?: [a-z0-9])?) /u
const sufijo=/ en (?:(?:la|el|ese|esa|este|esta|aquel|aquella|mi|tu|el mismo|la misma) )?([\p{L}]+(?: [a-z0-9])?)$/u
const sitio=/ (?:del|de la|de ese|de esa|de este|de esta|en el|en la|en ese|en esa) ([\p{L}]+(?: [a-z0-9])?)$/u
// La moneda y el precio son parte del predicado. Tener dos pesos no equivale
// a costar dos pesos. Sin divisa explícita no se asume una por defecto.
const monedas=[['peso','pesos'],['euro','euros'],['dólar','dólares'],['libra','libras'],['sol','soles'],['yen','yenes'],['quetzal','quetzales'],['centavo','centavos'],['céntimo','céntimos']]
function desglosar(texto,regla){
 const s=texto.trim()
 if(!s||s.length>270||/[¿?+\-−–=/%~≈<>:×"«»“”]|\d[.,]\d/u.test(s))return null
 let t=normal59(s).replace(/^(?:(?:pero|sin embargo|en cambio|luego|y|pues) )+/,'')
 if(regla)t=t.replace(/^(?:afirmo que|la regla dice que|sostengo que|dices que|digo que|segun la regla) /,'')
 const antes=t.match(prefijo),despues=t.match(sufijo)
 if(antes&&despues)return null
 t=t.replace(prefijo,'').replace(sufijo,'')
 if(!regla)t=t.replace(/^(?:vi|veo|vimos|encontre|encontramos|observe|observamos|hay|halle|descubri|he visto|he encontrado|aparecio|me tope con) /,'')
 const precio=regla?
    t.match(/^((?:todos los|todas las) .+?) (?:cuestan|valen) (.+)$/)||t.match(/^((?:todo|toda|cada) .+?) (?:cuesta|vale) (.+)$/):
    t.match(/^((?:un|una|el|la|este|esta|ese|esa) .+?) (?:que )?(?:cuesta|vale) (.+)$/)
 const m=precio||(regla?t.match(/^((?:todos los|todas las|todo|toda|cada) .+?) (?:tienen?|poseen?|llevan?|contienen?|incluyen?|traen?) (.+)$/):
    t.match(/^((?:un|una|el|la|este|esta|ese|esa) .+?) (?:que )?(?:tiene|posee|lleva|contiene|incluye|trae|con) (.+)$/)||t.match(/^((?:un|una|el|la|este|esta|ese|esa) \p{L}+) de (.+)$/u))
 if(!m)return null
 const dentro=m[1].match(sitio)
 if(dentro&&(antes||despues))return null
 const sujeto=m[1].replace(sitio,'').replace(/^(?:todos los|todas las|todo|toda|cada|un|una|el|la|este|esta|ese|esa) /,'')
 if(!/^\p{L}{2,40}$/u.test(sujeto))return null
 const dato=m[2].match(/^(?:(?:exactamente|solo|justo) )?([\p{L}\d ]{1,84}) ([\p{L}]{2,40})$/u)
 if(!dato)return null
 const valor=cantidad56(dato[1])
 if(valor===null)return null
 const lugar=(antes||despues||dentro)?.[1]||''
 if(/^(?:otro|otra|una?|algun|alguna|cualquier|ningun|ninguna|cada|todo|toda)\b/.test(lugar))return null
 const base=lema62(sujeto)
 if(precio){
  if(/[$€£¥]/.test(s)||/^(?:todos|todas) /.test(m[1])!==(sujeto!==base))return null
  const indice=valor===1?0:1
  const moneda=monedas.find(par=>normal59(par[indice])===dato[2])
  if(!moneda)return null
  return {sujeto:base,unidad:'precio '+moneda[0],moneda:moneda[indice],lugar,valor,cita:s}
 }
 return {sujeto:base,unidad:lema62(dato[2]),lugar,valor,cita:s}
}
function interpretar(r,h){
 if(!h)return 'Falta observar un caso de «'+r.cita+'» para comprobar la cantidad.'
 const frase='La regla dice «'+r.cita+'». El caso dice «'+h.cita+'». '
 if(r.moneda&&h.moneda&&r.unidad!==h.unidad)return frase+'Las monedas son distintas. No puedo comparar estos precios directamente.'
 if(!!r.moneda!==!!h.moneda)return frase+'Solo una de las afirmaciones indica un precio.'
 if(r.sujeto!==h.sujeto||r.unidad!==h.unidad)return frase+'No puedo comparar cantidades de objetos distintos.'
 if(r.lugar&&r.lugar!==h.lugar)return frase+(h.lugar?'Los lugares son distintos. No refuta la regla de ese lugar.':'Falta confirmar si pertenece al lugar indicado.')
 const cantidad=x=>x.valor+(x.moneda?' '+x.moneda:'')
 return frase+(r.valor===h.valor?'Coinciden en '+cantidad(h)+'. Es compatible, pero un caso no demuestra que se cumpla siempre.':
  'La regla exige exactamente '+cantidad(r)+(r.moneda?' y este ejemplar cuesta ':' y el caso tiene ')+cantidad(h)+'. Hay un contraejemplo que contradice la regla general.')
}
export function cantidades62(){
 let r=null,h=null
 function borrar(){r=h=null}
 function turno(q){
  if(typeof q!=='string'||!q.trim()||q.length>900||q.startsWith('/')){borrar();return null}
  const trozos=q.split(/[.!;]+(?=\s|$)|(?=¿)|,? +(?=pero |sin embargo )/iu).map(x=>x.trim()).filter(Boolean)
  if(trozos.length>3){borrar();return null}
  let nueva=false,caso=false
  for(const [i,x] of trozos.entries()){
   if(r&&i===trozos.length-1&&pregunta.test(normal59(x))&&!/\bcuant[oa]s?\b/.test(normal59(x)))return interpretar(r,h)
   // Una rectificación elíptica puede cambiar el importe del mismo
   // ejemplar. Sin sujeto previo o sin moneda se descarta la lectura.
   const rectifica=x.match(/^(?:corrijo|rectifico|me equivoqu[eé]|en realidad|perd[oó]n)[ ,:]+(.+)$/iu)
   if(rectifica&&r&&h){
    const recorte=rectifica[1].trim()
    const elipsis=/^(?:cuesta|vale|tiene|lleva|posee|incluye|contiene|trae) /i.test(recorte)
    const nuevo=desglosar((elipsis?'El '+h.sujeto+' ':'')+recorte,false)
    if(!nuevo||nuevo.sujeto!==h.sujeto){borrar();return null}
    if(elipsis&&!nuevo.lugar)nuevo.lugar=h.lugar
    h={...nuevo,cita:x}
    caso=true
    continue
   }
   const regla=desglosar(x,true)
   if(regla&&!i){r=regla;h=null;nueva=true;continue}
   const hallazgo=r&&!caso&&desglosar(x,false)
   if(!hallazgo){borrar();return null}
   caso=true;h=hallazgo
  }
  if(caso)return r.sujeto===h.sujeto&&(r.unidad===h.unidad||r.moneda&&h.moneda)?interpretar(r,h):null
  // Conservar la primera premisa sin adueñarse de una relación aritmética.
  if(nueva&&r.lugar&&!/\bcada\b/.test(normal59(r.cita)))return 'La cantidad propuesta es '+r.valor+' para cada caso en ese lugar. ¿Qué observaste?'
  return null
 }
 return {turno,borrar}
}
