import {suspendido43,validarDesapego43,revisar43,cambio43,reservar43,evaluar43,aciertos43,registrar43} from './desapego43.mjs'
export {balanceDesapego43} from './desapego43.mjs'
import {reutilizar42} from './vocabulario42.mjs'
import {readFileSync} from 'node:fs'
import {habilitado37} from './investigacion37.mjs'
import {matriz41} from './instrumento41.mjs'
import {muestra41,fabricar41,proyectar41} from './fabricar41.mjs'
import {aplicar41,explicar41,fuente41,eventos41} from './eventos41.mjs'
import {descubrir41} from './descubrir41.mjs'
import {refutar41} from './refutador41.mjs'
import {sello41,sintesis41,validarVigia41,vigilar41} from './vigilia41.mjs'
const leer=n=>JSON.parse(readFileSync(new URL('./datos/'+n+'.json',import.meta.url),'utf8'))
const banco=leer('instrumentos41')
const j=JSON.stringify
const lista=p=>p.instrumentos41??{propios:[],fuentes:[],usados:[]}
function exigir(si,texto){if(!si)throw Error(texto)}
export function validarPerfil41(p){
 if(p.instrumentos41===undefined)return
 const v=p.instrumentos41,msg='Registro de instrumentos inválido.'
 exigir(v&&Array.isArray(v.propios)&&v.propios.length<=64&&Array.isArray(v.usados)&&v.usados.length<=4096&&
  v.usados.every(h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h))&&Array.isArray(v.fuentes)&&v.fuentes.length<=8,msg)
 for(const [i,t] of v.propios.entries()){
  exigir(t.id==='P'+(i+1)&&Number.isInteger(t.columnas)&&t.columnas>=1&&t.columnas<=16&&Number.isInteger(t.controles)&&t.controles>=4&&t.controles<=40,msg)
  fuente41(t.a)
 }
 validarDesapego43(v)
 for(const f of v.fuentes)validarVigia41(f)
 exigir(new Set(v.fuentes.map(t=>t.nombre)).size===v.fuentes.length,msg)
}
function editar(p,d,save){
 const previo=p.instrumentos41
 try{p.instrumentos41=d;validarPerfil41(p);save()}
 catch(e){if(previo===undefined)delete p.instrumentos41;else p.instrumentos41=previo;throw e}
}
export function balance41(p){
 const d=lista(p)
 return 'Instrumentos · '+banco.length+' de laboratorio · '+d.propios.length+' personales · '+d.fuentes.length+' fuentes · /ayuda41'
}
export const ayuda41=[
 'FRANKY 53 · Instrumentos y vigilancia',
 '/autonomia41 · Crea un experimento para intentar refutar una regla y pide una lectura al simulador.',
 '/ensayo41 · Explora 240 trabajos de una cola local sin darle una pregunta. /instrumentos muestra tu catálogo.',
 '/descubrir41 MATRIZ · Busca predicciones y reconstrucciones en 80 a 4096 filas ordenadas de 2 a 12 canales. No guarda los datos.',
 '/fabricar41 {"ajuste":[[MATRIZ,entero],…],"pool":[MATRIZ,…]} · Usa de 6 a 40 ejemplos. El pool es opcional.',
 '/reto41 · Busca un contraejemplo sintético. /observar41 [MATRIZ,entero] · Añade una medida real al ajuste.',
 '/validar41 [[MATRIZ,entero],…] · Prueba el programa ya fijado con 4 a 40 controles nuevos. Los aciertos completos se guardan como P1, P2…',
 '/medicion41 M1 [[0,2,0],[2,5,1]] · Mide sobre nuevas filas. /exportar41 M1 · Entrega el código JavaScript.',
 '/contrastar43 P1 [MATRIZ,entero] · Una medición nueva que contradiga la predicción suspende el instrumento personal.',
 '/revisar43 P1 · Muestra el estado. Conserva tus matrices y usa la misma unidad en cada medición.',
 '/revisar43 P1 corregir [MISMA_MATRIZ,entero] · Solo si repetiste una medición errónea. Si la discrepancia se confirma, busca otra regla.',
 '/revisar43 P1 [[MATRIZ,entero],…] · Para reactivar se exige resolver cada discrepancia y acertar de 8 a 40 controles inéditos.',
 'En la terminal usa --descubrir41 archivo.json o --vigilar41 fuente con una fila JSON por línea. /vigilia41 detalla las hipótesis activas.',
 'Las mediciones son enteros entre −1000000 y 1000000. /nuevo descarta el ajuste. Las pruebas del taller no conceden puntos.'
].join('\n')
export function analizar41(x){
 const d=descubrir41(x,{flow:true})
 return ['Exploración · '+x.length+' filas · '+d.tareas+' preguntas · '+d.probadas+' familias consideradas · '+d.aceptadas.length+' aceptadas.',
 'Último tramo reservado · '+(x.length-d.cortes.examen)+' filas. En predicción solo uso el pasado. En reconstrucción excluyo el canal objetivo.',
 ...d.aceptadas.map(t=>sintesis41(t)+' · referencia '+Math.max(t.base,t.moda)+'/'+t.controles),
 'Una misma igualdad puede explicar varias reconstrucciones. Las asociaciones no demuestran causalidad.'].join('\n')
}
export function ensayo41(){
 return ['Cola de trabajo registrada · C1 orden, C4 admitidos, C5 pendientes.','El buscador recibe únicamente los números.',analizar41(leer('serie41'))].join('\n')
}
export function seguir41(nombre,x,p,save){
 exigir(habilitado37(p),'La investigación está en pausa.')
 const d=lista(p),anterior=d.fuentes.find(v=>v.nombre===nombre)
 exigir(anterior||d.fuentes.length<8,'Se alcanzó el límite de ocho fuentes del perfil.')
 const r=vigilar41(nombre,x,anterior)
 if(!r.repetido)editar(p,{...d,fuentes:[...d.fuentes.filter(v=>v!==anterior),r.registro]},save)
 return r.mensaje
}
export async function flujo41(nombre,lector,p,save,print){
 let bloque=[]
 for await(const line of lector){
  if(!line.trim())continue
  exigir(line.length<=512,'Cada fila admite hasta 512 caracteres.')
  const fila=matriz41([JSON.parse(line)])[0]
  exigir(fila.length>=2&&fila.length<=12&&(!bloque.length||fila.length===bloque[0].length),'Usa siempre los mismos 2 a 12 canales.')
  bloque.push(fila)
  if(bloque.length===256){print(seguir41(nombre,bloque,p,save));bloque=[]}
 }
 if(bloque.length>=80)print(seguir41(nombre,bloque,p,save))
 else if(bloque.length)print('Quedan '+bloque.length+' filas sin examinar. Se necesitan al menos 80 en el último bloque.')
}
export function preparar41(datos,p,{transferencia=true}={}){
 const ajuste=muestra41(datos?.ajuste),columnas=ajuste[0][0][0].length,d=lista(p),pool=datos.pool??[]
 const claves=new Set(ajuste.map(([x])=>sello41(x)))
 exigir(Array.isArray(pool)&&pool.length<=64,'El pool admite hasta 64 matrices.')
 const examinar=Array.from(pool,x=>{
  x=matriz41(x);const k=sello41(x)
  exigir(x[0].length===columnas&&!claves.has(k),'El pool repite una matriz o cambia el número de canales.')
  claves.add(k);return x
 })
 exigir(new Set(ajuste.map(t=>t[1])).size>=2,'Faltan ejemplos donde cambie el valor que quieres medir.')
 // Tampoco se admite la misma fórmula si la síntesis la vuelve a generar.
 const propias=d.propios.filter(t=>t.columnas===columnas)
 const suspendidas=new Set(propias.filter(suspendido43).map(t=>j(t.a)))
 const disponible=a=>!suspendidas.has(j(a))
 const memoria=propias.filter(t=>Array.isArray(t.a)&&disponible(t.a)).map(t=>t.a)
 const r=fabricar41(ajuste,{memoria,flow:true,ampliar:true}),b=eventos41(ajuste)
 const opciones=r.candidatos.filter(c=>disponible(c.a))
 const candidatas=[...opciones.slice(0,24).map(c=>c.a),...b.lista.filter(disponible).slice(0,16)]
 if(transferencia&&(!candidatas.length||opciones[0]?.coste>4.5)){
  // Un ajuste largo puede ser una coincidencia. Frente a una interpretación
  // compleja se admiten como rivales las operaciones verificadas del perfil.
  const rivales=reutilizar42(ajuste,p).filter(disponible)
  const coste=a=>Array.isArray(a)?1+a.slice(1).reduce((v,b)=>v+coste(b),0):0
  if(rivales.length&&(!candidatas.length||coste(rivales[0].despues)+2<coste(candidatas[0])))candidatas.unshift(...rivales)
  else candidatas.push(...rivales)
  candidatas.splice(40)
 }
 const a=candidatas[0],pedir=proyectar41(opciones,examinar)
 const ms=['Ajuste · '+ajuste.length+' ejemplos · '+r.evaluadas+' expresiones y '+b.examinados+' barridos examinados.',
  a?'Propuesta abierta · '+explicar41(a)+' · '+candidatas.length+' candidatas retenidas.':'Me abstengo. Ninguna candidata explica todo el ajuste.']
 if(suspendidas.size)ms.push('Excluí las fórmulas suspendidas de este ancho. Otra fórmula podría dar los mismos resultados.')
 if(pedir)ms.push('Mediría la matriz '+(pedir.i+1)+' del pool. Se distinguen '+pedir.opciones+' respuestas.')
 if(!a&&columnas===1)ms.push('Puedo investigar una nueva operación secuencial con /crear42. Consulta /ayuda42.')
 if(a)ms.push('Usa /reto41 para intentar refutarla o /validar41 con datos independientes.')
 return {ajuste,columnas,a,candidatas,pool:examinar,mensaje:ms.join('\n')}
}
export const esOrden41=q=>/^\/(?:ayuda41|ensayo41|autonomia41|instrumentos|descubrir41|fabricar41|observar41|validar41|reto41|medicion41|exportar41|vigilia41|contrastar43|revisar43)(?:\s|$)/i.test(q)
export function taller41(){
 let activo=null
 // Incluye sondas anteriores al último reajuste y datos explorados en este chat.
 const exploradas=new Set(),consultadas=new Set()
 function recordar(entrada,registro=exploradas){
  const huella=sello41(entrada)
  exigir(registro.size<8192||registro.has(huella),'Se alcanzó el límite de exploración de la sesión.')
  registro.add(huella)
 }
 function ajustar(datos,p){
  const r=preparar41(datos,p)
  for(const [x] of r.ajuste)recordar(x)
  for(const x of r.pool)recordar(x)
  activo=r
  return r.mensaje
 }
 function turno(q,p,s,save){
  const [op]=q.split(/\s/),cmd=op.toLowerCase(),arg=q.slice(op.length).trim(),d=lista(p)
  if(s.hilo23?.escucha||s.sesion24?.escucha){activo=null;return 'Te escucho. La investigación está en pausa.'}
  if(cmd==='/ayuda41')return ayuda41
  if(cmd==='/instrumentos')return [balance41(p),...[...banco,...d.propios].map(t=>t.id+' · '+(t.titulo??explicar41(t.a))+' · '+t.controles+' controles'+(suspendido43(t)?' · suspendido':''))].join('\n')
  if(cmd==='/vigilia41')return d.fuentes.map(v=>[v.nombre+' · '+v.bloques+' bloques · '+v.retiros+' retiros',...v.activas.map(sintesis41)].join('\n')).join('\n')||'Sin fuentes registradas.'
  if(cmd==='/medicion41'||cmd==='/exportar41'){
   const id=arg.split(/\s/)[0].toUpperCase(),t=[...banco,...d.propios].find(z=>z.id===id)
   exigir(t,'Elige un identificador de /instrumentos.')
   exigir(!suspendido43(t),id+' suspendido. Consulta /revisar43 '+id+'.')
   if(cmd==='/exportar41')return fuente41(t.a)
   const dato=arg.slice(id.length).trim()
   if(!dato)return [t.titulo??id,explicar41(t.a),t.canales?.join(' · ')??t.columnas+' canales'].join('\n')
   const x=matriz41(JSON.parse(dato))
   exigir(x[0].length===(t.columnas??t.canales.length),'Consulta los canales con /medicion41 '+id)
   if(t.id==='M1')exigir(x.every(f=>f[1]>=f[0]),'Un inicio no puede ser posterior a su fin.')
   const n=aplicar41(t.a,x),unidad=t.unidad??''
   // Se puede contrastar una predicción ya consultada. No puede usarse
   // después como control de una validación independiente.
   if(id.startsWith('P'))recordar(x,consultadas)
   return id+' · '+n+' '+(n===1?unidad.replace(/^refutaciones$/,'refutación').replace(/^(tarea|hilo|trabajo|byte)s$/,'$1'):unidad)
  }
  if(!habilitado37(p)){activo=null;return 'La investigación está en pausa.'}
  if(cmd==='/contrastar43'||cmd==='/revisar43'){
   const id=arg.split(/\s/)[0].toUpperCase(),t=d.propios.find(z=>z.id===id)
   exigir(t,'Elige un instrumento personal P de /instrumentos.')
   const dato=arg.slice(id.length).trim()
   if(cmd==='/revisar43'&&!dato)return revisar43(d,t)
   const contraste=cmd==='/contrastar43'
   const {datos,mensaje}=cambio43(d,t,dato,contraste,exploradas,consultadas)
   editar(p,datos,save)
   if(activo?.columnas===t.columnas&&activo.candidatas.some(a=>j(a)===j(t.a))&&suspendido43(datos.propios.find(v=>v.id===id)))activo=null
   return mensaje
  }
  if(cmd==='/ensayo41')return ensayo41()
  if(cmd==='/autonomia41')return autonomia41()
  if(cmd==='/descubrir41')return analizar41(JSON.parse(arg))
  if(cmd==='/fabricar41'){activo=null;return ajustar(JSON.parse(arg),p)}
  exigir(activo,'Empieza con /fabricar41.')
  if(cmd==='/observar41'){
   const par=muestra41([JSON.parse(arg)],1,1)[0]
   const pool=activo.pool.filter(x=>j(x)!==j(par[0]))
   return ajustar({ajuste:[...activo.ajuste,par],pool},p)
  }
  if(cmd==='/reto41'){
   const r=refutar41(activo.ajuste,activo.candidatas,{coherencia:true})
   if(r)recordar(r.x)
   return r?'Sonda sintética · '+r.opciones+' respuestas distintas en '+r.intentos+' intentos. Comprueba si esta entrada es válida antes de medirla con /observar41.\n'+j(r.x):'No hallé una discrepancia en este presupuesto. Aún necesito controles independientes.'
  }
  exigir(activo.a,'Sin hipótesis comprobable.')
  const controles=muestra41(JSON.parse(arg),4,40)
  const datos=reservar43(d,controles,activo.columnas,exploradas,consultadas)
  const r=evaluar43(activo.a,controles,d.usados.length),n=aciertos43(r)
  const repetida=d.propios.find(t=>t.columnas===activo.columnas&&j(t.a)===j(activo.a))
  if(repetida){
   exigir(!suspendido43(repetida),repetida.id+' suspendido. Consulta /revisar43 '+repetida.id+'.')
   const res=registrar43(datos,repetida,{...r,tipo:'validacion'})
   editar(p,res.datos,save)
   activo=null
   return res.mensaje
  }
  let texto='Descartada. No se guardó la fórmula.'
  if(n===controles.length){
   exigir(d.propios.length<64,'Catálogo personal lleno.')
   const id='P'+(d.propios.length+1)
   datos.propios=[...d.propios,{id,columnas:activo.columnas,a:activo.a,controles:n}]
   texto='Instrumento '+id+' guardado.'
  }
  editar(p,datos,save)
  activo=null
  return n+'/'+controles.length+' controles · '+texto
 }
 return {turno,borrar(){activo=null}}
}

