// node Laboratorio59/evaluar.mjs anterior codigo37/app/reverse.mjs > resultado.json
// Un perfil nuevo y un proceso por relato. La rúbrica no se entrega al motor.
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'

const sha=b=>createHash('sha256').update(b).digest('hex')

const prueba=resolve(process.argv[2]||'Laboratorio59/practica.json')
const entrada=resolve(process.argv[3]||'codigo37/app/reverse.mjs')
const casos=JSON.parse(await readFile(prueba))
const hash0=sha(await readFile(prueba)), hashBin=sha(await readFile(entrada))
const normal=s=>' '+s.normalize('NFC').toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).replace(/(\d)[.,](?=\d)/gu,'$1#').replace(/[−-](?=\d)/gu,'~').replace(/[^\p{L}0-9#~]+/gu,' ').trim()+' '
function calificar(c,r){
 const t=normal(r)
 const coincide=x=>t.includes(normal(x))
 const evidencia=c.esperado.filter(coincide),conflictos=(c.excluir||[]).filter(coincide)
 return {pasa:!!evidencia.length&&!conflictos.length,evidencia,conflictos}
}
assert.equal(casos.length,new Set(casos.map(c=>c.id)).size)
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

assert.equal(hash0,sha(await readFile(prueba)))
assert.equal(hashBin,sha(await readFile(entrada)))
console.log(JSON.stringify({node:process.version,sha256Casos:sha(await readFile(prueba)),sha256Entrada:sha(await readFile(entrada)),
 resumen:{...contar(casos),grupos:agrupar('grupo'),fallos:casos.filter(x=>!x.pasa).map(x=>x.id)},casos},null,2))
