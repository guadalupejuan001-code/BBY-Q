// Un perfil puede añadir o retirar asociaciones y aprender tareas de una
// variable. Los modelos se reconstruyen de datos finitos. No se evalúa texto.
import {crearCaminos60,validarRutas60,validaRuta60} from './caminos60.mjs'
import {reutilizar60} from './reutilizar60.mjs'
import {transferir60} from './transferir60.mjs'
import {makeAprende11} from './conversacion.mjs'
import {inferir59,predecir59} from './induccion59.mjs'
import {sinRegistro45} from './habla45.mjs'
import {reservado24} from './aprender24.mjs'
import {normal59,terminos59} from './indice59.mjs'

const copiar=x=>JSON.parse(JSON.stringify(x))
const entero=x=>Number.isSafeInteger(x)&&Math.abs(x)<=1e6
const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x))
const forma=(x,k)=>!!x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).sort().join(',')===k
const par=x=>Array.isArray(x)&&x.length===2&&x.every(entero)
const nombreV=s=>typeof s==='string'&&/^[a-zñ]{3,24}$/.test(s)&&!reservado24(s)&&!sinRegistro45(s)
const establecen=/\b(?:calcula|realiza|ejecuta|olvida|borra|ignora|pausa|deshaz|detente|guarda|recuerda|reset|privado|personal|no aprendas|nunca|clave|direccion|correo|mi nombre|soy|vivo en|telefono|contraseña|contrasena)\b/u
export function etiquetaSegura59(texto){
 const n=normal59(texto)
 return typeof texto==='string'&&texto.length<=130&&n.length>=3&&!/[\p{C}\p{N}<>/\\@:{}=+$|]/u.test(texto)&&
  !establecen.test(n)&&!reservado24(texto)&&!sinRegistro45(texto)&&terminos59(n).length>0
}
const vacio=()=>({version:1,asociaciones:[],reglas:[]})
function validaRegla(r){
 if(!forma(r,'ajuste,controles,fallo,nombre')||!nombreV(r.nombre)||
  !Array.isArray(r.ajuste)||r.ajuste.length<3||r.ajuste.length>24||
  !Array.isArray(r.controles)||r.controles.length<2||r.controles.length>8||
  ![...r.ajuste,...r.controles].every(par)||r.fallo!==null&&!par(r.fallo))return false
 const xs=[...r.ajuste,...r.controles].map(x=>x[0])
 if(new Set(xs).size!==xs.length)return false
 const m=inferir59(r.ajuste)
 return m.estado==='candidata'&&r.controles.every(([x,y])=>predecir59(m,x)===y)&&
 (!r.fallo||predecir59(m,r.fallo[0])!==r.fallo[1])
}
function pares(texto){
 const patron=/(-?\d{1,7})\s*(?:->|→|=>|=|da|produce|sale|a)\s*(-?\d{1,7})/gu
 const valores=[...texto.matchAll(patron)].map(m=>[Number(m[1]),Number(m[2])])
 if(valores.length<3||valores.length>24||!valores.every(par)||!/^([,; ]|y )*$/u.test(texto.replace(patron,'').trim().replace(/\.$/,'')))return null
 return valores
}
function proximo(m,r){
 const vistos=new Set([...r.ajuste,...r.controles].map(x=>x[0]))
 const inicio=Math.max(...r.ajuste.map(x=>x[0]))
 for(const x of [m.prueba,inicio+1,inicio+2,inicio+3,0,-1,7,11,13,-2,-3,16,12,14,18,20]){
  if(!entero(x)||vistos.has(x))continue
  const y=predecir59(m,x)
  if(entero(y))return [x,y]
 }
 return null
}
export function crearEstudio59(indice){
 // La red de la edición 11 se entrena sobre el catálogo ampliado en su propio
 // espacio de etiquetas. Sus pesos no sustituyen los del diálogo histórico.
 let red=null,publico=null
 function preparar(){
  if(red)return red
  const cards=Object.fromEntries([...indice.porId.values()].map(f=>[f.id,{title:f.nombre,aliases:f.alias}]))
  red=makeAprende11({cards:{}},{cards})
  publico={...red.blank(),steps:red.stats(red.blank()).opportunities}
  return red
 }
 const caminos=crearCaminos60()
 function validar(datos,rutas){
  validarRutas60(rutas,datos?.reglas||[])
  if(datos===undefined)return
  if(!forma(datos,'asociaciones,reglas,version')||datos.version!==1||!Array.isArray(datos.reglas)||
    datos.reglas.length>12||!Array.isArray(datos.asociaciones)||datos.asociaciones.length>48||
    new Set(datos.reglas.map(x=>x?.nombre)).size!==datos.reglas.length||!datos.reglas.every(validaRegla)||
    !preparar().valid({...red.blank(),lessons:datos.asociaciones})||
    !datos.asociaciones.every(x=>x.target&&etiquetaSegura59(x.ws.join(' '))))
   throw Error('Los aprendizajes de ciencias no pasaron la comprobación. El perfil original se conserva.')
 }
 let actual=null,ultimo='',anunciada=null,recorrido=null,listas=null
 function cambiarTema(){caminos.limpiar();recorrido=null;listas=null;ultimo='';anunciada=null}
 function borrar(){actual=null;cambiarTema()}
 function datos(p){return actual??={...copiar(p.aprendiz59??vacio()),rutas:copiar(p.recorridos60||[])}}
 function escribir(p,save,siguiente){
  const {rutas=p.recorridos60||[],...base}=siguiente
  const confirmadas=rutas.filter(r=>validaRuta60(r,base.reglas))
  validar(base,confirmadas)
  const original=p.aprendiz59,original60=p.recorridos60
  if(confirmadas.length)p.recorridos60=copiar(confirmadas)
  else delete p.recorridos60
  if(base.reglas.length||base.asociaciones.length)p.aprendiz59=copiar(base)
  else delete p.aprendiz59
  try{save()}catch(e){
   if(original60===undefined)delete p.recorridos60
   else p.recorridos60=original60
   if(original===undefined)delete p.aprendiz59
   else p.aprendiz59=original
   throw e
  }
 }
 function recordar(p,save){
  const d=datos(p),n=d.reglas.filter(x=>!validaRegla(x)).length
  const activas=d.reglas.filter(validaRegla)
  // Una prueba nueva no debe borrar en silencio un modelo anterior guardado.
  for(const r of p.aprendiz59?.reglas??[])if(!activas.some(x=>x.nombre===r.nombre))activas.push(r)
  const siguiente={...d,reglas:activas}
  if(!siguiente.asociaciones.length&&!activas.length)return n?'La regla necesita dos controles nuevos acertados antes de guardar.':'No hay aprendizajes de ciencias para guardar.'
  escribir(p,save,siguiente)
  const cuantas=(k,uno,varios)=>k+' '+(k===1?uno:varios)
  const nr=p.recorridos60?.length||0
  const nota=d.rutas.length?' Combinaciones guardadas · '+nr+'. Pendientes de controles · '+(d.rutas.length-nr)+'.':''
  return 'Guardé en este perfil '+cuantas(siguiente.asociaciones.length,'asociación','asociaciones')+', '+cuantas(activas.filter(x=>!x.fallo).length,'regla comprobada','reglas comprobadas')+' y '+cuantas(activas.filter(x=>x.fallo).length,'suspendida','suspendidas')+'.'+(n?' Quedan '+n+' propuestas sin verificar en este hilo.':'')+nota
 }
 function revisar(p){
  const d=datos(p)
  const lineas=d.asociaciones.map(x=>'«'+x.ws.join(' ')+'» → '+indice.porId.get(x.target.slice(2)).nombre)
  for(const r of d.reglas){
   const m=inferir59(r.ajuste)
   lineas.push('Regla '+r.nombre+' · '+(m.formula||m.motivo)+' · '+(r.fallo?'suspendida por el contraejemplo '+r.fallo.join(' → '):r.controles.length+' controles correctos'))
  }
  for(const r of d.rutas)lineas.push('Combinación '+r.nombre+' · '+r.ruta.join(' → ')+' · '+
   (r.fallo||r.ruta.some(k=>d.reglas.find(u=>u.nombre===k)?.fallo)?'suspendida':r.controles.length+' controles correctos')+
   (p.recorridos60?.some(v=>v.nombre===r.nombre)?' · guardada':' · en este hilo'))
  const mem=p.aprendiz59
  return ['Ciencias en este hilo',...lineas,mem?'En disco · '+mem.asociaciones.length+(mem.asociaciones.length===1?' asociación':' asociaciones')+' y '+mem.reglas.length+(mem.reglas.length===1?' regla.':' reglas.'):'Aún no hay un aprendizaje de ciencias guardado.','Usa /guardar59 para conservar lo comprobado o /olvidar59 seguido del nombre.'].join('\n')
 }
 function olvidar(valor,p,save){
  const nombre=normal59(valor)
  if(!nombre)return 'Indica la expresión o la regla. Para quitar todos los aprendizajes de ciencias usa /olvidar59 todo confirmar.'
  const todo=nombre==='todo confirmar'
  const ws=preparar().claves59(nombre)
  const quitar=d=>({...d,asociaciones:d.asociaciones.filter(x=>!todo&&!same(ws,x.ws)),reglas:d.reglas.filter(x=>!todo&&x.nombre!==nombre),rutas:(d.rutas||[]).filter(x=>!todo&&x.nombre!==nombre&&!x.ruta.includes(nombre))})
  const sig=quitar(datos(p)),prev=p.aprendiz59&&{...p.aprendiz59,rutas:p.recorridos60||[]}
  const suma=x=>x.reglas.length+x.asociaciones.length+x.rutas.length
  if(suma(sig)===suma(actual)&&(!prev||suma(quitar(prev))===suma(prev)))return 'No localicé ese aprendizaje en el cuaderno de ciencias.'
  if(prev)escribir(p,save,quitar(prev))
  actual=sig;cambiarTema()
  return todo?'Retiré las asociaciones y reglas de ciencias del hilo y del perfil activo. Los respaldos no cambian.':'Retiré ese aprendizaje de ciencias. Los respaldos no cambian.'
 }
 function asociar(texto,f,p,save,fija=false){
  if(!etiquetaSegura59(texto)||!f)return 'Necesito una expresión breve, sin datos personales, y un tema del catálogo.'
  // Una expresión del usuario puede remitir a una ficha. No cambia su contenido.
  const sinArticulo=normal59(texto).replace(/^(?:(?:el|la|los|las|una|un) )+/,'')
  const conocidos=indice.exactos(sinArticulo)
  if(conocidos.length&&!conocidos.includes(f))return 'Ese nombre ya corresponde a otro concepto. Elige un nombre personal que no cambie una definición científica.'
  const net=preparar(),ws=net.claves59(texto)
  if(!ws.length||ws.length>10||ws.some(x=>x.length>28)||!etiquetaSegura59(ws.join(' ')))return 'Necesito entre una y diez palabras distintivas, sin cifras ni datos privados.'
  const d=datos(p),siguiente=copiar(d),anterior=d.asociaciones.find(x=>same(ws,x.ws))
  siguiente.asociaciones=siguiente.asociaciones.filter(x=>!same(ws,x.ws))
  if(siguiente.asociaciones.length>=48)return 'Ya hay 48 asociaciones. Puedes retirar una con /olvidar59.'
  const tmp={...net.blank(),lessons:siguiente.asociaciones}
  const destino='f.'+f.id
  if(!net.asociar59(tmp,texto,destino,anterior?.target===destino?'':anterior?.target??''))return 'No pude comprobar la asociación.'
  siguiente.asociaciones=tmp.lessons
  const prueba=net.preview(tmp,texto)
  if(prueba.mode!=='personal'||prueba.key!==destino)return 'La nueva pista se confunde con otra. Necesito una expresión más distintiva.'
  if(fija){
   const paraGuardar=copiar(p.aprendiz59??vacio())
   paraGuardar.asociaciones=paraGuardar.asociaciones.filter(x=>!same(x.ws,ws))
   if(paraGuardar.asociaciones.length>=48)return 'El perfil ya contiene 48 asociaciones. Retira alguna con /olvidar59.'
   paraGuardar.asociaciones.push(copiar(tmp.lessons.at(-1)))
   escribir(p,save,paraGuardar)
  }
  actual=siguiente
  return (anterior?'Actualicé':'Relacioné')+' «'+texto+'» con '+f.nombre+'. '+(fija?'Guardé esa pista en el perfil.':'Lo recordaré en este hilo. Usa /guardar59 si quieres conservarlo.')
 }
 function buscar(q,p){
  if(!datos(p).asociaciones.length)return null
  const net=preparar(),tmp={...net.blank(),lessons:datos(p).asociaciones}
  let a=net.preview(tmp,q)
  const palabras=net.claves59(q)
  // En una pregunta larga el contexto puede diluir una pista de dos palabras.
  // Si están todas presentes, reevalúa la pista aislada con la misma red y
  // exige la coincidencia del fragmento original al reformular la pregunta.
  const posibles=tmp.lessons.filter(x=>x.ws.every(w=>palabras.includes(w)))
  if(new Set(posibles.map(x=>x.target)).size>1)return {duda:'Reconozco varias pistas personales. ¿Cuál quieres que aplique aquí?'}
  if(posibles.length===1)a=net.preview(tmp,posibles[0].ws.join(' '))
  if(a.mode==='uncertain')return {duda:'La frase se parece a dos pistas tuyas. ¿Qué concepto querías usar?'}
  if(a.mode!=='personal')return null
  const claves=net.claves59(q)
  const leccion=tmp.lessons.filter(x=>x.target===a.key&&x.ws.every(w=>claves.includes(w))).sort((a,b)=>b.ws.length-a.ws.length)[0]
  if(!leccion)return null
  return {f:indice.porId.get(a.key.slice(2)),pistas:a.cues,ws:leccion.ws}
 }
 function sugerencia(texto){
  preparar()
  const r=red.preview(publico,texto)
  if(!r.key||!r.solid)return null
  return {f:indice.porId.get(r.key.slice(2)),pistas:r.cues,margen:r.margin}
 }
 function estado(p){
  preparar()
  const {topics,deck,turnsReviewed,links,userLinks,updates}=red.stats({...publico,lessons:datos(p).asociaciones})
  return {topics,deck,turnsReviewed,links,userLinks,updates}
 }
 function anunciar(r,m){
  const sig=proximo(m,r)
  anunciada=sig?{nombre:r.nombre,x:sig[0],y:sig[1]}:null
  return sig?' Para x = '+sig[0]+' predigo '+sig[1]+'. Dime el valor real con «Para '+sig[0]+' da …».':' Elige otra entrada con «Calcula '+r.nombre+' con 7» antes de dar el valor correcto.'
 }
 function regla(q,p,save){
  if(recorrido?.ruta||(actual?.rutas??p.recorridos60)?.length||/\b(?:combinaci[oó]n|composici[oó]n)\b/iu.test(q)){
   const respuesta=caminos.turno(q,recorrido,datos(p),(r,fallo)=>{
    if(p.recorridos60?.some(x=>x.nombre===r.nombre)){
     const rutas=p.recorridos60.map(x=>x.nombre===r.nombre?{...x,fallo}:x)
     escribir(p,save,{...p.aprendiz59,rutas})
    }
   })
   if(respuesta){recorrido=null;listas=null;ultimo='';anunciada=null;return respuesta}
  }
  const encontrada=reutilizar60(q,listas,{reglas:(actual??p.aprendiz59)?.reglas||[],perfil:p})
  if(encontrada){cambiarTema();listas=encontrada.estado;return encontrada.texto}
  listas=null
  const r60=transferir60(q,(actual??p.aprendiz59)?.reglas,recorrido,actual?.rutas??p.recorridos60)
  if(r60){cambiarTema();recorrido=r60.estado;return r60.texto}
  recorrido=null
  let raw=q.toLowerCase().normalize('NFC').replace(/[¿?¡!]/gu,'').replace(/[−–]/gu,'-').replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).trim().replace(/[.]$/,'')
  const ens=raw.match(/^(?:\/regla59|(?:aprende|deduce|descubre|te enseño|infiere)(?: la| una)? (?:regla|funcion|secuencia)(?: llamada)?) +([a-zñ]+)[ :]+(.+)$/u)
  if(ens){
   const nombre=ens[1],lista=pares(ens[2])
   if(!lista||!nombreV(nombre))return 'Usa un nombre corto y de 3 a 24 pares de enteros, por ejemplo «Aprende la regla nube: 1→4, 2→7, 3→10».'
   const d=datos(p)
   if(d.rutas.some(x=>x.nombre===nombre)||d.reglas.some(x=>x.nombre===nombre))return 'Ya hay una regla con ese nombre. Usa otro o retira la anterior con /olvidar59 '+nombre+'.'
   if(d.reglas.length>=12)return 'El cuaderno admite doce reglas. Puedes retirar una con /olvidar59.'
   if(new Set(lista.map(x=>x[0])).size!==lista.length)return 'Hay entradas repetidas. Necesito una sola salida para cada entrada distinta.'
   const m=inferir59(lista)
   if(m.estado!=='candidata')return 'Todavía no puedo elegir una regla. '+m.motivo+(entero(m.prueba)?' Añade el resultado para '+m.prueba+' y vuelve a pasar los ejemplos.':'')
   const r={nombre,ajuste:lista,controles:[],fallo:null}
   d.reglas.push(r);ultimo=nombre
   return 'Para '+nombre+' propongo '+m.formula+'. Coincide con los '+lista.length+' ejemplos. Otras fórmulas podrían encajar.'+anunciar(r,m)
  }
  const c=raw.match(/^(?:(?:comprueba|prueba|contrasta|valida)(?: la regla)? +([a-zñ]+)[,: ]+)?(?:para |con |x *= *)?(-?\d{1,7}) *(?:->|→|=>|=|da|vale|produce|sale|es) *(-?\d{1,7})$/u)
  const a=raw.match(/^(?:calcula|aplica|evalua|predice|cuanto da|cuanto vale|usa|prueba|\/usar59)(?: la regla)? +([a-zñ]+)(?: con| para| en| de)? *(?:x *= *)?(-?\d{1,7})$/u)
  const b=ultimo&&raw.match(/^(?:y |ahora )?(?:si x (?:es|vale) |con |para |x *= *)(-?\d{1,7})$/u)
  if(!a&&!b&&!c)return null
  const nombre=a?.[1]??c?.[1]??ultimo
  if(!nombre||!actual&&!p.aprendiz59)return null
  const d=datos(p),r=d.reglas.find(x=>x.nombre===nombre)
  if(!r)return null
  if(r.fallo)return 'La regla '+nombre+' está suspendida. El dato '+r.fallo.join(' → ')+' contradijo su predicción. Puedes enseñarme otra regla con un nombre nuevo.'
  const m=inferir59(r.ajuste),x=Number(a?.[2]??c?.[2]??b?.[1])
  if(!entero(x))return 'La entrada debe ser un entero entre −1 000 000 y 1 000 000.'
  const y=predecir59(m,x)
  if(!Number.isSafeInteger(y))return 'La predicción queda fuera de los enteros que puedo verificar.'
  ultimo=nombre
  const visto=[...r.ajuste,...r.controles].some(t=>t[0]===x)
  if(!c){
   anunciada=visto||!entero(y)?null:{nombre,x,y}
   return (r.controles.length<2?'Predicción provisional':'Predicción')+' para '+nombre+' con '+x+' · '+y+'. '+m.formula+'. Controles nuevos acertados · '+r.controles.length+'.'
  }
  const real=Number(c[3])
  if(!entero(real))return 'El control debe ser un entero entre −1 000 000 y 1 000 000.'
  if(!visto&&(anunciada?.nombre!==nombre||anunciada?.x!==x||anunciada?.y!==y))return 'No había anunciado una predicción para esa entrada. No la cuento como prueba. Elige una entrada nueva con «Calcula '+nombre+' con …».'
  if(real!==y){
   const nueva={...r,fallo:[x,real]},enDisco=p.aprendiz59?.reglas.some(z=>z.nombre===nombre)
   if(enDisco){
    const sig=copiar(p.aprendiz59)
    sig.reglas=sig.reglas.map(z=>z.nombre===nombre?nueva:z)
    escribir(p,save,sig)
   }
   r.fallo=[x,real];anunciada=null
   return 'Para '+x+' esperaba '+y+' y me indicas '+real+'. Suspendí la regla '+nombre+(enDisco?' también en el perfil guardado.':'.')+' Revisemos el dato o la fórmula.'
  }
  if(visto)return 'Ese ejemplo ya estaba en el ajuste o en los controles. No cuenta como evidencia nueva.'
  anunciada=null
  if(r.controles.length===8)return 'La predicción coincide. Ya hay ocho pruebas distintas registradas para esta regla.'
  r.controles.push([x,real])
  return 'Para '+x+' predije '+y+' y coincide con tu dato. '+(r.controles.length<2?'Falta un segundo control.'+anunciar(r,m):'Van '+r.controles.length+' controles nuevos acertados. Es evidencia limitada. Puedes usar /guardar59.')
 }
 return {borrar,cambiarTema,validar,asociar,buscar,sugerencia,estado,recordar,revisar,olvidar,regla}
}