// El observador solo interviene una vez elegida la entrada. El buscador
// parte de un perfil vacío y no consulta el catálogo con respuestas.
export function autocalibrar41(ejemplos,observar,maximo=4){
 exigir(Number.isSafeInteger(maximo)&&maximo>=0&&maximo<=8&&typeof observar==='function','Presupuesto de observaciones inválido.')
 const ajuste=muestra41(ejemplos),pasos=[]
 let t=preparar41({ajuste},{},{transferencia:false}),primera=t.a
 while(t.a&&pasos.length<maximo&&ajuste.length<40){
  const prueba=refutar41(ajuste,t.candidatas,{coherencia:true})
  if(!prueba)break
  const anterior=aplicar41(t.a,prueba.x)
  const y=observar(structuredClone(prueba.x))
  if(y===null)break
  exigir(Number.isSafeInteger(y),'La fuente debe devolver un entero o null.')
  pasos.push({...prueba,anterior,y,refutada:y!==anterior})
  ajuste.push([prueba.x,y])
  t=preparar41({ajuste},{},{transferencia:false})
 }
 return {primera,pasos,final:t.a??null,compatibles:t.candidatas.length}
}
export function simular41(x){
 if(!x.every(([a,b,c],i)=>a<b&&(!i||a>=x[i-1][0])&&x.slice(0,i).every(([,fin,h])=>h!==c||fin<=a)))return null
 return Math.max(...x.map(([s])=>x.filter(([a,b])=>a<=s&&s<b).length))
}
export function autonomia41(){
 const r=autocalibrar41(leer('calibracion41'),simular41)
 return ['Repetición de laboratorio · 12 ejemplos reales y un simulador independiente.',
  'Primera hipótesis · '+explicar41(r.primera),
  ...r.pasos.map(v=>'Diseñé esta prueba tras explorar '+v.intentos+' sondas.\n'+j(v.x)+'\nPredicción '+v.anterior+' · medición '+v.y+' · '+(v.refutada?'hipótesis refutada':'hipótesis compatible')),
  r.final?'Propuesta actual · '+explicar41(r.final):'Me abstengo.',
  'Quedan '+r.compatibles+' programas compatibles. La calibración todavía requiere un examen independiente.'].join('\n')
}
