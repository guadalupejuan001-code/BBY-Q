// Vista efímera de las declaraciones personales. Misma ventana que relato72.
// En una pregunta sólo se mueve el foco. No se aprende de sus presupuestos.
import {recursosRelato72 as relato} from './relato72.mjs'
import {grupo} from './semlexico72.mjs'
import {tiposHilo73} from './hiloCharlaTipos73.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {afin} from './escenaCotidiano73.mjs'
import {segmentos,intencion,leerDetalle,reparar} from './hiloCharlaLengua73.mjs'

const sociales=grupo('saludo despedida agradece acuerdo rechazo escucha identidad broma tarea')
const sigue=grupo('y ademas tambien despues luego incluso entonces pero porque pues')
const llamado=grupo('dime explica explicame ayudame cuentame puedes podrias escribe dame hazme inventa recomiendame sugiere proponme')
const actos=grupo('opinion idea broma escucha saludo agradece')
const cita=s=>'«'+(s.length>155?s.slice(0,152).trimEnd()+'…':s)+'»'
const juntar=lista=>lista.length>1?lista.slice(0,-1).join(', ')+' y '+lista.at(-1):lista.join('')
const letras=s=>relato.leer(s).map(x=>x.raiz)
const coincide=(x,f)=>f.claves.has(x.raiz)||f.verbo&&afin(x.raiz==='gusto'?'gustar':x.v,f.verbo)||
 x.v&&f.xs.some(t=>t.v===x.v&&!t.persona)
const recorte=(s,xs)=>xs.length?s.slice(xs[0].i,xs.at(-1).j):''
const falta='No tengo ese dato en lo que me has contado aquí.'
const pedir='¿Qué parte quieres que corrija?'
const prueba=f=>!f.incierto&&!f.negativo
const distinto=(a,b)=>a&&b&&a.toLowerCase()!==b.toLowerCase()

function etiquetas(filas){
 const indice=new Map()
 for(const f of filas){
  let h=indice.get(f.id)
  if(!h){
   h={id:f.id,tema:f.tema,yo:f.yo,claves:new Set(letras(f.tema)),tipos:new Set(),datos:[],nombre:''}
   indice.set(f.id,h)
  }
  h.datos.push(f)
  for(const tipo of f.tipos)h.tipos.add(tipo)
  if(f.nombre){
   h.nombre=f.nombre
   for(const k of letras(f.nombre))h.claves.add(k)
  }
 }
 return [...indice.values()]
}

function buscar(hilos,q){
 // La relación de la consulta debe concordar con una evidencia del mismo hilo.
 // Una mención incidental pesa menos que el nombre o el núcleo del tema.
 const opciones=[]
 for(const h of hilos){
  if(q.yo&&!h.yo)continue
  const resto=q.terminos.filter(x=>!h.claves.has(x.raiz))
  const relevantes=resto.filter(x=>!h.tipos.has(x.raiz))
  // No usar el nombre del sujeto para otro objeto de la misma oración.
  if(q.ejes==='nombre'&&q.terminos.length&&relevantes.length===q.terminos.length)continue
  if(q.pronombre&&h.datos[0]?.ajeno)continue
  const apoyos=h.datos.filter(f=>relevantes.every(x=>coincide(x,f))&&(!q.fecha||f.xs.some(x=>x.k===q.fecha)))
  if(!apoyos.length)continue
  const peso=(q.terminos.length-resto.length)*3+(resto.length-relevantes.length)*2+Number(!!q.yo)
  opciones.push({h,peso,apoyos})
 }
 opciones.sort((a,b)=>b.peso-a.peso)
 return opciones.filter(o=>o.peso===opciones[0].peso)
}
function resumen(datos){
 if(!datos.length)return falta
 // Damos sitio a varios temas antes de completar con detalles recientes.
 const unicos=[...new Map(datos.map(f=>[f.s,f])).values()]
 const seleccion=new Set()
 for(const f of unicos.slice().reverse()){
  if(seleccion.size===4)break
  if([...seleccion].some(z=>z.id===f.id))continue
  const inicio=unicos.find(z=>z.id===f.id)
  seleccion.add(inicio)
 }
 for(const f of unicos.slice().reverse()){
  if(seleccion.size===4)break
  seleccion.add(f)
 }
 const partes=unicos.filter(f=>seleccion.has(f)).map(f=>cita(f.s))
 return 'Me dijiste '+juntar(partes)+'.'
}
function foco(hilos,e,actual){
 if(e.yo)return hilos.find(h=>h.yo)
 const ref=hilos.filter(h=>!h.yo&&e.xs.some(x=>h.claves.has(x.raiz)))
 if(ref.length){
  const ordenar=h=>Number(h.claves.has(e.nucleo))*5+Number(h.id===actual?.id)+
   relato.tema(e.xs,h.datos.flatMap(f=>f.xs))
  const h=ref.sort((a,b)=>ordenar(b)-ordenar(a))[0]
  if(e.nombre&&e.explicito&&(distinto(e.nombre,h.nombre)||!h.claves.has(e.nucleo)))return null
  return h
 }
 if(!actual||actual.yo)return null
 if(e.continua)return actual
 if(!e.explicito&&(!e.tema||sigue.has(e.xs[0]?.k)||!e.verbo&&e.xs.length<4))return actual
 return null
}

