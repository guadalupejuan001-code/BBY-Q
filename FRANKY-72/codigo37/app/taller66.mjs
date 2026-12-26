// El reconocedor sugiere un plan. Los verbos del protocolo son explícitos.
// Las acciones solo escriben entregas nuevas bajo el directorio privado.
import {tallerArchivos66,leerProyecto66,huellas66} from './archivos66.mjs'
import {mapa66} from './mapa66.mjs'
import {reparar66} from './reparar66.mjs'
import {interpretar66,repasar66} from './formacion66.mjs'
import {normal59} from './indice59.mjs'
const planes={
 mapa:['Inventariar los archivos de texto.','Localizar entradas, pruebas, importaciones y puentes.','Anotar qué queda sin resolver.'],
 diagnostico:['Relacionar el registro con el proyecto.','Comprobar si el archivo y la línea existen.','Separar ubicaciones confirmadas de referencias ambiguas.'],
 crear:['Definir aspecto, historial y porcentaje.','Generar la calculadora local y sus pruebas.','Probar el motor y comprobar los archivos publicados.'],
 reparar:['Medir el fallo con los ejemplos.','Comparar ediciones en memoria.','Reservar los controles para juzgar la propuesta elegida.','Escribir una copia aparte solo si pasa las comprobaciones.'],
 verificar:['Comparar archivos con el recibo.','Repetir las pruebas de la entrega.','Indicar diferencias y límites.'],
 explicar:['Recuperar la última tarea del hilo.','Separar acciones, resultados y lo que falta verificar.']
}
const comandos={mapa:'/mapa66 proyecto',diagnostico:'/diagnostico66 proyecto compilacion.log',crear:'/crear66 calculadora',reparar:'/reparar66 proyecto src/area.py casos.json',verificar:'/verificar66',explicar:'/explica66'}
export const ayuda66=[
 'FRANKY 70 · Taller local de X',
 '/plan66 encargo · identifico la tarea y propongo pasos sin tocar archivos.',
 '/practica66 · entreno intenciones con ejemplos locales, sin guardar tu frase.',
 '/taller66 · preparo el espacio privado y enumero proyectos y entregas.',
 '/crear66 calculadora · genero una aplicación offline y pruebo su motor.',
 '/crear66 calculadora clara sin historial · ejemplo de configuración.',
 '/ejercicio66 · diagnostico y reparo una función de muestra con pruebas reservadas.',
 '/mapa66 proyecto · examino una subcarpeta de taller66/entrada.',
 '/diagnostico66 proyecto compilacion.log · leo el registro dentro del proyecto.',
 '/reparar66 proyecto src/area.py casos.json · guardo solo el módulo corregido y sus casos.',
 '/dato66 número · aclaro el ejemplo que me pidió el reparador en este hilo.',
 '/verificar66 [entrega] · cotejo los archivos y las pruebas. /explica66 · explico mi último trabajo.',
 'Nunca arranco órdenes del código recibido. La práctica de la 65 sigue en /escritorio65.'
].join('\n')
function exigir(cond,msg){if(!cond)throw Error(msg)}
function seguro(m){
 if(m?.code==='ENOENT')return 'No encontré ese proyecto o recibo. Usa /taller66 para consultar nombres.'
 if(m?.code)return 'No pude completar la operación de archivos. Comprueba el tipo de archivo, permisos y espacio disponible.'
 return String(m?.message||'Tarea interrumpida.').replace(/[\p{C}]/gu,' ').slice(0,240)
}
const campo=(m,k)=>{
 exigir(typeof k==='string'&&Object.hasOwn(m,k),'Falta un archivo solicitado dentro del proyecto.')
 return m[k]
}
const contador=m=>Object.keys(m).length
function tabla(m,k){
 const t=campo(m,k)
 exigir(Buffer.byteLength(t)<65536,'La tabla de casos es demasiado extensa.')
 try{return JSON.parse(t.replace(/^\ufeff/,''))}catch{throw Error('Necesito JSON válido en la tabla de casos.')}
}
function resumenMapa(a,x){
 const lineas=[a.resumen]
 const grupo=(k,v)=>{if(v?.length)lineas.push(k+' · '+v.slice(0,6).join(' · ')+(v.length>6?' y '+(v.length-6)+' más.':''))}
 grupo('Lenguajes',a.lenguajes);grupo('Entradas',a.entradas);grupo('Pruebas detectadas',a.pruebas)
 grupo('Enlaces locales',a.enlaces.map(e=>e.desde+(e.linea?':'+e.linea:'')+' → '+e.hacia))
 grupo('Conexiones',a.puentes.map(p=>p.tipo+' en '+p.ruta+(p.linea?':'+p.linea:'')))
 grupo('Hallazgos',a.hallazgos)
 for(const f of [...a.fallos].sort((x,y)=>Number(y.origen==='registro')-Number(x.origen==='registro')).slice(0,6)){
  lineas.push((f.ruta||f.estado)+(f.linea?':'+f.linea:'')+' · '+f.detalle+(f.candidatas?.length?' Candidatas · '+f.candidatas.slice(0,3).join(', '):''))
 }
 grupo('Avisos',a.avisos)
 if(x.cantidad)lineas.push('Excluí '+x.cantidad+' archivos o carpetas del recorrido.')
 grupo('Siguiente paso',a.tareas)
 return lineas.join('\n')
}
function ejemplo(){
 const casos={funcion:'area',ejemplos:[[[2,3],6],[[4,5],20],[[3,7],21]],control:[[[1,9],9],[[5,6],30]]}
 return {'src/medidas.py':'def area(base, altura):\n    return base + altura  # cm²\n','casos.json':JSON.stringify(casos,null,2)+'\n'}
}
function orden(q){
 exigir(q.length<=8192,'Orden demasiado larga.')
 const [cmd,...resto]=q.trim().split(/\s+/)
 if(['/mapa66','/diagnostico66','/reparar66','/verificar66'].includes(cmd)){
  const raw=q.slice(cmd.length).trim()
  const piezas=[]
  const re=/(?:"([^"\r\n]+)"|([^"\s]+))(?:\s+|$)/gy
  let i=0
  while(i<raw.length){
   const m=re.exec(raw)
   exigir(m,'Usa comillas dobles alrededor de cada nombre que contenga espacios.')
   piezas.push(m[1]??m[2]);i=re.lastIndex
  }
  resto.splice(0,resto.length,...piezas)
 }
 const frase=resto.join(' ')
 if(cmd==='/dato66'&&/^-?\d+(?:[.,]\d+)?$/.test(frase))return {accion:'dato',valor:Number(frase.replace(',','.'))}
 if(cmd==='/dato66'){
  const f=frase.match(/^(-?\d{1,15})\s*\/\s*(-?\d{1,15})$/)
  exigir(f&&Number(f[2])!==0,'Escribe el valor exacto o una fracción con denominador distinto de cero.')
  return {accion:'dato',valor:Number(f[1])/Number(f[2])}
 }
 if(cmd==='/plan66')return {accion:'plan',frase}
 if(cmd==='/crear66'){
  const m=normal59(frase).match(/^(?:una )?calculadora(?: (clara|oscura))?( sin historial)?( sin porcentaje)?$/)
  if(!m)throw Error('Por ahora puedo crear una calculadora. Prueba /crear66 calculadora clara sin historial.')
  return {accion:'crear',opciones:{tema:m[1]==='clara'?'claro':'oscuro',historial:!m[2],porcentaje:!m[3]}}
 }
 if(cmd==='/mapa66')return {accion:'mapa',proyecto:frase}
 if(cmd==='/diagnostico66'&&resto.length===2)return {accion:'diagnostico',proyecto:resto[0],registro:resto[1]}
 if(cmd==='/reparar66'&&resto.length===3)return {accion:'reparar',proyecto:resto[0],archivo:resto[1],casos:resto[2]}
 if(cmd==='/verificar66'&&resto.length<=1)return {accion:'verificar',entrega:frase}
 if(cmd==='/practica66'&&/^\d{0,7}$/.test(frase))return {accion:'practica',semilla:frase?Number(frase):6601}
 const otros={'/ayuda66':'ayuda','/taller66':'lista','/ejercicio66':'ejercicio','/explica66':'explicar'}
 if(!frase&&Object.hasOwn(otros,cmd))return {accion:otros[cmd]}
 throw Error('Revisa los argumentos con /ayuda66.')
}
export function crearTaller66({raiz,perfil,guardar,pausa=()=>false,integridad=()=>{}}){
 const disco=tallerArchivos66(raiz)
 let ultimo=null,entrega='',ocupado=false,pendiente=null
 function borrar(){ultimo=null;entrega='';pendiente=null}
 async function trabajar(q,paso=()=>{},externa=null){
  let accion=q?.accion
  let ajustes=[],previo=null
  if(accion==='ayuda')return {ok:true,resumen:ayuda66}
  if(accion==='explicar'){
   if(!ultimo)return {ok:false,resumen:'No hay tarea que explicar en este hilo. Para una entrega anterior usa /verificar66 y su nombre.'}
   return {ok:true,resumen:['Última tarea · '+ultimo.accion,...ultimo.pasos.map((p,i)=>(i+1)+'. '+p),'Resultado · '+ultimo.resumen].join('\n')}
  }
  if(ocupado)return {ok:false,resumen:'Hay un trabajo en curso.'}
  ocupado=true
  const pasos=[]
  function activo(){
   exigir(!pausa(),'El taller está en pausa o ha sido interrumpido.')
  }
  const avisar=m=>{activo();pasos.push(m);paso(m)}
  function terminar(r){
   ultimo={accion,pasos:[...pasos],resumen:r.resumen}
   if(r.entrega)entrega=r.entrega.id
   return {...r,accion,pasos}
  }
  try{
   activo()
   if(accion==='dato'){
    exigir(pendiente,'No tengo un ejemplo pendiente en este hilo.')
    exigir(typeof q.valor==='number'&&Number.isFinite(q.valor),'Necesito un resultado numérico finito.')
    previo=pendiente.huellas
    ajustes=[...pendiente.ajustes,[pendiente.entrada,q.valor]]
    q=pendiente.orden;accion='reparar'
   }
   if(!['lista','plan'].includes(accion))pendiente=null
   exigir(typeof accion==='string'&&['plan','lista','practica','mapa','diagnostico','reparar','ejercicio','verificar','crear'].includes(accion),'Acción desconocida. Consulta /ayuda66.')
   if(accion==='lista'){
    const carpeta=disco.preparar(),lista=disco.listar()
    return {ok:true,carpeta,...lista,resumen:['Taller · '+carpeta,'Entrada · '+(lista.entrada.join(', ')||'vacía'),'Salidas · '+(lista.salidas.join(', ')||'vacías')].join('\n')}
   }
   if(accion==='plan'){
    exigir(typeof q.frase==='string'&&q.frase.length<=600&&q.frase.trim(),'Dime el encargo en una frase breve.')
    const pred=interpretar66(q.frase,perfil)
    const k=pred.intencion
    if(!k||!Object.hasOwn(planes,k))return {ok:false,accion,intencion:null,resumen:'No tengo un encargo inequívoco. Separa las tareas y dime el resultado que esperas.'}
    const pasos=planes[k]
    return {ok:true,accion,intencion:k,confianza:pred.confianza,pasos,comando:comandos[k],resumen:['Plan de trabajo · '+k,...pasos.map((s,i)=>(i+1)+'. '+s),'Orden disponible · '+comandos[k],'Este plan no ha modificado archivos.'].join('\n')}
   }
   if(accion==='practica'){
    const seed=q.semilla??6601
    exigir(Number.isInteger(seed)&&seed>=0&&seed<=9999999,'Usa una semilla entre 0 y 9999999.')
    avisar('Voy a practicar con encargos de trabajo y controles separados.')
    const antes=perfil.oficio66,r=repasar66(seed,perfil)
    if(r.fijar){
     avisar('Contrasté el ajuste con los controles antes de guardarlo.')
     perfil.oficio66=r.propuesta
     try{guardar()}catch(e){if(antes===undefined)delete perfil.oficio66;else perfil.oficio66=antes;throw e}
    }
    const {propuesta,...medida}=r
    return terminar({ok:true,medida,resumen:r.detalle})
   }
   integridad()
   if(accion==='crear'){
    avisar('Empecé a construir la calculadora con la configuración pedida.')
    const {crear66,verificar66}=await import('./crear66.mjs')
    const c=await crear66(q.opciones??{})
    avisar('El generador comprobó el motor con '+c.pruebas+' pruebas.')
    integridad()
    const salida=disco.publicar('calculadora',c.archivos)
    const vuelta=disco.revisar(salida.id)
    exigir(!vuelta.cambios.length,'La copia difiere del proyecto entregado.')
    const r=await verificar66(vuelta.archivos)
    exigir(r.ok,'No superó la verificación de la copia.')
    avisar('Releí el proyecto y repetí las pruebas del motor. La interfaz requiere comprobación visual aparte.')
    return terminar({ok:true,entrega:salida,pruebas:r.pruebas,resumen:c.resumen+'\n'+r.resumen+'\nAbre '+salida.carpeta+'/index.html'})
   }
   if(accion==='verificar'){
    const id=q.entrega||entrega
    exigir(id,'Dime el nombre de una entrega. Usa /taller66 para verlas.')
    avisar('Comparé cada archivo con su recibo local.')
    const {recibo,archivos,cambios}=disco.revisar(id)
    entrega=id
    if(cambios.length)return terminar({ok:false,cambios,resumen:'La entrega cambió. No ejecuté los archivos. Diferencias · '+cambios.slice(0,10).join(', ')})
    if(recibo.tipo==='calculadora'){
     const {verificar66}=await import('./crear66.mjs')
     const r=await verificar66(archivos)
     avisar('Contrasté el contenido con el generador antes de probar el motor.')
     return terminar({ok:r.ok,pruebas:r.pruebas,resumen:id+' · '+r.resumen})
    }
    const datos=recibo.datos
    const r=await reparar66(campo(archivos,datos.archivo),tabla(archivos,datos.casos))
    avisar('Volví a evaluar los cálculos sin ejecutar el módulo importado.')
    return terminar({ok:r.estado==='correcto',pruebas:r.total,resumen:id+' · '+r.detalle+' '+r.antes+'/'+r.total+' casos.'})
   }
   const ejercicio=accion==='ejercicio'
   const x=ejercicio?{archivos:ejemplo(),cantidad:0}:externa?leerProyecto66(externa):disco.leer(q.proyecto)
   avisar('Leí '+contador(x.archivos)+' archivos de texto sin ejecutar el proyecto.')
   const registro=accion==='diagnostico'?campo(x.archivos,q.registro):''
   const a=mapa66(x.archivos,registro)
   if(accion==='mapa'||accion==='diagnostico'){
    avisar('Busqué puntos de entrada, puentes, errores y referencias locales.')
    return terminar({ok:true,mapa:a,excluidos:x.excluidos,resumen:resumenMapa(a,x)})
   }
   const archivo=ejercicio?'src/medidas.py':q.archivo,casos=ejercicio?'casos.json':q.casos
   exigir(typeof archivo==='string'&&archivo.endsWith('.py')&&typeof casos==='string'&&casos.endsWith('.json'),'Indica un archivo .py y una tabla .json.')
   const original=campo(x.archivos,archivo),datos=tabla(x.archivos,casos)
   const antes=huellas66(x.archivos)
   if(previo){
    exigir(JSON.stringify(antes)===previo,'Cambió la entrada de la pregunta. Vuelve a solicitar la reparación.')
    exigir(Array.isArray(datos.ejemplos),'La tabla perdió sus ejemplos.')
    datos.ejemplos.push(...ajustes)
   }
   avisar('Separé el ajuste de los casos de control de la función solicitada.')
   const {codigo,...r}=await reparar66(original,datos)
   activo()
   if(r.estado!=='reparado'){
    if(!ejercicio&&r.estado==='ambiguo'&&Array.isArray(r.siguiente)&&ajustes.length<8){
     pendiente={orden:{accion,proyecto:q.proyecto,archivo,casos},huellas:JSON.stringify(antes),ajustes,entrada:r.siguiente}
    }
    return terminar({ok:r.estado==='correcto',resultado:r,resumen:[r.detalle,r.pregunta,pendiente?'Usa /dato66 y el resultado exacto, incluido en forma de fracción.':'','No publiqué ningún cambio.'].filter(Boolean).join(' ')})
   }
   avisar('De '+r.probadas+' cambios probados, la propuesta pasó '+r.ajuste.despues+' ejemplos y '+r.control.despues+' controles.')
   const control=await reparar66(codigo,datos)
   exigir(control.estado==='correcto'&&control.antes===r.total,'No se reprodujo la corrección. No publiqué nada.')
   if(!ejercicio){
    const vuelta=externa?leerProyecto66(externa):disco.leer(q.proyecto)
    exigir(JSON.stringify(huellas66(vuelta.archivos))===JSON.stringify(antes),'El proyecto cambió durante la comprobación. Vuelve a leerlo.')
   }
   const m={[archivo]:codigo,[casos]:ajustes.length?JSON.stringify(datos,null,2)+'\n':campo(x.archivos,casos)}
   if(ejercicio)m['original/medidas.py']=original
   avisar('Repetí las pruebas sobre el cambio y conservé la entrada.')
   integridad()
   const salida=disco.publicar(ejercicio?'ejercicio':'reparacion',m,{archivo,casos,origen:antes[archivo]})
   exigir(!disco.revisar(salida.id).cambios.length,'La comprobación final de la copia falló.')
   const detalle='Línea '+r.linea+' de '+archivo+' · '+r.cambio.antes+' → '+r.cambio.despues+'. '+r.antes+' → '+r.despues+' aciertos de '+r.total+'.'
   return terminar({ok:true,resultado:r,entrega:salida,resumen:detalle+'\n'+r.detalle+'\nDejé el módulo y sus casos en '+salida.carpeta+'. El resto del proyecto no se ejecutó.'})
  }catch(e){return terminar({ok:false,resumen:seguro(e)})}
  finally{ocupado=false}
 }
 async function chat(q){
  if(pausa())borrar()
  if(/^\/(?:nuevo|pausa|salir|reiniciar-temas)\b/.test(q)){borrar();return null}
  if(/^\/(?:ayuda|practica|plan|dato|crear|ejercicio|mapa|diagnostico|reparar|verificar|taller|explica)66\b/.test(q)){
   try{return (await trabajar(orden(q))).resumen}catch(e){return seguro(e)}
  }
  if(q.length>350||pausa())return null
  const t=normal59(q).replace(/^(?:oye |pz )?(?:franky )?/,'')
  if(ultimo&&/^(?:que hiciste en el taller|como (?:lo )?comprobaste en el taller|explica tu ultimo trabajo|que acabas de hacer en el taller)$/.test(t))return (await trabajar({accion:'explicar'})).resumen
  if(/^(?:crea|creame|haz|hazme|construye|construyeme|programa|programame) (?:una |la )?calculadora(?: clara| oscura)?(?: sin historial)?(?: sin porcentaje)?$/.test(t)&&!/[?¿"«»]/.test(q)){
   const s=t.slice(t.indexOf('calculadora'))
   return (await trabajar(orden('/crear66 '+s))).resumen
  }
  if(/^(?:armame|montame|preparame|fabricame|construyeme|hazme|creame) (?:una )?(?:calcu|calculadora)(?: con historial| sin historial)?$/.test(t)&&!/[?¿"«»]/.test(q)){
   const r=interpretar66(t,perfil)
   if(r.intencion!=='crear')return 'No pude identificar el encargo con suficiente claridad. Usa /plan66 para revisarlo.'
   return (await trabajar({accion:'crear',opciones:{historial:!t.endsWith('sin historial')}})).resumen
  }
  if(entrega&&/^(?:verifica tu ultima entrega|comprueba tu ultima entrega|vuelve a probar tu entrega)$/.test(t))return (await trabajar({accion:'verificar'})).resumen
  return null
 }
 return {trabajar,chat,borrar}
}

