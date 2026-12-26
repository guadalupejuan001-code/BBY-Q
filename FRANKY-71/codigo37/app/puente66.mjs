// Interfaz de un proceso local de confianza, sin servidor ni comandos de shell.
// Las peticiones se atienden por orden. Cada una termina en un solo resultado.
const campos={
 ayuda:[],lista:[],plan:['frase'],practica:['semilla'],mapa:['proyecto'],
 diagnostico:['proyecto','registro'],crear:['opciones'],reparar:['proyecto','archivo','casos'],
 dato:['valor'],verificar:['entrega'],ejercicio:[],explicar:[]
}
export async function puente66(lineas,taller,emitir,cerrado=()=>false){
 let secuencia=0
 for await(const linea of lineas){
  if(cerrado())break
  const turno=++secuencia
  let id=null
  const evento=(tipo,m)=>emitir({v:1,id,turno,tipo,...m})
  try{
   if(Buffer.byteLength(linea)>8192)throw Error('Línea demasiado larga.')
   let q
   try{q=JSON.parse(linea)}catch{throw Error('Se esperaba un objeto JSON por línea.')}
   if(!q||Array.isArray(q)||typeof q!=='object'||typeof q.id!=='string'||!/^[a-zA-Z0-9_-]{1,48}$/.test(q.id))throw Error('Incluye un id breve para identificar el encargo.')
   id=q.id
   if(q.v!==1||typeof q.accion!=='string'||!Object.hasOwn(campos,q.accion))throw Error('Versión o acción no reconocida.')
   if(Object.keys(q).some(k=>!['v','id','accion',...campos[q.accion]].includes(k)))throw Error('Hay campos ajenos a la tarea.')
   evento('inicio',{accion:q.accion})
   const r=await taller.trabajar(q,mensaje=>evento('paso',{mensaje}))
   evento('resultado',{ok:r.ok,respuesta:r})
  }catch(e){evento('resultado',{ok:false,error:String(e.message).slice(0,180)})}
 }
}