export function crearHiloCharla73(){
 let filas=[],orden=[],i=0,id=0,previa='',corte=false
 function reset(){filas=[];orden=[];i=0;id=0;previa='';corte=false}
 function activar(k){
  orden=orden.filter(v=>v!==k&&filas.some(f=>f.id===v))
  if(k)orden.push(k)
  corte=false
 }
 function actual(){
  return corte?null:etiquetas(filas).find(h=>h.id===orden.at(-1))
 }
 function turno(texto,tipoActo='otro'){
  const antes=actual(),anterior=antes?.tema??''
  let respuesta='',retoma=false,guardado=false,cambio=false
  const estado=()=>{
   const h=actual(),recuerdos=h?.datos.map(f=>f.s)??[]
   return {tema:h?.tema??'',detalle:recuerdos.at(-1)??'',anterior,recuerdos,respuesta,
    protagonista:h?.nombre??'',cambio:cambio||!!antes&&!!h&&h.id!==antes.id,retoma}
  }
  if(typeof texto!=='string'||!texto||texto.length>1200||texto.trimStart().startsWith('/')||
    reservado24(texto)||sinRegistro45(texto)||[...texto].some(c=>c.codePointAt(0)<32))return estado()
  const s=texto.normalize('NFC')
  function guardar(e,xs,h){
   if(!guardado){i++;guardado=true}
   const registro={...e,tipos:e.tipos??tiposHilo73(e),tema:h?.tema||e.tema,yo:h?.yo??e.yo,
    s:recorte(s,xs),i,id:h?.id??++id}
   filas.push(registro)
   filas=filas.filter(f=>f.i>i-12).slice(-24)
   activar(registro.id)
  }
  function consultar(q,p,hilos,activo){
   const hereda=previa&&p.xs[0]?.k==='y'&&!q.ejes&&!q.solicita&&!q.retoma
   if(hereda){
    q.ejes=previa.eje
    if(previa.predicado&&!q.terminos.some(x=>x.v))q.terminos.push(previa.predicado)
   }
   previa=''
   if(!q.retoma&&!q.solicita&&!hereda&&!q.abierta){
    if(q.llamada||actos.has(tipoActo)&&!q.nominal||!q.ejes&&!q.quien&&!q.persona)return ''
    if(!q.pronombre&&!q.nominal&&!activo)return ''
   }
   const general=!q.terminos.length&&!q.yo&&!q.fecha
   if(general&&q.completa&&!q.ejes&&!q.retoma)return resumen(filas)
   const objetivo=orden.at(q.previa&&!corte&&orden.length>1?-2:-1)
   const disponibles=general?hilos.filter(h=>h.id===objetivo):hilos
   let opciones=buscar(disponibles,q)
   if(q.previa&&q.antesDe&&!general&&opciones.length===1){
    const previo=orden[orden.indexOf(opciones[0].h.id)-1]
    opciones=hilos.filter(h=>h.id===previo).map(h=>({h,apoyos:h.datos}))
   }
   if(!opciones.length){
    // Una solicitud escolar sin referente personal queda disponible para los
    // demás motores incluso si incluye palabras como «nombre» o «resumen».
    if(tipoActo==='tarea'&&!general&&!q.pronombre&&!q.retoma&&!hereda)return ''
    return q.solicita||q.retoma||q.nominal||hereda||q.pronombre&&(q.quien||q.ejes)?falta:''
   }
   if(opciones.length>1&&(q.persona||q.solicita&&opciones.every(o=>!o.peso))&&!q.ejes)return resumen(opciones.flatMap(o=>o.apoyos).filter(prueba))
   if(opciones.length>1){
    if(q.ejes)previa={eje:q.ejes}
    const nombres=opciones.map(o=>o.h.nombre||o.h.tema)
    return '¿A cuál te refieres? Tengo presentes '+juntar(nombres.slice(0,3))+'.'
   }
   const {h,apoyos}=opciones[0]
   const datos=q.ejes?apoyos.filter(f=>f.campos[q.ejes]&&prueba(f)):apoyos
   if(!datos.length)return falta
   if(!q.solicita&&!q.retoma&&!hereda&&!q.ejes&&!q.quien&&!q.terminos.length)return ''
   activar(h.id)
   retoma=q.retoma||!!activo&&activo.id!==h.id
   previa=q.ejes?{eje:q.ejes,predicado:q.terminos.find(x=>x.v&&!h.claves.has(x.raiz))}:null
   if(q.ejes==='nombre')return (h.yo?'Te llamas ':'Se llama ')+h.nombre+'.'
   if(q.retoma)return (h.nombre&&!h.yo?'Volvamos a lo de '+h.nombre+'. ':'Sigamos con ese tema. ')+resumen(datos)
   if(q.quien&&h.nombre)return resumen(h.datos.filter(f=>f.nombre||f===h.datos[0]).slice(0,2))
   if(q.ejes)return resumen(datos.slice(-1))
   return resumen(datos)
  }
  function corregir(xs,hilos,activo){
   const {nuevo,retirado}=reparar(xs)
   const e=leerDetalle(nuevo),viejo=leerDetalle(retirado)
   const candidatos=hilos.filter(h=>[...retirado,...nuevo].some(x=>h.claves.has(x.raiz)))
   if(candidatos.length>1)return pedir
   const h=candidatos[0]??activo
   if(!h||!nuevo.length&&!retirado.length)return pedir
   const nombreViejo=letras(h.nombre)
   const nombreCorto=nuevo.length===1&&h.nombre&&(retirado.some(x=>nombreViejo.includes(x.raiz))||
    h.datos.at(-1).nombre&&nuevo[0].t[0]!==nuevo[0].t[0].toLowerCase()&&!e.campos.fecha)
   if(nombreCorto)e.nombre=e.campos.nombre=nuevo[0].t
   const cambiaNombre=e.nombre||retirado.some(x=>nombreViejo.includes(x.raiz))
   const campos=Object.keys(e.campos).filter(k=>e.campos[k]||viejo.campos[k])
   if(campos.length>1&&campos.includes('cantidad'))campos.splice(campos.indexOf('cantidad'),1)
   let reemplazo=h.datos.filter(f=>cambiaNombre?f.nombre||f.xs.some(x=>nombreViejo.includes(x.raiz)):
    campos.length?campos.some(k=>f.campos[k]):retirado.length?retirado.some(x=>f.claves.has(x.raiz)):e.verbo&&e.verbo===f.verbo)
   if(!reemplazo.length&&!campos.length&&!retirado.length&&nuevo.length)reemplazo=[h.datos.at(-1)]
   if(!reemplazo.length&&!nuevo.length||e.incierto||e.negativo)return pedir
   if(!e.nombre&&!e.tema&&!campos.length&&nuevo.length)return pedir
   filas=filas.filter(f=>!reemplazo.includes(f))
   if(!nuevo.length){
    activar(filas.some(f=>f.id===h.id)?h.id:null)
    return 'Retiro ese dato. ¿Cuál era el correcto?'
   }
   if(!cambiaNombre&&e.nucleo&&retirado.some(x=>h.claves.has(x.raiz))&&e.tema){
    h.tema=e.tema
    for(const f of filas)if(f.id===h.id)f.tema=e.tema
   }
   if(e.nombre&&!e.explicito)e.tipos=new Set(h.tipos)
   guardar(e,nuevo,h)
   if(e.nombre)previa={eje:'nombre'}
   return 'Gracias por aclararlo. '+(e.nombre?(h.yo?'Te llamas ':'Se llama ')+e.nombre:'Me quedo con '+cita(recorte(s,nuevo)))+'.'
  }
  for(const p of segmentos(s)){
   const q=intencion(p,tipoActo),hilos=etiquetas(filas),activo=actual()
   if(q.consulta){
    respuesta=consultar(q,p,hilos,activo)
    continue
   }
   previa=''
   if(q.corregir){
    respuesta=corregir(p.xs,hilos,activo)
    continue
   }
   let xs=p.xs
   if(q.cambioTema){
    cambio=corte=true
    const j=xs.findIndex(x=>['tema','asunto','cosa','hablemos','pasemos'].includes(x.k))
    xs=xs.slice(j+1)
    if(xs[0]?.k===',')xs=xs.slice(1)
   }
   if(!xs.length)continue
   const e=leerDetalle(xs)
   const personal=e.nombre||e.continua&&activo||q.persona||q.pronombre&&e.verbo
   if(llamado.has(xs[0].k)||!personal&&sociales.has(tipoActo))continue
   if(e.incierto||e.negativo&&e.marca>=0)continue
   const h=foco(hilos,e,activo)
   if(!h&&!e.tema||!e.claves.size&&!e.nombre&&!Object.values(e.campos).some(Boolean))continue
   if(h&&e.nombre&&distinto(h.nombre,e.nombre))continue
   guardar(e,xs,h)
  }
  return estado()
 }
 return {turno,reset}
}
