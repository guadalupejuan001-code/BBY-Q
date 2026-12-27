// Enrutamiento conservador. Cuando la estructura no está cubierta, se cede
// el turno al hilo 71 y los motores especializados anteriores.
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {normal59} from './indice59.mjs'
import {dudoso62} from './regla62.mjs'
import {grupo,pos,hay,igual,copula,negacion,orden,causa,posesion,propiedad,correccion,anterior,ahora,
  tokens,clausulas,sinInicio,movimiento,mental,percepcion,articulo,cuantificadores} from './semlexico72.mjs'
import {registroRegla,preguntaRegla} from './semreglas72.mjs'
import {registrarEscena,preguntarEscena} from './semescena72.mjs'
import {registrarGrupo,consultarOrden} from './semgrupo72.mjs'
import {registrarRoles,registrarAccion,preguntarRoles} from './semroles72.mjs'
import {registrarDiscurso,preguntarDiscurso} from './semdiscurso72.mjs'
import {registrarObjetos,preguntarObjetos} from './semobjetos72.mjs'
import {registrarVinculos,preguntarVinculos} from './semvinculos72.mjs'
import {registrarRumbo,preguntarDireccion} from './semrumbo72.mjs'
import {registrarTiempo,preguntarTiempo} from './semtiempo72.mjs'
import {binario,falta} from './semrespuesta72.mjs'

