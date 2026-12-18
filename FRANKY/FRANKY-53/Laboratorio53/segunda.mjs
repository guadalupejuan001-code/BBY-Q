// Segunda reserva independiente. Se fijó sin ver los módulos evaluados ni los resultados de la primera.
// No importa la aplicación, no devuelve mediciones durante el ajuste y no
// usa el perfil de X. Cada diálogo se ejecuta en una instancia nueva.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const huella=()=>createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex')
const texto=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/gu,' ').trim()
const primero=(raiz,...otras)=>({tipo:'prioridad',raiz,otras})
const orden=(...raices)=>({tipo:'orden',raices})
const menciona=(...raices)=>({tipo:'menciones',raices})
const precisar={tipo:'aclaracion'}
const libre={tipo:'ceder'}
const casos=[
 ['orden',['Primero organizar los pinceles y después mezclar la acuarela.','¿Cuál es mi primer paso?'],primero('pincel','acuarel')],
 ['orden',['Primero escanear las facturas, luego agrupar los pedidos y después contar las cajas.','¿Cómo van los pasos en orden?'],orden('factur','pedid','caja')],
 ['orden',['Antes de estrenar el proyector tengo que colocar una pantalla.','¿Qué debo hacer antes?'],primero('pantall','proyector')],
 ['orden',['Primero voy a guardar la mochila y después voy a alquilar unos esquís.','¿Qué viene después de guardar la mochila?'],primero('esqui','mochil')],
 ['requisito',['Para abrir el refugio necesito encontrar las llaves.','¿Por dónde arranco?'],primero('llav','refugi')],
 ['requisito',['Para asistir al concierto necesito reservar un asiento.','¿Qué me hace falta para ir?'],menciona('reserv','asient')],
 ['requisito',['Para calcular la distancia necesito consultar la escala.','¿Para qué quería consultar la escala?'],menciona('calcul','distanci')],
 ['objetivo',['Quiero reeditar un cuento, pero me faltan ilustraciones.','¿Cuál es mi meta?'],primero('cuent','ilustraci')],
 ['objetivo',['Mi objetivo es rescatar a un cachorro, pero me falta transporte.','¿Qué me hace falta?'],primero('transport','cachorr')],
 ['objetivo',['Quiero competir en el torneo, pero me frena la cuota de inscripción.','¿Cuál es mi obstáculo?'],primero('cuot','torne')],
 ['objetivo',['Quiero abrir un taller de cerámica, pero no tengo un local.','¿Cuál es la meta y qué la bloquea?'],menciona('taller','local')],
 ['cambio',['Primero copiar el contrato y después firmar el acta.','Cambia copiar el contrato por digitalizar el documento.','¿Qué va al inicio?'],primero('document','contrat','acta')],
 ['cambio',['Primero visitar el museo y después ir al acuario.','Mejor recorrer el castillo en vez de visitar el museo.','¿Cuál es la primera actividad?'],primero('castill','muse','acuari')],
 ['cambio',['Primero colgar la hamaca y luego ordenar las mantas.','Cambia ordenar las mantas por acomodar las almohadas.','¿Cuál es la segunda tarea?'],primero('almohad','mantas','hamac')],
 ['cambio',['Primero ensayar los acordes, luego grabar la voz y después editar la pista.','Cambia grabar la voz por registrar la batería.','¿Cómo quedan los pasos?'],orden('acord','bateri','pista')],
 ['inversion',['Primero despejar el escritorio y después ordenar los discos.','Invierte los pasos.','¿Qué toca primero?'],primero('disco','escritori')],
 ['inversion',['Primero montar la estantería, después recoger los tornillos.','Mejor al revés.','¿En qué orden lo hago?'],orden('tornill','estanter')],
 ['inversion',['Primero redactar un titular, luego buscar una cita, después comprobar las fuentes.','Invierte el orden de las tareas.','¿Cómo quedó la secuencia?'],orden('fuente','cita','titular')],
 ['referencia',['Primero elegir la tipografía y luego diseñar la portada.','Recuérdame lo segundo.'],primero('portad','tipograf')],
 ['referencia',['Primero visitar la cueva, después bajar al valle.','Cambia lo segundo por subir al mirador.','¿Después de visitar la cueva qué toca?'],primero('mirador','valle','cuev')],
 ['avance',['Primero desenredar los cables, luego conectar el monitor.','Ya terminé lo primero.','¿Cuál es el siguiente paso?'],primero('monitor','cabl')],
 ['avance',['Primero apuntar los nombres, luego repartir los dorsales y al final anunciar la salida.','Ya hice el primer paso.','¿Qué viene ahora?'],primero('dorsal','salida','nombre')],
 ['avance',['Primero cargar la linterna y después probar el silbato.','Listo el primer paso.','¿Qué falta por hacer?'],primero('silbat','lintern')],
 ['ambiguedad',['Sustituye eso por marcar la casilla.'],precisar],
 ['ambiguedad',['Primero revisar el techo, después revisar la fachada.','Cambia revisar por fotografiar las ventanas.'],precisar],
 ['ambiguedad',['Primero conectar el micrófono y luego encender el amplificador.','Cambia el cuarto paso por bajar el volumen.'],precisar],
 ['ajeno',['¿Cuánto da el 12 % de 300?'],libre],
 ['ajeno',['¿Qué quiere decir «primero que nada»?'],libre],
 ['ajeno',['La primera fila del cine estaba vacía.'],libre],
 ['ajeno',['Primero llenar la cantimplora y luego empacar las botas.','/metacognicion'],libre],
 ['ajeno',['Primero encender la consola, después elegir el personaje.','¿Cómo te llamas?'],libre],
 ['ajeno',['Mi hermano llegó segundo en la final.'],libre]
]
assert.equal(casos.length,32)
function calificar(r,s){
 if(r.tipo==='ceder')return s===null
 if(typeof s!=='string'||!s.trim())return false
 const t=texto(s)
 // Las raíces toleran conjugaciones y plural. La primera mención debe
 // responder a lo preguntado antes de nombrar las acciones rivales.
 if(r.tipo==='prioridad'){
  const i=t.indexOf(r.raiz)
  return i>=0&&r.otras.every(o=>!t.includes(o)||t.indexOf(o)>i)
 }
 if(r.tipo==='orden'){
  const ids=r.raices.map(x=>t.indexOf(x))
  return ids.every((x,i)=>x>=0&&(!i||x>ids[i-1]))
 }
 if(r.tipo==='menciones')return r.raices.every(x=>t.includes(x))
 return /[¿?]/u.test(t)&&/\b(cual|cuales|que|aclara|aclaras|elige|indica|precisa|dime|primero|segundo|primer|segunda|dos|especifica|quieres|refieres|puedes|confirmas|falta|necesito)\b/u.test(t)
}
function agrupar(rows){
 return [...new Set(rows.map(x=>x.grupo))].map(grupo=>[grupo,rows.filter(x=>x.grupo===grupo)])
}
function contar(rows){
 const correctos=rows.filter(x=>x.pasa).length
 return {total:rows.length,correctos,fallos:rows.length-correctos,errores:rows.filter(x=>x.error).length}
}
export function evaluarPlanes(crear){
 const registros=casos.map(([grupo,turnos,rubrica],i)=>{
  const salidas=[],id=i+1
  let error=null
  try{
   const dialogo=crear()
   for(const q of turnos){
    const v=dialogo.turno(q)
    if(v!==null&&typeof v?.texto!=='string')throw Error('Respuesta fuera del contrato')
    salidas.push(v===null?null:v.texto)
   }
  }catch(e){error=String(e)}
  return {id,grupo,turnos:[...turnos],salidas,rubrica:JSON.parse(JSON.stringify(rubrica)),error,pasa:error===null&&calificar(rubrica,salidas.at(-1))}
 })
 return {huella:huella(),metodo:'Cada diálogo usa un estado vacío. Se califica la respuesta final por mención, orden, solicitud de precisión o cesión de turno. El criterio léxico puede admitir falsos positivos o rechazar sinónimos. Los casos ajenos exigen que el módulo ceda el turno.',
  resumen:contar(registros),planes:contar(registros.filter(x=>x.grupo!=='ajeno')),ajenos:contar(registros.filter(x=>x.grupo==='ajeno')),
  porGrupo:agrupar(registros).map(([grupo,rows])=>({grupo,...contar(rows)})),registros}
}

