import {reglas} from './oraculos.mjs'
import {historias} from './conversaciones.mjs'
const normal = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim()
const tiene = (s,pat) => !!pat && new RegExp('\\b(?:'+pat+')\\b','u').test(s)
const falta = 'no (?:lo |me |te |se |nos )?(?:se|sab\\w*|recuerd\\w*|tengo|conozco|dijiste|has|mencion\\w*|indic\\w*|especific\\w*|diste|contaste|pued\\w*|aparece|consta|esta claro|hay|queda claro|inclu\\w*|dado|figura|compart\\w*|veo|entiendo|registr\\w*|guard\\w*|tienes|dice\\w*|acuerdo)|desconozco|ignoro|falta\\w*|necesit\\w*|no me (?:lo |la )?(?:has |habias )?\\w+|sin (?:ese |el )?dato|no (?:lo |la )?(?:has |habias )?dicho|aun no|todavia no|no es posible|no estoy segur\\w*|no (?:se )?(?:ha |puede |sabe)\\w*'
const duda = 'no|nunca|jamas|quiza\\w*|tal vez|probablemente|podria\\w*|creo|supongo|parece|si fuera|a lo mejor|puede que|puede ser|posiblemente|es posible|ejemplo|hipotesis|imagino|ni idea|no se|en vez de|descart\\w*'
const pregunta = 'que|como|cual\\w*|cuant\\w*|cuando|donde|quien\\w*|dime|puedes|podri\\w*|me dices|me cuentas|me aclaras|me das|me recuerdas|sabes'
export function evaluar(id,k,raw) {
 const [oblig,otro,detalle]=reglas[id]
 const s=normal(raw)
 const acierta=t=>oblig.every(p=>tiene(t,p))
 const partes=s.split(/(?<=[.!?])\s+|\n+/)
 if(k<2){
  if(!acierta(s))return 'sin respuesta esperada'
  const prueba=partes.some(p=>acierta(p)&&!/[¿?]/.test(p)&&!tiene(p,duda)&&!tiene(p,falta)&&!tiene(p,otro)&&p.length<220)
  return prueba?'ok':'mencion dudosa, negada o ambigua'
 }
 const dato=partes.some(p=>tiene(p,detalle)&&(tiene(p,falta)||(/[¿?]/.test(p)&&tiene(p,pregunta))))
 const enlazada=tiene(s,detalle)&&tiene(s,falta)&&s.length<250
 if(!(dato||enlazada))return 'sin aclaracion concreta'
 const falso=partes.some(p=>!/[¿?]/.test(p)&&!tiene(p,falta)&&!tiene(p,'no|nunca|jamas|tampoco')&&(acierta(p)||tiene(p,otro)))
 if(falso)return 'afirma candidato distractor'
 if(id==='trineo'&&!tiene(s,'nube')&&!tiene(s,'segundo|otro|restante'))return 'no distingue nombre faltante'
 return 'ok'
}
export function notas(salidas) {
 if (salidas.length!==60)throw Error('total inesperado')
 return historias.flatMap(([id,...variantes],i)=>variantes.map((hist,k)=>{
   const respuestas=salidas[3*i+k]
   if (respuestas.length!==hist.length||!respuestas.every(x=>typeof x==='string'))throw Error('formato '+id)
   const texto=respuestas.at(-1)
   const motivo=evaluar(id,k,texto)
   return {caso:id+'-'+('12C'[k]),ok:motivo==='ok',motivo,texto}
 }))
}
