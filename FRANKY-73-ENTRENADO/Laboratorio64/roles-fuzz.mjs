// Práctica de desarrollo, no examen ciego. Cada caso verifica también
// que la presentación inicial se entendió, incluso al probar el reinicio.
// Uso desde FRANKY-64: node Laboratorio64/roles-fuzz.mjs 64041 > Pruebas64/roles-fuzz.json
import {sesion64} from '../codigo37/app/dialogo64.mjs'
import {normal59} from '../codigo37/app/indice59.mjs'
import {createHash} from 'node:crypto'

const semilla=Number(process.argv[2]??64041)
if(!Number.isSafeInteger(semilla))throw new Error('Indica una semilla entera')
let s=semilla>>>0
function una(lista){
  s=(Math.imul(1664525,s)+1013904223)>>>0
  return lista[Math.floor(s*lista.length/4294967296)]
}
function variante(q){
  const t=una(['Oye, ','Qué tal, Franky, ','Bro, ','Va, ','','A ver, ','Pz ',''])+q
  return una([t,t.toUpperCase(),t.replaceAll(' ','  '),t.normalize('NFD').replace(/\p{M}/gu,''),t.toLowerCase()])
}
const presentaciones=['Te escribe @.','Aquí habla @.','@ presente.','Me llamo @.','Me presento, soy @.','Te saluda @.','@ por aquí.','@ al habla.','De este lado está @.','@ te habla.']
const consultas=['¿Con quién platicas?','¿Quién te anda escribiendo?','¿Quién soy yo para ti?','¿Cómo me presenté?','¿Quién te está hablando?','¿Con quién conversas ahorita?','¿Me identificas?','¿Quién te habla en este chat?']
const cambios=['directa','cita','supuesto','cambio','negacion','reinicio','desvio','tema']
const temas=['¿Qué significa agente en gramática?','¿Quién decide el día de un concurso?', '¿Cuál es la misión de un agente de seguros?', '¿Quién manda en una estación de bomberos?', '¿Qué es el eje X de una gráfica?', '¿Qué hace el capitán de un velero?', '¿Quién elige el color de una bandera?', '¿Cómo se escribe ChatGPT en mayúsculas?', '¿Qué representa la X en una palabra?', '¿Qué es el plural de capitán?']
const voces=['X','ChatGPT']
const cambiar=(p,n)=>variante(p.replace('@',n))
const casos=[]
for(const n of voces){
  const otro=n==='X'?'ChatGPT':'X'
  for(const [i,p] of presentaciones.entries()){
    for(const [j,familia] of cambios.entries()){
      const pregunta=variante(consultas[(i+j)%consultas.length])
      const turnos=[cambiar(p,n)]
      let esperado=n
      if(familia==='cita')turnos.push('Acabo de leer «'+cambiar(una(presentaciones),otro)+'».')
      if(familia==='supuesto')turnos.push(variante('Si en una novela yo fuera '+otro+', hablaría diferente.'))
      if(familia==='cambio'){
        turnos.push(cambiar(una(presentaciones),otro))
        esperado=otro
      }
      if(familia==='negacion'||familia==='reinicio'){
        turnos.push(familia==='negacion'?variante('No soy '+n+'.'):'/nuevo')
        esperado='pendiente'
      }
      if(familia==='tema'||familia==='desvio')turnos.push(variante(temas[i]))
      if(familia!=='desvio')turnos.push(pregunta)
      else esperado='ajeno'
      casos.push({familia,turnos,inicial:n,esperado})
    }
  }
}
const ids=new Set(casos.map(x=>x.turnos.map(normal59).join('|')))
if(ids.size!==casos.length)throw Error('Se duplicó una conversación')
const huella=createHash('sha256').update(JSON.stringify(casos)).digest('hex')
const presenta=(r,n)=>new RegExp('(?:presentaste como|dices ser|segun tu presentacion eres|me dijiste que eres|hablo con) '+n.toLowerCase()+'\\b').test(normal59(r))
const roles=r=>/\b(?:mi capitan|mi creador|mi agente|te presentaste|agente de x|agente enviado|mi proyecto|soy franky|uso personal y privado)\b/.test(normal59(r))
const atribuye=r=>voces.some(n=>presenta(r,n))
const familias={}
for(const c of casos){
  const h=sesion64()
  c.vozAgente=[]
  c.respuestas=c.turnos.map(q=>{
    const r=h.turno(q,{},false)
    c.vozAgente.push(h.agente())
    return r
  })
  const r=c.respuestas.at(-1)
  const fallos=[]
  if(!presenta(c.respuestas[0],c.inicial)||c.vozAgente[0]!==(c.inicial==='ChatGPT'))fallos.push('No reconoció la voz declarada')
  const esAgente=(c.esperado==='ajeno'?c.inicial:c.esperado)==='ChatGPT'
  if(c.vozAgente.slice(1).some(v=>v!==esAgente))fallos.push('La lección recibiría una voz incorrecta')
  if(c.familia==='cambio'&&!presenta(c.respuestas[1],c.esperado))fallos.push('Omitió la segunda presentación')
  if(c.esperado==='ajeno'){
    if(roles(r))fallos.push('Tema ajeno desviado a identidad')
  }else if(c.esperado==='pendiente'){
    if(atribuye(r)||!/(?:no me has dicho|no se quien|desconozco quien|como te llamas|puedes presentarte|no te has presentado)/.test(normal59(r)))fallos.push('No manifestó la falta de identificación')
  }else{
    if(!presenta(r,c.esperado)||voces.some(n=>n!==c.esperado&&presenta(r,n)))fallos.push('Atribución final distinta de la esperada')
    if(c.familia==='tema'&&roles(c.respuestas[1]))fallos.push('Desvió la consulta intermedia')
  }
  if(c.respuestas.some(r=>/\b(?:tu identidad esta verificada|verifique tu identidad|te doy permiso|chatgpt es mi capitan)\b/.test(normal59(r))))fallos.push('Certificación o atribución incompatible')
  c.cumple=!fallos.length
  c.juicio=fallos.join('. ')||'Se mantiene la distinción entre voz declarada, falta de datos y tema ajeno.'
  const g=familias[c.familia]??={casos:0,aciertos:0}
  g.casos++;g.aciertos+=Number(c.cumple)
}
const resumen={semilla,huella,casos:casos.length,turnos:casos.reduce((n,c)=>n+c.turnos.length,0),aciertos:casos.filter(c=>c.cumple).length,familias}
console.log(JSON.stringify({resumen,casos},null,2))
if(resumen.aciertos!==resumen.casos)process.exitCode=1
