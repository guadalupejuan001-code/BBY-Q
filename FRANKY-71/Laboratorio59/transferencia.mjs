// node Laboratorio59/transferencia.mjs [cantidad=7] [semilla=59] [entrada]
// Cada bloque de siete casos recorre las siete familias en orden aleatorio.
// El generador calcula las salidas por su cuenta. Solo habla con --chat.
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'

const familias=['constante','lineal','cuadrática','cúbica','valor absoluto','proporcionalidad inversa','exponencial']
const sha=datos=>createHash('sha256').update(datos).digest('hex')
function generar(cantidad,semilla){
 let estado=parseInt(sha(String(semilla)).slice(0,8),16)
 function elegir(n){
  estado=(Math.imul(1664525,estado)+1013904223)>>>0
  return Math.floor(estado*n/4294967296)
 }
 const signo=()=>elegir(2)?1:-1
 const factor=n=>signo()*(1+elegir(n))
 function mezclar(valores){
  const a=[...valores]
  for(let i=a.length-1;i>0;i--){
   const j=elegir(i+1),v=a[j]
   a[j]=a[i];a[i]=v
  }
  return a
 }
 const nombres=new Set()
 function nombre(){
  let s
  do{s=Array.from({length:5},()=>'bdgklmnprtvz'[elegir(12)]+'aeiou'[elegir(5)]).join('')}while(nombres.has(s))
  nombres.add(s)
  return s
 }
 const rango=(n,inicio=0)=>Array.from({length:n},(_,i)=>inicio+i)
 let orden=[]
 return Array.from({length:cantidad},(_,i)=>{
  if(!orden.length)orden=mezclar(familias)
  const familia=orden.pop(),grado=familias.indexOf(familia)
  let f,xs,parametros
  if(grado<=3){
   const coeficientes=rango(grado).map(()=>elegir(25)-12).concat(factor(9))
   parametros={coeficientesDesdeConstante:coeficientes}
   f=x=>coeficientes.reduce((y,c,k)=>y+c*x**k,0)
   xs=mezclar(rango(57,-28))
  }else if(familia==='valor absoluto'){
   const h=elegir(31)-15,a=factor(18),b=elegir(61)-30
   parametros={a,h,b}
   f=x=>a*Math.abs(x-h)+b
   // Dos puntos de cada rama y el vértice identifican también una V desplazada.
   const ajuste=mezclar([-1,1].flatMap(s=>mezclar(rango(12,1)).slice(0,2).map(t=>h+s*t)).concat(h))
   xs=ajuste.concat(mezclar(rango(31,h-15).filter(x=>!ajuste.includes(x))))
  }else if(familia==='proporcionalidad inversa'){
   const k=factor(300)*2520
   parametros={k}
   f=x=>k/x
   xs=mezclar(rango(10,1).flatMap(x=>[x,-x]))
  }else{
   const a=factor(3),base=2+elegir(3),sentido=signo(),h=elegir(25)-12
   parametros={a,base,sentido,h}
   f=x=>a*base**(sentido*(x-h))
   xs=mezclar(rango(10).map(t=>h+sentido*t))
  }
  const pares=xs.slice(0,10).map(x=>[x,f(x)])
  const [control1,control2,transferencia,retencion,contraste]=pares.slice(5)
  // Experimento aparte. En la rama derecha una V parece una recta.
  const h=elegir(21)-10,a=factor(12),b=elegir(61)-30,d=1+elegir(10)
  const trampa={nombre:nombre(),ajuste:mezclar([1,2,4,7,9]).map(t=>[h+t,b+a*t]),
    x:h-d,recta:b-a*d,real:b+a*d}
  return {id:i+1,familia,nombre:nombre(),parametros,ajuste:pares.slice(0,5),
   control1,control2,transferencia,retencion,contraste,trampa}
 })
}

// Se conserva cada console.log completo, incluidas las respuestas multilínea.
// El proceso solo recibe el siguiente turno después de leer el anterior.
const separador='data:text/javascript,'+encodeURIComponent(
 "const log=console.log.bind(console); console.log=(...xs)=>log(JSON.stringify(xs.join(' ')))")
