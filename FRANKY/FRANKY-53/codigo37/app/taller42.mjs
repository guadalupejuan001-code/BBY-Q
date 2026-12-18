import {tabla42,simbolos42,clave42,evaluar42,emitir42,recorrer42,distinguir42} from './primitiva42.mjs'
import {inducir42,investigar42,pares42} from './inducir42.mjs'
import {fuentes42} from './fuentes42.mjs'
import {cierre42,ejemplos42,reservar42} from './observador42.mjs'
import {ritmo37,perfilFlujo35,premioOperacion42} from './flujo35.mjs'
import {habilitado37} from './investigacion37.mjs'
import {equivalente42,memoria42,validarOperaciones42,catalogo42,buscar42,balance42} from './vocabulario42.mjs'
const j=JSON.stringify
function exigir(b,texto){if(!b)throw Error(texto)}
const nombreCorrecto=s=>typeof s==='string'&&/^[a-z0-9_-]{1,28}$/i.test(s)
const config=(p,ahora)=>({presupuesto:1800,sondas:160,flow:ritmo37(p.flujo35,ahora)})
function comprobar(p){exigir(habilitado37(p),'La investigación está en pausa.')}
function resumen(r){
 return [r.baseInicial+' expresiones previas candidatas · '+r.baseCompatible+' compatibles al final.',
  r.consultas+' mediciones propias · '+r.dirigidas+' dirigidas a rutas poco visitadas · '+r.refutaciones+(r.refutaciones===1?' refutación.':' refutaciones.'),
  r.tabla?'Propuesta · '+r.tabla.salidas.length+' estados y '+r.tabla.alfabeto.length+' símbolos.':r.motivo].join('\n')
}
export const ayuda42=[
 'FRANKY 53 · Aprender a recordar el orden de una secuencia',
 '/crear42 · Investiga por tu cuenta el cierre de UTF-16LE. Solo se guarda si pasa 128 controles inéditos.',
 '/ensayo42 · Repite cinco investigaciones con API locales. Sin cambios en el perfil.',
 '/operaciones42 · Ver las operaciones útiles. /operaciones42 2 · Consultar otra página.',
 '/operacion42 O1 · Ver los símbolos y la tabla. /operacion42 O1 [3,4,4] · Obtener la salida.',
 '/traza42 O1 [3,4,4] · Ver la salida de cada prefijo. /exportar42 O1 · Código de la operación.',
 '/fabricar41 siempre puede combinar las nuevas operaciones con sus mediciones. /flujo muestra cuánto dura el refuerzo.',
 'Para investigar otra fuente en la terminal usa --sensor42 nombre con el protocolo JSON por líneas descrito en la guía.'
].join('\n')
export const esOrden42=q=>/^\/(?:crear42|ensayo42|operaciones42|operacion42|traza42|exportar42|ayuda42)(?:\s|$)/i.test(q)
export function ensayo42(p,ahora=Date.now()){
 comprobar(p)
 const mensajes=['Aprendizaje desde cero con los observadores disponibles. Los nombres y programas previos quedan fuera del aprendiz.']
 for(const fuente of fuentes42()){
  const {grupo,ajuste,medir}=fuente
  const r=inducir42(ajuste,medir,config(p,ahora))
  const ok=r.tabla?fuente.control.filter(([x,y])=>recorrer42(r.tabla,x)===y).length:0
  const reconocida=r.tabla&&equivalente42(p,r.tabla)
  mensajes.push(grupo+' · '+ok+'/'+fuente.control.length+' controles · '+(r.tabla?.salidas.length??0)+' estados · '+r.consultas+' consultas'+(reconocida?' · equivalente a '+reconocida.id:''))
 }
 return mensajes.join('\n')
}
function publicar(p,save,nombre,ajuste,r,control,ahora,local=false){
 comprobar(p)
 const d=memoria42(p)
 exigir(nombreCorrecto(nombre),'Usa un nombre de hasta 28 letras, cifras, guiones o guiones bajos.')
 exigir(r.tabla&&r.novedad,'Falta una propuesta nueva.')
 const tabla=tabla42(r.tabla),igual=equivalente42(p,tabla)
 if(igual)return 'Equivalente a '+igual.id+'. No suma puntos ni renueva el plazo.'
 const muestras=pares42(control,8,256,4096)
 const usadas=new Set(d.reservas)
 for(const [x]of ajuste.concat(r.observaciones))usadas.add(clave42(x))
 const huellas=muestras.map(([x])=>clave42(x))
 exigir(new Set(huellas).size===huellas.length&&!huellas.some(h=>usadas.has(h)),'Controles repetidos, expuestos o usados antes.')
 exigir(d.reservas.length+huellas.length<=8192,'Historial de controles lleno.')
 const aciertos=muestras.filter(([x,y])=>{try{return recorrer42(tabla,x)===y}catch{return false}}).length
 const verificada=aciertos===muestras.length
 const n={propias:d.propias.slice(),reservas:d.reservas.concat(huellas)}
 const id='U'+(d.propias.length+1)
 if(verificada){
  exigir(d.propias.length<64,'Catálogo de operaciones personales lleno.')
  const t={id,nombre,tabla,controles:huellas.length,huellas,consultas:r.consultas}
  n.propias.push({...t,sello:clave42(t)})
 }
 const anterior=p.operaciones42,flujo=p.flujo35
 let aviso='Sin recompensa.'
 try{
  p.operaciones42=n
  validarOperaciones42(p)
  if(local&&verificada){
   p.flujo35=perfilFlujo35(flujo)
   aviso=premioOperacion42(p.flujo35,tabla,ahora)
   if(p.flujo35.puntos===flujo.puntos)p.flujo35=flujo
  }
  save()
 }catch(e){
  if(anterior===undefined)delete p.operaciones42;else p.operaciones42=anterior
  p.flujo35=flujo;throw e
 }
 return aciertos+'/'+muestras.length+' controles. '+(verificada?'Operación '+id+' guardada.':'Hipótesis refutada. Conservé solo las huellas de control.')+' '+aviso
}
export function crear42(p,save,reloj=Date.now){
 comprobar(p)
 const ajuste=ejemplos42(),r=inducir42(ajuste,cierre42,config(p,reloj()))
 const detalle=['Medición local del cierre UTF-16LE con 18 ejemplos iniciales.',resumen(r)]
 if(!r.tabla||!r.novedad)return detalle.concat(r.tabla?'Ya existe una expresión compatible.':[]).join('\n')
 detalle.push(publicar(p,save,'cierre-utf16le',ajuste,r,reservar42(),reloj(),true))
 detalle.push('Símbolos 0, 1, 2 y 3 para los bytes 00, 41, D8 y DC. La salida mide lo que queda por emitir al cerrar.')
 return detalle.join('\n')
}
export function turno42(q,p,s,save){
 const [op,idRaw]=q.split(/\s+/),cmd=op.toLowerCase(),id=idRaw?.toUpperCase()
 if(s.hilo23?.escucha||s.sesion24?.escucha)return 'Te escucho. La investigación está en pausa.'
 if(cmd==='/ayuda42')return ayuda42
 if(cmd==='/ensayo42')return ensayo42(p)
 if(cmd==='/crear42'){exigir(!id,'Usa /crear42 sin argumentos. Para otras fuentes consulta /ayuda42.');return crear42(p,save)}
 if(cmd==='/operaciones42'){
  const l=catalogo42(p),pagina=Number(id??1),tope=Math.ceil(l.length/12)
  exigir(Number.isInteger(pagina)&&pagina>=1&&pagina<=tope,'Usa una página de 1 a '+tope+'.')
  return [balance42(p),'Página '+pagina+' de '+tope,...l.slice(12*(pagina-1),12*pagina).map(t=>t.id+' · '+t.nombre+' · '+t.tabla.salidas.length+' estados · '+t.controles+' controles')].join('\n')
 }
 const op42=buscar42(p,id)
 exigir(op42,'Elige una operación de /operaciones42.')
 const t=op42.tabla
 if(cmd==='/exportar42')return emitir42(t)
 const entrada=q.replace(/^\S+\s+\S+\s*/,'')
 if(!entrada)return [op42.id+' · '+op42.nombre,op42.descripcion??'Operación personal',op42.formal?'Equivalencia demostrada en su dominio.':'Verificada en '+op42.controles+' controles.',j(t)].join('\n')
 const x=simbolos42(JSON.parse(entrada))
 return op42.id+' · '+j(evaluar42(t,x,cmd==='/traza42'))
}
// El observador externo solo envía datos por entrada estándar. No se evalúa
// código recibido. La propuesta se sella antes de aceptar un solo control.
export async function sensor42(nombre,lector,p,save,enviar,reloj=Date.now){
 comprobar(p)
 exigir(nombreCorrecto(nombre),'Usa --sensor42 seguido de un nombre corto.')
 const entrada=lector[Symbol.asyncIterator]()
 async function leer(){
  const {value,done}=await entrada.next()
  exigir(!done&&value.length<4000000,'Falta un mensaje completo del observador.')
  return JSON.parse(value)
 }
 const inicio=await leer()
 const ajuste=pares42(inicio.ajuste,6,40)
 const r=await investigar42(ajuste,async x=>{enviar({medir:x});const z=await leer();exigir(Number.isSafeInteger(z.y),'Falta el entero de la medición.');return z.y},config(p,reloj()))
 const igual=r.tabla&&equivalente42(p,r.tabla)
 if(!r.tabla||!r.novedad||igual){
  enviar({estado:igual?'equivalente':r.tabla?'expresion_previa':r.estado,conocida:igual?.id,detalle:resumen(r)})
  return
 }
 const sello=clave42(r.tabla)
 enviar({cierre:sello,estados:r.tabla.salidas.length,consultas:r.consultas})
 const v=await leer()
 exigir(v.cierre===sello,'La confirmación no corresponde a la propuesta.')
 const mensaje=publicar(p,save,nombre,ajuste,r,v.control,reloj())
 enviar({estado:'evaluada',mensaje,cierre:sello})
}
