import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
if(process.argv[2]!=='B'||process.versions.node.split('.')[0]!=='24') throw Error('Se requiere node 24 ejecutar.mjs B')
execFileSync('sha256sum',['-c','SELLO.sha256'])
const app=fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url))
const entradas=JSON.parse(readFileSync('entradas.json'))
const hogares=[], perfiles={},salidas=[]
try{
 for(const {id,perfil,turnos} of entradas){
  if(!perfiles[perfil]||perfil==='vacio'){
   perfiles[perfil]=mkdtempSync('/tmp/panel73-'); hogares.push(perfiles[perfil])
  }
  const temporal=perfiles[perfil]
  const limpiar=t=>String(t??'').replaceAll(temporal,'[HOME]').replaceAll(app,'[APP]').replaceAll(process.cwd(),'[PANEL]').replace(/\x1b\[[\d;]*m/g,'').trim()
  try{
   const salida=execFileSync(process.execPath,[app,'--chat'],{env:{HOME:temporal,PATH:process.env.PATH,LANG:'C.UTF-8',NODE_NO_WARNINGS:'1'},input:[...turnos,'/salir',''].join('\n'),encoding:'utf8',cwd:temporal,stdio:'pipe'})
   salidas.push({id,texto:limpiar(salida.split('¿Qué me cuentas?').at(-1).split('Cerré FRANKY')[0])})
  }catch(e){salidas.push({id,error:e.status??-1,texto:limpiar(e.stdout),stderr:limpiar(e.stderr)})}
 }
 writeFileSync('salidas-B.json',JSON.stringify(salidas,null,2)+'\n')
}finally{for(const d of hogares)rmSync(d,{force:true,recursive:true})}
