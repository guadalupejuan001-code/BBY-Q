import {aplicarRed73} from './aplicarRed73.mjs'
import {aplicarSecuencia73} from './secuencias73.mjs'
import {calcular73} from './cursoEntrenado73.mjs'
import {resolver73} from './biblioteca73.mjs'
import {contrastar72,balance72} from './critica72.mjs'
import {relacion72} from './relaciones72.mjs'
// Búsqueda hacia atrás de un plan acotado. Se conservan las dependencias
// reales de cada resultado. Un plan JSON nunca se evalúa como programa.
import {run,resolveId,cards,codes} from './genesis13.mjs'
import {layout} from './combinacion13.mjs'
import {limite72} from './criterio26.mjs'
import {resolver59} from './ciencias59.mjs'
import {elemento60} from './quimica59.mjs'
import {aplicar72,comprobarPares72} from './agenda72.mjs'

const habilitadas=new Set(Object.values(codes))
const valida=k=>typeof k==='string'&&/^[\p{L}][\p{L}\d_-]{0,48}$/u.test(k)&&!Object.hasOwn(Object.prototype,k)
function exigir(ok,m){if(!ok)throw Error(m)}
function simple(v,n=0){
 exigir(n<=12,'Exceso de profundidad.')
 if(typeof v==='object'&&v!==null){
  for(const [k,x] of Object.entries(v)){
   exigir(!['__proto__','constructor','prototype'].includes(k),'Campo no permitido.')
   simple(x,n+1)
  }
 }else exigir(v===null||Number.isFinite(v)||['boolean','string'].includes(typeof v),'Valor no finito o inválido.')
}
function operar(p,g,id,a){
 if(id.startsWith('#')){
  exigir(a.length===2,'Indica las relaciones y la entrada de la red.')
  return aplicarRed73(p,id.slice(1),a[0],a[1])
 }
 if(id.startsWith('&')){
  exigir(a.length===1&&typeof a[0]==='string','El patrón necesita un texto.')
  const r=aplicarSecuencia73(p,id.slice(1),a[0])
  exigir(r.valor!==null,r.estado)
  return r
 }
 if(id.startsWith('%')){
  const r=calcular73(id.slice(1),a)
  exigir(r.valor!==null,r.estado)
  return r
 }
 if(id.startsWith('@')){
  const r=resolver73(p,id.slice(1),a)
  exigir(r.valor!==null,r.estado)
  return r
 }
 if(id.startsWith('^')){
  const r=relacion72(p.genesis72,id.slice(1),g,a[0])
  exigir(r.valor!=null,r.pregunta??'Entidad ausente.')
  return r
 }
 if(id.startsWith('~')){
  exigir(a.length===1,'La regla aprendida requiere una sola entrada.')
  const r=aplicar72(p,id.slice(1),a[0])
  exigir(r.valor!==null,r.motivo)
  return {valor:r.valor,evidencia:r.pasos,confianza:r.confianza}
 }
 if(id==='consulta'||id==='analogia'||id==='predecir'){
  const r=g[id](...a)
  exigir(r.valor!==null,r.texto)
  return {valor:r.valor,evidencia:r.evidencia,confianza:r.confianza}
 }
 if(id==='ciencia'){
  exigir(typeof a[0]==='string','Falta el enunciado.')
  const r=resolver59(a[0])
  exigir(r?.respuesta,r?.duda||'Falta una relación científica.')
  return {valor:r.valor??r.respuesta,evidencia:{metodo:r.metodo,unidad:r.unidad,fuente:r.fuente}}
 }
 if(id==='elemento'){
  const valor=elemento60(a[0])
  exigir(valor,'Elemento desconocido.')
  return {valor,evidencia:'Tabla periódica de FRANKY 60'}
 }
 if(id==='trayectoria'){
  const [origen,velocidad,t]=a
  exigir(Array.isArray(origen)&&origen.length>=1&&origen.length<=64&&Array.isArray(velocidad)&&
   origen.length===velocidad.length&&[...origen,...velocidad,t].every(Number.isFinite),'Faltan dos vectores compatibles y un tiempo.')
  return {valor:origen.map((v,i)=>v+t*velocidad[i]),evidencia:'Movimiento uniforme en '+origen.length+' dimensiones'}
 }
 if(id==='argumentos')return contrastar72(...a)
 if(id==='balance'){
  const r=balance72(p.genesis72??{diario:[]},a[0])
  return {valor:r,evidencia:'Experimentos del diario activo'}
 }
 if(id==='biografia'){
  const previos=p.archivo51?.total??0,recientes=p.memoria28?.diario??[]
  return {valor:previos+recientes.length,evidencia:{archivados:previos,recientes:recientes.map(e=>e.tipo)}}
 }
 if(id==='experiencia'){
  const [nombre,x]=a
  const r=p.genesis72?.diario.findLast(e=>e.nombre===nombre&&e.tipo==='prueba'&&e.x===x)
  exigir(r,'Sin experimento registrado para esa entrada.')
  return {valor:r.y,evidencia:r}
 }
 const clave=resolveId(id)
 exigir(habilitadas.has(clave),'Habilidad desconocida.')
 const f=layout(cards[clave])
 exigir(f&&f.args.length===a.length,'Se requieren los campos '+f?.args.join(', ')+'.')
 const x=f.shape==='raw'?a[0]:f.shape==='obj'?Object.fromEntries(f.args.map((k,i)=>[k,a[i]])):a
 const alarma=limite72(clave.replace(/^base:/,''),x)
 exigir(!alarma,alarma)
 const r=run(clave,x)
 exigir(r.status==='answer',r.why||'La habilidad requiere más información.')
 const valor=cards[clave].rep==='amplitude'?Object.fromEntries(f.names.map((k,i)=>[k,r.value[i]])):r.value
 return {valor,evidencia:clave}
}
export function plan72(p,g,plan){
 exigir(plan&&typeof plan==='object'&&JSON.stringify(plan).length<=24000,'Plan fuera de límites.')
 simple(plan)
 const {datos={},meta,pasos}=plan
 exigir(valida(meta)&&Array.isArray(pasos)&&pasos.length<=32&&Object.keys(datos).every(valida),'Revisa la meta, los datos y los pasos.')
 const porSalida=new Map()
 for(const s of pasos){
  exigir(valida(s.da)&&Array.isArray(s.usa)&&s.usa.length<=32&&s.usa.every(valida)&&typeof s.id==='string'&&
    !Object.hasOwn(datos,s.da),'Paso inválido o salida ya dada.')
  if(!porSalida.has(s.da))porSalida.set(s.da,[])
  porSalida.get(s.da).push(s)
 }
 const pendientes=new Set(),memo=new Map(),fallos=[]
 let restante=80
 function obtener(k){
  if(Object.hasOwn(datos,k))return {valor:datos[k],confianza:1,prueba:[]}
  if(memo.has(k))return memo.get(k)
  exigir(pendientes.size<16,'Cadena demasiado profunda.')
  exigir(!pendientes.has(k),'Ciclo en '+k)
  pendientes.add(k)
  const exitos=[]
  try{
   for(const s of porSalida.get(k)??[]){
    exigir(--restante>=0,'Búsqueda agotada.')
    try{
     const previos=s.usa.map(obtener)
     const r=operar(p,g,s.id,previos.map(v=>v.valor))
     let valor=r.valor
     if(s.campo!==undefined){
      exigir((valida(s.campo)||Number.isSafeInteger(s.campo))&&valor!=null&&Object.hasOwn(valor,s.campo),'Campo de salida ausente.')
      valor=valor[s.campo]
     }
     simple(valor)
     exigir(valor!==null&&JSON.stringify(valor).length<=32000,'Resultado ausente o excesivo.')
     const paso={...s,valor,evidencia:r.evidencia}
     exitos.push({valor,confianza:Math.min(r.confianza??1,...previos.map(v=>v.confianza)),
       prueba:[...new Set(previos.flatMap(v=>v.prueba)),paso]})
    }catch(e){fallos.push({paso:s.id,motivo:e.message})}
   }
   exigir(restante>=0,'Búsqueda agotada.')
   exigir(exitos.length,'Faltan datos o pasos válidos para '+k+'.')
   exigir(exitos.every(e=>JSON.stringify(e.valor)===JSON.stringify(exitos[0].valor)),'Contradicción entre vías para '+k+'.')
   memo.set(k,exitos[0])
   return exitos[0]
  }finally{pendientes.delete(k)}
 }
 try{return {estado:'resuelto',...obtener(meta),fallos}}
 catch(e){return {estado:'pendiente',valor:null,confianza:0,motivo:e.message,fallos}}
}

