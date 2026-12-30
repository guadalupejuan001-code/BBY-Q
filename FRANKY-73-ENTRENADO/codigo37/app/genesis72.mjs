import {calibrarDialogo73} from './ajustarConfianzaDialogo73.mjs'
import {crearConversacion73} from './razonarConversacion73.mjs'
import {crearRelato72} from './relato72.mjs'
import {crearSonda72,validarSonda72} from './sondas72.mjs'
import {balance72} from './critica72.mjs'
import {verificarEjemplos72,relacion72} from './relaciones72.mjs'
// Entrada compartida del chat. El grafo de una conversación es efímero
// hasta /guardar72. Las órdenes de aprendizaje registran ejemplos, no código.
import {setImmediate as ceder} from 'node:timers/promises'
import {crearSemantica72} from './semantica72.mjs'
import {plan72,sintetizar72} from './planes72.mjs'
import {cantidad56} from './numero56.mjs'
import {normal59} from './indice59.mjs'
import {ritmo37} from './ritmo40.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {vacio72,base72,buscar72,comprobarPares72,fuente72,publica72,registrar72,modelo72,
 resumen72,aplicar72,estratega72,proxima72,paso72,premio72} from './agenda72.mjs'

export const ayuda72=[
 'FRANKY 72 · Genesis. Las órdenes de aprendizaje guardan datos en este perfil.',
 'Aprende y guarda la regla mapa: 0→3, 1→8, 2→13, 4→23 · ¿Y para 9?',
 '/aprende72 nombre pares · /observa72 nombre pares · /corrige72 nombre pares',
 '/predice72 nombre x · /transfiere72 origen destino pares · /combina72 destino regla1 regla2',
 '/explora72 [1…32] · investiga localmente. Sin preguntas pendientes diseño un experimento nuevo.',
 '/sonda72 nombre [semilla] · crea una simulación. /receta72 nombre muestra las operaciones.',
 '/tabla72 nombre [[x,y],…] · /utilidad72 nombre 1…5 · /investiga72 [1…32] · Ctrl+C detiene',
 '/fuente72 nombre URL · autoriza una lectura HTTPS pública JSON y guarda su URL, sin redirecciones.',
 '/sintetiza72 destino {"usar":["f","g"],"ajuste":[…],"control":[…]}',
 '/hecho72 ["sujeto","relación","objeto",{}] · /consulta72 ["sujeto","relación"]',
 '/analogia72 [a,b,c] · /escenario72 [evento,opciones] · /plan72 {"datos":{},"meta":"y","pasos":[]}',
 '/enlace72 nombre historia [[a,b],[c,d],[e,f,false]] · /proyecta72 nombre entidad',
 '/guardar72 nombre · /usar72 nombre · /olvida72 nombre confirmar · /nuevo limpia el contexto',
 '/estrategia72 [nombre] · compara métodos de muestreo con observaciones de otros conceptos',
 '/memoria72 · /evidencia72 [nombre] · /diario72 [nombre] · /balance72 [nombre] · /pregunta72'
].join('\n')

