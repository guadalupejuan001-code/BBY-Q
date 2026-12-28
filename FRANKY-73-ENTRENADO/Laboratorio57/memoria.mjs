// Repetir con dos árboles de código extraídos y un HOME vacío. Nunca lee el del usuario.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
const home=mkdtempSync(join(tmpdir(),'franky-recuperar-'))
const proceso=ed=>resolve('../FRANKY-'+ed+'/codigo37/app/reverse.mjs')
const registro=[],archivo=join(home,'REVERSE/memoria/aprendizaje.json')
const leer=()=>JSON.parse(readFileSync(archivo))
const log='data:text/javascript,'+encodeURIComponent("const log=console.log.bind(console);console.log=(...x)=>log(JSON.stringify(x.join(' ')))")
function chat(ed,...turnos){
 const r=spawnSync(process.execPath,['--import',log,proceso(ed),'--chat'],{
   cwd:home,env:{PATH:process.env.PATH,LANG:'C.UTF-8',HOME:home,REVERSE_DISTRO:'local',XDG_DATA_HOME:join(home,'datos'),OPENCODE_DB:''},
   input:[...turnos,'/salir',''].join('\n'),encoding:'utf8',timeout:60000})
 assert.equal(r.status,0,r.stderr)
 const lineas=r.stdout.trim().split('\n').map(x=>JSON.parse(x))
 const i=lineas.findIndex(x=>x.includes('¿Qué me cuentas?')),respuestas=lineas.slice(i+1,-1)
 assert(i>=0&&lineas.at(-1).includes('Cerré FRANKY'))
 assert.equal(respuestas.length,turnos.length)
 registro.push({ed,turnos:turnos.map((q,j)=>({q,a:respuestas[j]}))})
 return respuestas
}
try{
 const consulta='¿Cuántas ruedas tienen cuatro orbes?',otra='¿Cuántas clavijas tienen dos nubos?'
 chat(56,'Recuerda que orbe significa una caja con cinco ruedas.',
 'Recuerda que para mí, nubo significa un soporte con siete clavijas.',
 'Cuando estoy cansado me ayuda caminar.','Guarda mis asociaciones.',
 '/historia activar','Balsa es un tipo de nave.','Nave se caracteriza por tres velas.')
 const antes=leer()
 assert.equal(antes.dialogo23.find(d=>d.titulo==='orbe').v,'una caja con cinco ruedas')
 assert(antes.asociaciones24.some(d=>d.tema==='nubo'))
 const previas=chat(56,consulta,otra,'¿Cuántas velas tienen dos balsas?')
 const a=chat(57,consulta,otra,'¿Cuántas velas tienen dos balsas?','Ayer Ciro compró dos telas.',
 '¿Qué me ayuda cuando estoy cansado?','/tiempos')
 const ahora=leer()
 for(const k of ['dialogo23','asociaciones24','memoria29'])assert.deepEqual(antes[k],ahora[k],k)
 assert.equal(ahora.flujo35.puntos,antes.flujo35.puntos)
 assert.match(a[0],/^20 ruedas/);assert.match(a[1],/^14 clavijas/);assert.match(a[2],/^6 velas/)
 assert.match(a[4],/caminar/);assert.doesNotMatch(a[5],/caminar|orbe|nubo/)
 const correccion='Corrijo, cada orbe tiene tres ruedas.'
 const b=chat(57,correccion,consulta,'¿Y si fueran cinco?','¿Cómo lo sabes?',consulta,'Deshaz la última corrección.',consulta,
 correccion,'Guarda mis asociaciones.','Cada cáncamo tiene nueve aros.')
 assert.match(b[1],/^12 ruedas/);assert.match(b[2],/15 ruedas/);assert.match(b[3],/5 × 3 = 15/)
 assert.match(b[4],/^12 ruedas/);assert.match(b[6],/^20 ruedas/)
 const c=chat(57,consulta,'¿Qué guardaste?','Olvida orbe.','Deshaz la última corrección.')
 assert.match(c[0],/^12 ruedas/);assert.doesNotMatch(c[1],/cinco ruedas|cáncamo/)
 const d=chat(57,consulta,otra,'¿Qué guardaste?')
 assert.doesNotMatch(d[0],/12 ruedas|20 ruedas/);assert.match(d[1],/^14 clavijas/)
 assert.doesNotMatch(d[2],/orbe|cáncamo/)
 assert(!leer().dialogo23.some(d=>d.titulo==='orbe'))
 assert(!leer().asociaciones24.some(d=>d.tema==='orbe'||d.tema==='cáncamo'))
 console.log(JSON.stringify({entorno:'Linux local, perfiles ficticios',procesos:registro.length,
  puntosAlLeer:[antes.flujo35.puntos,ahora.flujo35.puntos],preservados:['dialogo23','asociaciones24','memoria29'],
  antes:previas,despues:a.slice(0,3),registro},null,2))
}finally{rmSync(home,{recursive:true,force:true})}