// Síntesis por comportamiento en muestras. Descarta programas equivalentes
// en el ajuste y usa los controles sólo una vez elegido el programa.
export function sintetizar72(p,{usar,ajuste,control}){
 comprobarPares72(ajuste);comprobarPares72(control)
 const xs=[...ajuste,...control].map(a=>a[0])
 exigir(Array.isArray(usar)&&usar.length>0&&usar.length<=8&&usar.every(valida)&&
  ajuste.length>=3&&control.length>=2&&xs.length<=24&&new Set(xs).size===xs.length,'Indica habilidades y ejemplos de ajuste y control disjuntos.')
 const cache=new Map()
 function evaluar(k,x){
  const id=k+' '+x
  if(!cache.has(id))cache.set(id,aplicar72(p,k,x).valor)
  return cache.get(id)
 }
 const cola=[{ruta:[],v:ajuste.map(a=>a[0])}],vistos=new Set([JSON.stringify(cola[0].v)])
 let n=0
 for(const {ruta,v} of cola){
  if(ruta.length>=4)continue
  for(const k of usar){
   if(++n>128)return {estado:'presupuesto',probadas:n-1}
   const y=v.map(x=>evaluar(k,x)),id=JSON.stringify(y)
   if(y.includes(null)||vistos.has(id))continue
   vistos.add(id)
   const cadena=[...ruta,k]
   if(y.every((z,i)=>z===ajuste[i][1])){
    const pruebas=control.map(([x,real])=>({x,real,antes:cadena.reduce((u,f)=>u===null?null:evaluar(f,u),x)}))
    return {estado:pruebas.every(e=>e.antes===e.real)?'validada':'refutada',cadena,pruebas,probadas:n}
   }
   cola.push({ruta:cadena,v:y})
  }
 }
 return {estado:'sin ajuste',probadas:n}
}
