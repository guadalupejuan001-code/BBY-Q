// Control de persistencia, independiente de la reserva. Cada bloque arranca
// un proceso de chat. El último usa otro perfil para detectar contaminación.
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const motor=fileURLToPath(new URL('../codigo37/app/reverse.mjs',import.meta.url))
const trabajo=mkdtempSync(join(tmpdir(),'prueba-genesis6-'))
const registro=[]
function invocar(ordenes,home=trabajo){
 const {status,stdout,stderr}=spawnSync(process.execPath,[motor,'--chat'],{
  cwd:home,input:[...ordenes,'/salir',''].join('\n'),encoding:'utf8',timeout:90000,
  env:{HOME:home,XDG_DATA_HOME:join(home,'datos'),PATH:process.env.PATH,REVERSE_DISTRO:'local',LANG:'C.UTF-8'}
 })
 assert.equal(status,0,stderr)
 assert.match(stdout,/Cerré FRANKY/)
 const lineas=stdout.trim().split('\n')
 const i=lineas.findIndex(x=>x.includes('¿Qué me cuentas?'))
 assert.ok(i>=0)
 const respuesta=lineas.slice(i+1,-1).join('\n')
 registro.push({perfil:home===trabajo?'activo':'vacío',ordenes,respuesta})
 return respuesta
}
const mod=(x,p)=>(x%p+p)%p
const d=(x,p)=>Math.abs(mod(x,2*p)-p)
const f=x=>3*d(x+3,6)-2*d(3*x-4,8)*(mod(x,2)?-1:1)+13
const g=x=>9-3*f(16-x)
const lista=(xs,fn)=>xs.map(x=>[x,fn(x)])
const origen=lista(Array.from({length:52},(_,i)=>i-24),f)
const destino=lista([-51,-29,-19,-3,0,7,9,15,23,27,31,46,51],g)
const consultas=[-971,309,-125,806]
const verificar=xs=>{
 const s=invocar(xs.map(x=>'/predice72 faro '+x))
 for(const x of xs)assert.ok(s.includes('faro('+x+') = '+g(x)+' '),s)
}
try{
 invocar(['/aprende72 estela '+JSON.stringify(origen)])
 invocar(['/transfiere72 estela faro '+JSON.stringify(destino)])
 verificar(consultas.slice(0,2))
 const conflicto=invocar(['/observa72 faro -3→'+(g(-3)+1)])
 assert.match(conflicto,/contradic/i)
 const pendiente=invocar(['/predice72 faro 309'])
 assert.ok(!pendiente.includes('faro(309) = '),pendiente)
 invocar(['/corrige72 faro -3→'+g(-3)])
 verificar(consultas.slice(2))
 const p=JSON.parse(readFileSync(join(trabajo,'REVERSE/memoria/aprendizaje.json')))
 const regla=p.genesis72.conceptos.find(c=>c.nombre==='faro')
 assert.equal(regla.origen,'estela')
 assert.deepEqual(regla.datos.slice().sort((a,b)=>a[0]-b[0]),destino)
 const limpio=mkdtempSync(join(trabajo,'control-'))
 assert.ok(!invocar(['/predice72 faro 309'],limpio).includes('faro(309) = '))
 console.log(JSON.stringify({procesos:registro.length,consultas:lista(consultas,g),registro},null,2))
}finally{rmSync(trabajo,{recursive:true,force:true})}
