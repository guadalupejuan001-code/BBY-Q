import {resolverEsquemaRelacional73} from './resolverEsquemaRelacional73.mjs'
import {inferenciaRelacional73} from './resolverInferenciaRelacional73.mjs'
import {ligadura73} from './resolverLigadura73.mjs'
import {referenciaGramatical73} from './referenciaGramatical73.mjs'
import {vinculosRelato73} from './vinculosRelato73.mjs'
import {transicionesRelato73} from './transicionesRelato73.mjs'
import {cambioEje73} from './marcoPragmatico73.mjs'
import {readFileSync} from 'node:fs'
import {normal59,terminos59} from './indice59.mjs'
import {articulo,copula,mental,negacion,grupo,esColor} from './semlexico72.mjs'
import {recursosRelato72 as api} from './relato72.mjs'
import {foco73,observaciones73,rasgosFoco73,puntuacionFoco73} from './focoAbierto73.mjs'
import {escenaLibre73} from './leerEscenaLibre73.mjs'
import {cadenaContextual73} from './razonarCadenaContextual73.mjs'
import {eventoContextual73} from './seguirEventoContextual73.mjs'

const modelo=JSON.parse(readFileSync(new URL('./datos/focoAbierto73.json',import.meta.url)))
const alguno=(xs,...grupos)=>xs.some(x=>grupos.some(g=>g.has(x)))
const ks=s=>normal59(s).split(' ')
const palabras=s=>s.normalize('NFC').match(/[\p{L}\p{N}]+(?:[-_][\p{L}\p{N}]+)*/gu)??[]
const formato=f=>({turno:f.i,clausula:f.j,contenido:f.s,metodo:'atributo y referente del hilo'})
const atribucion=grupo('segun opinion opina vio piensa cree supon suponiendo supongamos creeria pensaria sucederia pasado antes originalmente sabria significado significa significan')
const impreciso=grupo('algo alguien nadie nada alguno alguna uno una otro otra otras otros ambos no ninguna ninguno distintos distinta distinto diferentes diferente cualquiera nueva nuevo igual sabe perdido pendiente indefinido desconocida desconocido cierto cierta mismo misma ahi alli eso estos esto aquello asi aquella el ella ellos ellas este ese')
const vacio=grupo('tal vez quizas quiza supongo creo sospecho parece posiblemente seguro probablemente podria puede seria puede me he olvide desconozco ignoro se mejor bueno gracias hola da acuerdo vale y o que aun todavia ni por favor dime si cuando donde quien cuanto cuantos cual porque bien mañana ayer perdon tampoco pues entonces me parece ya otra')
const tipoDia=grupo('lunes martes miercoles jueves viernes sabado domingo hoy mañana ayer')
const retomar=grupo('y ahora entonces finalmente nuevo me lo recuerdas dijiste era cual que como al final vuelve decirme a ya eso')
const memoria=grupo('ahora finalmente recuerdas dijiste decias era cual')
const cerrado=grupo('aqui estar ser en si hay seguro habia solo debe puede pueda podrias sabes tienes conoce posible cierto verdad habra muchas gracias bien saludos genial buenas bueno ok venga')
function tipo(q){
 const x=ks(q)
 if(x.includes('color'))return 'color'
 if(x.includes('dia'))return 'día'
 if(x.includes('donde')||x.includes('adonde'))return 'lugar'
 if(x.includes('quien'))return 'persona'
 if(x.includes('cuantos')||x.includes('cuantas'))return 'cantidad'
 if(x.includes('cuando'))return 'fecha'
 if(x.includes('llama'))return 'nombre'
 return null
}
const etiqueta=(q,f)=>tipo(q)??f?.atributo.join(' ')??'dato'
function preguntar(q,f){
 const k=etiqueta(q,f)
 const formas=new Map(palabras(q).map(w=>[normal59(w),w]))
 const asunto=(f?.sujeto??terminos59(q).filter(x=>x!==normal59(k))).map(t=>formas.get(t)??t).join(' ')
 const la=['persona','fecha','cantidad','hora'].includes(k)
 return '¿Puedes confirmar '+(la?'la ':'el ')+k+(asunto?' de «'+asunto+'»':'')+'?'
}
function duda(q,f,evidencia,conflicto=false){
 const pregunta=preguntar(q,f)
 return {valor:null,estado:conflicto?'contradiccion':'desconocido',confianza:0,evidencia,pregunta,
  decisivo:true,texto:(conflicto?'Hay datos incompatibles. ':'Me falta información. ')+pregunta}
}
function abierto(q,f,filas){
 if(!f||process.env.FRANKY_SIN_FOCO==='1')return null
 let vivos=[],vistos=[],baja=false
 for(const d of observaciones73(filas)){
  const r=puntuacionFoco73(rasgosFoco73(f,d),modelo.pesos)
  if(r<modelo.umbral)continue
  vistos.push(d)
  if(d.presunta)continue
  if(d.revision||d.invalida||!d.previo&&vivos.every(x=>x.previo))vivos=[]
  if(d.invalida){baja=true;continue}
  if(!d.previo||!baja)vivos.push(d)
  baja=false
 }
 if(!vistos.length)return null
 const evidencia=[...new Set(vistos.map(d=>d.f))].map(formato)
 const valores=new Set(vivos.map(d=>normal59(d.valor)))
 if(valores.size!==1)return duda(q,f,evidencia,valores.size>1)
 const valor=vivos.at(-1).valor
 return {valor,estado:'hipotesis',confianza:.8,texto:valor+'.',evidencia,decisivo:true,pasos:evidencia.length}
}
// Nunca completar una condición intermedia con la respuesta a otra pregunta.
// Una respuesta elíptica sólo puede llenar un hueco simple, en el turno siguiente.
function admitir(s,q){
 if(s.length>90||/[?!¿¡/:;=]/u.test(s))return null
 const ts=palabras(s)
 while(ts.length&&['es','fue','el','la','un','una','los','las','en','al','se','llama','era'].includes(normal59(ts[0])))ts.shift()
 if(!ts.length||ts.length>4)return null
 const x=ts.map(normal59),t=tipo(q)
 if(t==='día'&&ts.length===1&&tipoDia.has(x[0]))return ts[0]
 if(alguno(x,negacion,mental,copula,impreciso,vacio,cerrado)||ts.some(w=>/^\d+$/u.test(w)&&t!=='cantidad'&&t!=='fecha'))return null
 if(t==='color'&&!api.leer(ts.join(' ')).some(esColor))return null
 if(t==='cantidad'&&!api.leer(ts.join(' ')).every(t=>t.n!=null))return null
 if(t==='día')return null
 const valor=ts.join(' ')
 if(api.leer(valor).some(t=>t.v&&t.t[0]===t.t[0]?.toLowerCase()&&t.n==null&&!esColor(t)))return null
 if(!t&&!foco73(q)||ts.length>1&&!t&&ts.some(w=>/^\p{Ll}/u.test(w)))return null
 return valor
}
function compatible(q,r){
 if(!r?.pregunta||r.valor!=null||r.estado==='contradiccion')return false
 if(!tipo(q)&&!foco73(q)||!ks(q).some(k=>['que','cual','cuantos','cuantas','cuando','quien','donde','adonde','como'].includes(k)))return false
 const a=ks(r.pregunta)
 if(alguno(a,grupo('condicion regla alternativa alternativas comparacion premisa anterior antes quienquiera primero orden falta cumple faltan dondequiera')))return false
 return r.evidencia?.some(x=>['ligadura de argumentos y fuentes','referente y atributo','atributo y referente del hilo','cambio sin reemplazo','sustitución del valor comunicado','versión pendiente','Ubicaciones sucesivas','selección de argumentos'].includes(x.metodo))
}
function defecto(q,r){
 if(r?.valor==null)return false
 const v=ks(r.valor)
 if(v.includes('este')&&alguno(ks(q),grupo('hacia rumbo direccion donde orientacion punto')))return false
 if(!v.length||v.every(x=>impreciso.has(x)))return true
 if(v.length!==1||!ks(q).includes(v[0]))return false
 return ['dia','hora','material','color','idioma','lugar','nombre','sitio','destino','persona','alguien','cantidad','ciudad'].includes(v[0])
}
function elegir(q,filas,anterior,legado,respaldo,especial){
 const xs=ks(q)
 const temporal=xs.includes('antes')&&(xs.includes('o')||xs.includes('entre'))&&
  !alguno(xs.filter(x=>x!=='antes'),atribucion,mental)
 if(!temporal&&alguno(xs,atribucion,mental)||legado?.estado==='validada'||legado?.programa)return legado
 const viejo=legado??respaldo
 const eventos=transicionesRelato73(q,filas)??vinculosRelato73(q,filas)
 if(eventos?.decisivo)return eventos
 const e=eventoContextual73(q,filas,anterior)
 if(temporal&&!e)return legado
 const c=cadenaContextual73(q,filas,anterior)
 if(especial)return e??(c?.decisivo?c:legado)
 const gramatica=referenciaGramatical73(q,filas)
 const f=foco73(q)
 const dato=abierto(q,f,filas)
 const l=escenaLibre73(q,filas,anterior)
 if(viejo?.estado==='contradiccion'&&!dato&&!l&&!e&&!c?.decisivo)return legado
 // Una revisión respaldada por una declaración más reciente invalida
 // una prueba parcial que no haya leído ese cambio. Una hipótesis sin
 // evidencia cronológica no puede rehabilitar la versión anterior.
 const fin=r=>Math.max(0,...(r?.evidencia??[]).map(t=>t.turno??0))
 const revisa=grupo('cambio cambie cambiamos cambiado paso pasaron pasado relevo sustituyo sustituyeron reemplazo ahora rectifico corrijo retiro perdon error equivoque confundido intercambian intercambiaron perdio movio trasladaron nueva nuevo enmendar enmienda')
 const vigente=r=>r&&viejo?.decisivo&&fin(viejo)>fin(r)&&fin(viejo)>1&&
  filas.some(f=>f.i>fin(r)&&f.i<=fin(viejo)&&alguno(ks(f.s),revisa))
 const eje=cambioEje73(q,filas,l??dato??viejo)
 if(eje&&eje!=='ajeno')return duda(q,f,[...(l??dato??viejo).evidencia,{...formato(eje),metodo:'cambio sin reemplazo'}])
 if(eje==='ajeno'&&l?.valor&&viejo?.estado==='desconocido')return l
 if(vigente(e??dato??l??c))return legado
 if(e)return e
 if(gramatica&&!dato&&!xs.includes('mas')&&!xs.includes('menos')&&
  (gramatica.valor!=null||!viejo?.decisivo&&!l?.valor)&&viejo?.estado!=='contradiccion')return gramatica
 if(l?.estado==='contradiccion'&&c?.estado!=='contradiccion')return l
 if(l?.valor&&c?.estado==='desconocido'&&l.evidencia.length>1)return l
 if(c?.decisivo&&(c.pasos>1||c.estado==='contradiccion')&&!dato&&!l?.evidencia?.some(p=>p.turno>1&&p.relacion==='lugar'))return c
 if(dato&&(!l||dato.estado==='contradiccion'||dato.valor==null&&l.valor!=null))return dato
 if(l?.decisivo||l&&!viejo?.decisivo&&!viejo?.valor)return l
 if(c?.decisivo)return c
 if(c?.valor!=null&&!viejo?.valor&&viejo?.estado!=='contradiccion')return c
 if(!viejo?.decisivo&&defecto(q,viejo))return duda(q,f,viejo.evidencia??[])
 return legado
}
// Extender únicamente preguntas con un campo y un referente distintos.
// El nuevo referente tiene que estar declarado en el hilo.
function elipsis(q,anterior,filas){
 const f=anterior&&foco73(anterior)
 const t=palabras(q)
 if(!f||t.length>6||normal59(t[0])!=='y')return null
 t.shift()
 if(articulo.has(normal59(t[0])))t.shift()
 if(normal59(t[0])==='de')t.shift()
 if(!t.length||alguno(t.map(normal59),impreciso,copula,memoria,retomar))return null
 const sujeto=t.join(' ')
 if(!filas.some(o=>(' '+normal59(o.s)+' ').includes(' '+normal59(sujeto)+' ')))return null
 const otra='¿Qué '+f.atributo.join(' ')+' tiene '+sujeto+'?'
 const paso=abierto(otra,foco73(otra),filas)
 return paso?{otra,paso}:null
}
export function criterioContexto73(){
 let pendiente=null,memoriaBreve=null,ultima=null
 function borrar(){pendiente=memoriaBreve=ultima=null}
 function observar(filas,frases){
  if(!frases.length)return
  const p=pendiente
  pendiente=null
  if(frases.length===1&&p&&p.pruebas.every(x=>filas.includes(x))){
   const valor=admitir(frases[0],p.q)
   if(valor){
    const f=filas.at(-1)
    memoriaBreve={q:p.q,f,valor,pruebas:p.pruebas,
     evidencia:[...p.evidencia,{...formato(f),metodo:'aclaración del usuario',consulta:p.q}]}
    const tipo=etiqueta(p.q,foco73(p.q))
    return {estado:'hipotesis',valor,confianza:.85,evidencia:memoriaBreve.evidencia,
     texto:'Tomo «'+valor+'» como '+tipo+' para esta conversación.',conversacion:true}
   }
  }
  if(memoriaBreve){
   const {f,q,pruebas}=memoriaBreve
   const anclas=terminos59(q)
   if(!filas.includes(f)||!pruebas.every(x=>filas.includes(x))||filas.at(-1)!==f&&
    (!anclas.length||frases.some(s=>terminos59(s).some(k=>anclas.includes(k))||alguno(ks(s),negacion,grupo('cambio cambiaron movio corrijo rectifico')))))memoriaBreve=null
  }
 }
 function resolver({pregunta:q,filas,previa,legado,local,grafo,especial}){
  const xs=ks(q)
  const nuevo=previa&&!especial&&elipsis(q,ultima,filas)
  if(nuevo){
   ultima=nuevo.otra
   pendiente=null
   return nuevo.paso
  }
  if(ultima&&(previa||memoriaBreve?.q===ultima)&&xs.length<=6&&xs.every(k=>retomar.has(k))&&alguno(xs,memoria))q=ultima
  ultima=q
  pendiente=null
  const m=memoriaBreve
  if(m&&(normal59(m.q)===normal59(q)||foco73(q)&&foco73(q).clave===foco73(m.q)?.clave)){
   return {estado:'hipotesis',valor:m.valor,confianza:.85,evidencia:m.evidencia,texto:m.valor+'.',decisivo:true}
  }
  const respaldo=local?.decisivo?local:grafo??local
  let respuesta=elegir(q,filas,previa,legado,respaldo,especial)
  // El grafo conserva el enunciado completo y la procedencia de una
  // rectificación. Si hay acuerdo, dejarlos en su formato original.
  if(grafo?.estado==='conocido'&&grafo.evidencia?.some(e=>e.corregir)&&
    respuesta?.valor!=null&&normal59(respuesta.valor)===normal59(grafo.valor))return null
  if(process.env.FRANKY_SIN_ESTRUCTURA!=='1'&&!alguno(xs,atribucion,mental)&&!legado?.programa){
   const anterior=respuesta??respaldo
   // Resolver la definición local antes de escoger una coincidencia de
   // sujeto. Si la pregunta no nombra una relación definida, se delega.
   const definicion=resolverEsquemaRelacional73(q,filas,previa)
   const prueba=inferenciaRelacional73(q,filas,previa)
   // Los papeles de los interlocutores pertenecen al diálogo mismo.
   // El lector de sujetos de un relato no puede inferir que «te» lo
   // identifica con un personaje sólo por una coincidencia de nombres.
   const interlocutor=alguno(xs,grupo('te ti contigo vosotros ustedes'))
   const enlace=!especial&&!interlocutor&&ligadura73(q,filas,previa)
   const fuerte=anterior?.estado==='contradiccion'||anterior?.valor!=null
   const apoyo=[prueba,enlace].find(d=>d?.estado==='contradiccion')??[prueba,enlace].find(d=>d?.valor!=null)
   // Una derivación no puede rehabilitar información retirada ni perder
   // evidencia de un conflicto al que ya han llegado dos lectores.
   const retiro=anterior?.evidencia?.some(e=>['cambio sin reemplazo','versión pendiente'].includes(e.metodo))
   const regla=prueba?.evidencia?.some(e=>e.metodo==='regla con argumentos ligados')
   const acuerdo=anterior?.estado==='contradiccion'&&apoyo?.estado==='contradiccion'
   if(!retiro&&!acuerdo){
    if(definicion)respuesta=definicion
    else if(regla)respuesta=prueba
    else if(apoyo)respuesta=apoyo
    else if(!fuerte&&(prueba||enlace))respuesta=prueba||enlace
   }
  }
  const r=respuesta??respaldo
  if(!especial&&r?.valor!=null&&r.estado!=='contradiccion'&&!alguno(xs,atribucion,mental)&&
     ks(q).some(k=>['quien','cual','que','donde'].includes(k))&&r.evidencia?.length){
   // No convertir una expresión partitiva en una identificación.
   const v=ks(r.valor),alguna=grupo('ellos ellas ambos ambas dos alguien cualquiera varios varias alguna alguno')
   const partitiva=v.some(t=>alguna.has(t)&&t!=='dos')&&v.every(t=>alguna.has(t)||articulo.has(t)||['de','del','a','en'].includes(t))
   const indeterminada=filas.some(f=>{
    const a=ks(f.s)
    return a.some((t,j)=>['uno','una','alguno','alguna'].includes(t)&&a[j+1]==='de'&&
     a.slice(j+2,j+6).some(k=>alguna.has(k)))&&v.includes('dos')&&r.evidencia.some(e=>e.contenido===f.s)
   })
   if(partitiva||indeterminada)respuesta=duda(q,foco73(q),r.evidencia)
  }
  if(!especial&&r?.estado==='desconocido'&&r.evidencia?.length&&(tipo(q)||foco73(q))&&
   r.evidencia.some(e=>['versión pendiente','sustitución del valor comunicado'].includes(e.metodo))){
   respuesta=duda(q,foco73(q),r.evidencia)
  }else if(!respuesta&&compatible(q,r))respuesta=r
  if(compatible(q,respuesta)){
   const pruebas=filas.filter(f=>respuesta.evidencia.some(e=>f.i===e.turno&&f.j===e.clausula))
   if(pruebas.length)pendiente={q,pruebas,evidencia:respuesta.evidencia}
  }
  return respuesta
 }
 return {borrar,observar,resolver}
}
