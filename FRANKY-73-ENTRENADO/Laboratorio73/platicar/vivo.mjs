// Dos ramificaciones por situación, con un comienzo común y réplicas
// decididas tras leer cada mensaje. El agente no recibe la asignación.
import {mkdtempSync,rmSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {candidata,sha} from './examen.mjs'
import {restaurar73,raiz} from '../restaurar.mjs'
const id=process.argv[2]
assert(['uno','dos','tres'].includes(id))
const directo=join(raiz,'Pruebas73/platicar/vivo',id)
const verificar=process.argv.includes('--verificar')
const get=n=>readFileSync(join(directo,n),'utf8')
const inicios=JSON.parse(get('inicios.json'))
const valido=q=>typeof q==='string'&&q.trim()&&!q.trim().startsWith('/')&&!/[\n\r]/.test(q)&&q.length<400
assert(inicios.length===2&&inicios.every(valido)&&new Set(inicios).size===2)
const sello=sha(get('inicios.json')+get('criterio.md'))
const ruta=join(directo,'sesion.json')
const estado=existsSync(ruta)?JSON.parse(get('sesion.json')):{sello,turnos:[]}
assert.equal(sello,estado.sello)
const entrada=verificar?null:createInterface({input:process.stdin,terminal:false})
const terminal=entrada?.[Symbol.asyncIterator]()
const base=restaurar73('platicar')
const sep='data:text/javascript,'+encodeURIComponent("const log=console.log.bind(console); console.log=(...xs)=>log(JSON.stringify(xs.join(' ')))")
let indice=0
async function sesion(i,letra){
 const dir=candidata('vivo'+id,i)===letra?base.actual:base.original
 const home=mkdtempSync(join(tmpdir(),'voz73-'))
 const env={HOME:home,XDG_DATA_HOME:join(home,'datos'),PATH:process.env.PATH,OPENCODE_DB:'',LANG:'C.UTF-8',REVERSE_DISTRO:'local'}
 const p=spawn(process.execPath,['--import',sep,join(dir,'codigo37/app/reverse.mjs'),'--chat'],{cwd:home,env})
 const fin=new Promise(resolve=>p.once('close',resolve))
 const lineas=createInterface({input:p.stdout})[Symbol.asyncIterator]()
 async function recibir(){
  const linea=await lineas.next()
  assert(!linea.done,'Se cerró el programa')
  return JSON.parse(linea.value)
 }
 try{
  while(!(await recibir()).includes('¿Qué me cuentas?')){}
  p.stdin.write('/nuevo\n')
  assert.match(await recibir(),/Hilo nuevo/)
  for(let j=1;j<=5;j++,indice++){
   const guardado=estado.turnos[indice]
   if(!guardado&&verificar)throw Error('Faltan turnos')
   let q=guardado?.q
   if(j===1){
    if(guardado)assert.equal(q,inicios[i-1])
    q=inicios[i-1]
   }else if(!guardado){
    console.log('Tu turno '+j+' de 5')
    const mensaje=await terminal.next()
    if(mensaje.done)throw Error('Conversación incompleta. Puedes retomar la sesión.')
    q=mensaje.value.trim()
   }
   assert(valido(q))
   p.stdin.write(q+'\n')
   const r=await recibir(),actual={situacion:i,letra,j,q,r}
   if(guardado)assert.deepEqual(actual,guardado)
   else{
    estado.turnos.push(actual)
    writeFileSync(ruta,JSON.stringify(estado,null,1)+'\n')
   }
   if(!verificar){
    if(j===1)console.log('Situación '+i+' · '+letra+'\nInicio · '+q)
    console.log('FRANKY · '+r)
   }
  }
  p.stdin.end('/salir\n')
  assert.match(await recibir(),/Cerré FRANKY/)
  assert.equal(await fin,0)
 }finally{
  if(p.exitCode==null)p.kill()
  await fin
  rmSync(home,{recursive:true,force:true})
 }
}
try{
 for(const i of [1,2])for(const l of (i===1?['X','Y']:['Y','X']))await sesion(i,l)
 assert.equal(estado.turnos.length,20)
 base.verificar()
 console.log('Completado · '+id+' · 20 turnos')
}finally{entrada?.close();base.limpiar()}
