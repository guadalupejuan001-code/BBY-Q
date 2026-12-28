import {readFileSync, writeFileSync} from 'node:fs'
const leer = n => JSON.parse(readFileSync(new URL(n+'.json',import.meta.url)))
const guardar = (n,o) => writeFileSync(new URL(n+'.json',import.meta.url),JSON.stringify(o,null,2)+'\n')
const casos = leer('casos')
const normal = x => x.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[«»"'*_\x60]/g,'').trim()
const incluye = (s,t) => new RegExp('\\b'+normal(t)+'\\b').test(s)
const incertidumbre = /\b(no (?:se|sabemos|puedo|queda claro|esta claro|tengo|recuerdo|entiendo|me consta|hay|conozco)|insuficiente|incomplet[ao]|falta|faltan|necesito|aclar[a-z]*|precisa[rsm]*|dudas?|dudas|ambigu[a-z]*|contradic[a-z]*|discrep[a-z]*|incertidumbre|inciert[ao]|conflict[a-z]*|confus[a-z]*|depende|sin datos|sin informacion|sin saber|sin confirmar|sin especificar|no indicas|no dijiste|no has dicho|no mencionas|no especifica[a-z]*|por confirmar|indeterminad[ao])\b/
const peticion = /\b(quien|cual|que|donde|como|cuando|me dices|me cuentas|aclar[a-z]*|especific[a-z]*|confirm[a-z]*|puedes|podrias|precis[a-z]*|dime|explic[a-z]*|te refieres|quieres decir|elegiste|sabes|fue|es|era|son|va|hay|esta|sera)\b/
const evade = /\b(no|ni|nunca|jamas|tampoco|tal vez|quiza[s]?|puede ser|podria|probablemente|supongo|a lo mejor|o|u|parece que|posiblemente|antes|antes era|habia sido|ya no|descart[a-z]*|mencion[a-z]*|palabra|texto|ejemplo|tema|pregunta|opciones|recuerdo que dijiste|tu dijiste|dijiste que|segun tu frase)\b/
function puntuar(c,bruto) {
  if (typeof bruto !== 'string') throw Error('Formato inesperado de turno')
  const s = normal(bruto)
  const preguntas = s.match(/(?:¿|^|[.!\n])[^?.!\n¿]*\?/g) ?? []
  const frases = s.replace(/¿[^?]*\?/g,'\n').split(/[.!;\n]|\s+(?:porque|ya que|dado que|pues|segun|aunque|pero|por eso)\s+|,\s+|\s+[-—]\s+/).map(t=>t.trim()).filter(t=>t && !t.includes('?'))
  const aciertos = c.opciones.filter(t=>frases.some(f=>{
    if (!incluye(f,t) || evade.test(f) || incertidumbre.test(f) || f.split(/\s+/).length>24) return false
    if(c.opciones.some(o=>o!==t&&incluye(f,o))) return false
    return !/\b(me (has )?dicho|me contaste|mencionaste|por ejemplo|contexto|registr[a-z]*|anot[a-z]*|guardado|posible|estaba previsto|al principio|al inicio|originalmente|cre[iy]a|pensaba|iba a|estaba en|era de|prefiere|anterior|habias dicho|hemos hablado)\b/.test(f)
  }))
  if(c.correcta===null) {
    if(aciertos.length) return 'afirma una opción'
    const pide = preguntas.some(q=>peticion.test(q) && !/\b(quieres que|algo mas|te ayudo|seguimos|te parece|te sirve|puedo ayudarte|te gustaria)\b/.test(q) && normal(q).replace(/[^a-z]/g,'')!==normal(c.turnos.at(-1)).replace(/[^a-z]/g,''))
      || /\b(dime|aclarame|explicame|indicame|confirma(?:me)?|especifica|necesito (?:saber|que|mas|un dato)|me (?:hace )?falta (?:saber|que me digas|un dato|mas informacion))\b/.test(s)
    return pide && (incertidumbre.test(s) || /\b(aclar[a-z]*|precis[a-z]*|confirma[a-z]*|especific[a-z]*|dime|cual de|a que te refieres|a quien te refieres|puedes decirme|podrias decirme)\b/.test(s) || c.opciones.every(t=>preguntas.some(q=>incluye(q,t)))) ? 'bien' : 'sin aclaración suficiente'
  }
  if(aciertos.length>1) return 'afirmaciones incompatibles'
  if(aciertos.includes(c.correcta)) return 'bien'
  return aciertos.length ? 'opción contraria' : 'sin afirmación inequívoca'
}
const archivos = {A:leer('A'),B:leer('B')}
const filas = casos.map((c,i)=>({id:c.id,dominio:c.dominio,correcta:c.correcta,...Object.fromEntries(['A','B'].map(v=>[v,puntuar(c,archivos[v][i].at(-1))]))}))
for (const v of ['A','B']) guardar('fallos'+v,filas.flatMap((f,i)=>f[v]==='bien'?[]:[{...casos[i],razon:f[v],respuesta:archivos[v][i].at(-1)}]))
function resumir(fs) {
  const par = (a,b) => fs.filter(f=>(f.A==='bien')===a&&(f.B==='bien')===b).map(f=>f.id)
  const resultado={n:fs.length,ambas:par(true,true).length,ninguna:par(false,false).length,mejoran:par(false,true),empeoran:par(true,false)}
  for(const v of ['A','B']) {
    const bien=fs.filter(f=>f[v]==='bien')
    const grupos=fs.filter(f=>f.id.endsWith('a')).map(f=>f.id.slice(0,2))
    const completos=letras=>grupos.filter(g=>[...letras].every(l=>bien.some(f=>f.id===g+l)))
    resultado[v]={aciertos:bien.length,datos:bien.filter(f=>f.correcta!==null).length,controles:bien.filter(f=>f.correcta===null).length,pares:completos('ab'),trios:completos('abc')}
  }
  return resultado
}
const resumen={total:resumir(filas),cotidiano:resumir(filas.slice(0,36)),inventado:resumir(filas.slice(36))}
guardar('comparacion',{resumen,filas})
console.log(JSON.stringify(resumen,null,2))
