// Un proceso real de --chat por lote, con HOME temporal exclusivo.
// Si se facilitan los dos instaladores se comprueban instalación y reinstalación.
import {mkdtempSync,rmSync,readFileSync,readdirSync,existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const home=mkdtempSync(join(tmpdir(),'perfil72-')),raiz=fileURLToPath(new URL('../',import.meta.url))
const [anterior,actual]=process.argv.slice(2).map(p=>resolve(p))
const env={HOME:home,PATH:process.env.PATH,XDG_DATA_HOME:join(home,'datos'),OPENCODE_DB:'',REVERSE_DISTRO:'local'}
const path=join(home,'REVERSE/memoria/aprendizaje.json'),inicio=join(home,'REVERSE/iniciar')
const sha=s=>createHash('sha256').update(s).digest('hex')
const leer=()=>readFileSync(path,'utf8'),p=()=>JSON.parse(leer())
const registro=[]
function invocar(comando,args,input=''){
 const r=spawnSync(comando,args,{input,cwd:home,encoding:'utf8',env,timeout:90000,maxBuffer:4000000})
 assert.equal(r.status,0,(r.stderr||r.stdout||String(r.error)).slice(-700))
 return r.stdout
}
function chat(version,turnos,instalar=false){
 const fuente=join(raiz,version===71?'../FRANKY-71':'','codigo37/app/reverse.mjs')
 const entrada=[...turnos,'/salir',''].join('\n')
 const out=actual?invocar('bash',instalar?[version===71?anterior:actual,'--aqui','--chat']:[inicio,'--chat'],entrada):
  invocar(process.execPath,[fuente,'--chat'],entrada)
 assert.match(out,/Cerré FRANKY/)
 const salidas=out.split('¿Qué me cuentas?').at(-1).split('Cerré FRANKY')[0].trim()
 registro.push({version,turnos,salidas})
 return salidas
}
try{
 const migrar=actual||existsSync(join(raiz,'../FRANKY-71/codigo37/app/reverse.mjs'))
 if(migrar){
  chat(71,['/investiga71 42','/guardar71 coral','/campana71 17'],true)
 }
 const previo=existsSync(path)?leer():null
 const uno=chat(72,[
  'Aprende y guarda la regla driza: 0→4, 2→22, 3→31, 7→67','¿Y para 11?',
  '/aprende72 cuadro -7→49,-4→16,0→0,1→1,3→9,5→25',
  '/tabla72 onda [[0,1],[1,3],[2,9],[3,19],[4,33],[5,51],[6,73],[7,99]]',
  '/investiga72 4','/hecho72 ["jade","en","faro"]','/guardar72 norte'
 ],true)
 assert.match(uno,/driza\(11\) = 103 /)
 assert.equal(p().genesis72.diario.filter(e=>e.tipo==='prueba').length,4)
 if(previo){
  const backup=readFileSync(join(home,'REVERSE/memoria/antes-de-72.json'),'utf8')
  assert.equal(sha(backup),sha(previo))
  const base=JSON.parse(previo),nuevo=p()
  for(const k of Object.keys(base))assert.deepEqual(nuevo[k],base[k],k)
  registro.push({copiaExacta:true,camposHeredados:Object.keys(base).length})
 }
 const dos=chat(72,['/investiga72 4','/usar72 norte','/consulta72 ["jade","en"]','/observa72 driza 2→99','/predice72 driza 16'])
 assert.match(dos,/faro/);assert.match(dos,/contradiccion/)
 assert.equal(p().genesis72.conceptos.find(c=>c.nombre==='onda').origen,'cuadro')
 const tres=chat(72,['/corrige72 driza 2→22','/combina72 relevo driza cuadro',
  '/sintetiza72 mecanismo {"usar":["cuadro","driza"],"ajuste":[[1,169],[2,484],[3,961]],"control":[[6,3364],[8,5776]]}',
  '/predice72 onda 13','/balance72 onda','/pausa','/aprende72 ausente 1→2, 2→4, 3→6','/reanuda'])
 assert.match(tres,/onda\(13\) = 339 /)
 assert.equal(p().genesis72.conceptos.some(c=>c.nombre==='ausente'),false)
 const cuatro=chat(72,['/predice72 mecanismo 9','/predice72 relevo 12','/predice72 driza -8','/predice72 onda -12',
  ...(migrar?['/usar71 coral','/aplica71 34','/predice72 coral 34']:[])],!!actual)
 for(const patron of [/mecanismo\(9\) = 7225 /,/relevo\(12\) = 12544 /,/driza\(-8\) = -68 /,/onda\(-12\) = 289 /])assert.match(cuatro,patron)
 if(migrar){assert.match(cuatro,/Resultado 127\./);assert.match(cuatro,/coral\(34\) = 127 /)}
 if(actual){
  const revision=invocar('bash',[inicio,'--integridad'])
  const control=JSON.parse(revision)
  assert.equal(control.edicion,72);assert.equal(control.estado,'coincide')
  assert.ok(control.revisados>0);assert.equal(control.revisados,control.esperados)
  assert.deepEqual(control.incidencias,[]);assert.equal(control.extras,0)
  registro.push({revision:revision.split('\n')[0]})
  invocar('bash',[actual,'--fuentes'])
  const carpeta=readdirSync(home).find(f=>f.startsWith('FRANKY-fuentes.'))
  const extraido=readFileSync(join(home,carpeta,'FRANKY-72.zip')),zip=readFileSync(actual.replace(/\.sh$/,'.zip'))
  assert.equal(sha(extraido),sha(zip))
  registro.push({zipIdentico:true,sha256:sha(zip)})
 }
 console.log(JSON.stringify({migracion:!!migrar,instaladores:!!actual,procesos:registro.filter(x=>x.turnos).length,registro,diario:p().genesis72.diario},null,2))
}finally{rmSync(home,{recursive:true,force:true})}
