// El único archivo que Python recibe como programa es el analizador incluido.
// La función y los casos viajan como datos por stdin, sin shell y sin imprimir la fuente.
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const script=fileURLToPath(new URL('./reparar66.py',import.meta.url))
const estados=new Set(['reparado','ambiguo','insuficiente','correcto','rechazado','sin_solucion'])
const rechazo=detalle=>({estado:'rechazado',detalle,codigo:null,linea:null,cambio:null,antes:0,despues:0,total:0,siguiente:null,pregunta:null})

export async function reparar66(codigo,casos){
 if(typeof codigo!=='string'||!codigo||Buffer.byteLength(codigo)>16384)
  return rechazo('Necesito un archivo de Python en UTF-8 de hasta 16 KiB.')
 let entrada
 try{
  entrada=JSON.stringify({codigo,casos})
  if(Buffer.byteLength(entrada)>65536)return rechazo('La solicitud excede los 64 KiB del analizador.')
 }catch{return rechazo('Necesito datos simples en la tabla de pruebas.')}
 const env={PATH:process.env.PATH,LANG:'C.UTF-8'}
 for(const k of ['PREFIX','ANDROID_ROOT','ANDROID_DATA','LD_LIBRARY_PATH','SYSTEMROOT'])if(process.env[k])env[k]=process.env[k]
 return new Promise(resolve=>{
  const p=spawn('python3',['-I','-B','-S','-X','utf8',script],{
   stdio:['pipe','pipe','ignore'],env,windowsHide:true,shell:false,timeout:9000,killSignal:'SIGKILL'
  })
  let salida='',excedido=false
  p.stdout.setEncoding('utf8')
  p.stdout.on('data',s=>{
   if(salida.length+s.length>131072){excedido=true;p.kill('SIGKILL')}
   else salida+=s
  })
  p.stdin.on('error',()=>{})
  p.on('error',e=>resolve(rechazo(e.code==='ENOENT'?'Necesito Python 3.10 o posterior para revisar funciones.':'No pude arrancar el analizador local.')))
  p.on('close',code=>{
   if(!excedido&&code===0)try{
    const r=JSON.parse(salida)
    if(estados.has(r.estado)&&(r.estado==='reparado'?typeof r.codigo==='string'&&r.codigo!==codigo:r.codigo===null))return resolve(r)
   }catch{}
   resolve(rechazo('El analizador no terminó dentro de sus límites. Conservé la fuente.'))
  })
  p.stdin.end(entrada)
 })
}
