// Proceso real por lote. Los comandos de reinicio separan historias sin guardar aprendizajes.
import {spawn} from 'node:child_process'
import {mkdtemp,rm} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
const sep='data:text/javascript,'+encodeURIComponent("const log=console.log.bind(console); console.log=(...xs)=>log(JSON.stringify(xs.join(' ')))")
export async function correr(entrada,grupos,{lote=32,paralelo=3}={}){
 const archivo=resolve(entrada)
 const respuestas=[]
 let i=0
 async function trabajador(){
  while(i<grupos.length){
   const pos=i;i+=lote
   const lista=grupos.slice(pos,i)
   const home=await mkdtemp(join(tmpdir(),'hilos60-'))
   try{
    const env={HOME:home,XDG_DATA_HOME:join(home,'datos'),PATH:process.env.PATH,OPENCODE_DB:'',LANG:'C.UTF-8',REVERSE_DISTRO:'local'}
    const lineas=await new Promise((ok,fail)=>{
     const p=spawn(process.execPath,['--import',sep,archivo,'--chat'],{cwd:home,env,timeout:180000})
     let out='',err=''
     p.on('error',fail);p.stdin.on('error',fail)
     p.stdout.setEncoding('utf8').on('data',s=>out+=s)
     p.stderr.setEncoding('utf8').on('data',s=>err+=s)
     p.on('close',code=>code===0?ok(out):fail(Error(pos+' · '+code+' '+err.slice(-750))))
     p.stdin.end([...lista.flatMap(a=>['/nuevo',...a]),'/salir',''].join('\n'))
    })
    const salidas=lineas.trimEnd().split('\n').map(x=>JSON.parse(x)),cab=salidas.findIndex(s=>s.includes('¿Qué me cuentas?'))
    assert(cab>=0&&salidas.at(-1).includes('Cerré FRANKY'))
    const lineasDeChat=salidas.slice(cab+1,-1)
    for(const [j,a] of lista.entries()){
     assert.match(lineasDeChat.shift(),/Hilo nuevo/)
     respuestas[pos+j]=lineasDeChat.splice(0,a.length)
     assert.equal(respuestas[pos+j].length,a.length)
    }
    assert.equal(lineasDeChat.length,0)
   }finally{await rm(home,{recursive:true,force:true})}
  }
 }
 await Promise.all(Array.from({length:paralelo},trabajador))
 return respuestas
}
