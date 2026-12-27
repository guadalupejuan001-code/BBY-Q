import {avanzar72} from './agenda72.mjs'
import {avanzar71} from './laboratorio71.mjs'
import {repasar66} from './formacion66.mjs'
import {normal59,terminos59} from './indice59.mjs'
import {perfilCurioso35,explorar35} from './curiosidad35.mjs'
import {ronda64} from './practica64.mjs'
import {investigar65,preguntas65,sitio65,tema65} from './orquesta65.mjs'
import {descargar65,url65} from './fuentes65.mjs'
import {muestras65,reproducir65} from './muestra65.mjs'

export const ayuda65=[
 'FRANKY 70 · Investigación privada',
 '/escritorio65 · abro el panel local, elijo una duda pública y trabajo mientras la sesión siga abierta.',
 '/escritorio65 tema público · envío ese tema al buscador. No incluyas información privada.',
 '/escritorio65 qt | /escritorio65 chromium · ventana de escritorio con cuatro pestañas de lectura y panel.',
 '/ensayo65 · demuestro la lectura de cuatro extractos sin red ni cambios en la memoria.',
 '/estado65 · progreso y dirección del panel. /informe65 · última ronda. /lectura65 término · pasajes y fuentes.',
 '/alto65 · cancelo y cierro. /pausa y /salir también me detienen. /borrar65 confirmar · olvido el diario de lectura.',
 'Por omisión espero 15 minutos entre rondas. Los títulos y las citas web son datos externos sin verificar. No inicio sesión ni publico.'
].join('\n')
export function opciones65(args){
 const c={motor:'local',tema:'',urls:[],rondas:Infinity,segundos:900,demo:false,visible:true}
 for(let i=0;i<args.length;i++){
  const k=args[i],v=()=>{if(typeof args[++i]!=='string')throw Error('Falta un valor para '+k);return args[i]}
  if(k==='--motor')c.motor=v()
  else if(k==='--tema')c.tema=tema65(v())
  else if(k==='--url')c.urls.push(url65(v()))
  else if(k==='--rondas')c.rondas=Number(v())
  else if(k==='--intervalo')c.segundos=Number(v())
  else if(k==='--demo')c.demo=true
  else if(k==='--sin-ventana')c.visible=false
  else throw Error('Opciones de --escritorio · --tema "tema público" · --url https://… · --motor local|qt|chromium · --rondas 1 · --intervalo 900 · --sin-ventana · --demo')
 }
 if(!['local','qt','chromium'].includes(c.motor))throw Error('Elige local, qt o chromium.')
 if(!(c.rondas===Infinity||Number.isInteger(c.rondas)&&c.rondas>=1&&c.rondas<=96))throw Error('Usa de 1 a 96 rondas o deja el número abierto.')
 if(!Number.isInteger(c.segundos)||c.segundos<60||c.segundos>86400)throw Error('Usa un intervalo de 60 a 86400 segundos.')
 if(c.urls.length&&(!c.tema||c.urls.length>8))throw Error('Para páginas elegidas indica --tema y de una a ocho opciones --url.')
 if(c.demo){
  if(c.tema||c.urls.length)throw Error('La demostración tiene sus propios extractos.')
  c.urls=muestras65.map(m=>m[0]);c.tema=preguntas65[0];c.rondas=1
 }
 return c
}
function listaValida(h){
 if(!Array.isArray(h)||h.length>12||Buffer.byteLength(JSON.stringify(h))>420000)return false
 return h.every(e=>Number.isSafeInteger(e.numero)&&e.numero>0&&Number.isFinite(e.inicio)&&Number.isFinite(new Date(e.inicio).getTime())&&Array.isArray(e.eventos)&&e.eventos.every(x=>typeof x?.mensaje==='string')&&
  Array.isArray(e.consultas)&&e.consultas.every(q=>tema65(q)===q)&&typeof e.raiz==='string'&&typeof e.tema==='string'&&
  e.tema===tema65(e.tema)&&e.raiz===tema65(e.raiz)&&typeof e.ampliacion==='string'&&(!e.ampliacion||e.ampliacion===tema65(e.ampliacion))&&
  Array.isArray(e.fuentes)&&e.fuentes.length<=8&&e.fuentes.every(f=>url65(f.url)===f.url&&f.dominio===sitio65(f.url)&&/^R\d+P\d+$/.test(f.id))&&
  Array.isArray(e.ideas)&&Array.isArray(e.contrastes)&&Array.isArray(e.preguntas)&&e.preguntas.every(x=>typeof x==='string')&&
  [...e.ideas,...e.contrastes].every(i=>typeof i.tema==='string'&&Array.isArray(i.citas)&&Array.isArray(i.fuentes)&&i.citas.every(x=>typeof x.fragmento==='string'&&e.fuentes.some(f=>x.id===f.id))))
}
export function validarDiario65(datos){
 if(datos===undefined)return []
 try{if(datos?.version===1&&listaValida(datos.historial))return structuredClone(datos.historial)}catch{}
 throw Error('Diario de investigación no reconocido. Se conservó sin cambios.')
}
function agregar(hist,e){
 const h=[...hist.slice(-11),structuredClone(e)]
 while(h.length>1&&Buffer.byteLength(JSON.stringify(h))>400000)h.shift()
 if(!listaValida(h))throw Error('La ronda no produjo un diario válido. Conservé el anterior.')
 return h
}
// El diario conserva únicamente la síntesis trazable. Ni código, ni HTML, ni
// texto privado de sesión se convierten en instrucciones para la ronda siguiente.
export function recuperar65(hist,consulta=''){
 const k=new Set(terminos59(consulta))
 const lista=[]
 for(const h of [...hist].reverse())for(const i of [...h.contrastes,...h.ideas]){
  const focos=terminos59(i.tema),texto=terminos59(i.citas.map(x=>x.fragmento).join(' '))
  const aciertos=[...k].filter(x=>focos.includes(x)||texto.includes(x))
  if(!aciertos.length)continue
  const peso=aciertos.length*10+focos.filter(x=>k.has(x)).length*3+Math.min(i.fuentes.length,3)
  lista.push({h,i,peso})
 }
 const mejor=lista.sort((a,b)=>b.peso-a.peso)[0]
 if(!mejor)return 'No encuentro ese tema en mis lecturas guardadas.'
 const {i,h}=mejor
 return ['Lectura de la ronda '+h.numero+' · '+new Date(h.inicio).toISOString().slice(0,10)+' · '+i.tema,
 i.motivo||i.resumen,...i.citas.map(c=>'«'+c.fragmento+'»\n'+h.fuentes.find(f=>f.id===c.id).url),
 'Citas externas. No he confirmado su veracidad.'].join('\n')
}
export function informe65(e){
 if(!e)return 'Todavía no hay una ronda de lectura. Usa /escritorio65 o /ensayo65.'
 return [e.modo+' · Ronda '+e.numero+' · '+e.estado,e.tema,e.motivo,
  e.documentos+' lecturas distintas. Pico de '+e.pico+' en paralelo. '+e.contrastes.length+' posibles diferencias.',
  ...[...e.contrastes,...e.ideas].slice(0,4).map(i=>(i.motivo||i.resumen)+' ['+i.fuentes.join(', ')+']'),
  ...e.fuentes.map(f=>f.id+' · '+f.dominio+' · '+f.estado+(f.error?' · '+f.error:'')),
  e.preguntas[0],e.practica,e.siguiente,e.bloqueo&&e.eventos.find(x=>x.mensaje.startsWith('Búsqueda interrumpida'))?.mensaje,
  e.ideas.length?'Usa /lectura65 y un tema para ver citas. Una coincidencia no prueba que sea cierta.':'No tengo evidencia web pertinente.'].filter(Boolean).join('\n')
}
export function practicar65(p,guardar,numero){
 const anterior71=p.bitacora71,anterior72=p.genesis72
 const antes=p.curiosidad35,curio=perfilCurioso35(antes),detalle=explorar35(curio)
 const nuevo=curio.length>(antes?.length||0),ultimo=curio.at(-1)
 const r=ronda64((6500+numero)%10000000,p),anterior=p.practica64
 const oficio=p.oficio66,entreno=repasar66((6600+numero)%10000000,p)
 if(entreno.fijar)p.oficio66=entreno.propuesta
 if(nuevo)p.curiosidad35=curio
 if(r.aceptar)p.practica64=r.propuesta
 const informe71=avanzar71(p)
 let informe72
 try{informe72=avanzar72(p);guardar()}catch(err){
  if(anterior72===undefined)delete p.genesis72;else p.genesis72=anterior72
  if(anterior71===undefined)delete p.bitacora71;else p.bitacora71=anterior71
  for(const [k,v] of [['curiosidad35',antes],['practica64',anterior],['oficio66',oficio]])if(v===undefined)delete p[k];else p[k]=v
  throw err
 }
 const [a,b,n]=r.desarrollo,[x,y,m]=r.control
 return (nuevo?'Genesis · '+ultimo.id+' · '+ultimo.consultas+' mediciones. '+(detalle.split('\n')[2]||''):'Exploración de Genesis sin fichas nuevas.')+
  ' Texto · práctica '+a+' → '+b+' de '+n+', control '+x+' → '+y+' de '+m+'. '+(r.aceptar?'Guardé el ajuste sin perder aciertos en estas series.':'Conservé el ajuste anterior.')+' '+entreno.detalle+' '+informe71+informe72
}
export async function abrir65(c,opts){
 const {navegador65}=c.motor==='qt'?await import('./qt65.mjs'):c.motor==='chromium'?await import('./navegador65.mjs'):await import('./local65.mjs')
 return navegador65({visible:c.visible,descargar:c.demo?reproducir65:descargar65,...opts})
}
// El reloj se arma tras terminar cada ronda. No hay dos escritorios en el
// mismo proceso. La generación invalida eventos tardíos al salir o pausar.
export function iniciativa65({perfil,guardar,leerDiario,escribirDiario,pausa=()=>false,decir=()=>{},abrir=abrir65,buscar,reloj=setTimeout,cancelar=clearTimeout}){
 let actual=null,memoria,ensayo=null
 const historial=()=>memoria??=validarDiario65(leerDiario())
 const anterior=()=>ensayo||historial().at(-1)
 const activo=s=>actual===s&&!s.ctrl.signal.aborted
 function estado(){
  const s=actual
  if(!s)return 'Escritorio detenido. /informe65 muestra la última investigación.'
  return [(s.c.demo?'Reproducción local':'Investigación pública')+' · '+s.c.motor+' · '+(s.e?.estado||'Iniciando'),s.e?.tema,s.e?.siguiente,s.motor?.direccion||'',s.e?.eventos.at(-1)?.mensaje,'Para detenerme usa /alto65.'].filter(Boolean).join('\n')
 }
 async function detener(s=actual){
  if(!s)return
  if(!s.fin){
   s.ctrl.abort()
   if(s.timer!==undefined)cancelar(s.timer)
   s.fin=(async()=>{
    try{await (s.motor??await s.abriendo)?.cerrar()}catch{}
    finally{if(s===actual)actual=null;s.listo()}
   })()
  }
  await s.fin
 }
 async function ronda(s){
  if(!activo(s)||pausa()){await detener(s);return}
  const hist=s.c.demo?[]:historial()
  const e=await investigar65({motor:s.motor,tema:s.c.tema,urls:s.c.urls,historial:hist,buscar,signal:s.ctrl.signal,
   modo:s.c.demo?'Reproducción de cuatro extractos recuperados. Sin conexión ni aprendizaje.':'Lectura web · '+s.c.motor+' · texto estático',
   notificar:async(e,m)=>{
    if(!activo(s)||pausa()){s.ctrl.abort();throw Error('Ronda suspendida.')}
    s.e=e
    await s.motor.actualizar(e)
    if(activo(s))decir(m)
   }})
  if(!activo(s)||pausa()){await detener(s);return}
  if(!s.c.demo){
   e.practica=practicar65(perfil,guardar,e.numero)
   const nuevo=agregar(hist,e)
   escribirDiario({version:1,historial:nuevo});memoria=nuevo
  }else ensayo=e
  s.cuenta++
  s.fallos=e.ideas.length&&!e.bloqueo?0:Math.min(s.fallos+1,4)
  const pausaSeg=Math.min(86400,s.c.segundos*2**Math.max(0,s.fallos-1))
  const fin=s.cuenta>=s.c.rondas
  if(!fin)e.siguiente='Siguiente ronda en '+pausaSeg+' s. Usa /alto65 para cerrar.'
  if(fin&&s.interactivo)e.siguiente='Ronda completa. El panel queda abierto hasta /alto65.'
  s.e=e
  await s.motor.actualizar(e)
  if(!activo(s))return
  decir(informe65(e))
  if(!fin)s.timer=reloj(()=>ejecutar(s),pausaSeg*1000)
  else if(!s.interactivo)await detener(s)
 }
 async function ejecutar(s){
  try{await ronda(s)}catch(err){
   if(activo(s)){s.error=err;decir('Ronda detenida. '+err.message)}
   await detener(s)
  }
 }
 async function iniciar(c,interactivo=true){
  if(actual)throw Error('Ya hay un escritorio abierto. Usa /estado65 o /alto65.')
  if(pausa())throw Error('La investigación está en pausa. Revisa el estado antes de abrir el escritorio.')
  if(!c.demo)historial()
  const s={c,ctrl:new AbortController(),interactivo,cuenta:0,fallos:0}
  s.espera=new Promise(resolve=>{s.listo=resolve})
  actual=s;ensayo=null
  try{
   s.abriendo=Promise.resolve(abrir(c,{alCerrar:()=>detener(s)}))
   s.motor=await s.abriendo
   if(activo(s)){
    if(s.motor.direccion)decir('Panel privado · '+s.motor.direccion)
    s.trabajo=ejecutar(s)
   }
  }catch(err){await detener(s);throw err}
  if(!interactivo){
   await s.espera
   if(s.error)throw s.error
   return s.e
  }
  return estado()
 }
 async function chat(q){
  if(q==='/ayuda65')return ayuda65
  if(q==='/alto65'){await detener();return 'Detuve el escritorio y las consultas pendientes.'}
  if(q==='/estado65')return estado()
  if(q==='/borrar65 confirmar'){
   if(actual)return 'Detén el escritorio con /alto65 antes de borrar el diario.'
   escribirDiario({version:1,historial:[]});memoria=[];ensayo=null;return 'Borré el diario de lectura. Conservé los ajustes locales.'
  }
  if(q==='/informe65'||/^(?:franky )?que (?:investigaste|leiste)(?: mientras (?:yo )?no estaba| en mi ausencia)?$/.test(normal59(q)))return informe65(actual?.e||anterior())
  const m=q.match(/^\/lectura65\s+(.{1,150})$/u)||q.match(/^[¿ ]*qu[eé] (?:le[ií]ste|investigaste|encontraste) (?:acerca de|sobre) (.{1,150})$/iu)
  if(m){
   const propia=recuperar65(historial(),m[1])
   if(ensayo&&propia.startsWith('No encuentro')){
    const muestra=recuperar65([ensayo],m[1])
    if(!muestra.startsWith('No encuentro'))return 'Demostración local con extractos. '+muestra
   }
   return propia
  }
  if(q==='/ensayo65')return iniciar(opciones65(['--demo']))
  const a=q.match(/^\/escritorio65(?: +(qt|chromium|local))?(?: +(.+))?$/)
  if(a)return iniciar(opciones65(['--motor',a[1]||'local',...(a[2]?['--tema',a[2]]:[])]))
  if(/^\/(?:lectura65|escritorio65|ensayo65|borrar65|alto65|ayuda65)\b/.test(q))return ayuda65
  return null
 }
 return {chat,iniciar,detener:()=>detener(),estado,abierto:()=>!!actual,ultimo:()=>structuredClone(actual?.e||anterior())}
}
