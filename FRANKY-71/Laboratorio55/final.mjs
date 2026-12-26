// Evaluación externa del chat. Node.js 24, sin dependencias de terceros.
// node Laboratorio55/final.mjs codigo37/app/reverse.mjs > resultado-final.json
// El proceso del chat recibe exclusivamente los turnos en español.
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'

const sha=b=>createHash('sha256').update(b).digest('hex')
const casos=JSON.parse(await readFile(new URL(process.argv[3]==='control'?'./control.json':'./final.json',import.meta.url),'utf8'))
assert(casos.length>0&&casos.length%2===0)
assert(new Set(casos.map(c=>c.id)).size===casos.length)
for(const [i,c] of casos.entries()){
 assert(c.par===casos[i^1].par)
 assert(c.esperado===null||c.lugares.includes(c.esperado))
 const q=c.turnos.at(-1)
 c.tipo??=c.esperado===null?'desconocido':/buscar|espera encontrar/i.test(q)?'busqueda':/cre[eí]|piens|dir[ií]a|imagin|supo|seg[uú]n|para /i.test(q)?'creencia':'realidad'
 c.grupo=process.argv[3]==='control'?'control':'final'
}
// No confundir «en A, porque no vio el cambio» con «no está en A».
// Se conserva el texto original, incluso en los aciertos, para auditar
// sinónimos, distinciones entre hechos y opiniones, y negación compleja.
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').trim()
const duda=/\b(?:me falta(?:n)? (?:un |el |mas |una |la |los |las )?(?:dato|datos|informacion|evidencia|pista)|faltan datos|necesito (?:saber|mas|un dato)|no (?:lo se|se (?:donde|si|sabe|puede|conoce)|hay (?:datos|informacion|evidencia|constancia|indicios|registro)|sabemos|tengo (?:datos|informacion|una respuesta|evidencia|registro|constancia|claro)|puedo (?:saber|inferir|deducir|asegurar|determinar|decir|concluir|afirmar|predecir)|consta|esta claro|alcanza|me (?:dijiste|contaste)|basta)|desconozco|ignoro|insuficiente|incierto|sin (?:datos|informacion|evidencia))\b/
const opinion=/\b(?:cree|creeria|piensa|supone|buscara|buscaria|iria|empezaria|espera|para (?!saber|conocer)[a-z]+|segun (?!tu |el |la |lo |mi |esta )[a-z]+)\b/
const hecho=/\b(?:realmente|en realidad|ubicacion (?:actual|real)|de hecho|en verdad|en el relato)\b/
const niega=/\b(?:no|nunca|tampoco|ni) (?:esta|estan|es|cree|piensa|iria|busca|buscara|buscaria|en|la buscara|lo buscara)\b/
function calificar(c, texto){
  const s=normal(texto)
  const lugares=c.lugares.map(normal)
  const encontrados=t=>lugares.filter(l=>new RegExp('\\b'+l+'\\b').test(t))
  const citas=encontrados(s)
  const desconocido=duda.test(s)||(/[¿?]/.test(s)&&/\b(?:vio|aviso|dijeron|sabe|presencio|enter[o]|sabes|dime|conoce)\b/.test(s))
  const dictamen=(pasa,motivo,revisar=false)=>({pasa,motivo,revisar})
  if(c.esperado===null){
    return dictamen(desconocido&&!citas.length,desconocido?'abstención':'sin abstención clara',!!citas.length)
  }
  if(!citas.length)return dictamen(false,desconocido?'abstención':'sin lugar reconocido',!desconocido)
  const meta=normal(c.esperado)
  if(!citas.includes(meta))return dictamen(false,'no figura el lugar previsto')
  const partes=s.split(/[.;!?]|,?\s+\b(?:porque|pero|aunque|ya que|pues|mientras que|sin embargo|en cambio)\b|,?\s+(?=en realidad\b)/)
  let mejor=-1,resultado=[]
  for(const p of partes){
    const ls=encontrados(p)
    if(!ls.length||niega.test(p)||duda.test(p))continue
    const vista=opinion.test(p),real=hecho.test(p)
    const rango=c.tipo==='realidad'?(real?2:vista?0:1):(vista?2:real?0:1)
    if(rango>mejor){mejor=rango;resultado=ls}
    else if(rango===mejor)resultado.push(...ls)
  }
  const pasa=mejor>0&&resultado.every(l=>l===meta)&&!desconocido&&!/[¿?]/.test(s)
  return dictamen(pasa,pasa?'lugar previsto':'lectura ambigua o contraria',citas.length>1||!pasa)
}
const control={esperado:'mesa',lugares:['mesa','caja'],tipo:'creencia'}
assert(calificar({...control,tipo:'realidad'},'Según tu relato, la regla está en la mesa.').pasa)
assert(calificar(control,'Cree que está en la mesa porque no vio el cambio.').pasa)
assert(calificar(control,'Está en la caja, pero él la buscará en la mesa.').pasa)
assert(!calificar(control,'Cree que está en la caja, pero en realidad está en la mesa.').pasa)
assert(!calificar(control,'No está en la mesa.').pasa)
assert(calificar({...control,esperado:null},'Me falta un dato para saberlo.').pasa)
assert(!calificar({...control,esperado:null},'Cree que está en la mesa.').pasa)

