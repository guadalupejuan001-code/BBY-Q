// Lector multipestaña de escritorio. QTextBrowser interpreta HTML básico,
// sin JavaScript, formularios ni permiso para descargar recursos.
import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {once} from 'node:events'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import {escritorio65} from './navegador65.mjs'

export async function navegador65(opciones={}){
 return escritorio65(opciones,async avisar=>{
  const {visible=true,pythonQt=process.env.FRANKY_PYTHON_QT||(existsSync('/usr/bin/python3')?'/usr/bin/python3':'python3')}=opciones
  const dir=await mkdtemp(join(tmpdir(),'franky-qt-'))
  const env={...process.env}
  delete env.QT_PLUGIN_PATH
  delete env.QT_QPA_PLATFORM_PLUGIN_PATH
  if(!visible){
   env.XDG_RUNTIME_DIR=dir
   env.QT_QPA_PLATFORM='offscreen'
   delete env.DISPLAY
   delete env.WAYLAND_DISPLAY
  }else if(['offscreen','minimal'].includes(env.QT_QPA_PLATFORM)){
   await rm(dir,{recursive:true,force:true})
   throw new Error('Qt tiene desactivada la pantalla. Elige el modo sin ventana o configura tu escritorio.')
  }
  const ruta=fileURLToPath(new URL('./qt65.py',import.meta.url))
  const proceso=spawn(pythonQt,['-I','-B',ruta,visible?'ventana':'sin-ventana'],{cwd:dir,env,stdio:'pipe'})
  const pendientes=new Map()
  const salida=once(proceso,'close').catch(()=>{})
  const lineas=createInterface({input:proceso.stdout})
  let numero=0,terminado=false,fin,arranco=false
  const errorInicio='El lector Qt necesita Python 3 con PyQt5 y una pantalla compatible con el modo seleccionado.'
  function fallo(){
   if(terminado)return
   terminado=true
   for(const {rechazar} of pendientes.values())rechazar(new Error(arranco?'Se cerró el lector Qt.':errorInicio))
   pendientes.clear()
   if(arranco&&!fin)avisar()
  }
  proceso.stderr.resume()
  proceso.on('error',fallo)
  proceso.once('close',fallo)
  proceso.stdin.on('error',fallo)
  lineas.on('line',s=>{
   let r
   try{r=JSON.parse(s)}catch{fallo();return}
   const p=pendientes.get(r.n)
   if(p){
    if(r.error)p.rechazar(new Error('Qt no pudo representar el documento.'))
    else p.aceptar(r.datos)
   }
  })
  function pedir(accion,datos={}){
   if(terminado||fin)return Promise.reject(new Error('El lector Qt está cerrado.'))
   return new Promise((resolve,reject)=>{
    const n=++numero
    const solicitud=JSON.stringify({n,accion,...datos})+'\n'
    const t=setTimeout(()=>{p.rechazar(new Error('El lector Qt tardó demasiado en responder.'));fallo()},15000)
    function limpiar(){clearTimeout(t);pendientes.delete(n)}
    const p={aceptar:v=>{limpiar();resolve(v)},rechazar:e=>{limpiar();reject(e)}}
    pendientes.set(n,p)
    proceso.stdin.write(solicitud)
   })
  }
  function cerrar(){
   if(!fin)fin=(async()=>{
    proceso.stdin.end()
    const reloj=setTimeout(()=>proceso.kill('SIGKILL'),1500)
    try{await salida}
    finally{
     clearTimeout(reloj)
     lineas.close()
     await rm(dir,{recursive:true,force:true})
    }
   })()
   return fin
  }
  try{
   await pedir('inicio')
   arranco=true
  }catch(err){await cerrar();throw err}
  return {panel:'panelQt65',cerrar,
   leer:(i,{url,html,tipo,id})=>pedir('leer',{i,url,html,tipo,
    id:/^R\d{1,7}P\d{1,2}$/.test(String(id))?String(id):String(i+1)}),
   actualizar:html=>pedir('panel',{html}),
   captura:async()=>Buffer.from(await pedir('captura'),'base64')}
 })
}
