// El ajuste y las etiquetas de prueba nunca entran juntos en el sintetizador.
// El anfitrión publica las nuevas huellas, la fórmula y su evaluación a la vez.
import {inducir52,aplicar52,validar52,formula52} from './inducir52.mjs'
import {entrada37,deFila37,registro37,huella} from './registro37.mjs'
import {habilitado37} from './investigacion37.mjs'

const maximo=64
const firma=(programa,ajuste,control)=>huella(['recurrencia52',programa,ajuste,control])
function exigir(ok,mensaje){if(!ok)throw Error(mensaje)}
function lista(x){
 exigir(Array.isArray(x)&&x.length<=64&&x.every(v=>Number.isSafeInteger(v)&&Math.abs(v)<=1_000_000),
  'Cada lista admite hasta 64 enteros entre −1 000 000 y 1 000 000.')
 return x
}
function claves(pares,min,max){
 exigir(Array.isArray(pares)&&pares.length>=min&&pares.length<=max,
  'Usa de '+min+' a '+max+' pares [lista, resultado].')
 const ids=new Map()
 for(const par of pares){
  exigir(Array.isArray(par)&&par.length===2&&Number.isSafeInteger(par[1]),'Cada resultado debe ser un entero seguro.')
  const id=entrada37(lista(par[0]))
  exigir(!ids.has(id),ids.get(id)===par[1]?'Lista repetida. Necesito entradas distintas.':'La misma lista tiene dos resultados contradictorios.')
  ids.set(id,par[1])
 }
 return [...ids.keys()]
}
function protegidas(p,soloPendientes=false){
 const ids=new Set()
 for(const f of p.cuaderno36?.ideas??[])for(const e of f.estudios??[])
  if(!soloPendientes||e.estado==='pendiente')for(const fila of e.control)ids.add(deFila37(fila))
 if(soloPendientes)return ids
 for(const tabla of [p.inventos40,p.inventos52])
  for(const f of tabla??[])for(const k of f.control)ids.add(k)
 return ids
}
export function validarTaller52(p){
 if(p.inventos52===undefined)return
 const error='Registro de recurrencias incompatible. Conservé el perfil anterior.'
 const reg=registro37(p.reserva37),programas=new Set(),ajustes=new Set(),controles=new Set()
 exigir(Array.isArray(p.inventos52)&&p.inventos52.length<=maximo,error)
 for(const f of p.inventos40??[])for(const k of f.control)controles.add(k)
 for(const f of p.inventos52){
  exigir(f&&Object.keys(f).length===4&&Array.isArray(f.ajuste)&&f.ajuste.length>=6&&f.ajuste.length<=48&&
    Array.isArray(f.control)&&f.control.length>=6&&f.control.length<=32,error)
  const a=validar52(f.programa),id=huella(a),ids=f.ajuste.concat(f.control)
  exigir(!programas.has(id)&&ids.every(reg.vista)&&new Set(ids).size===ids.length&&
    !ids.some(k=>controles.has(k))&&!f.control.some(k=>ajustes.has(k))&&
    f.sello===firma(a,f.ajuste,f.control),error)
  programas.add(id)
  for(const k of f.ajuste)ajustes.add(k)
  for(const k of f.control)controles.add(k)
 }
}
// Registrar también las consultas expuestas antes de aceptar una validación.
// Las huellas no incluyen los resultados y comparten el registro del cuaderno.
function exponer(p,reg,ids,fallo=false){
 if(ids.every(reg.vista))return false
 reg.anotar(ids,fallo)
 p.reserva37=reg.exportar()
 return true
}
function leerAjuste(raw){
 const v=JSON.parse(raw)
 if(Array.isArray(v))return v
 exigir(v&&Object.hasOwn(v,'ajuste')&&Object.keys(v).length===1,
  'Envía solo el ajuste. Reserva los controles para /validar52.')
 return v.ajuste
}

