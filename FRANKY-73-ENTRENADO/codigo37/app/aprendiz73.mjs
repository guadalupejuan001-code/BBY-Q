import {validarRed73,agregarRed73,inducirRed73,preguntarRed73} from './inducirRed73.mjs'
import {analogiaRed73,transferirRed73} from './analogiaRed73.mjs'
// Memoria explícita. Cada escritura se valida en una copia. El JSON contiene
// observaciones, revisiones y mediciones, nunca programas ejecutables.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {sinRegistro45} from './habla45.mjs'
import {reservado24} from './aprender24.mjs'
import {resolveId} from './genesis13.mjs'
import {tabla73,sondear73} from './programas73.mjs'
import {reconstruir73,resolver73} from './biblioteca73.mjs'
import {comprobarSecuencia73,inducirSecuencia73,aplicarSecuencia73} from './secuencias73.mjs'
import {aprenderFrase73,interpretar73} from './esquemas73.mjs'
import {estudiar73,registrar73,estrategia73,escoger73} from './estrategias73.mjs'
import {investigar73} from './investigar73.mjs'
import {simular73} from './causas73.mjs'
import {ritmo37,premioExperimento73} from './flujo35.mjs'
import {activa35} from './proposito35.mjs'
import {problema73} from './resolverEnunciado73.mjs'
import {verificar73} from './contratos73.mjs'
import {recomendar73} from './usarSelector73.mjs'
import {curso73,calcular73,experimento73} from './cursoEntrenado73.mjs'
import {conReferencia,investigarRed73} from './aplicarRed73.mjs'
export const politica73=JSON.parse(readFileSync(new URL(process.env.FRANKY_SIN_POLITICA==='1'?'./datos/politica73.json':'./datos/decisiones73.json',import.meta.url)))
const ayuda=[
 'FRANKY 73 · Laboratorio de ejemplos y experimentos. Guarda en tu perfil sólo datos que quieras conservar.',
 '/verifica73 ID {"entrada":…} · añade "salida" para contrastar tu propuesta con ejemplos previos',
 '/recomienda73 descripción [datos opcionales] · sugiere habilidades sin ejecutarlas',
 '/problema73 enunciado · extrae cantidades y busca una regla del curso',
 '/curso73 [tema] · /calcula73 tema [entradas] · usa %tema en /plan72',
 '/experimento73 {"datos":[[0,0,0],[1,0,1],[0,1,0]],"consulta":[1,1],"hacer":[-1]} · mecanismos binarios',
 '/ejemplos73 nombre [[a,b,salida],…] · hasta cuatro entradas por fila',
 '/control73 nombre [[a,b,salida],…] · verifica sin usar controles para ajustar',
 '/rectifica73 nombre [[a,b,salida],…] · /deduce73 nombre [a,b]',
 '/pregunta73 nombre [[a,b],…] · /criterio73 nombre · /diario73',
 '/practica73 nombre [[a,b,salida],…] · compara métodos con 9 a 32 filas distintas',
 '/investiga73 nombre [[a,b,salida],…] · elige experimentos de una tabla local sin usar las respuestas para elegir',
 '/captura73 nombre ID · registra sólo las siguientes /usa ID [enteros] en este hilo · /fin73',
 '/patron73 nombre [["entrada","salida"],…] · aprende con tres o más pares y añade observaciones',
 '/aplica73 nombre "entrada" · /sondea73 nombre ["ensayo",…] · &nombre en /plan72',
 '/corrigepatron73 nombre [["entrada","salida"],…] · rectifica sólo esas entradas',
 '/esquema73 nombre [["pregunta","respuesta"],…] · luego escribe tu pregunta',
 '/investigared73 nombre [escenas] · elegir observaciones que separen las reglas y guardar sólo las elegidas',
 '/plan72 admite el paso #nombre con hechos y entrada para usar una red aprendida',
 '/red73 nombre [{"hechos":[["Ada","asiste","Luz"]],"entrada":"Ada","salida":"Luz"},…] · aprender una relación',
 '/rectificared73 nombre [escenas] · /inferirred73 nombre {"hechos":[…],"entrada":"Vera"}',
 '/sondeared73 nombre [consultas] · /transferir73 nombre {"origen":[…],"destino":[…],"consulta":{…}}',
 '/analogia73 {"origen":[…],"destino":[…],"foco":"Ada"} · correspondencias estructurales',
 '/simula73 {"n":3,"reglas":[[3,1,-2]],"hechos":[1,-2],"intervenciones":[2]}',
 '/borrar73 nombre confirmar · /ayuda72 conserva las órdenes anteriores'
].join('\n')
const exigir=(p,t='Memoria de aprendizaje 73 incompatible.')=>{if(!p)throw Error(t)}
const serial=JSON.stringify
const valida=k=>typeof k==='string'&&/^[a-zñ][a-zñ0-9_-]{0,25}$/u.test(k)&&!reservado24(k)&&!Object.hasOwn(Object.prototype,k)
const clave=f=>f.slice(0,-1).join(',')
const vacia=()=>({version:1,tareas:[],esquemas:[],sesiones:[],diario:[]})
function esquema(pares,tipo){
 exigir(Array.isArray(pares)&&pares.every(p=>Array.isArray(p)&&p.length===2&&p.every(s=>typeof s==='string'&&!sinRegistro45(s)&&!reservado24(s)&&!s.startsWith('/'))),'Revisa las frases y evita datos privados.')
 if(tipo==='secuencia')return comprobarSecuencia73(pares)
 exigir(tipo===undefined&&aprenderFrase73(pares),'No he encontrado una correspondencia estable con variables. Necesito ejemplos de la misma estructura.')
}
export function validar73(d){
 if(d===undefined)return
 exigir(d?.version===1&&Buffer.byteLength(serial(d))<=200000)
 for(const campo of ['tareas','esquemas','sesiones','diario'])exigir(Array.isArray(d[campo])&&d[campo].length<=({tareas:24,esquemas:24,sesiones:96,diario:128})[campo])
 if(d.redes!==undefined){
  exigir(Array.isArray(d.redes)&&d.redes.length<=24)
  for(const red of d.redes)validarRed73(red.datos)
 }
 const unicos=new Set()
 for(const t of [...d.tareas,...d.esquemas,...(d.redes??[])]){
  exigir(valida(t.nombre)&&!unicos.has(t.nombre))
  unicos.add(t.nombre)
 }
 for(const t of d.tareas){
  const n=tabla73(t.ajuste)
  exigir(Array.isArray(t.control)&&(!t.fuente||resolveId(t.fuente)))
  if(t.control.length)tabla73(t.control,n)
  const ajuste=new Set(t.ajuste.map(clave))
  exigir(new Set(t.control.map(clave)).size===t.control.length&&t.control.every(f=>!ajuste.has(clave(f))),'Los controles deben ser distintos y ajenos al ajuste.')
 }
 for(const e of d.esquemas)esquema(e.pares,e.tipo)
 for(const s of d.sesiones)exigir(valida(s.nombre)&&/^[a-f0-9]{64}$/.test(s.id)&&/^[1-4]-[012]-[01]-[01]$/.test(s.grupo)&&
  Array.isArray(s.puntos)&&s.puntos.length===4&&s.puntos.every(x=>Number.isInteger(x)&&x>=-6&&x<=3))
 for(const e of d.diario)exigir(valida(e.nombre)&&typeof e.tipo==='string')
}
const leer=s=>{try{return JSON.parse(s)}catch{throw Error('Se requiere JSON válido.')}}
function local(d,nombre){
 const peso={}
 for(const s of d.sesiones)if(s.nombre!==nombre)registrar73(peso,s.grupo,s.puntos.map(v=>8*v))
 return peso
}
export function crearAprendiz73(p,guardar){
 let captura=null,ultima=null
 function escribir(d,evento,flujo){
  if(evento)d.diario=[...d.diario,evento].slice(-128)
  validar73(d)
  const previo=p.memoria73,antes=p.flujo35
  p.memoria73=d
  if(flujo)p.flujo35=flujo
  try{guardar()}catch(e){
   if(previo===undefined)delete p.memoria73
   else p.memoria73=previo
   if(flujo)p.flujo35=antes
   throw e
  }
 }
 function anexar(d,nombre,datos,op,fuente=null){
  let t=d.tareas.find(t=>t.nombre===nombre)
  if(!t){
   exigir(op==='ejemplos','No existe la tarea.')
   t={nombre,ajuste:[],control:[],fuente};d.tareas.push(t)
  }
  const n=tabla73(datos,t.ajuste[0]?.length-1||undefined)
  if(op==='ejemplos')exigir(t.fuente===fuente,'La tarea ya tiene otra procedencia.')
  const sustituidos=[]
  if(op==='rectifica'){
   const ids=new Set(datos.map(clave))
   exigir(ids.size===datos.length,'Corrige cada entrada una sola vez.')
   for(const campo of ['control','ajuste'])t[campo]=t[campo].filter(f=>{
    if(!ids.has(clave(f)))return true
    sustituidos.push(f);return false
   })
  }
  const destino=op==='control'?t.control:t.ajuste
  for(const f of datos)if(!destino.some(x=>x.every((v,i)=>v===f[i])))destino.push(f)
  validar73(d)
  const {modelo,validada,rechazada,aciertos,controles}=reconstruir73(d,nombre)
  const estado=rechazada?'refutada':validada?'contrastada':modelo.estado
  const e={nombre,tipo:op,fuente,nuevos:datos,sustituidos,estado,aciertos,controles}
  escribir(d,e)
  return {nombre,estado,entradas:n,alternativas:modelo.reglas.length,programa:modelo.reglas[0],aciertos,controles,origenes:modelo.origenes,conflicto:modelo.conflicto}
 }
 function observar(q,texto,pausa){
  if(!captura||pausa)return
  const m=q.match(/^\/usa\s+(\S+)\s+(\[.*\])$/iu)
  if(!m||resolveId(m[1])!==captura.id)return
  const lineas=String(texto).split('\n')
  if(lineas.length!==2||!lineas[0].startsWith(captura.id+' · ')||!/^Resultado · -?\d+$/u.test(lineas[1]))return
  const x=leer(m[2])
  if(!Array.isArray(x)||x.length<1||x.length>4||!x.every(v=>Number.isSafeInteger(v)&&Math.abs(v)<=1e6))return
  const y=Number(lineas[1].slice('Resultado · '.length))
  const fila=[...x,y]
  const d=structuredClone(p.memoria73??vacia())
  if(d.tareas.find(t=>t.nombre===captura.nombre)?.ajuste.some(a=>serial(a)===serial(fila)))return
  anexar(d,captura.nombre,[fila],'ejemplos',captura.id)
 }
 function turno(q,pausa=false){
  const orden=q.match(/^\/([a-z]+)73(?:\s+|$)/iu)
  if(pausa||sinRegistro45(q)||/^\/(?:pausa|nuevo|salir|reiniciar-temas|loto)\b|^(?:pausa el aprendizaje|solo escucha|solo escúchame|no aprendas|no registres|no analices)\b/iu.test(q)){
   captura=ultima=null
   return orden?'Aprendizaje en pausa.':null
  }
  if(!orden){
   if(q.startsWith('/')){ultima=null;return null}
   ultima=interpretar73(p.memoria73?.esquemas,q)
   return ultima?.texto??null
  }
  exigir(q.length<=20000,'Entrada demasiado larga.')
  const op=orden[1].toLowerCase(),resto=q.slice(orden[0].length).trim()
  if(op==='ayuda')return ayuda
  if(op==='problema')return serial(ultima=problema73(resto))
  if(op==='recomienda')return serial(ultima=recomendar73(resto))
  if(op==='curso')return serial(ultima=curso73(resto.toLowerCase()))
  if(op==='experimento')return serial(ultima=experimento73(leer(resto)))
  if(op==='fin'){captura=null;return 'Captura detenida.'}
  if(op==='evidencia')return serial(ultima)
  const d=structuredClone(p.memoria73??vacia())
  if(op==='analogia')return serial(ultima=analogiaRed73(leer(resto)))
  if(op==='diario')return serial({...(d.redes?.length?{redes:d.redes.map(t=>t.nombre)}:{}),tareas:d.tareas.map(t=>t.nombre),esquemas:d.esquemas.map(t=>t.nombre),experiencias:d.sesiones.length,ultimos:d.diario.slice(-12)})
  if(op==='simula')return serial(ultima=simular73(leer(resto)))
  const nombre=resto.split(/\s+/u)[0].toLowerCase(),s=resto.slice(nombre.length).trim()
  if(op==='verifica')return serial(ultima=verificar73(nombre,leer(s)))
  if(op==='calcula')return serial(ultima=calcular73(nombre,leer(s)))
  exigir(valida(nombre),'Indica un nombre breve, sin datos privados.')
  if(op==='borrar'){
   exigir(s==='confirmar','Para borrar una tarea, indica su nombre seguido de confirmar.')
   for(const k of ['tareas','esquemas','sesiones','diario'])d[k]=d[k].filter(t=>t.nombre!==nombre)
   if(d.redes)d.redes=d.redes.filter(t=>t.nombre!==nombre)
   escribir(d);captura=ultima=null;return 'Retirado del aprendizaje 73.'
  }
  if(['red','rectificared','inferirred','sondeared','transferir','investigared'].includes(op)){
   let red=d.redes?.find(t=>t.nombre===nombre)
   exigir(red||op==='red','Falta la red solicitada.')
   const datos=leer(s)
   if(op==='red'||op==='rectificared'){
    if(!red){red={nombre,datos:[]};(d.redes??=[]).push(red)}
    red.datos=agregarRed73(red.datos,datos,op==='rectificared')
    const {estado,motivo,programas,coste,examinadas}=inducirRed73(red.datos)
    const resumen={nombre,estado,motivo,coste,examinadas,ejemplos:red.datos.length,alternativas:programas.length}
    escribir(d,{...resumen,tipo:op})
    return serial(ultima={...resumen,programas:programas.slice(0,4)})
   }
   if(op==='investigared'){
    const {datos:nuevos,...informe}=investigarRed73(red.datos,datos)
    if(informe.ensayos.length){
     red.datos=nuevos
     escribir(d,{tipo:op,nombre,ensayos:informe.ensayos.length,estado:informe.estado})
    }
    return serial(ultima=informe)
   }
   const modelo=inducirRed73(red.datos)
   return serial(ultima=op==='sondeared'?preguntarRed73(modelo,datos):
    op==='transferir'?transferirRed73(modelo,datos):conReferencia(modelo,datos))
  }
  if(op==='captura'){
   const id=resolveId(s);exigir(id,'Habilidad desconocida.')
   captura={nombre,id}
   return 'Registraré las entradas y salidas enteras de /usa '+s+' hasta /fin73 o /nuevo.'
  }
  if(op==='criterio'||op==='pregunta'){
   const {modelo,validada,rechazada}=reconstruir73(d,nombre)
   const pol=estrategia73(modelo,politica73,local(d,nombre))
   const r={estado:rechazada?'refutada':modelo.estado,validada,pol,programas:modelo.reglas.slice(0,5),acuerdos:modelo.filas.length,conflicto:modelo.conflicto}
   if(op==='pregunta'){
    const x=leer(s)
    r.separacion=sondear73(modelo,x)
    r.siguiente=escoger73(modelo,x,pol.metodo)
   }
   return serial(ultima=r)
  }
  if(op==='deduce')return serial(ultima=resolver73(p,nombre,leer(s)))
  if(op==='aplica'||op==='sondea'){
   const x=leer(s)
   exigir(op==='aplica'?typeof x==='string':Array.isArray(x),'Indica una cadena para aplicar o una lista para sondear.')
   return serial(ultima=aplicarSecuencia73(p,nombre,x))
  }
  if(op==='patron'||op==='corrigepatron'){
   let t=d.esquemas.find(e=>e.nombre===nombre)
   const pares=leer(s)
   exigir(Array.isArray(pares)&&pares.length>0&&pares.length<=20,'Envía de 1 a 20 observaciones.')
   if(!t){
    exigir(op==='patron','Falta el patrón.')
    t={nombre,tipo:'secuencia',pares:[]}
    d.esquemas.push(t)
   }
   exigir(t.tipo==='secuencia','Este nombre pertenece a otro esquema.')
   const normal=x=>typeof x==='string'?x.trim().normalize('NFC').replace(/\s+/gu,' '):null
   let ajuste=t.pares
   if(op==='corrigepatron'){
    const cambiar=new Set(pares.map(f=>normal(f?.[0])))
    exigir(cambiar.size===pares.length&&[...cambiar].every(k=>t.pares.some(f=>normal(f[0])===k)),'Corrige sólo entradas existentes y distintas.')
    ajuste=ajuste.filter(f=>!cambiar.has(normal(f[0])))
   }
   t.pares=esquema([...ajuste,...pares.filter(f=>!ajuste.some(v=>serial(v)===serial(f)))],t.tipo)
   const {estado,ejemplos,coste,programas,unidad}=inducirSecuencia73(t.pares)
   escribir(d,{tipo:op,nombre,estado,ejemplos})
   return serial(ultima={estado,ejemplos,coste,programas,unidad})
  }
  if(op==='esquema'){
   const pares=leer(s)
   esquema(pares);d.esquemas.push({nombre,pares})
   escribir(d,{tipo:op,nombre})
   return serial(ultima=aprenderFrase73(pares))
  }
  if(op==='investiga'){
   const t=d.tareas.find(t=>t.nombre===nombre)
   exigir(t&&!t.fuente,'Requiere una tarea de ejemplos propia.')
   const tabla=leer(s),n=tabla73(tabla,t.ajuste[0].length-1)
   const disponibles=new Map(tabla.map(f=>[clave(f),f[n]]))
   exigir(disponibles.size===tabla.length&&t.control.every(f=>!disponibles.has(clave(f)))&&
    t.ajuste.every(f=>!disponibles.has(clave(f))),'Usa observaciones distintas de las anteriores y de los controles.')
   const objetivo=p.viaje35?activa35(p.viaje35)?.meta:''
   const afinidad=objetivo?.toLowerCase().split(/[^\p{L}0-9]+/u).includes(nombre)
   const inestable=!!p.curiosidad35?.at(-1)?.inestable
   const limite=Math.min(96-t.ajuste.length,2+ritmo37(p.flujo35??{}).exploraciones+Number(inestable)+Number(!!afinidad))
   const biblioteca=reconstruir73({tareas:d.tareas.slice(0,d.tareas.indexOf(t))})
   const {historial}=investigar73(t.ajuste,tabla.map(f=>f.slice(0,n)),x=>disponibles.get(x.join(',')),
    {limite,base:politica73,local:local(d,nombre),biblioteca})
   exigir(historial.length,'Resuelve la contradicción antes de explorar.')
   t.ajuste.push(...historial.map(h=>[...h.x,h.y]))
   const {modelo,validada,rechazada}=reconstruir73(d,nombre)
   const e={nombre,tipo:op,limite,afinidad:!!afinidad,inestable,historial,estado:rechazada?'refutada':modelo.estado,validada}
   escribir(d,e)
   return serial(ultima=e)
  }
  if(op==='practica'){
   const filas=leer(s)
   const id=createHash('sha256').update(serial(filas)).digest('hex')
   exigir(!d.sesiones.some(e=>e.id===id),'Ya comparé las estrategias sobre esas observaciones.')
   const h=estudiar73(filas,politica73,local(d,nombre))
   const flujo=p.flujo35?structuredClone(p.flujo35):undefined
   const recompensa=flujo?premioExperimento73(flujo,h):''
   const r={nombre,id,grupo:h.grupo,puntos:h.puntos,metodo:h.metodo}
   d.sesiones.push(r)
   const foco=ritmo37(flujo??{})
   const propuesta={nombre,tipo:op,objetivo:p.viaje35?activa35(p.viaje35)?.id:null,exploraciones:foco.exploraciones,
    aciertos:h.elegido.aciertos,errores:h.elegido.errores,metodo:h.metodo,prueba:h.elegido,control:h.control}
   escribir(d,propuesta,flujo)
   return serial(ultima={...h,recompensa})
  }
  if(['ejemplos','control','rectifica'].includes(op))return serial(ultima=anexar(d,nombre,leer(s),op))
  return 'Usa /ayuda73.'
 }
 return {turno,observar}
}