function comprobar(c,t='Datos de Genesis 72 inválidos. Se conserva el perfil anterior.'){if(!c)throw Error(t)}
const valido=k=>typeof k==='string'&&/^[a-zñ][a-zñ0-9_-]{0,30}$/.test(k)&&!reservado24(k)&&!Object.hasOwn(Object.prototype,k)
const normal=k=>k.toLowerCase().replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0])
const nombre=k=>{const n=normal(k||'');comprobar(valido(n),'Usa un nombre corto, sin espacios ni datos privados.');return n}
const serial=JSON.stringify
const entero=s=>{comprobar(/^-?\d{1,7}$/.test(s)&&Math.abs(+s)<=1e6,'Se requiere una entrada entera entre −10⁶ y 10⁶.');return +s}
function json(s){try{return JSON.parse(s)}catch{throw Error('Revisa el formato JSON.')}}
function pares(s){
 const xs=s.startsWith('[')?json(s):s.replace(/[.]$/,'').split(/\s*[,;]\s*|\s+y\s+/i).map(v=>{
  const m=v.trim().match(/^(-?\d+)\s*(?:→|->|=>|=|da|produce)\s*(-?\d+)$/i)
  comprobar(m,'Indica observaciones x→y separadas por comas o una matriz JSON.')
  return [+m[1],+m[2]]
 })
 comprobar(comprobarPares72(xs).length,'Necesito al menos una observación.')
 return xs
}
function conocido(p,d,k){
 return buscar72(d,k)||p.leyes14?.['ley_'+k]||p.saber71?.some(x=>x.nombre===k&&x.modelo)||p.aprendiz59?.reglas?.some(x=>x.nombre===k&&!x.fallo)
}
export function validarPerfil72(p){
 const d=p.genesis72
 if(d===undefined)return
 comprobar(d?.version===1&&Buffer.byteLength(serial(d))<=360000&&Array.isArray(d.conceptos)&&d.conceptos.length<=64&&
   Array.isArray(d.historias)&&d.historias.length<=24&&Array.isArray(d.diario)&&d.diario.length<=256)
 comprobar(d.relaciones===undefined||Array.isArray(d.relaciones)&&d.relaciones.length<=24)
 const carga=new Map(),unicos=new Set()
 for(const c of [...d.conceptos,...d.historias,...d.relaciones??[]]){
  comprobar(valido(c.nombre)&&!unicos.has(c.nombre))
  unicos.add(c.nombre)
 }
 for(const c of d.conceptos){
  comprobarPares72(c.datos)
  let coste=1
  if(c.origen!==null){
   comprobar(valido(c.origen)&&carga.has(c.origen)&&!buscar72(d,c.origen).cadena)
   coste+=carga.get(c.origen)
   comprobar(coste<=6,'Máximo de cinco transferencias consecutivas.')
  }
  if(c.cadena!==null){
   comprobar(!c.origen&&!c.fuente&&!c.datos.length&&Array.isArray(c.cadena)&&c.cadena.length>=1&&c.cadena.length<=8)
   for(const k of c.cadena){
    comprobar(valido(k)&&(!buscar72(d,k)||carga.has(k)))
    coste+=carga.get(k)??1
   }
  }
  comprobar(coste<=32,'Composición demasiado profunda.')
  carga.set(c.nombre,coste)
  if(c.fuente?.tipo==='sonda')validarSonda72(c.fuente)
  else if(c.fuente!==null){
   const {filas,url,utilidad,id}=c.fuente
   comprobar(typeof url==='string'&&fuente72(filas,url,utilidad).id===id)
  }
 }
 for(const h of d.historias)crearSemantica72().cargar(h.grafo)
 for(const r of d.relaciones??[]){
  comprobar(d.historias.some(h=>h.nombre===r.historia))
  verificarEjemplos72(r.pares)
 }
 for(const e of d.diario){
  comprobar(valido(e.nombre)&&['prueba','correccion','observacion','sintesis','transferencia','composicion'].includes(e.tipo))
  if(e.tipo==='prueba'){
   comprobarPares72([[e.x,e.y]])
   comprobar((e.antes===null||Number.isSafeInteger(e.antes))&&Number.isFinite(e.confianza)&&e.confianza>=0&&e.confianza<=1)
   comprobar(Array.isArray(e.analogias)&&e.analogias.length<=8&&e.analogias.every(a=>valido(a.origen)&&Number.isSafeInteger(a.valor)))
   comprobar(e.resultado===(e.antes===null?'abstencion':e.antes===e.y?'confirmacion':'refutacion'))
  }
 }
}
function ocupado(p,d,n){
 return conocido(p,d,n)||d.historias.some(h=>h.nombre===n)||d.relaciones?.some(h=>h.nombre===n)
}
function insertar(p,d,n){
 comprobar(!ocupado(p,d,n),'Ese nombre ya existe. Usa /observa72 o /corrige72.')
 const c=base72(n)
 d.conceptos.push(c)
 return c
}
function describir(c,d){
 const r=resumen72(modelo72(d,c))
 return c.nombre+' · '+r.observaciones+' observaciones · '+r.estado+
  (c.origen?' · transferencia '+r.transferencia:'')+
  (r.contradicciones.length?' en '+r.contradicciones.join(', '):'')+
  (r.anomalias.length?' · repetir '+r.anomalias.join(', '):'')+
  (r.candidatas.length?' · '+r.candidatas.map(v=>v.formula).join(' o '):'')
}
// Los editores de vocabulario, inventario, mapa y planificación de FRANKY
// son dueños de sus cambios. No consumir una orden en dos memorias distintas.
function especializado(q,grafo){
 const xs=normal59(q).split(' '),contiene=palabras=>palabras.some(x=>xs.includes(x))
 // El narrador personal distingue motivos y reacciones. Un «por» en
 // una razón cuantitativa tampoco es una arista causal.
 if(contiene(['porque','por'])&&(contiene(['yo','mi','mis','mí','nosotros','sentir'])||xs.some(x=>cantidad56(x)>1)))return true
 if(xs[0]==='recuerda'||contiene(['significa','significan','propiedad','propiedades','memoriza','deshaz','olvida']))return true
 if(xs[0]==='cada'||xs.includes('cada')&&(xs.some(x=>cantidad56(x)!==null)||contiene(['tiene','contiene','lleva','incluye','necesita'])))return true
 if(xs[0]==='para'&&contiene(['necesito','quiero','debo'])&&xs.some(x=>/^(?:[a-zñ]+[aei]r)$/.test(x)))return true
 if(contiene(['tengo','tenia','tenian','tiene','tienen','contiene','contienen'])&&
    xs.some((x,i)=>i+1<xs.length&&!['una','un','uno'].includes(x)&&cantidad56(x)!==null)&&!grafo.exportar().contexto.requisito)return true
 if(contiene(['corrijo','rectifico'])&&xs.includes('es')&&contiene(['un','una'])){
  const hechos=grafo.exportar().hechos
  if(!hechos.some(f=>xs.includes(normal59(f.sujeto))))return true
 }
 return false
}
export function crearGenesis72(p,guardar,{detener=()=>false,leer,previo=()=>null}={}){
 const grafo=crearSemantica72(),relato=crearRelato72(),conversacion=crearConversacion73({integrar:true})
 let foco=null,ultimo=null
 function borrar(){grafo.borrar();relato.borrar();conversacion.borrar();foco=ultimo=null}
 function escribir(d){
  comprobar(!detener(),'Sesión detenida.')
  validarPerfil72({...p,genesis72:d})
  const antes=p.genesis72
  p.genesis72=d
  try{guardar()}catch(e){
   if(antes===undefined)delete p.genesis72
   else p.genesis72=antes
   throw e
  }
 }
 function responder(k,x){
  const r=aplicar72(p,k,x)
  foco=k;ultimo=r
  return [r.valor===null?r.estado:r.estado+' · '+k+'('+x+') = '+r.valor,
    r.motivo,'Confianza orientativa '+Math.round(r.confianza*100)+' %.',r.pregunta].filter(Boolean).join(' ')
 }
 async function estudiar(num,explorar=false){
  const f=ritmo37(p.flujo35??{}),n=num?+num:f.exploraciones+1
  comprobar(Number.isInteger(n)&&n>=1&&n<=32,'Usa de 1 a 32 mediciones.')
  const pasos=[],fin=performance.now()+6000
  for(let i=0;i<n&&performance.now()<fin;i++){
   await ceder()
   if(detener())break
   const d=structuredClone(p.genesis72??vacio72())
   let e=paso72(p,d)
   if(!e&&explorar){
    const s=crearSonda72(p)
    const k='lab_'+s.id.slice(0,10).replace(/\d/g,x=>'ghijklmnop'[+x])
    if(d.conceptos.some(c=>c.fuente?.id===s.id))break
    insertar(p,d,k).fuente=s
    e=paso72(p,d)
   }
   if(!e)break
   const flujo=p.flujo35
   if(flujo)p.flujo35=structuredClone(flujo)
   try{e.recompensa=premio72(p,d,e);escribir(d)}
   catch(err){if(flujo)p.flujo35=flujo;throw err}
   pasos.push(e)
  }
  ultimo={pasos,siguiente:proxima72(p,p.genesis72??vacio72())}
  return pasos.length?pasos.map(e=>e.nombre+'('+e.x+') · '+e.resultado+' · preví '+(e.antes??'sin valor')+' · observé '+e.y+(e.adoptada?' · transferencia desde '+e.adoptada:'')+(e.recompensa?' · '+e.recompensa:'')).join('\n')+
    (ultimo.siguiente?'\nSiguiente · '+ultimo.siguiente.nombre+'('+ultimo.siguiente.x+').':'\nSin mediciones pendientes.'):'Sin mediciones pendientes. Usa /tabla72.'
 }
 async function turno(q,pausa=false){
  q=q.trim()
  const orden=/^\/[a-z]+72\b/i.test(q)
  if(pausa||/^\/(?:nuevo|pausa|salir|reiniciar-temas|loto)\b|^(?:pausa el aprendizaje|solo escucha|solo escúchame|no aprendas|no registres|no analices)\b/i.test(q)||sinRegistro45(q)){
   borrar()
   return orden?'Aprendizaje en pausa.':null
  }
  if(q.length>24000)return orden?'Entrada demasiado extensa.':null
  if(q==='/criterio58'&&ultimo?.calculoSaldo)return ultimo.calculoSaldo
  if(!orden&&q.startsWith('/')){
   if(/^\/(?:olvidar|escena borrar|contexto45 borrar)\b/i.test(q))borrar()
   foco=null;ultimo=null;return null
  }
  const antes=p.genesis72??vacio72()
  if(!orden){
   const palabras=normal59(q).split(' ')
   if(['olvida','borra','descarta'].includes(palabras[0])&&palabras.some(x=>['historia','relato','escena','hilo'].includes(x))){borrar();return null}
   const protegida=q.replace(/(-?\d+)\s*(?:→|->|=>|=)\s*(-?\d+)/g,'$1 par $2 coma ')
   if(reservado24(protegida)){borrar();return null}
   const t=normal(q).replace(/[?¿¡!]/g,'').trim()
   let m
   // La evidencia pertenece al motor que contestó. Si no hay una
   // respuesta aquí, la petición continúa hasta la memoria que la emitió.
   if(['por que','como lo sabes','que evidencia tienes'].includes(t))return ultimo?serial(ultimo):null
   if(foco&&(m=t.match(/^(?:y )?(?:para |con |si x (?:es|vale) )(-?\d+)$/)))return responder(foco,entero(m[1]))
   if(foco&&(m=t.match(/^(corrijo|observa|anade)\s*[:,]?\s*(-?\d+\s*(?:→|->|=>|=|da|produce).+)$/)))
    q=(m[1]==='corrijo'?'/corrige72 ':'/observa72 ')+foco+' '+m[2]
   else if((m=t.match(/^(?:aprende|estudia) y guarda (?:la regla |el patron )?([a-zñ][a-zñ0-9_-]*)\s*:\s*(.+)$/))&&/[→=>]/.test(m[2]))q='/aprende72 '+m[1]+' '+m[2]
   else{
    foco=null
    const derivar=especializado(q,grafo)
    // Un recuento al final de un turno mixto se deriva al motor anterior.
    // La primera oración, si es declarativa e independiente, puede aportar
    // referentes. Los vetos de privacidad se comprueban sobre el turno entero.
    if(derivar&&q.length<=1200&&!/[?¿]/u.test(q)){
     const frases=q.split(/(?<=[.!;])\s+/u)
     if(frases.length===2&&!especializado(frases[0],grafo)&&especializado(frases[1],grafo)&&
       normal59(frases[1]).split(' ').some(x=>cantidad56(x)>1))grafo.turno(frases[0])
    }
    const r=derivar?null:grafo.turno(q)
    ultimo=r===null?null:grafo.detalle()
    const local=relato.turno(q)
    const lectura=conversacion.turno(q,local,ultimo,derivar)
    function puntuar(respuesta){
     const {pregunta,filas}=conversacion.contexto()
     return pregunta&&process.env.FRANKY_SIN_CALIBRACION!=='1'?
      calibrarDialogo73(pregunta,filas,respuesta):respuesta
    }
    if(lectura){ultimo=puntuar(lectura);return lectura.texto}
    // No sobrescribir contradicciones ni desacuerdos explícitos del grafo.
    // Una extracción o un traslado más reciente puede cancelar un destino
    // anterior incluso si el nuevo lugar no se conoce.
    const actualizar=local?.contextual&&ultimo?.estado==='conocido'&&
      local.evidencia.some(e=>e.metodo?.startsWith('ubicación')||
       e.metodo==='referente sin determinar'&&normal59(q).split(' ').includes('donde'))&&
      local.evidencia.some(e=>e.turno>1)&&
      !normal59(q).split(' ').some(x=>['segun','cree','piensa','antes','vio'].includes(x))&&
      (local.valor===null||normal59(String(local.valor))!==normal59(String(ultimo.valor)))
    if(local&&(!ultimo||ultimo.estado==='desconocido'||actualizar||local.decisivo===true)){
     // Una pregunta sugerida por coincidencia parcial debe ceder ante
     // una respuesta del hilo que ya conoce la relación. Cada lector
     // recibe el turno una sola vez, incluso si se abstiene.
     if(local.secundaria){
      const alternativa=previo(q,pausa)
      if(alternativa!=null){ultimo=null;return alternativa}
     }
     ultimo=puntuar(local)
     return local.texto
    }
    if(ultimo)ultimo=puntuar(ultimo)
    return r
   }
  }
  const [cmd,...args]=q.split(/\s+/),op=cmd.toLowerCase(),resto=q.slice(cmd.length).trim()
  const datos=()=>resto.slice(args[0]?.length||0).trim()
  if(op==='/ayuda72')return ayuda72
  if(op==='/memoria72')return serial({conceptos:antes.conceptos.map(c=>c.nombre),historias:antes.historias.map(h=>h.nombre),relaciones:antes.relaciones?.map(r=>r.nombre)??[],
    anteriores:[...(p.saber71??[]),...(p.aprendiz59?.reglas??[])].map(c=>c.nombre).concat(Object.keys(p.leyes14??{}).map(k=>k.slice(4)))})
  if(op==='/evidencia72'&&!resto)return serial(ultimo??grafo.detalle()??'Sin evidencia reciente.')
  if(op==='/estrategia72')return serial(estratega72(p,antes,resto?nombre(resto):null))
  if(op==='/balance72')return serial(balance72(antes,resto?nombre(resto):null))
  if(op==='/diario72')return serial(antes.diario.filter(e=>!resto||e.nombre===nombre(resto)).slice(-16))
  if(op==='/pregunta72')return serial(proxima72(p,antes)??'Sin mediciones pendientes.')
  if(op==='/investiga72'||op==='/explora72')return estudiar(resto,op==='/explora72')
  if(op==='/plan72'){
   const r=plan72(p,grafo,json(resto));ultimo=r
   return serial(r)
  }
  const metodos=new Map([['/hecho72','hecho'],['/consulta72','consulta'],['/analogia72','analogia'],['/escenario72','predecir']])
  if(metodos.has(op)){
   const a=json(resto)
   comprobar(Array.isArray(a)&&a.length<=4&&!reservado24(resto),'Revisa los argumentos y omite datos privados.')
   ultimo=grafo[metodos.get(op)](...a)
   return ultimo.texto
  }
  const k=nombre(args[0])
  if(op==='/predice72')return responder(k,entero(args[1]))
  if(op==='/evidencia72'){
   const c=buscar72(antes,k)
   comprobar(c,'Concepto desconocido.')
   return serial(c.cadena?{cadena:c.cadena}:{...resumen72(modelo72(antes,c)),datos:c.datos,origen:c.origen,
    fuente:c.fuente?{url:c.fuente.url,id:c.fuente.id}:null})
  }
  if(op==='/usar72'){
   const h=antes.historias.find(v=>v.nombre===k)
   comprobar(h,'Historia desconocida.')
   grafo.cargar(h.grafo);relato.borrar();conversacion.borrar();foco=ultimo=null
   return 'Recuperé '+k+'.'
  }
  const d=structuredClone(antes)
  if(op==='/enlace72'){
   comprobar(!ocupado(p,d,k),'Nombre ocupado.')
   const historia=nombre(args[1]),ejemplos=json(datos().slice(args[1].length).trim())
   verificarEjemplos72(ejemplos)
   comprobar(!reservado24(serial(ejemplos)),'Datos reservados.')
   ;(d.relaciones??=[]).push({nombre:k,historia,pares:ejemplos})
   const r=relacion72(d,k,grafo)
   if(r.rutas.length)escribir(d)
   ultimo=r
   return serial(r)
  }
  if(op==='/proyecta72'){
   comprobar(!!datos(),'Falta la entidad de destino.')
   ultimo=relacion72(d,k,grafo,datos())
   return serial(ultimo)
  }
  if(op==='/guardar72'){
   comprobar(!ocupado(p,d,k),'Nombre ocupado.')
   const g=grafo.exportar()
   comprobar(g.hechos.length&&!g.hechos.some(f=>reservado24([f.sujeto,f.objeto,f.relacion,f.perspectiva,f.fuente].join(' '))),'Historia vacía o reservada.')
   d.historias.push({nombre:k,grafo:g});escribir(d)
   return 'Guardé '+k+' con '+g.hechos.length+' hechos.'
  }
  if(op==='/olvida72'){
   comprobar(args[1]==='confirmar','Incluye confirmar para retirar los datos de ese nombre.')
   comprobar(!d.conceptos.some(c=>c.origen===k||c.cadena?.includes(k)),'Una abstracción todavía depende de ese nombre.')
   comprobar(!d.relaciones?.some(r=>r.historia===k),'Una relación depende de esa historia.')
   comprobar(buscar72(d,k)||d.historias.some(h=>h.nombre===k)||d.relaciones?.some(r=>r.nombre===k),'Nombre desconocido.')
   if(d.relaciones)d.relaciones=d.relaciones.filter(r=>r.nombre!==k)
   d.historias=d.historias.filter(h=>h.nombre!==k);d.conceptos=d.conceptos.filter(c=>c.nombre!==k)
   d.diario=d.diario.filter(e=>e.nombre!==k)
   escribir(d);borrar()
   return 'Retiré '+k+' del perfil activo.'
  }
  let c=buscar72(d,k),msg
  if(op==='/receta72'){
   comprobar(c?.fuente?.tipo==='sonda','No hay una simulación con ese nombre.')
   return serial(c.fuente)
  }
  if(op==='/sonda72'){
   c=insertar(p,d,k)
   c.fuente=crearSonda72(p,args[1]===undefined?undefined:Number(args[1]))
   comprobar(!antes.conceptos.some(v=>v.fuente?.id===c.fuente.id),'Ese experimento ya existe.')
   msg='Simulación '+k+' · semilla '+c.fuente.semilla+'. Usa /investiga72.'
  }else if(op==='/tabla72'||op==='/fuente72'){
   comprobar(!c?.fuente&&!c?.cadena,'El concepto ya tiene una tabla o una composición.')
   c??=insertar(p,d,k)
   c.fuente=op==='/tabla72'?fuente72(pares(datos())):await publica72(datos(),leer)
   comprobar(p.genesis72===undefined||p.genesis72===antes,'Cambió la memoria durante la lectura. Vuelve a intentarlo.')
   msg='Tabla de '+k+' · '+c.fuente.filas.length+' filas pendientes de contraste. Usa /investiga72.'
  }else if(op==='/utilidad72'){
   comprobar(c?.fuente&&/^[1-5]$/.test(args[1]),'Indica una tabla y una utilidad de 1 a 5.')
   c.fuente.utilidad=+args[1];msg='Utilidad de '+k+' · '+c.fuente.utilidad
  }else if(op==='/transfiere72'){
   comprobar(c&&!c.cadena,'Indica la regla de origen y el nombre nuevo.')
   const destino=nombre(args[1])
   c=insertar(p,d,destino);c.origen=k
   c.datos=pares(datos().slice(args[1].length).trim())
   registrar72(d,{tipo:'transferencia',nombre:destino,origen:k})
  }else if(op==='/combina72'||op==='/sintetiza72'){
   c=insertar(p,d,k)
   if(op==='/sintetiza72'){
    const r=sintetizar72(p,json(datos()))
    ultimo=r
    if(r.estado!=='validada')return serial(r)
    c.cadena=r.cadena
    registrar72(d,{tipo:'sintesis',nombre:k,...r})
   }else{
    c.cadena=args.slice(1).map(nombre)
    comprobar(c.cadena.length>=2&&c.cadena.every(n=>n!==k&&conocido(p,d,n)),'Necesito dos o más reglas disponibles.')
    registrar72(d,{tipo:'composicion',nombre:k,cadena:c.cadena})
   }
   msg=k+' · '+c.cadena.join(' → ')
  }else if(['/aprende72','/observa72','/corrige72'].includes(op)){
   if(op==='/aprende72')c=insertar(p,d,k)
   comprobar(c&&!c.cadena,'Indica un concepto de observaciones.')
   const nuevos=pares(datos()),corregir=op==='/corrige72'
   const valores=new Set(nuevos.map(([x])=>x))
   comprobar(!corregir||valores.size===nuevos.length,'Indica una sola corrección por entrada.')
   const sustituidos=corregir?c.datos.filter(([x])=>valores.has(x)):[]
   if(corregir)c.datos=c.datos.filter(([x])=>!valores.has(x))
   for(const [x,y] of nuevos)if(!c.datos.some(([a,b])=>a===x&&b===y))c.datos.push([x,y])
   registrar72(d,{tipo:corregir?'correccion':'observacion',nombre:k,nuevos,sustituidos})
  }else return 'Orden desconocida. Usa /ayuda72.'
  msg??=describir(c,d)
  escribir(d);foco=c.nombre;ultimo=c.cadena?{cadena:c.cadena}:resumen72(modelo72(d,c))
  return msg
 }
 return {turno,borrar,grafo,detalle:()=>ultimo}
}