export function taller52(expuesta=()=>false){
 let actual=null
 function borrar(){actual=null}
 function estado(){
  return {estado:actual?.estado??'vacío',pares:actual?.pares.length??0,
   alternativas:actual?.alternativas??0,sonda:actual?.sonda?1:0}
 }
 function proponer(p,pares){
  const ids=claves(pares,6,48),reg=registro37(p.reserva37),reservas=protegidas(p)
  exigir(!ids.some(k=>reg.refutada(k)||reservas.has(k)),
   'El ajuste contiene controles reservados o ya utilizados. Necesito otros ejemplos.')
  const r=inducir52(pares)
  if(r.estado==='sin ajuste'){
   const cambio=exponer(p,reg,ids)
   borrar()
   return {texto:r.motivo,accion:'descartar',cambio}
  }
  const pendiente={estado:r.estado,pares,ids,alternativas:r.alternativas??0}
  let texto
  if(r.estado==='duda'){
   texto=r.motivo
   if(r.sonda&&pares.length<48){
    const entrada=r.sonda.entrada,k=entrada37(entrada)
    if(!reg.vista(k)&&!reservas.has(k)&&!expuesta(k)){
     pendiente.sonda=k
     const x=JSON.stringify(entrada)
     texto+=' Para '+x+' predigo '+r.sonda.predicciones.join(' o ')+'. ¿Qué resultado observas? Usa /medir52 ['+x+',resultado].'
    }
   }
   if(!pendiente.sonda)texto+=' Usa /medir52 [lista,resultado] con un ejemplo distinto.'
   if(pares.length===48)texto=r.motivo+' Alcancé los 48 ejemplos. Usa /inventar52 con otro conjunto.'
  }else{
   const a=validar52(r.programa)
   const i=(p.inventos52??[]).findIndex(f=>huella(f.programa)===huella(a))
   if(i>=0){
    const cambio=exponer(p,reg,ids)
    borrar()
    return {texto:'Esta regla ya está guardada como R'+(i+1)+'.',accion:'descartar',cambio}
   }
   pendiente.programa=a
   texto='Hipótesis provisional · '+formula52(a)+' Reproduce los '+pares.length+' ejemplos. '+
    'Para comprobarla, usa /validar52 con 6 a 32 pares inéditos.'
  }
  const cambio=exponer(p,reg,pendiente.sonda?[...ids,pendiente.sonda]:ids)
  if(r.recorte)texto+=' La búsqueda alcanzó un límite y pueden existir otras reglas.'
  actual=pendiente
  return {texto,accion:r.estado,cambio}
 }
 function validar(p,raw){
  exigir(actual?.estado==='propuesta','Necesito una hipótesis fija. Usa /inventar52 o aclara la duda con /medir52.')
  const control=JSON.parse(raw),ids=claves(control,6,32),reg=registro37(p.reserva37),reservas=protegidas(p)
  const {programa,ids:ajuste}=actual
  exigir(ajuste.every(reg.vista)&&!ajuste.some(k=>reservas.has(k)||reg.refutada(k)),
   'El ajuste cambió de reserva. Inicia otra investigación.')
  exigir(!ids.some(k=>reg.vista(k)||reservas.has(k)||expuesta(k)),'Hay una entrada usada o reservada. Usa controles inéditos.')
  const previas=p.inventos52??[]
  exigir(previas.length<maximo,'El registro de recurrencias está lleno. Conservé las fórmulas anteriores.')
  const aciertos=control.filter(([xs,y])=>{
   try{return aplicar52(programa,xs)===y}catch{return false}
  }).length
  const fallo=aciertos!==ids.length
  const ficha={programa,ajuste,control:ids,sello:firma(programa,ajuste,ids)}
  const cambio=exponer(p,reg,ids,fallo)
  borrar()
  const total=aciertos+'/'+ids.length+' controles inéditos. '
  if(fallo)return {texto:total+'Hipótesis refutada. Descarté la regla sin reajustarla.',accion:'refutada',cambio}
  p.inventos52=[...previas,ficha]
  const id='R'+p.inventos52.length
  return {texto:total+'Guardé '+id+'. Sin puntos. Prueba /aplicar52 '+id+' [4,1,-2].',accion:'aprobada',cambio}
 }
 function turno(q,p){
  const m=q.match(/^\/(inventar52|medir52|validar52|aplicar52|formulas52)(?=\s|$)/i)
  if(!m)return null
  const cmd=m[1].toLowerCase(),raw=q.slice(m[0].length).trim()
  if(cmd==='formulas52'){
   const lineas=(p.inventos52??[]).map((f,i)=>'R'+(i+1)+' · '+formula52(f.programa)+' '+f.control.length+' controles.')
   return {texto:lineas.join('\n')||'Todavía no hay recurrencias verificadas. Usa /inventar52 con ejemplos.'}
  }
  if(cmd==='inventar52'&&raw==='borrar'){
   borrar()
   return {texto:'Cerré la investigación temporal. Conservé las fórmulas y las huellas de las entradas utilizadas.',accion:'descartar'}
  }
  if(!habilitado37(p))return {texto:'La investigación está en pausa.'}
  const nueva=cmd==='inventar52'
  if(nueva)borrar()
  try{
   exigir(q.length<=16000,'La orden supera los 16 000 caracteres.')
   if(nueva)return proponer(p,leerAjuste(raw))
   if(cmd==='medir52'){
    exigir(actual,'Primero usa /inventar52 con tus ejemplos.')
    return proponer(p,[...actual.pares,JSON.parse(raw)])
   }
   if(cmd==='validar52')return validar(p,raw)
   const clave=raw.match(/^R([1-9]\d?)\s+/i)
   const f=clave&&p.inventos52?.[Number(clave[1])-1]
   exigir(f,'Consulta /formulas52 y usa /aplicar52 R1 [lista].')
   const xs=lista(JSON.parse(raw.slice(clave[0].length))),id=entrada37(xs)
   exigir(!protegidas(p,true).has(id),
    'Esa entrada está reservada. Prueba otra lista.')
   const y=aplicar52(f.programa,xs)
   return {texto:'R'+clave[1]+' · '+formula52(f.programa)+' Resultado = '+y,
    cambio:exponer(p,registro37(p.reserva37),[id])}
  }catch(e){
   const texto=e instanceof SyntaxError?'Revisa los datos JSON de /'+cmd+'.':e.message
   return nueva?{texto,accion:'descartar'}:{texto}
  }
 }
 return {turno,borrar,estado}
}
