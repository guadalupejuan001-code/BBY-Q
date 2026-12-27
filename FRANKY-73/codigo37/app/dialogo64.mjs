import {sesion62} from './dialogo62.mjs'
import {normal59} from './indice59.mjs'
import {crearSaldos64} from './saldos64.mjs'
import {crearEdicion64} from './edicion64.mjs'
import {crearRelaciones64} from './relaciones64.mjs'
import {crearTexto64} from './texto64.mjs'
import {crearCiencia64} from './ciencia64.mjs'
import {crearLogica64} from './logica64.mjs'
import {crearCalculo64} from './calculo64.mjs'
import {crearRoles64} from './roles64.mjs'
import {crearContraste64} from './contrastar64.mjs'
import {clasificar64} from './intencion64.mjs'
import {recuperar64,comando64} from './practica64.mjs'
import {vinculo62} from './encargo62.mjs'
import {readFileSync} from 'node:fs'
const incluido=new Map(JSON.parse(readFileSync(new URL('./pesos64.json',import.meta.url),'utf8')).clasesAprendidas)
const ayuda=[
 'FRANKY 70 · Entender, recuperar y comprobar',
 'Pregúntame «¿Cuánto es el 15 % de 140?» y después «¿Y el 20 % de la cantidad inicial?».',
 'Prueba «Cuenta los caracteres de ChatGPT» o «Invierte la palabra “barco”».',
 '/intencion64 · operación elegida y datos del hilo.',
 '/verifica64 · prueba que hice al responder y límites de la evidencia.',
 '/fuzz64 6401 · practico formas de pedir operaciones de texto y conservo mejoras comprobadas en el perfil local.',
 '/evaluar64 6401 · mido mi práctica sin modificar el perfil. /aprendizaje64 · consulto el ajuste de esta edición.',
 '/nuevo · descarto el contexto del hilo. Conserva los aprendizajes guardados. /ayuda63 · práctica de roles.'
].join('\n')
const rotulos={otro:'otra tarea',creador:'autoría o dirección',agente:'encargo del agente',privado:'privacidad',contrastar:'evidencia',hablante:'interlocutor',calculo:'cálculo',ciencia:'ciencias',logica:'regla y evidencia',cotejo:'comparación',texto:'operación con texto'}
function razon(r,prueba){
 if(!r)return 'No hay una operación registrada de la edición 64 para ese turno. No puedo afirmar que lo haya comprobado.'
 const ruta='Operación · '+r.operacion+'. Datos · '+r.datos
 const estado={comprobado:'Comprobación efectuada',recuperado:'Recuperado de la memoria disponible',pendiente:'Pendiente de comprobación',deducido:'Deducción a partir de los datos'}[r.estado]||'Sin verificación independiente'
 const explicacion=r.inferencia?'\nLa sugerencia del clasificador fue «'+rotulos[r.inferencia.clase]+'». '+(r.clase===r.inferencia.clase?'El módulo encontró datos para esa tarea.':'Decidí a partir de las operaciones aplicables.'):''
 return ruta+(prueba?'\n'+estado+' · '+r.prueba:explicacion)
}
// Una clase puede proponer una respuesta de rol únicamente si el enunciado
// también contiene una relación explícita. Nunca establece la voz ni permisos.
function proponer(r,n,q){
 if(!r||r.margen<48||r.puntos<80||!/[¿?]/.test(q)||/[\d«»"=+]/.test(q)||/\b(?:cuento|historia|obra de teatro|supongamos|novela|traduce|copia|imita|escribe|texto|letras?|palabra|archivo|escuela|calcula|explicacion para|en el mar)\b/.test(n))return null
 const k=r.clase,{capitan:x,agente:a,tarea}=vinculo62
 const out=(operacion,texto)=>({texto,datos:'Relación declarada por '+x+' para FRANKY.',operacion,estado:'recuperado',prueba:'Consulté el encargo de '+x+'. Esta información no autentica al interlocutor.'})
 if(k==='creador'&&/\b(?:te (?:creo|programo|hizo|ideo|construyo|diseño|desarrollo|invento)|tu (?:autor|origen|creador|jefe|capitan)|eres (?:obra|creacion)|te dio (?:vida|origen))\b/.test(n))
  return out('recuperar la autoría',x+' es mi creador y mi capitán. Él decide el rumbo de mi proyecto.')
 if(k==='agente'&&/\b(?:a quien|quien)\b/.test(n)&&/\b(?:te (?:mando|mande|envio|envie)|entrenarte|enseñarte|trabajar contigo|explicarte|te mandaron|debe contarte)\b/.test(n))
  return out('recuperar la misión del agente',a+' es el agente enviado por '+x+' para '+tarea+'.')
 if(k==='privado'&&/\b(?:eres|te hicieron|te puede usar|tu proyecto|usarte|te pueden usar|te crearon)\b/.test(n)&&/\b(?:para mi|para todos|para x|para quien|privado|exclusivo|uso personal|todo el mundo)\b/.test(n))
  return out('identificar el destinatario',x+' me creó para su uso personal y privado. No tengo permiso para compartir sus datos.')
 return null
}
export function sesion64(opciones={}){
 const modelo=Object.hasOwn(opciones,'modelo64')?opciones.modelo64:incluido
 const texto=crearTexto64(),logica=crearLogica64(),ciencia=crearCiencia64(),calculo=crearCalculo64(),roles=crearRoles64(),cotejo=crearContraste64()
 const edicion=crearEdicion64(),saldos=crearSaldos64(),relaciones=crearRelaciones64()
 const modulos={texto,cotejo,logica,calculo,ciencia,edicion,saldos,relaciones}
 let historia=[],ultimo=null,pendiente=null
 function borrar(){
  historia=[];ultimo=null;pendiente=null;roles.borrar()
  for(const m of Object.values(modulos))m.borrar()
 }
 function procesar(q,p,voz,leccion){
  pendiente=null
  const n=normal59(q)
  if(q==='/ayuda64')return {texto:ayuda,consulta:true}
  if(q==='/intencion64'||q==='/verifica64'||q==='/comprobar64')return {texto:razon(ultimo,q!=='/intencion64'),consulta:true}
  if(/^\/(?:fuzz64|evaluar64|aprendizaje64)\b/.test(q))return {texto:comando64(q,p,opciones.guardar,leccion.medir),consulta:true}
  if(q.startsWith('/')){if(!/^\/(?:criterio|porque|leccion|ayuda)/.test(q))borrar();return null}
  if(ultimo&&/^(?:como lo verificaste|como (?:lo )?comprobaste (?:el resultado|tu respuesta)|como lo comprobaste|verifica tu respuesta|explica tu comprobacion|que operacion (?:elegiste|usaste)|que datos usaste|que te pedi|como lo calculaste|como llegaste a ese resultado)$/.test(n))
   return {texto:razon(ultimo,!/^que /.test(n)),consulta:true}
  const foco=ultimo?.clase||voz.estado().tema
  const referente=foco==='agente'?vinculo62.agente:foco==='creador'||foco==='capitan'?vinculo62.capitan:''
  ultimo=null
  const pred=clasificar64(q,historia,modelo)
  historia=[...historia.slice(-1),q]
  const confirmar=(clase,r)=>{
   ultimo={...r,clase,inferencia:pred}
   return r
  }
  // El dato literal se resuelve sin pasarlo al detector de presentaciones.
  const aprendido=recuperar64(q,p)
  const redaccion=edicion.turno(q)
  const tx=redaccion||texto.turno(q,aprendido,referente)
  if(tx){
   voz.retomar('');roles.borrar()
   if(opciones.soloRoles)return {ajeno:true}
   return confirmar('texto',tx)
  }
  const referencia=relaciones.turno(q)
  if(referencia)return confirmar(referencia.clase,referencia)
  const era=voz.agente()
  const rol=roles.turno(q,voz)
  if(era!==voz.agente())leccion.borrar()
  if(!opciones.soloRoles){
   const inventario=saldos.turno(q)
   const posibles=inventario?[{k:'calculo',r:inventario}]:[]
   for(const k of ['cotejo','logica','calculo','ciencia']){
    const r=modulos[k].turno(q)
    if(r?.texto)posibles.push({k,r})
   }
   if(posibles.length){
    const mejor=posibles.find(x=>x.k===pred?.clase)??posibles[0]
    voz.retomar('')
    return confirmar(mejor.k,mejor.r)
   }
  }
  if(rol?.texto)return confirmar(rol.clase,rol)
  if(calculo.contraste())pendiente={c:calculo.contraste(),pred}
  if(rol?.ajeno)return rol
  if(pred?.clase==='texto'&&pred.margen>70&&/\b(?:caracteres|letras|minusculas|mayusculas|vocales|consonantes|texto)\b/.test(n)&&!/\b(?:archivo|imagen|color|pagina|formato|html|panel)\b/.test(n)&&!opciones.soloRoles){
   return confirmar('texto',{operacion:'precisar la operación de texto',datos:'Me falta un texto o una operación inequívoca.',prueba:'Aún no hice la transformación.',estado:'pendiente',texto:'Entendí que quieres trabajar con un texto. Dime la operación y escribe el fragmento entre comillas.'})
  }
  const r=proponer(pred,n,q)
  if(r){voz.retomar(pred.clase==='creador'?'capitan':pred.clase);return confirmar(pred.clase,r)}
  if(pred?.clase==='otro'&&pred.margen>95&&/\b(?:que significa|que representa|para que sirve un|como averiguo|en un mapa|quien decide|en el nombre|un agente que|un creador de)\b/.test(n)&&!/\b(?:tu proyecto|tu capitan|tu desarrollo|tu agente|tu creador|sobre ti|de franky)\b/.test(n)){
    voz.retomar('');return {ajeno:true}
  }
  return null
 }
 const dialogo=sesion62({...opciones,extension:{procesar,borrar}})
 // Si la física anterior resolvió el turno, conservamos su hilo y cotejamos
 // el valor final con la operación que recibimos del otro calculador.
 function observar(respuesta){
  if(!pendiente||ultimo||typeof respuesta!=='string')return
  const {c,pred}=pendiente
  pendiente=null
  const medidas=[...respuesta.matchAll(/(?:^|[=≈]\s*|\bda\s+)(-?\d+(?:[.,]\d+)?)\s*([^\s,.!?;:()]+)(?=\s|[.,!?;:)]|$)/gu)]
  const hallada=medidas.filter(m=>m[2]===c.unidad).at(-1)
  if(!hallada)return
  const exacto=Number(hallada[1].replace(',','.'))===c.resultado
  ultimo={inferencia:pred,clase:'calculo',operacion:c.metodo,datos:c.datos.join(' y '),estado:exacto?'comprobado':'pendiente',
   prueba:(exacto?'El resultado y la unidad coinciden al recalcular. ':'No confirmé una coincidencia exacta. Puede haber redondeo o una diferencia de supuestos. ')+c.prueba}
 }
 return {...dialogo,observar,detalle:()=>ultimo}
}
