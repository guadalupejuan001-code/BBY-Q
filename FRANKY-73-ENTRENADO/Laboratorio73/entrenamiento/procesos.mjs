// Comprobar persistencia en procesos distintos y con instalaciones aisladas.
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {restaurar73} from '../restaurar.mjs'
import {createHash} from 'node:crypto'
const [ant,nuevo]=process.argv.slice(2).map(v=>resolve(v))
if(!!ant!==!!nuevo)throw Error('Facilita ambos instaladores o ninguno.')
const copias=ant?null:restaurar73('entrenado')
const home=mkdtempSync(join(tmpdir(),'prueba73-'))
const perfil=join(home,'REVERSE/memoria/aprendizaje.json')
const leer=()=>JSON.parse(readFileSync(perfil))
const huella=r=>createHash('sha256').update(readFileSync(r)).digest('hex')
const registro=[]
function proceso(args,input='',cwd=home,cmd='bash'){
 return execFileSync(cmd,args,{cwd,input,encoding:'utf8',timeout:180000,env:{
 HOME:cwd,XDG_DATA_HOME:join(cwd,'xdg'),PATH:process.env.PATH,REVERSE_DISTRO:'local',OPENCODE_DB:'',LANG:'C.UTF-8'}})
}
function chat(version,turnos,instalar=false,cwd=home){
 const input=[...turnos,'/salir',''].join('\n')
 const salida=nuevo?proceso(instalar?[version==='A'?ant:nuevo,cwd===home?'--aqui':'--termux','--chat']:[join(cwd,'REVERSE/iniciar'),'--chat'],input,cwd):
  proceso([join(version==='A'?copias.original:copias.actual,'codigo37/app/reverse.mjs'),'--chat'],input,cwd,process.execPath)
 assert.match(salida,/Cerré FRANKY/)
 const respuestas=salida.split('¿Qué me cuentas?').at(-1).split('Cerré FRANKY')[0].trim()
 registro.push({version,perfil:cwd===home?'principal':'vacío',turnos,respuestas})
 return respuestas
}
const mostrar=q=>q.split('\n').filter(l=>l.startsWith('{')).map(l=>JSON.parse(l))
try{
 chat('A',['/aprende72 pista [[2,7],[3,9],[4,11],[6,15],[10,23]]','/hecho72 ["olmo","en","patio"]','/guardar72 patio',
  '/ejemplos73 pendiente [[2,2,4],[7,7,14]]',
  '/esquema73 eco [["¿Quién releva a Luz?","Luz toma el relevo"],["¿Quién releva a Ada?","Ada toma el relevo"]]'],true)
 const original=readFileSync(perfil),a=leer()
 assert.ok(a.memoria73.tareas.length&&a.memoria73.esquemas.length)
 const inicio=chat('B',['/calcula73 trayectoria [[-2,3],[3,-1],4]','/verifica73 VI-08 {"entrada":[13,3,2]}',
  '/problema73 Un motor de 125 W funciona durante 8 segundos. ¿Cuánta energía usa?'],true)
 assert.deepEqual(mostrar(inicio).map(d=>d.valor),[[10,-1],41,1000])
 const b=leer()
 for(const k of Object.keys(a))assert.deepEqual(a[k],b[k],k)
 const mismoArchivo=original.equals(readFileSync(perfil))
 const sesiones=chat('B',['/predice72 pista 27','/usar72 patio','/consulta72 ["olmo","en"]','¿Quién releva a Inés?',
  '/investiga73 pendiente [[7,5,12],[-3,8,5],[4,1,5],[2,-1,1]]',
  '/ejemplos73 vientos [[1,4,2,8,20],[3,7,4,9,57],[6,2,-4,3,0],[2,5,3,-2,4],[-2,7,4,-1,-18],[12,3,2,1,38]]'])
 for(const s of ['pista(27) = 57','patio','Inés toma el relevo'])assert(sesiones.includes(s),sesiones)
 const prueba=chat('B',['/deduce73 pendiente [22,53]','/deduce73 vientos [13,8,-3,5]',
  '/control73 vientos [[7,9,4,-8,31],[3,5,7,2,29],[4,-5,1,8,-12]]'])
 assert.deepEqual(mostrar(prueba).slice(0,2).map(d=>d.valor),[75,89],prueba)
 const refuta=chat('B',['/control73 vientos [[8,8,4,5,85]]','/deduce73 vientos [5,7,11,9]'])
 assert.match(refuta,/refutada/)
 const reparada=chat('B',['/rectifica73 vientos [[8,8,4,5,84]]','/pausa','/ejemplos73 omitida [[1,3],[2,6]]','/reanuda'])
 assert.equal(leer().memoria73.tareas.some(x=>x.nombre==='omitida'),false,reparada)
 const plan={datos:{a:3,b:7,c:5,d:9,t:11},pasos:[
  {id:'@vientos',usa:['a','b','c','d'],da:'potencia'},{id:'%energia',usa:['potencia','t'],da:'fin'}],meta:'fin'}
 const r=chat('B',['/deduce73 vientos [5,7,11,9]','/plan72 '+JSON.stringify(plan)],!!nuevo)
 assert.deepEqual(mostrar(r).map(v=>v.valor),[134,726],r)
 const limpio=mkdtempSync(join(home,'control-'))
 const negativo=chat('B',['/deduce73 vientos [5,7,11,9]','/calcula73 energia [66,11]'],!!nuevo,limpio)
 assert.ok(!negativo.includes('"valor":134')&&negativo.includes('"valor":726'),negativo)
 let instalacion=null
 if(nuevo){
  const control=JSON.parse(proceso([join(home,'REVERSE/iniciar'),'--integridad']))
  assert.equal(control.edicion,73);assert.equal(control.estado,'coincide')
  proceso([nuevo,'--fuentes'])
  const carpeta=readdirSync(home).find(x=>x.startsWith('FRANKY-fuentes.'))
  const zip=join(home,carpeta,'FRANKY-73-ENTRENADO.zip')
  assert.deepEqual(readFileSync(zip),readFileSync(nuevo.replace(/\.sh$/,'.zip')))
  instalacion={zipIdentico:true,archivos:control.revisados,zip:huella(zip),instalador:huella(nuevo)}
 }
 console.log(JSON.stringify({procesos:registro.length,camposHeredados:Object.keys(a).length,mismoArchivo,instalacion,registro},null,1))
}finally{
 copias?.limpiar()
 rmSync(home,{recursive:true,force:true})
}