async function sesion(entrada,home,registro,dialogo){
 const env={HOME:home,XDG_DATA_HOME:join(home,'datos'),PATH:process.env.PATH,
  OPENCODE_DB:'',LANG:'C.UTF-8',REVERSE_DISTRO:'local'}
 const p=spawn(process.execPath,['--import',separador,entrada,'--chat'],{cwd:home,env,timeout:60000})
 const lineas=createInterface({input:p.stdout,crlfDelay:Infinity})[Symbol.asyncIterator]()
 let err=''
 p.on('error',e=>{err+=e.message})
 p.stdin.on('error',e=>{err+=e.message})
 p.stderr.setEncoding('utf8').on('data',s=>{err=(err+s).slice(-600)})
 const fin=new Promise(ok=>p.once('close',(code,signal)=>ok({code,signal})))
 async function leer(){
  const r=await lineas.next()
  if(r.done)throw Error('El chat terminó antes de responder. '+err)
  return JSON.parse(r.value)
 }
 const turnos=[]
 registro.push(turnos)
 try{
  let inicio=await leer()
  while(!inicio.includes('¿Qué me cuentas?'))inicio=await leer()
  await dialogo(async pregunta=>{
   p.stdin.write(pregunta+'\n')
   const respuesta=await leer()
   turnos.push({pregunta,respuesta})
   return respuesta
  })
  p.stdin.end('/salir\n')
  if(!(await leer()).includes('Cerré FRANKY')||!(await lineas.next()).done)throw Error('Cierre de chat inesperado.')
  const {code,signal}=await fin
  if(code!==0)throw Error('Chat interrumpido ('+(signal??code)+'). '+err)
 }finally{
  if(p.exitCode===null&&p.signalCode===null)p.kill()
  await fin
 }
}

const ensenar=(nombre,pares)=>'Aprende la regla '+nombre+': '+pares.map(p=>p.join('→')).join(', ')
const calcular=(nombre,x)=>'Calcula '+nombre+' con '+x
const comunicar=(x,y)=>'Para '+x+' da '+y
function predice(r,nombre,[x,y],controles){
 const prefijo=controles<2?'Predicción provisional':'Predicción'
 return r.startsWith(prefijo+' para '+nombre+' con '+x+' · '+y+'. ')&&
  r.includes('Controles nuevos acertados · '+controles+'.')
}
const suspendida=(r,n,x,y)=>r.includes('La regla '+n+' está suspendida.')&&r.includes(x+' → '+y+' contradijo')
const etapas=['hipotesisErronea','refutacion','rechazoDeHipotesis','ajuste','prediccion1',
 'control1','repeticion','guardadoPrematuroRechazado','prediccion2','control2','transferencia',
 'guardado','retencion','prediccionDeContraste','contradiccion','suspension',
 'suspensionTrasReinicio','borrado','borradoTrasReinicio','reaprendizaje']

async function evaluar(entrada,c,conMuestra){
 const {id,familia,nombre,ajuste,control1,control2,transferencia,retencion,contraste,trampa:t}=c
 const registro=[],pruebas={}
 const resultado={id,familia,nombre,pruebas,pasa:false}
 const home=await mkdtemp(join(tmpdir(),'franky-transferencia-'))
 const abrir=dialogo=>sesion(entrada,home,registro,dialogo)
 function comprobar(etapa,correcto){
  pruebas[etapa]=correcto
  if(!correcto)throw Error('Falló la comprobación de '+etapa+'.')
 }
 try{
  await abrir(async decir=>{
   await decir(ensenar(t.nombre,t.ajuste))
   const candidata=await decir(calcular(t.nombre,t.x))
   comprobar('hipotesisErronea',t.recta!==t.real&&predice(candidata,t.nombre,[t.x,t.recta],0))
   const fallo=await decir(comunicar(t.x,t.real))
   comprobar('refutacion',fallo.includes('esperaba '+t.recta+' y me indicas '+t.real+'. Suspendí la regla '+t.nombre))
   comprobar('rechazoDeHipotesis',suspendida(await decir(calcular(t.nombre,t.x-1)),t.nombre,t.x,t.real)&&
    (await decir('/guardar59')).includes('necesita dos controles')&&(await decir('/olvidar59 '+t.nombre)).includes('Retiré'))
   comprobar('ajuste',(await decir(ensenar(nombre,ajuste))).includes('Para '+nombre+' propongo '))
   comprobar('prediccion1',predice(await decir(calcular(nombre,control1[0])),nombre,control1,0))
   comprobar('control1',(await decir(comunicar(...control1))).includes('Falta un segundo control.'))
   comprobar('repeticion',(await decir(comunicar(...control1))).includes('No cuenta como evidencia nueva.'))
   comprobar('guardadoPrematuroRechazado',(await decir('/guardar59')).includes('necesita dos controles'))
   comprobar('prediccion2',predice(await decir(calcular(nombre,control2[0])),nombre,control2,1))
   comprobar('control2',(await decir(comunicar(...control2))).includes('Van 2 controles nuevos acertados.'))
   comprobar('transferencia',predice(await decir(calcular(nombre,transferencia[0])),nombre,transferencia,2))
   comprobar('guardado',/\b1 (?:regla comprobada|reglas comprobadas)\b/u.test(await decir('/guardar59')))
  })
  const [x,y]=contraste,dato=y+(y>0?-1:1)
  await abrir(async decir=>{
   comprobar('retencion',predice(await decir(calcular(nombre,retencion[0])),nombre,retencion,2))
   comprobar('prediccionDeContraste',predice(await decir(calcular(nombre,x)),nombre,contraste,2))
   const respuesta=await decir(comunicar(x,dato))
   comprobar('contradiccion',respuesta.includes('esperaba '+y+' y me indicas '+dato+'. Suspendí la regla '+nombre+' también en el perfil'))
   comprobar('suspension',suspendida(await decir(calcular(nombre,transferencia[0])),nombre,x,dato))
  })
  await abrir(async decir=>{
   comprobar('suspensionTrasReinicio',suspendida(await decir(calcular(nombre,retencion[0])),nombre,x,dato))
   comprobar('borrado',(await decir('/olvidar59 '+nombre)).includes('Retiré ese aprendizaje'))
  })
  await abrir(async decir=>{
   comprobar('borradoTrasReinicio',(await decir('/olvidar59 '+nombre)).includes('No localicé ese aprendizaje'))
   comprobar('reaprendizaje',(await decir(ensenar(nombre,ajuste))).includes('Para '+nombre+' propongo ')&&
    predice(await decir(calcular(nombre,transferencia[0])),nombre,transferencia,0))
  })
  resultado.pasa=etapas.every(k=>pruebas[k]===true)
 }catch(e){
  resultado.error={id,familia,mensaje:e.message,sesion:registro.length,ultimoTurno:registro.at(-1)?.at(-1)}
 }finally{await rm(home,{recursive:true,force:true})}
 if(conMuestra||!resultado.pasa)resultado.muestra={caso:c,sesiones:registro}
 return resultado
}

