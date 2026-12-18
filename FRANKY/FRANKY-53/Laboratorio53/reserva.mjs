// Examen independiente, fijado antes de abrir los módulos evaluados.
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
 ['orden',['Primero preparar la arcilla, después encender el horno.','¿Por dónde empiezo?'],primero('arcill','horn')],
 ['orden',['Primero escoger el tejido, luego cortar el patrón y después coser la manga.','¿En qué orden van los pasos?'],orden('tejid','patron','manga')],
 ['orden',['Antes de sembrar los rábanos tengo que retirar las piedras.','¿Qué tengo que hacer primero?'],primero('piedr','raban')],
 ['orden',['Primero voy a lijar la tabla y después le voy a dar barniz.','¿Qué va después de lijar?'],primero('barniz','lijar')],
 ['requisito',['Para cruzar el río necesito reparar la balsa.','¿Cuál es el primer paso?'],primero('bals','cruzar')],
 ['requisito',['Para montar la exposición necesito imprimir los retratos.','¿Qué necesito para montarla?'],menciona('imprim','retrat')],
 ['requisito',['Para analizar las muestras necesito calibrar la balanza.','¿Para qué quiero calibrarla?'],menciona('analiz','muestr')],
 ['objetivo',['Quiero correr un maratón, pero me falta resistencia.','¿Cuál es mi objetivo?'],primero('maraton','resistenci')],
 ['objetivo',['Mi meta es construir un kayak, pero no tengo madera.','¿Qué me falta?'],primero('mader','kayak')],
 ['objetivo',['Quiero enviar el paquete, pero me detiene el precio del envío.','¿Qué me impide avanzar?'],primero('preci','paquet')],
 ['objetivo',['Quiero observar el eclipse, pero me faltan lentes.','¿Qué quiero lograr y qué me falta?'],menciona('eclips','lent')],
 ['cambio',['Primero buscar la brújula y después dibujar la ruta.','Cambia buscar la brújula por consultar las estrellas.','¿Qué hago primero?'],primero('estrell','brujul','ruta')],
 ['cambio',['Primero comprar harina, después lavar el molde.','Mejor comprar avena en vez de comprar harina.','¿Con qué empiezo?'],primero('avena','harin','mold')],
 ['cambio',['Primero separar las semillas, luego regar el jardín.','Cambia regar el jardín por cubrir el suelo.','¿Qué va en segundo lugar?'],primero('suel','regar','semill')],
 ['cambio',['Primero hervir agua, luego preparar el té y después servir la cena.','Cambia preparar el té por moler café.','Recuérdame el orden.'],orden('herv','cafe','cen')],
 ['inversion',['Primero mover la mesa, después barrer el piso.','Invierte el orden.','¿Qué va primero?'],primero('barr','mes')],
 ['inversion',['Primero dibujar el faro y luego pintar el muelle.','Al revés, por favor.','¿Cómo quedó el orden?'],orden('muell','faro')],
 ['inversion',['Primero medir la altura, después anotar la fecha, luego tomar una foto.','Invierte el orden.','¿Cuál es el nuevo orden?'],orden('foto','fech','altur')],
 ['referencia',['Primero instalar las ruedas, después tensar la cadena.','¿Qué era lo segundo?'],primero('caden','rued')],
 ['referencia',['Primero leer el manual, después revisar el motor.','Cambia lo segundo por ajustar el freno.','¿Qué hago después de leer?'],primero('fren','motor','manual')],
 ['avance',['Primero afilar el lápiz, luego trazar el mapa.','Ya hice lo primero.','¿Qué sigue?'],primero('map','lapiz')],
 ['avance',['Primero pelar la fruta, después preparar el jarabe y al final llenar los frascos.','Ya hice el primer paso.','¿Qué me toca ahora?'],primero('jarab','frasc','frut')],
 ['avance',['Primero ajustar la vela y después revisar el ancla.','Ya hice lo primero.','¿Qué queda pendiente?'],primero('ancl','vel')],
 ['ambiguedad',['Cambia eso por sellar la grieta.'],precisar],
 ['ambiguedad',['Primero limpiar el filtro, después limpiar el tanque.','Cambia limpiar por medir el caudal.'],precisar],
 ['ambiguedad',['Primero montar el trípode y luego enfocar la cámara.','Cambia lo tercero por instalar el flash.'],precisar],
 ['ajeno',['¿Cuánto es 17 por 6?'],libre],
 ['ajeno',['¿Qué significa «antes de ayer»?'],libre],
 ['ajeno',['Me regalaron el segundo tomo de una novela.'],libre],
 ['ajeno',['Primero podar el rosal, después recoger las ramas.','/flujo'],libre],
 ['ajeno',['Primero preparar el cebo y luego lanzar la caña.','¿Quién te creó?'],libre],
 ['ajeno',['El primero de enero fue feriado.'],libre]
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
const semilla=0x5f31d782
function azar(s){
 let v=s>>>0
 return n=>{v^=v<<13;v^=v>>>17;v^=v<<5;return (v>>>0)%n}
}
const grupos=['posicion','alternancia','cuadrado','absoluto','diferencia','producto']
const retos=['dos rasgos','vecino a distancia dos','estado condicional']
const tipos=['mismaEscala','mayorLongitud','mayorMagnitud']
function oraculo(grupo,n){
 const r=azar((semilla+Math.imul(n+1,0x9e3779b1))>>>0)
 const distinto=()=> (r(2)?1:-1)*(1+r(7))
 const a=[-3,-2,-1,1,2,3][r(6)],b=distinto(),c=distinto(),d=r(17)-8,h0=r(27)-13
 const origen=r(2)
 return xs=>{
  let h=h0
  for(let j=0;j<xs.length;j++){
   const x=xs[j],p=xs[j-1]??0
   let f
   switch(grupo){
    case 'posicion':f=j+origen;break
    case 'alternancia':f=j%2?-1:1;break
    case 'cuadrado':f=x*x;break
    case 'absoluto':f=Math.abs(x);break
    case 'diferencia':f=x-p;break
    case 'producto':f=x*p;break
    case 'dos rasgos':f=x*x+3*j;break
    case 'vecino a distancia dos':f=x*(xs[j-2]??0);break
    case 'estado condicional':f=h<0?x:-x;break
    default:throw Error('Grupo desconocido')
   }
   h=a*h+b*x+c*f+d
   assert(Number.isSafeInteger(h))
  }
  return h
 }
}
function banco(id){
 const r=azar(semilla^Math.imul(id+1,0x2c1b3c6d)),vistas=new Set()
 const lote=(n,longitud,amplio=false)=>Array.from({length:n},(_,i)=>{
  for(let intento=0;intento<1000;intento++){
   const xs=Array.from({length:longitud(i)},()=>amplio?(11+r(20))*(r(2)?1:-1):r(13)-6)
   const clave=JSON.stringify(xs)
   if(!vistas.has(clave)){vistas.add(clave);return xs}
  }
  throw Error('No se pudo separar el conjunto de control')
 })
 const ajuste=lote(20,i=>i===0?0:1+((i-1)%8))
 const controles={mismaEscala:lote(24,i=>1+i%8),mayorLongitud:lote(48,i=>9+i%12),mayorMagnitud:lote(24,i=>1+i%8,true)}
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