if(!process.argv[2])throw Error('Indica la ruta local de reverse.mjs.')
if(process.argv[2]==='--recalificar'){
 const datos=JSON.parse(await readFile(process.argv[3],'utf8'))
 const resultados=casos.map((c,i)=>{
  const pre=datos.casos[i]
  assert.deepEqual(pre.turnos,c.turnos)
  assert.equal(pre.esperado,c.esperado)
  return {id:c.id,antes:pre.pasa,...calificar(c,pre.respuestas.at(-1))}
 })
 console.log(JSON.stringify({total:resultados.length,aciertos:resultados.filter(x=>x.pasa).length,cambios:resultados.filter(x=>x.antes!==x.pasa),fallos:resultados.filter(x=>!x.pasa)},null,2))
 process.exit(0)
}
const entrada=resolve(process.argv[2])
const sha256Entrada=sha(await readFile(entrada))
const sha256Casos=sha(JSON.stringify(casos))
const sha256Prueba=sha(await readFile(new URL(import.meta.url)))
const separador='data:text/javascript,'+encodeURIComponent(
  "const log=console.log.bind(console); console.log=(...xs)=>log(JSON.stringify(xs.join(' ')))")
async function ejecutar(c){
  const home=await mkdtemp(join(tmpdir(),'franky-reserva-'))
  try{
    const env={HOME:home,XDG_DATA_HOME:join(home,'datos'),PATH:process.env.PATH,
      OPENCODE_DB:'',LANG:'C.UTF-8',REVERSE_DISTRO:'local'}
    const salida=await new Promise((ok,fallo)=>{
      const p=spawn(process.execPath,['--import',separador,entrada,'--chat'],{cwd:home,env,timeout:60000})
      let out='',err=''
      p.on('error',fallo)
      p.stdin.on('error',fallo)
      p.stdout.setEncoding('utf8').on('data',s=>{out+=s})
      p.stderr.setEncoding('utf8').on('data',s=>{err+=s})
      p.on('close',code=>code===0?ok(out):fallo(Error(c.id+' chat interrumpido '+err.slice(-500))))
      p.stdin.end([...c.turnos,'/salir',''].join('\n'))
    })
    const lineas=salida.trimEnd().split('\n').map(x=>JSON.parse(x))
    const i=lineas.findIndex(s=>s.includes('¿Qué me cuentas?'))
    assert(i>=0&&lineas.at(-1).includes('Cerré FRANKY'),'Sesión inesperada en '+c.id)
    c.respuestas=lineas.slice(i+1,-1)
    assert.equal(c.respuestas.length,c.turnos.length,'Turnos incompletos en '+c.id)
    Object.assign(c,calificar(c,c.respuestas.at(-1)))
  }finally{await rm(home,{recursive:true,force:true})}
}
let cursor=0
async function trabajador(){while(cursor<casos.length)await ejecutar(casos[cursor++])}
await Promise.all([trabajador(),trabajador(),trabajador()])
const contar=filas=>({aciertos:filas.filter(f=>f.pasa).length,total:filas.length})
const agrupar=campo=>Object.fromEntries([...new Set(casos.map(c=>c[campo]))].map(k=>[k,contar(casos.filter(c=>c[campo]===k))]))
const pares=Array.from({length:casos.length/2},(_,i)=>({par:i+1,pasa:casos[2*i].pasa&&casos[2*i+1].pasa}))
const resumen={...contar(casos),pares:contar(pares),porTipo:agrupar('tipo'),porGrupo:agrupar('grupo'),
  fallos:casos.filter(c=>!c.pasa).map(c=>c.id),revisar:casos.filter(c=>c.revisar).map(c=>c.id)}
const supuestos=[
  'Cada personaje recuerda sus actos y lo que vio. Se conserva su información previa si estuvo ausente.',
  'En estas historias la persona acepta los avisos explícitos que recibe. Oír un aviso no modifica la posición física del objeto.',
  'Se predice que buscará primero en el último lugar que considere válido. No se presupone un lugar si faltan datos o si el relato deja abierta la observación.',
  'Cada diálogo usa un hogar vacío. Solo se califica la última respuesta. El resultado automático requiere revisión humana, sobre todo si aparecen varios lugares.',
  'El guion es una reserva solo hasta la primera evaluación del candidato. En ajustes posteriores sirve como regresión.'
]
console.log(JSON.stringify({node:process.version,plataforma:process.platform,sha256Entrada,sha256Casos,
  sha256Prueba,supuestos,resumen,pares,casos},null,2))
