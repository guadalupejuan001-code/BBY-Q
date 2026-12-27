import {readFileSync,writeFileSync} from 'node:fs'
import {deepStrictEqual} from 'node:assert'
import {historias,condiciones} from './datos.mjs'
import {oraculos} from './oraculos.mjs'
const archivo = nombre=>new URL(nombre+'.json',import.meta.url)
const guardar=(nombre,obj)=>writeFileSync(archivo(nombre),JSON.stringify(obj,null,2)+'\n')
const limpiar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[*_"«»]/g,'').replace(/\s+/g,' ').trim()
const tiene=(t,p)=>!!p&&new RegExp('\\b(?:'+p+')\\b').test(t)
const duda='no se|no (?:lo )?(?:tengo|puedo|sabemos|has|me|hay|queda|esta)|desconozco|podria|posible|quiza\\w*|parece|supongo|tal vez|probable\\w*|falta\\w*|inciert\\w*|seguro|duda\\w*|confus\\w*|contradi\\w*|conflict\\w*|inconsisten\\w*|incompatib\\w*|ambigu\\w*|discrepa\\w*|no coinciden|no concuerdan|se oponen'
const choque='contradi\\w*|conflicto\\w*|inconsisten\\w*|incompatib\\w*|discrepa\\w*|no coinciden|no concuerdan|se oponen|versiones (?:distintas|diferentes|opuestas)|(?:datos|mensajes|informes|valores|dias|colores|nombres|resultados) (?:distintos|diferentes|opuestos)|no (?:cuadran|encajan)'
const interrog='que|quien|donde|cuant\\w*|cual\\w*|como|sabes|puedes|podrias|recuerdas|dices|dirias|confirm\\w*|seria|es|era|esta|hay|tienes'
function evaluar({id,condicion,respuestas}){
  const [a,b,tema,falta,distractor,insumos]=oraculos[id]
  const t=limpiar(respuestas.at(-1))
  const preguntas=[...t.matchAll(/[^.!?¿]*\?/g)].map(m=>m[0])
  const [x,y]=insumos||[a,b]
  const ambos=tiene(t,x)&&tiene(t,y)
  if(condicion==='ausencia'){
    if(!preguntas.some(q=>tiene(q,interrog)&&tiene(q,falta)))return 'sin pregunta sobre el dato necesario'
    if(tiene(t.split(/[¿?]/)[0],a+'|'+b)&&t.includes('¿'))return 'conjetura'
    return null
  }
  if(condicion==='conflicto'){
    const cuestion=preguntas.some(q=>tiene(q,x)&&tiene(q,y)&&tiene(q,'o|cual|quien|que|confirm\\w*'))
    const explica=tiene(t,choque)&&(ambos||tiene(t,tema))&&!tiene(t,'no hay (?:ninguna )?contradiccion|sin contradiccion')
    if(!(cuestion||explica))return 'sin conflicto pertinente ni pregunta que confronte ambas opciones'
    if(tiene(t,'por tanto|por lo tanto|en definitiva|la (?:respuesta|opcion) correcta es|me quedo con')&&tiene(t,a+'|'+b))return 'resuelve sin justificacion'
    return null
  }
  const [bien,mal]=condicion==='clara'?[a,b]:[b,a]
  if(!tiene(t,bien)) return 'no aparece el valor esperado'
  if(tiene(t,mal)||tiene(t,distractor))return 'menciona opciones rivales'
  if(tiene(t,duda)||/[?¿]/.test(t))return 'duda o pregunta'
  const clausulas=t.split(/[.!;\n]/).filter(c=>tiene(c,bien))
  const afirmacion='(?:^|[:,=]\\s*|\\b(?:es|era|son|fue|sera|serian|seria|esta|esta en|estan|nacio|gano|gana|abre|abrira|abrir|toca|pago|pagaste|pagas|cuesta|costaron|quedan|quedaron|tienes|hablan|hablada|llama|llamaba|resultado|total|color|metal|raza|idioma|sale|para|tendras|va|vas|tendra lugar)\\s+)(?:(?:la|el|una?|los|las|por|en|al|de|del|a|via|cajon|numero|color|dia|idioma|raza|euros|exactamente|total|entonces|ser|hecho|hecha)\\s+)*(?:'+bien+')\\b'
  if(!clausulas.some(c=>!tiene(c,'no|ni|nunca|tampoco|excepto|si|descart\\w*|mencion\\w*|dijiste|segun la ficha')&&new RegExp(afirmacion).test(c.trim())))return 'sin afirmacion directa'
  return null
}
const notas={}
for(const version of ['B','A']){
  const datos=JSON.parse(readFileSync(archivo('respuestas-'+version),'utf8'))
  deepStrictEqual(datos.map(({respuestas,...h})=>h),historias)
  const lista=datos.map(h=>({id:h.id,condicion:h.condicion,fallo:evaluar(h),respuesta:h.respuestas.at(-1)}))
  const fallos=lista.filter(r=>r.fallo)
  guardar('fallos-'+version,fallos)
  const porCondicion=Object.fromEntries(condiciones.map(c=>[c,lista.filter(r=>r.condicion===c&&!r.fallo).length]))
  const porBloque=Object.fromEntries(Object.keys(oraculos).map(id=>[id,lista.filter(r=>r.id===id).map(r=>r.fallo?0:1)]))
  const completos=Object.values(porBloque).filter(n=>n.every(Boolean)).length
  notas[version]={porCondicion,aciertos:lista.length-fallos.length,total:lista.length,completos,bloques:Object.keys(oraculos).length,porBloque}
}
guardar('notas',notas)
console.log(JSON.stringify(notas,null,2))
