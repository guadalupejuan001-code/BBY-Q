// Ensayo de perspectiva para el chat local de FRANKY. Node.js 24. No tiene dependencias externas.
// Desde la carpeta del ensayo se ejecuta con
// node perspectivas.mjs /ruta/a/FRANKY-53/codigo37/app/reverse.mjs > mi-prueba.json
// Solo usar con código de confianza. Cada proceso recibe un hogar temporal. Esto no es una caja de arena.
// Las parejas se evalúan juntas. Los ejemplos públicos sirven para regresión, no para certificar generalización.
import {spawn} from 'node:child_process'
import {mkdtemp, rm, readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

if(!process.argv[2]) throw Error('Indica la ruta de reverse.mjs como primer argumento.')
const archivo = resolve(process.argv[2])
const huella = createHash('sha256').update(await readFile(archivo)).digest('hex')
const escenas = [
 ['Lefty','Mara','la brújula','el cajón','la mochila'],
 ['Olga','Pablo','el mapa','la mochila','el cajón'],
 ['Dani','Vera','la llave','la caja','el armario'],
 ['Sara','Lucas','el reloj','el armario','la caja'],
 ['Luna','Bruno','la linterna','el taller','la bodega'],
 ['Leo','Iris','el cuaderno','la bodega','el taller'],
]
// Solo delimita las respuestas de console.log, como en el laboratorio de la 53.
const delimitador='data:text/javascript,'+encodeURIComponent(
 "const out=console.log.bind(console);console.log=(...args)=>out(JSON.stringify(args.join(' ')))")
async function chat(turnos){
 const casa=await mkdtemp(join(tmpdir(),'perspectivas-'))
 try{
  const env={HOME:casa,XDG_DATA_HOME:join(casa,'datos'),OPENCODE_DB:'',REVERSE_DISTRO:'local',
   PATH:process.env.PATH,LANG:'C.UTF-8'}
  const salida=await new Promise((ok,fallo)=>{
   const hijo=spawn(process.execPath,['--import',delimitador,archivo,'--chat'],
    {env,cwd:casa,timeout:60000})
   let out='',err=''
   hijo.on('error',fallo)
   hijo.stdout.setEncoding('utf8').on('data',x=>{out+=x})
   hijo.stderr.setEncoding('utf8').on('data',x=>{err+=x})
   hijo.on('close',c=>c===0?ok(out):fallo(Error('Chat interrumpido. '+err.slice(-500))))
   hijo.stdin.end([...turnos,'/salir',''].join('\n'))
  })
  const lineas=salida.trimEnd().split('\n').map(s=>JSON.parse(s))
  const inicio=lineas.findIndex(t=>t.includes('¿Qué me cuentas?'))
  assert(inicio>=0&&lineas.at(-1).includes('Cerré FRANKY'),'Hay que adaptar el lector a esta versión del chat.')
  const respuestas=lineas.slice(inicio+1,-1)
  assert.equal(respuestas.length,turnos.length)
  return respuestas
 }finally{await rm(casa,{recursive:true,force:true})}
}
const tipos=['realidad','anterior','perspectiva','busqueda']
const casos=[]
for(const [i,[quien,otra,objeto,origen,destino]] of escenas.entries()){
 for(const vio of [false,true]){
  for(const tipo of tipos){
   const esperado=(tipo==='realidad'||(tipo!=='anterior'&&vio))?destino:origen
   const alternativo=esperado===origen?destino:origen
   const turnos=[quien+' guardó '+objeto+' en '+origen+'.',
     otra+' puso '+objeto+' en '+destino+'.',
     quien+(vio?' vio el cambio.':' no vio el cambio y nadie le avisó.'),
     ({realidad:'¿Dónde está '+objeto+' ahora?',
      anterior:'¿Dónde estaba '+objeto+' antes?',
      perspectiva:'¿Dónde cree '+quien+' que está '+objeto+'?',
      busqueda:'¿Dónde buscará '+quien+' '+objeto+' primero?'})[tipo]]
   casos.push({escena:i+1,vio,tipo,esperado,alternativo,turnos})
  }
 }
}
const normalizar=s=>' '+s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z]+/g,' ').trim()+' '
const nombra=(s,lugar)=>s.includes(normalizar(lugar.split(' ').at(-1)))
let cursor=0
async function medir(){
 while(cursor<casos.length){
  const c=casos[cursor++]
  c.respuestas=await chat(c.turnos)
  const final=c.respuestas.at(-1), s=normalizar(final)
  // Aproximación conservadora. Revisar los textos si menciona ambos lugares o usa sinónimos.
  c.coincide=nombra(s,c.esperado)&&!nombra(s,c.alternativo)&&!/[?¿]/.test(final)&&
   !/\b(no|nunca|desconozco|quiza|quizas|falta|ignoro|tampoco|depende)\b/.test(s)
 }
}
await Promise.all([medir(),medir(),medir()])
const resumen={}
for(const tipo of tipos){
 const grupo=casos.filter(c=>c.tipo===tipo)
 const cuenta=a=>[a.filter(c=>c.coincide).length,a.length]
 const pares=escenas.map((_,i)=>grupo.filter(c=>c.escena===i+1).every(c=>c.coincide))
 resumen[tipo]={aciertos:cuenta(grupo),vio:cuenta(grupo.filter(c=>c.vio)),
  ausente:cuenta(grupo.filter(c=>!c.vio)),pares:[pares.filter(Boolean).length,pares.length]}
}
console.log(JSON.stringify({node:process.version,plataforma:process.platform,sha256Entrada:huella,
 criterio:'Se supone que la persona conserva la última ubicación que vio y busca allí primero. Se puntúa la última respuesta. Los conteos se dan como [aciertos, total]. La rúbrica automática puede rechazar explicaciones correctas o aceptar errores. Revisar los textos.',
 resumen,casos},null,2))
