// Migración, transferencia, corrección, reinicio y control con perfil limpio.
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {restaurar73} from './restaurar.mjs'
const [ant,nuevo]=process.argv.slice(2).map(v=>resolve(v))
if(!!ant!==!!nuevo)throw Error('Facilita ambos instaladores o ninguno.')
const copias=ant?null:restaurar73()
const home=mkdtempSync(join(tmpdir(),'genesis73-'))
const previo=join(home,'REVERSE/memoria/antes-de-73.json')
const perfil=join(home,'REVERSE/memoria/aprendizaje.json')
const leer=()=>JSON.parse(readFileSync(perfil))
const registro=[]
function proceso(args,input='',cwd=home,cmd='bash'){
 return execFileSync(cmd,args,{cwd,input,encoding:'utf8',timeout:90000,env:{
 HOME:cwd,XDG_DATA_HOME:join(cwd,'xdg'),PATH:process.env.PATH,REVERSE_DISTRO:'local',OPENCODE_DB:'',LANG:'C.UTF-8'}})
}
function chat(version,turnos,instalar=false,cwd=home){
 const input=[...turnos,'/salir',''].join('\n')
 const salida=nuevo?proceso(instalar?[version===72?ant:nuevo,'--aqui','--chat']:[join(home,'REVERSE/iniciar'),'--chat'],input,cwd):
  proceso([join(version===72?copias.original:copias.actual,'codigo37/app/reverse.mjs'),'--chat'],input,cwd,process.execPath)
 assert.match(salida,/Cerré FRANKY/)
 const respuestas=salida.split('¿Qué me cuentas?').at(-1).split('Cerré FRANKY')[0].trim()
 registro.push({version,perfil:cwd===home?'principal':'vacío',turnos,respuestas})
 return respuestas
}
try{
 chat(72,['/aprende72 rumbo [[2,9],[3,12],[4,15],[6,21],[10,33]]','/hecho72 ["lino","en","cofre"]','/guardar72 puerto'],true)
 const original=readFileSync(perfil)
 const entrada=chat(73,['/captura73 motor VI-08','/usa VI-08 [1,4,7]','/usa VI-08 [2,5,3]','/usa VI-08 [3,4,5]','/usa VI-08 [5,-2,3]','/usa VI-08 [-2,6,1]','/fin73'],true)
 assert.deepEqual(readFileSync(previo),original)
 const a=JSON.parse(original),b=leer()
 for(const k of Object.keys(a))assert.deepEqual(a[k],b[k],k)
 assert.equal(b.memoria73.tareas[0].ajuste.length,5,entrada)
 const contraste=chat(73,['/control73 motor [[1,2,3,5],[10,2,5,25],[2,4,-8,0]]',
 '/ejemplos73 nuevo [[2,5,1,4,44],[3,-5,2,6,-78],[8,4,3,9,315],[-2,-5,-3,7,49],[5,7,2,3,111]]',
 '/esquema73 trazo [["¿Cuál une lima con pan?","pan precede lima"],["¿Cuál une azul con rojo?","rojo precede azul"]]',
 '/ejemplos73 cifra [[2,2,4],[7,7,14]]','/investiga73 cifra [[1,6,7],[10,1,11],[-2,3,1],[3,6,9]]'])
 assert.match(contraste,/contrastada/)
 const ensayos=chat(73,['/predice72 rumbo 40','/usar72 puerto','/consulta72 ["lino","en"]','/deduce73 nuevo [50,8,11,5]','¿Cuál une sol con brisa?','/deduce73 cifra [21,67]','/control73 motor [[3,4,6,19]]'])
 for(const texto of ['rumbo(40) = 123','cofre','"valor":2055','brisa precede sol','"valor":88','refutada'])assert.ok(ensayos.includes(texto),ensayos)
 const reparacion=chat(73,['/deduce73 nuevo [50,8,11,5]','/rectifica73 motor [[3,4,6,18]]','/pausa','/ejemplos73 prohibida [[1,3],[2,6]]','/reanuda'])
 assert.match(reparacion,/"valor":null/)
 assert.equal(leer().memoria73.tareas.some(x=>x.nombre==='prohibida'),false)
 const r=chat(73,['/deduce73 nuevo [-8,6,9,3]','/plan72 {"datos":{"a":4,"b":4,"c":3,"d":2},"meta":"total","pasos":[{"id":"@nuevo","usa":["a","b","c","d"],"da":"total"}]}'],!!nuevo)
 assert.ok(r.includes('"valor":-117')&&r.includes('"valor":38'),r)
 const limpio=mkdtempSync(join(home,'control-'))
 const negativo=chat(73,['/ejemplos73 nuevo [[2,5,1,4,44],[3,-5,2,6,-78],[8,4,3,9,315],[-2,-5,-3,7,49],[5,7,2,3,111]]','/deduce73 nuevo [50,8,11,5]'],!!nuevo,limpio)
 assert.match(negativo,/"valor":null/)
 let instalacion=null
 if(nuevo){
  const control=JSON.parse(proceso([join(home,'REVERSE/iniciar'),'--integridad']))
  assert.equal(control.edicion,73);assert.equal(control.estado,'coincide')
  proceso([nuevo,'--fuentes'])
  const carpeta=readdirSync(home).find(x=>x.startsWith('FRANKY-fuentes.'))
  assert.deepEqual(readFileSync(join(home,carpeta,'FRANKY-73.zip')),readFileSync(nuevo.replace(/\.sh$/,'.zip')))
  instalacion={zipIdentico:true,archivos:control.revisados}
 }
 console.log(JSON.stringify({procesos:registro.length,camposHeredados:Object.keys(a).length,copiaExacta:true,instalacion,registro},null,1))
}finally{
 copias?.limpiar()
 rmSync(home,{recursive:true,force:true})
}