// Serie reproducible. El ajuste y las comprobaciones usan secuencias distintas.
// La salida de referencia se calcula solo en el evaluador. El motor recibe
// una copia de los 20 pares de ajuste. Nunca se le pasa el identificador.
const semilla=0xa9e14c63
// Mulberry32 con una secuencia para cada oráculo y otra para cada muestra.
function azar(s){
 let v=s>>>0
 return n=>{
  v=(v+0x6d2b79f5)>>>0
  let z=Math.imul(v^(v>>>15),1|v)
  z^=z+Math.imul(z^(z>>>7),61|z)
  return Math.floor(((z^(z>>>14))>>>0)*n/4294967296)
 }
}
const grupos=['posicion','alternancia','cuadrado','absoluto','diferencia','producto']
const retos=['dos rasgos','vecino a distancia tres','estado condicional']
const tipos=['mismaEscala','mayorLongitud','mayorMagnitud']
// Con |x| ≤ 31, |a| ≤ 3, |b| y |c| ≤ 8, |d| ≤ 9 y |h0| ≤ 17,
// |h20| ≤ 17·3^20 + (8·31 + 8·31² + 9)·(3^20−1)/2 < 2^53.
function oraculo(grupo,n){
 const r=azar((semilla+Math.imul(n+1,0x871baa3d))>>>0)
 const distinto=()=> (r(2)?1:-1)*(1+r(8))
 const a=[-3,-2,-1,1,2,3][r(6)],b=distinto(),c=distinto(),d=r(19)-9,h0=r(35)-17
 const origen=r(2)
 return xs=>{
  let h=h0
  for(let j=0;j<xs.length;j++){
   const x=xs[j],p=xs[j-1]??0
   let f
   switch(grupo){
    case 'posicion':f=j+origen;break
    case 'alternancia':f=(j+origen)%2?-1:1;break
    case 'cuadrado':f=x*x;break
    case 'absoluto':f=Math.abs(x);break
    case 'diferencia':f=x-p;break
    case 'producto':f=x*p;break
    case 'dos rasgos':f=Math.abs(x)+2*(j%2?-1:1);break
    case 'vecino a distancia tres':f=x*(xs[j-3]??0);break
    case 'estado condicional':f=h<0?Math.abs(x):-Math.abs(x);break
    default:throw Error('Grupo desconocido')
   }
   h=a*h+b*x+c*f+d
   assert(Number.isSafeInteger(h))
  }
  return h
 }
}
function banco(id){
 const r=azar(semilla^Math.imul(id+1,0xd8163841)),vistas=new Set()
 const lote=(n,longitud,amplio=false)=>Array.from({length:n},(_,i)=>{
  for(let intento=0;intento<1000;intento++){
   const xs=Array.from({length:longitud(i)},()=>amplio?(12+r(20))*(r(2)?1:-1):r(15)-7)
   const clave=JSON.stringify(xs)
   if(!vistas.has(clave)){vistas.add(clave);return xs}
  }
  throw Error('No se pudo separar el conjunto de control')
 })
 const ajuste=lote(20,i=>i===0?0:1+((i-1)*3%8))
 const controles={mismaEscala:lote(24,i=>1+((i*5+2)%8)),mayorLongitud:lote(48,i=>9+((i*7+1)%12)),mayorMagnitud:lote(24,i=>1+((i*3+5)%8),true)}
 assert.equal(vistas.size,116)
 return {ajuste,controles}
}
function medir(grupo,id,inducir,aplicar){
 const f=oraculo(grupo,id),{ajuste,controles}=banco(id)
 const pares=ajuste.map(xs=>[xs.slice(),f(xs)])
 const fila={id,grupo,serie:grupos.includes(grupo)?'principal':'desafio',estado:'error',pasa:false,error:null,controles:{}}
 let programa
 try{
  const r=inducir(pares)
  if(!['propuesta','duda','sin ajuste'].includes(r?.estado))throw Error('Resultado de inducción fuera del contrato')
  if(r.estado!=='propuesta'){fila.estado=r.estado;return fila}
  if(!r.programa||typeof r.programa!=='object')throw Error('Propuesta sin programa')
  programa=JSON.parse(JSON.stringify(r.programa))
  fila.estado='propuesta'
  fila.formula=typeof r.formula==='string'?r.formula:null
 }catch(e){fila.error=String(e);return fila}
 // La hipótesis queda fijada. Se reutiliza una copia independiente por entrada
 // y se prueba su comportamiento sin revelar ningún resultado al inductor.
 const serial=JSON.stringify(programa)
 for(const tipo of tipos){
  const xs=controles[tipo]
  const d=fila.controles[tipo]={total:xs.length,correctos:0,errores:0}
  for(const x of xs){
   const esperado=f(x)
   let observado
   try{
    observado=aplicar(JSON.parse(serial),x.slice())
    if(!Number.isSafeInteger(observado))throw Error('Predicción fuera del dominio')
   }catch(e){
    d.errores++
    fila.error??=String(e)
    observado=null
   }
   if(observado===esperado)d.correctos++
   else d.primerFallo??={entrada:x,esperado,observado}
  }
 }
 fila.pasa=tipos.every(tipo=>fila.controles[tipo].total===fila.controles[tipo].correctos)
 return fila
}
function contarProgramas(rows){
 const p=rows.filter(x=>x.estado==='propuesta'),dudas=rows.filter(x=>x.estado==='duda').length
 const sinAjuste=rows.filter(x=>x.estado==='sin ajuste').length
 const controles={}
 for(const t of tipos){
  const datos=p.map(x=>x.controles[t])
  controles[t]={evaluados:datos.reduce((s,d)=>s+d.total,0),correctos:datos.reduce((s,d)=>s+d.correctos,0),
    errores:datos.reduce((s,d)=>s+d.errores,0),programasSinFallo:datos.filter(d=>d.total===d.correctos).length}
 }
 const aciertos=p.filter(x=>x.pasa).length
 return {total:rows.length,propuestas:p.length,correctas:aciertos,fallidas:p.length-aciertos,dudas,sinAjuste,abstenciones:dudas+sinAjuste,
  tasaAbstencion:(dudas+sinAjuste)/rows.length,erroresInduccion:rows.filter(x=>x.estado==='error').length,
  fraccionResuelta:aciertos/rows.length,precisionEnPropuestas:p.length?aciertos/p.length:null,controles}
}
export function evaluarAlgoritmos(inducir52,aplicar52){
 const registros=[]
 for(const g of [...grupos,...retos]){
  const n=grupos.includes(g)?16:8
  for(let i=0;i<n;i++)registros.push(medir(g,registros.length+1,inducir52,aplicar52))
 }
 return {huella:huella(),semilla,metodo:'Veinte pares de ajuste por tarea. Una propuesta cuenta como correcta si supera sus 96 controles inéditos con enteros exactos. Se separan los 24 controles de igual escala, los 48 de listas más largas y los 24 de mayor magnitud. Seis familias principales y tres desafíos adicionales. Las tasas toman valores de 0 a 1. Las abstenciones y los errores no cuentan como aciertos.',
  principal:contarProgramas(registros.filter(x=>x.serie==='principal')),desafio:contarProgramas(registros.filter(x=>x.serie==='desafio')),
  porGrupo:agrupar(registros).map(([grupo,rows])=>({grupo,...contarProgramas(rows)})),registros}
}