const consultar=grupo('donde cuando quien quienes cual cuales cuanto cuantos cuantas como')
const omitir=grupo('para cada todos todas toda todo ninguno ningun ninguna cuando nadie alguien regla siempre nunca salvo excepto porque ejemplo queria imagine planeaba quise pense soñe quienes quien')
const omitirSujeto=grupo('en de del con sin a es son como que quien hoy ayer despues luego eso aqui')
const actitud=grupo('quiero gustaria necesito quisiera dime saber saberme decirme cuentame sabes recuerda recuerdas si')
const quitarInicio=new Set([...ahora,...anterior,...correccion,'y',',',':','pero'])
const esCorreccion=xs=>correccion.has(xs[0])||xs[0]==='me'&&xs[1]==='equivoque'
const restriccion=grupo('contradiccion contradicciones contradictorio contradictoria contradicen contradice contradigo compatibles incompatible incompatibles coherente incoherente')
function tiempo(xs,hechos){
 const ultimo=hechos.reduce((t,f)=>Math.max(t,f.tiempo),0)
 if(xs[0]==='desde'&&anterior.has(xs[1]))return ultimo+1
 if(hay(xs,anterior)&&!hay(xs.slice(1),orden))return xs.includes('ayer')?-1:-2
 if(hay(xs,ahora)||xs[0]==='al'&&xs[1]==='final')return ultimo+1
 return ultimo
}
function comparacion(c,xs){
 const {frase}=c
 const i=pos(xs,orden)
 if(i<1||i===xs.length-1||xs[i]==='primero'||xs[i]==='sigue')return null
 const a=frase(xs.slice(0,i).filter(x=>!copula.has(x)&&!negacion.has(x)))
 const b=frase(sinInicio(xs.slice(i+1),grupo('que a de del')))
 if(!a||!b||a.split(' ').length>3||b.split(' ').length>3)return null
 const r=['mayor','menor','supera'].includes(xs[i])?'mayor':'antes'
 const inv=['menor','despues','posterior'].includes(xs[i])
 return {s:inv?b:a,r,o:inv?a:b,positivo:!hay(xs,negacion)}
}
function predicado(c,xs){
 const {frase,h}=c
 const i=pos(xs,copula)
 if(i<0||i===xs.length-1||i>5)return null
 const sujeto=xs.slice(0,i).filter(x=>!negacion.has(x)&&!ahora.has(x))
 let s=frase(sujeto)
 if(!sujeto.length||['ella','el','eso','esto'].includes(s))s=h.sujeto
 const pred=xs.slice(i+1).filter(x=>!negacion.has(x)&&!ahora.has(x))
 if(!s||!pred.length||pred.length>4||omitirSujeto.has(sujeto[0])||hay(pred,grupo('que donde cuando quien yo si para con del de en y o como es esta')))return null
 const [r,o]=propiedad(sinInicio(pred,articulo))
 if(!o)return null
 return {s,r,o,positivo:!hay(xs,negacion)}
}
function estado(c){
 const {xs,vista,escribir,h}=c
 if(hay(xs,omitir)||xs.includes('si'))return null
 const a=vista?.a??xs
 const q=comparacion(c,a)??predicado(c,a)
 if(!q)return null
 const {s,r,o,positivo}=q
 const respuestas=[]
 const fuente=r==='color'?'adjetivo '+c.nombre(a.at(-1)):'relato'
 if(!vista?.soloMental)respuestas.push(escribir(s,r,o,{positivo,fuente}))
 for(const p of vista?.testigos??[])respuestas.push(escribir(s,r,o,{positivo,perspectiva:p,fuente:r==='color'?fuente:vista.soloMental?'creencia':'observación'}))
 if(!respuestas.length)return null
 h.sujeto=s
 if(r==='es'&&respuestas.length===1&&respuestas[0].estado==='registrado')return {ceder:true}
 return respuestas.find(x=>x.estado==='contradiccion')??respuestas[0]
}
function registrar(c){
 let {xs}=c
 if(dudoso62(xs.join(' '))){
  const i=pos(xs,percepcion)
  if(i>=0&&c.h.objeto&&c.h.persona&&c.hechos.some(f=>f.relacion==='en'&&igual(f.sujeto,c.h.objeto))){
   const p=i>0&&/^\p{Lu}/u.test(c.nombre(xs[i-1]))?c.nombre(xs[i-1]):c.h.persona
   c.escribir(c.h.objeto,'percepcion incierta','traslado',{perspectiva:p})
   return {ceder:true}
  }
  return null
 }
 if(!xs.length||cuantificadores.has(xs[0])||['quien','quienes'].includes(xs[0]))return null
 if(hay(xs,grupo('queria quise planeaba imagine soñe pensaba pedir termine ejemplo maquina plan idea compra'))||xs.includes('regla'))return null
 if(xs[0]==='si')return registroRegla(c)
 c.corregir=c.rectificar||esCorreccion(xs)
 if(c.corregir&&xs[0]==='me')xs=xs.slice(2)
 c.original=xs
 c.tiempo=tiempo(xs,c.hechos)
 if(xs[0]==='desde'&&anterior.has(xs[1]))xs=xs.slice(2)
 xs=sinInicio(xs,quitarInicio)
 if(xs[0]==='en'&&xs[1]==='realidad')xs=sinInicio(xs.slice(2),grupo(','))
 if(!xs.length||xs.includes('quien')||xs.includes('nadie'))return null
 c.xs=xs;c.vista=null
 const discurso=registrarTiempo(c)??registrarRumbo(c)??registrarVinculos(c)??registrarObjetos(c)??registrarDiscurso(c)
 if(discurso)return discurso
 if(xs.includes('compre'))return null
 const escena=registrarGrupo(c)??registrarRoles(c)??registrarEscena(c)
 if(escena)return escena
 return registroRegla(c)??estado(c)??registrarAccion(c)
}
function contradicciones(c){
 const {xs,aristas,consulta}=c
 if(!hay(xs,restriccion)||xs.includes('regla'))return null
 const filas=aristas()
 if(!filas.length)return null
 const vistos=new Set()
 for(const f of filas){
  const k=f.sujeto+'\0'+f.relacion+'\0'+f.objeto
  if(vistos.has(k))continue
  vistos.add(k)
  const d=consulta(f.sujeto,f.relacion,f.objeto)
  if(d.estado==='contradiccion')return d
 }
 return binario(false,'No encontré contradicciones entre los hechos vigentes de este relato.',filas.slice(-4),.65)
}
function preguntarRelacion(c){
 const {xs,consulta,frase,hechos,h}=c
 if(!hechos.length)return null
 if(xs.includes('como')&&xs.includes('es')&&xs.includes('a')){
  const i=xs.indexOf('como'),j=xs.indexOf('es'),k=xs.indexOf('es',i)
  if(j>0&&i>j+2&&k>i+1){
   const a=frase(xs.slice(0,j)),b=frase(xs.slice(j+2,i)),d=frase(xs.slice(i+1,k))
   if(a&&b&&d)return c.analogia(a,b,d)
  }
 }
 if(xs.includes('color')&&xs[0]==='que'){
  const objeto=frase(xs.slice(2).filter(x=>!copula.has(x)&&!posesion.has(x)))||h.sujeto
  if(objeto)return consulta(objeto,'color')
 }
 let a=xs
 const i=pos(xs,new Set([...mental,...percepcion]))
 let perspectiva=''
 if(i!==-1&&xs.includes('que')){
  perspectiva=c.nombre(xs[i+1]==='que'?xs[i-1]:xs[i+1])
  a=xs.slice(xs.indexOf('que',i)+1)
 }
 const j=pos(a,new Set([...causa,...posesion]))
 let q=comparacion(c,a)
 if(!q&&j>0){
  const s=frase(a.slice(0,j).filter(x=>!negacion.has(x))),o=frase(a.slice(j+1))
  const r=posesion.has(a[j])?'tiene':a[j]==='implica'?'implica':'causa'
  if(s&&o)q={s,r,o,positivo:!hay(a,negacion)}
 }
 if(!q)q=predicado(c,a)
 if(!q)return null
 const {s,r,o,positivo}=q
 if(!hechos.some(x=>igual(x.sujeto,s)||igual(x.objeto,s)))return null
 let d=consulta(s,r,o,{perspectiva})
 if(!positivo&&typeof d.valor==='boolean')d=binario(!d.valor,d.texto.slice(d.texto.indexOf('.')+2),d.evidencia,d.confianza)
 return d
}
function preguntar(c){
 c.xs=sinInicio(c.xs,grupo('y entonces pero'))
 return contradicciones(c)??consultarOrden(c)??preguntarTiempo(c)??preguntarDireccion(c)??preguntarVinculos(c)??preguntarObjetos(c)??
  preguntarDiscurso(c)??preguntarEscena(c)??preguntaRegla(c)??preguntarRoles(c)??preguntarRelacion(c)
}
function esPregunta(xs,texto){
 if(texto.includes('?')||texto.includes('¿')||consultar.has(xs[0])&&xs[0]!=='quien')return true
 const j=pos(xs,consultar)
 return j>0&&hay(xs.slice(0,j),actitud)||xs[0]==='que'&&xs[1]==='color'
}
export function leer(q,pausa,c){
 if(typeof q!=='string')return null
 if(pausa||/^\/(?:nuevo|pausa|salir|reiniciar-temas|loto|olvidar|escena borrar|contexto45 borrar)\b/iu.test(q)){
  c.borrar();return null
 }
 if(q.startsWith('/')||q.length>1200||/[\p{C}]/u.test(q))return null
 if(sinRegistro45(q)||reservado24(q)||/^(?:solo escucha|pausa el aprendizaje|no (?:aprendas|registres|analices|guardes)|esto es privado)\b/.test(normal59(q))){
  c.borrar();return null
 }
 const frases=q.split(/(?<=[.!?;])/u).map(x=>x.trim()).filter(Boolean)
 let r=null,rectificar=false
 for(const texto of frases){
  const t=tokens(texto)
  if(!t.xs.length||t.xs.length>100||t.xs.some(x=>x.length>64))continue
  if(esCorreccion(t.xs)&&t.xs.every(x=>correccion.has(x)||['me','equivoque',',',':'].includes(x))){
   rectificar=true
   continue
  }
  if(esPregunta(t.xs,texto)){
   // Una partícula interrogativa átona sin signos también podría ser
   // el sujeto de un traslado. No convertirla en un hecho ni seguir
   // afirmando la ubicación antigua con certeza si el objeto ya constaba.
   if(c.pendientes&&consultar.has(t.xs[0])&&movimiento.has(t.xs[1])&&
      texto.endsWith('.')&&texto.split(/\s/u)[0].toLowerCase()===t.xs[0]&&!/[¿?]/u.test(texto)){
    const k=t.xs.findIndex((x,i)=>i>2&&['en','a','al','sobre','dentro','hacia'].includes(x))
    const o=k>2?t.frase(t.xs.slice(2,k)):''
    if(o&&c.hechos.some(f=>f.relacion==='en'&&igual(f.sujeto,o))){
     c.pendientes.set(normal59(o),c.hechos.length)
     r=falta('¿Se trasladó '+o+' o es una pregunta sobre su ubicación?')
     continue
    }
   }
   const i=pos(t.xs,consultar)
   if(i>0&&hay(t.xs.slice(0,i),actitud)&&t.xs[0]!=='si')t.xs=t.xs.slice(i)
   r=preguntar({...c,...t,texto})
   continue
  }
  if(c.hechos.length+t.xs.length*3>2048)return falta('La memoria del relato está llena. ¿Abrimos otro hilo?')
  for(const xs of clausulas(t.xs,t.nombre)){
   const contexto={...c,...t,xs,rectificar,tiempo:tiempo(xs,c.hechos)}
   contexto.escribir=(s,r,o,op={})=>c.hecho(s,r,o,{tiempo:contexto.tiempo,corregir:contexto.corregir,fuente:'relato',...op})
   const d=registrar(contexto)
   if(d){rectificar=false;r=d.ceder?null:d}
  }
 }
 return r
}
