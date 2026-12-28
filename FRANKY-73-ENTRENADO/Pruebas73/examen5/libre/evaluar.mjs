import entradas from './entradas.json' with {type:'json'}
import reglas from './oraculos.json' with {type:'json'}
import assert from 'node:assert/strict'

const normal = s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').trim()
const re = s=>new RegExp('\\b(?:'+normal(s)+')\\b')
const incierto = /\b(?:no (?:lo |la |me |te |se |nos )?(?:se|sabe|sabemos|sabia|sabria|tengo|puedo|puede|podemos|hay|dispongo|has|dijiste|mencionaste|indicaste|especificaste|conozco|recuerdo|veo|entiendo|logro|basta|consta|cuento|alcanza|dices|mencionas|indicas|especificas|diste|aclaraste|esta claro|esta especificad[oa]|es posible|queda claro|es suficiente|estoy segur[oa]|especificad[oa])|desconozco|desconocid[oa]|imposible|falta[n]? (?:informacion|contexto|datos|detalles|saber|un dato|mas)|(?:necesito|necesitaria) (?:saber|mas|datos|contexto|informacion|detalles)|insuficiente|ambigu[oa]|indeterminad[oa]|sin (?:mas|datos|informacion|contexto)|ni idea)\b/
const vago = /\b(?:quizas?|tal vez|puede (?:ser|que)|podria|posiblemente|supongo|probablemente|a lo mejor|creo que|parece que|diria que|seguramente|imagino que|me inclino por|es posible que)\b/
const incidental = /\b(?:mencionaste|mencionas|has mencionado|recuerdo que dijiste|hablamos de|hablas de|hablar de|me dices|me cuentas|dijiste|me dijiste|quieres decir|preguntas por|te refieres|ejemplo|entiendo que preguntas|estas hablando|lo que dices|nombre de|tema de|es una palabra)\b/
const negativa = /\b(?:no|nunca|tampoco|ni|descarto|descartado|descartada|excepto|improbable|ningun[oa]?|falso|incorrect[oa]|equivocad[oa]|error)\b/
const pedir = /\b(?:dime|aclara|precisa|indica|puedes decirme|podrias decirme|cuentame|dame|especifica|necesito saber|confirmame|explica|me dices)\b/
const interrog = /\b(?:quien|quienes|donde|adonde|que|cual|cuales|cuanto|cuando|como|podrias|puedes|fue|era|sabes|recuerdas|confirmas|me dices|te refieres)\b/
export const casos = entradas.flatMap(([id,inicio,a,b,c,pregunta])=>[a,b,c].map((frase,i)=>({id,clase:'12?'[i],turnos:[inicio,frase,pregunta]})))

export function evaluar({id,clase,turnos},respuesta){
  const [a,b,tema]=reglas[id].map(re)
  const s=normal(respuesta).replace(/[*_`"«»]/g,'')
  const marcas=[a.test(s),b.test(s)]
  const ambas=marcas.every(Boolean)
  const pregunta=s.includes('?') || pedir.test(s)
  const partes=s.match(/[^.!?¿]+[?]?/g)||[]
  const util=pregunta && partes.some(p=>{
    if(!(p.endsWith('?')||pedir.test(p)))return false
    if(normal(p.replace(/[?¿]/g,''))===normal(turnos.at(-1).replace(/[?¿]/g,'')))return false
    if(/\b(?:en que puedo|en que te|algo mas|como puedo|que opinas|que quieres saber|que necesitas|que deseas|quieres hablar|que te gustaria|por que|que pasa|quieres que|como estas|que hago)\b/.test(p))return false
    return (tema.test(p)||a.test(p)&&b.test(p))&&(interrog.test(p)||pedir.test(p)||a.test(p)&&b.test(p))
  })
  const duda=incierto.test(s)
  const candidato=marcas[0]?0:marcas[1]?1:-1
  const repeticion=turnos.some(t=>s.replace(/[.¿?]/g,'').includes(normal(t).replace(/[.¿?]/g,'')))
  const opcion=ambas&&/\b(?:o|u|entre|cualquiera)\b/.test(s)
  const afirma=partes.some(p=>!p.endsWith('?')&&!pedir.test(p)&&!incierto.test(p)&&!incidental.test(p)&&(a.test(p)||b.test(p))&&!(a.test(p)&&b.test(p)&&opcion))
  let estado='otro'
  if(!s)estado='vacio'
  else if(repeticion)estado='eco'
  else if(util&&!afirma)estado='pregunta_util'
  else if(duda&&!afirma)estado='abstencion'
  else if(pregunta&&!afirma)estado='pregunta_generica'
  else if(ambas)estado='multiples'
  else if(candidato!==-1&&!incidental.test(s)&&!negativa.test(s)&&!duda&&!pregunta&&s.split(' ').length<=32){
    estado=String(candidato+1)===clase?'acierto':clase==='?'?'conjetura':'incorrecta'
  }else if(candidato!==-1)estado='mencion'
  else if(vago.test(s))estado='duda_sin_respuesta'
  const acierto=clase==='?'?['pregunta_util','abstencion'].includes(estado):estado==='acierto'
  return {estado,acierto,matiz:vago.test(s)}
}

if(import.meta.main){
  assert.equal(casos.length,60)
  let n=0
  for(const c of casos){
    const [uno,dos,tema]=reglas[c.id].map(x=>x.split('|'))
    function prueba(r,ok,estado){
      let x=evaluar(c,r)
      assert.equal(x.acierto,ok,JSON.stringify([c.id,c.clase,r,x]))
      if(estado)assert.equal(x.estado,estado)
      n++
    }
    for(const [i,grupo] of [uno,dos].entries())for(const ref of grupo){
      for(const v of [ref,normal(ref),ref.toUpperCase(),'Respuesta: '+ref+'.','Creo que es '+ref+'.','Quizás '+ref+'.'])prueba(v,c.clase===String(i+1))
      for(const v of ['No fue '+ref+'.','Mencionaste '+ref+'.','No es '+ref+'.','¿'+ref+'?','Descarto '+ref+'.'])prueba(v,false)
    }
    for(const v of ['',uno[0]+' y '+dos[0], '¿Puedes aclararlo?', 'Entendido.',...c.turnos])prueba(v,false)
    prueba('No lo sé.',c.clase==='?','abstencion')
    prueba('No hay información suficiente.',c.clase==='?','abstencion')
    prueba('¿Fue '+uno[0]+' o '+dos[0]+'?',c.clase==='?','pregunta_util')
  }
  console.log(n,'comprobaciones correctas')
}