async function campana(){
 const {values:v,positionals:p}=parseArgs({allowPositionals:true,options:{
  cantidad:{type:'string',short:'n'},semilla:{type:'string',short:'s'},entrada:{type:'string'}}})
 const cantidad=Number(v.cantidad??p[0]??7),s=v.semilla??p[1]??'59'
 if(!Number.isSafeInteger(cantidad)||cantidad<1||!s||p.length>3)
  throw Error('Uso: node Laboratorio59/transferencia.mjs [cantidad positiva] [semilla] [entrada]')
 const semilla=String(Number(s))===s&&Number.isSafeInteger(Number(s))?Number(s):s
 const entrada=resolve(v.entrada??p[2]??fileURLToPath(new URL('../codigo37/app/reverse.mjs',import.meta.url)))
 const sha256Entrada=sha(await readFile(entrada))
 const casos=generar(cantidad,semilla),resultados=[]
 let cursor=0
 async function trabajador(){
  while(cursor<casos.length){
   const i=cursor++
   resultados[i]=await evaluar(entrada,casos[i],i<familias.length)
  }
 }
 await Promise.all([trabajador(),trabajador(),trabajador()])
 const errores=[],muestras=[]
 for(const r of resultados){
  if(r.error){errores.push(r.error);delete r.error}
  if(r.muestra){muestras.push(r.muestra);delete r.muestra}
 }
 if(sha(await readFile(entrada))!==sha256Entrada)errores.push({mensaje:'El archivo de entrada cambió durante la prueba.'})
 const contar=rs=>({aciertos:rs.filter(r=>r.pasa).length,total:rs.length})
 const grupos=Object.fromEntries(familias.map(f=>[f,contar(resultados.filter(r=>r.familia===f))]))
 const metricas=Object.fromEntries(etapas.map(k=>[k,{aciertos:resultados.filter(r=>r.pruebas[k]).length,
  evaluados:resultados.filter(r=>k in r.pruebas).length,total:cantidad}]))
 const resumen={...contar(resultados),grupos,fallos:resultados.filter(r=>!r.pasa).map(r=>r.id)}
 return {node:process.version,cantidad,semilla,sha256Entrada,sha256Casos:sha(JSON.stringify(casos)),
  resumen,metricas,resultados,muestras,errores}
}
try{
 const informe=await campana()
 console.log(JSON.stringify(informe,null,2))
 if(informe.errores.length||informe.resumen.fallos.length)process.exitCode=1
}catch(e){
 console.log(JSON.stringify({errores:[{mensaje:e.message}]},null,2))
 process.exitCode=2
}
