// Clasificación por dos lectores, seguida de evaluación de los criterios
// con etiquetas independientes. Solo el último ejemplo conserva texto.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {interpretar45,sinRegistro45} from './habla45.mjs'
import {evidencia46} from './evidencia46.mjs'
const limpio=t=>t.normalize('NFC').trim().replace(/\s+/gu,' ')
const clave=t=>limpio(t).toLowerCase().replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0]).replace(/[^\p{L}\d]+/gu,' ').trim()
const huella=t=>createHash('sha256').update(clave(t)).digest('hex')
const control=/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/u
const tipos=Object.freeze({observacion:'observación',hipotesis:'interpretación',separada:'conducta e interpretación',fuente:'declaración atribuida',incierta:'duda'})
const metodos=Object.freeze({directo:'Lectura inicial',separar:'Separar la conducta del motivo',reservar:'Mantener la afirmación completa en duda',consultar:'Preguntar ante desacuerdo'})
const lista=Object.keys(metodos)
const abstener=motivo=>({tipo:'incierta',observacion:'',hipotesis:'',fuente:'',motivo})
function inicial(q){
 const notas=interpretar45(q)?.notas||[]
 const o=notas.find(n=>n.tipo==='observacion')?.valor||''
 const h=notas.find(n=>n.tipo==='hipotesis')?.valor||''
 return {tipo:o&&h?'separada':o?'observacion':h?'hipotesis':'incierta',observacion:o,hipotesis:h,fuente:'',motivo:'Primera clasificación del lector de expresiones.'}
}
// Componer y poner en duda tienen distintos costes. Un desacuerdo nunca
// autoriza a afirmar como observado lo que otra lectura detecta como motivo.
function predecir(q,b){
 const a=inicial(q)
 const estructura=b||a
 const h=estructura.tipo==='separada'||estructura.tipo==='hipotesis'
 const reserva={tipo:'hipotesis',observacion:'',hipotesis:q,fuente:'',motivo:'La frase completa se conserva como una interpretación sin confirmar.'}
 const sinAcuerdo=abstener('Las dos lecturas no coinciden. Falta precisar qué se observó.')
 const misma=a.tipo===estructura.tipo
 const met={directo:a,separar:estructura,reservar:h?reserva:estructura,consultar:misma?estructura:sinAcuerdo}
 if(b&&b.tipo==='fuente')for(const k of lista.slice(1))met[k]=b
 return met
}
function decidir(met,k){
 const b=met.separar,r=met[k]
 if(['fuente','incierta'].includes(b.tipo))return b
 if(b.tipo==='hipotesis'&&r.observacion)return b
 if(b.tipo==='separada'&&r.tipo==='observacion')return b
 if(b.tipo==='separada'&&r.tipo==='separada')return b
 if(b.tipo==='observacion'&&met.directo.tipo==='hipotesis')
  return abstener('Una lectura detectó una posible atribución. Me falta una descripción más precisa.')
 return r
}
function votos(met,seguro){
 return Object.fromEntries(lista.map(k=>[k,(seguro?decidir(met,k):met[k]).tipo]))
}
function coste(x,y){
 if(x===y)return 0
 if(x==='incierta')return 1
 // Una atribución que se etiqueta toda como observación pierde su
 // advertencia. Una separación parcial sí retiene una hipótesis, aunque
 // no case con la referencia, y cuesta lo mismo que los demás errores.
 if(x==='observacion'&&['hipotesis','separada','fuente','incierta'].includes(y))return 6
 return 2
}
function puntuacion(casos){
 return Object.fromEntries(lista.map(k=>{
  let suma=0,aciertos=0,falsas=0
  for(const {votos,esperado} of casos){
   const c=coste(votos[k],esperado)
   suma+=c
   if(c===0)aciertos++
   if(c===6)falsas++
  }
  return [k,{coste:suma,aciertos,falsas,total:casos.length}]
 }))
}
function elegir(tabla,actual){
 return lista.reduce((a,k)=>tabla[k].coste<tabla[a].coste?k:a,actual)
}
function supera(x,y){
 return x.coste<y.coste&&x.falsas<=y.falsas&&x.aciertos>=y.aciertos
}
let calibracion
export function calibrar46(){
 if(calibracion)return calibracion
 const datos=JSON.parse(readFileSync(new URL('./datos/antecedentes46.json',import.meta.url),'utf8'))
 const usados=new Set()
 const filas=datos.map(({frase,esperado,grupo})=>{
  const id=huella(frase)
  if(usados.has(id))throw Error('Hay frases repetidas entre las dos etapas.')
  usados.add(id)
  return {votos:votos(predecir(frase,evidencia46(frase)),false),esperado,grupo}
 })
 const seleccion=puntuacion(filas.filter(x=>x.grupo==='seleccion'))
 const candidato=elegir(seleccion,'directo')
 const validacion=puntuacion(filas.filter(x=>x.grupo==='validacion'))
 const aceptado=supera(validacion[candidato],validacion.directo)
 const elegido=aceptado?candidato:'directo'
 for(const t of [seleccion,validacion]){for(const v of Object.values(t))Object.freeze(v);Object.freeze(t)}
 calibracion=Object.freeze({seleccion,candidato,validacion,elegido,aceptado})
 return calibracion
}
const etiqueta={observacion:'observacion',conducta:'observacion',hipotesis:'hipotesis',interpretacion:'hipotesis',ambas:'separada',separada:'separada',fuente:'fuente',duda:'incierta',incierta:'incierta'}
const familia=b=>b.tipo==='separada'?'mixtas':b.tipo==='hipotesis'?'atribuciones':'otras'
function contraprueba(b){
 if(!b||b.tipo!=='separada')return ''
 const alternativa=b.observacion+' para ayudar a alguien'
 const inversa=b.observacion+' para molestar a alguien'
 const c=evidencia46(alternativa),d=evidencia46(inversa)
 if(c?.tipo!=='separada'||d?.tipo!=='separada'||clave(c.observacion)!==clave(b.observacion)||clave(d.observacion)!==clave(b.observacion)||c.hipotesis===d.hipotesis)return ''
 return 'Al sustituir el motivo por dos propósitos opuestos, la conducta descrita se mantuvo. El texto por sí solo no prueba la intención.'
}
function texto(b,preguntas){
 const partes=[]
 if(b.tipo==='fuente')return 'Según '+(b.fuente||'la fuente citada')+', '+b.hipotesis+'. Queda como una declaración sin verificar.'
 if(b.tipo==='incierta')return 'No puedo separar con seguridad el hecho de la interpretación.'+(preguntas?' ¿Qué viste o escuchaste directamente?':'')
 if(b.observacion)partes.push('Lo que describes · '+b.observacion)
 if(b.hipotesis)partes.push('Interpretación pendiente · '+b.hipotesis)
 if(b.hipotesis)partes.push(b.observacion?'La conducta puede admitir otros motivos.':'Falta evidencia independiente para darlo por hecho.')
 return partes.join('\n')
}
export function revisor46(pulso=null){
 let ultimo=null,pendiente=null,total=0,cambios=0
 const grupos=new Map(),vistos=new Set()
 function borrar(){
  ultimo=pendiente=null;total=cambios=0;grupos.clear();vistos.clear()
 }
 const cancelar=()=>{pendiente=null}
 const soltar=()=>{ultimo=pendiente=null}
 function grupo(f){
  if(!grupos.has(f))grupos.set(f,{actual:calibrar46().elegido,filas:[],candidato:null,ultimoCambio:''})
  return grupos.get(f)
 }
 function revisar(q,{modo='chat',preguntas=true}={}){
  cancelar()
  if(typeof q!=='string'||q.length>1200||control.test(q)||q.trim().startsWith('/')||/[¿?]/u.test(q)||sinRegistro45(q))return null
  const frase=limpio(q).replace(/[.!]+$/u,'')
  if(!frase)return null
  const b=evidencia46(frase)
  if(!b||!Object.hasOwn(tipos,b.tipo))return null
  if(modo==='chat'&&b.tipo==='observacion'&&!/^(?:vi|observe|note|escuche|me di cuenta|veo|oigo|noto)\b/.test(clave(frase)))return null
  const f=familia(b),g=grupo(f),met=predecir(frase,b)
  const propuesta=decidir(met,g.actual)
  const id=huella(frase)
  const explicacion=contraprueba(b)
  ultimo={id,f,modo,lectura:met.directo.tipo,estructura:b.tipo,metodo:g.actual,resultado:propuesta,explicacion}
  pendiente={id,f,votos:votos(met,true)}
  const incierta=propuesta.tipo==='incierta'||met.directo.tipo!==b.tipo
  // Clasifico de nuevo la frase tras omitir el motivo atribuido. Solo
  // comunico una separación si la conducta aislada sigue siendo la misma.
  const aislar=()=>{
   if(propuesta.tipo!=='separada'||!propuesta.observacion)return null
   const solo=evidencia46(propuesta.observacion)
   if(solo?.tipo!=='observacion'||clave(solo.observacion)!==clave(propuesta.observacion))return null
   return 'Al quitar el motivo, aún puedo identificar la misma conducta. La intención sigue abierta.'
  }
  const extra=pulso?.paso('dialogo',incierta?'duda':'verificada',aislar).texto
  return {...propuesta,respuesta:texto(propuesta,preguntas)+(extra?'\n'+extra:'')}
 }
 function evaluar(valor){
  const x=clave(valor)
  if(!Object.hasOwn(etiqueta,x))return 'Elige observacion, hipotesis, separada, fuente o duda. No he registrado la etiqueta.'
  if(!pendiente)return 'Falta una lectura reciente sin evaluar. Indica una frase y luego clasifícala.'
  const {id,f,votos}=pendiente
  cancelar()
  if(vistos.has(id))return 'Ya evaluaste esa frase. No cuenta dos veces.'
  if(vistos.size>=128)return 'Se alcanzó el máximo de 128 etiquetas de sesión. Para empezar de nuevo usa /revision46 borrar.'
  vistos.add(id);total++
  const g=grupo(f)
  const esperado=etiqueta[x]
  g.filas.push({votos,esperado})
  const n=g.filas.length
  const base='Tu lectura · '+tipos[esperado]+'. Solo evalúa mi método. No confirma el hecho ni modifica tus notas.'
  if(n===4){
   const t=puntuacion(g.filas)
   g.candidato=elegir(t,g.actual)
   return base+'\nMétodo propuesto para '+f+' · '+metodos[g.candidato]+'. Lo comprobaré con cuatro frases distintas antes de decidir.'
  }
  if(n<8)return base+'\n'+(n<4?'Selección':'Validación')+' · '+(n<=4?n:n-4)+' de 4 en '+f+'.'
  const t=puntuacion(g.filas.slice(4)),previo=g.actual,k=g.candidato
  const acepta=k!==previo&&supera(t[k],t[previo])
  if(acepta){g.actual=k;cambios++}
  g.ultimoCambio=(acepta?'Cambio el método':'Mantengo el método')+' para '+f+' · '+metodos[g.actual]+'. Validación sobre cuatro etiquetas distintas. Coste anterior '+t[previo].coste+', candidato '+t[k].coste+'.'
  g.filas=[];g.candidato=null
  return base+'\n'+g.ultimoCambio
 }
 function informe(){
  const c=calibrar46(),x=c.validacion.directo,y=c.validacion[c.elegido]
  const lines=['Revisión automática activa · chat y Loto.',
   'Ajuste con ejemplos de la edición 45 · '+c.seleccion.directo.total+' de selección y '+x.total+' de validación. Antes '+x.aciertos+' aciertos, después '+y.aciertos+'.',
   'Método inicial · '+metodos[c.elegido]+'. Etiquetas de esta sesión · '+total+'. Cambios · '+cambios+'.']
  if(ultimo){
   const u=ultimo
   lines.push('Primera lectura · '+tipos[u.lectura]+'. Análisis de la estructura · '+tipos[u.estructura]+'.',
    'Última respuesta · '+tipos[u.resultado.tipo]+'. Método usado · '+metodos[u.metodo]+'.',
    u.resultado.motivo,u.explicacion)
   if(!pendiente)lines.push('Esa lectura ya no admite otra etiqueta.')
  }
  for(const [f,g] of grupos){
   if(g.ultimoCambio)lines.push(g.ultimoCambio)
   if(g.filas.length)lines.push('Evaluación de '+f+' · '+g.filas.length+' de 8.'+(g.candidato?' Candidato fijado · '+metodos[g.candidato]+'.':''))
  }
  return lines.filter(Boolean).join('\n')
 }
 function consultar(q){
  const x=clave(q)
  if(q==='/revision46 borrar'){borrar();return 'Borré la revisión y las etiquetas temporales.'}
  if(/^\/evaluar46(?:\s|$)/i.test(q))return evaluar(q.slice(10).trim())
  if(q==='/revision46'||['revisa tu criterio','como revisaste eso','por que lo interpretaste asi'].includes(x))return informe()
  if(!ultimo||q.startsWith('/'))return null
  const b=ultimo.resultado
  if(['que se puede observar','que observe','que fue observable','cual fue la conducta','que es un hecho','que vi'].includes(x))return b.observacion?'Describiste · '+b.observacion:'En esa frase no aislé una conducta observable.'
  if(['que estoy suponiendo','que estoy dando por hecho','que supuse','cual fue la interpretacion','cual es la hipotesis'].includes(x))return b.tipo==='fuente'?'La declaración procede de '+b.fuente+'. Falta verificarla.':b.hipotesis?'Interpretación pendiente · '+b.hipotesis:'No aislé un motivo en tu frase.'
  if(['quien lo afirma','quien lo dijo','quien lo conto','de donde sale eso','quien lo asegura'].includes(x))return b.tipo==='fuente'&&b.fuente?'La fuente que mencionaste es '+b.fuente+'.':'La última frase no identifica una fuente independiente.'
  if(['por que lo hizo','cual fue su intencion','que queria conseguir','eso prueba su intencion','eso demuestra que lo hizo a proposito'].includes(x))return 'No puedo confirmar el motivo a partir de tu relato.'+(b.hipotesis&&b.tipo!=='fuente'?' La explicación propuesta sigue en duda.':'')
  if(/^era (?:solo |solamente )?(?:una? )?(?:hipotesis|interpretacion|observacion|duda)$/.test(x))return evaluar(x.split(' ').at(-1))
  return null
 }
 return {borrar,cancelar,soltar,revisar,consultar,informe,pendiente:()=>!!pendiente,estado:()=>({total,cambios,metodos:Object.fromEntries([...grupos].map(([f,g])=>[f,g.actual]))})}
}
