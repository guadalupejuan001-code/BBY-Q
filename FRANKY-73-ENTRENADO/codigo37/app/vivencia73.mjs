// Recuperar acciones y complementos para formular una continuación.
// Se descartan hipótesis, dudas sobre la persona gramatical y segmentos
// cuya transposición no esté respaldada por la conjugación de FRANKY.
import {analizarVerbo56,conjugar56} from './verbos56.mjs'
import {normal59} from './indice59.mjs'
import {grupo} from './semlexico72.mjs'
const segunda=new Map(Object.entries({yo:'tú',me:'te',mi:'tu',mis:'tus',mio:'tuyo',mia:'tuya',conmigo:'contigo',nuestro:'su',nuestras:'sus',nuestra:'su',nuestros:'sus',nos:'se',nosotros:'ustedes',nosotras:'ustedes'}))
const salto=grupo('y pues bueno anoche hoy ahora luego ya al ayer tarde vez entonces yo hasta apenas total a veces asi ahi aca desde hace años dias meses semanas la lo primera de que mi me aun antes justo rato otro despues igual eso si nos ni no es nunca por fin como siempre cada tambien nomas cuando pero aunque sin')
const tema=grupo('vida año tiempo veces casa cosa caso persona momento rato lado parte primera ayer noche semana idea final ganas mismo bueno otra ejemplo forma unico unica malo dia alegria pena cabeza')
const enlace=grupo('que por con el la un una los las unos unas mi mis al para ya y también luego en mas nomas de a sin del su sus se tu tus mucho tanta hasta despues antes me en como si donde')
const descartar=grupo('ser estar tener poder querer deber llamar parecer haber gustar saber pensar creer decir sentir preocupar necesitar ir venir aprender entender')
const recordar=grupo('recordar acordar extrañar echar')
const n=normal59
function cambia(w){
 if(w==='mí')return 'ti'
 return segunda.get(n(w))||(/(?:ar|er|ir)me$/u.test(w)?w.slice(0,-2)+'te':w)
}
function accion(s){
 const ws=s.replace(/\s+(?:j[ajeis]+|xd)$/iu,'').match(/[\p{L}\p{N}]+/gu)??[]
 if(ws.length<3||ws.length>24)return
 let i=0
 // Una forma de primera y tercera persona necesita una pista inequívoca.
 for(;i<ws.length-1;i++){
  const w=ws[i]
  const opciones=analizarVerbo56(w).filter(a=>a.persona&&!a.sinTilde)
  const v=opciones.find(t=>t.persona===1&&t.modo!=='subjuntivo')
  if(!v){
   if(!salto.has(n(w))&&!/^\d+$/.test(w))return
   continue
  }
  if(descartar.has(v.lema)||v.tiempo!=='pasado'||new Set(opciones.map(v=>v.lema)).size>1||ws.slice(0,i).some(t=>['si','no','nunca','ni','mi','mis','su','que'].includes(n(t))))return
  if(opciones.some(t=>t.persona===3)&&!ws.slice(0,i).some(t=>['yo'].includes(n(t))))return
  const plural=v.numero==='plural'
  const verbo=conjugar56(v.lema,v.tiempo,plural?3:2,v.numero,v.modo)
  if(!verbo||verbo===w)return
  const siguientes=ws.slice(i+1)
  const corte=siguientes.findIndex(x=>['pero','porque','y','cuando','aun','aunque','pues','que','mientras','entonces','para','segun','hasta'].includes(n(x)))
  const objeto=siguientes.slice(0,corte<0?7:Math.min(corte,7))
  if(corte<0&&siguientes.length>7)return
  if(!objeto.length||enlace.has(n(objeto.at(-1)))||objeto.some(x=>['te','ti','tu','tus','le','dije','yo','elijo','eres'].includes(n(x))))return
  if(!objeto.some(x=>n(x).length>=4&&!tema.has(n(x))&&!enlace.has(n(x))))return
  const cliticos=[]
  for(let j=i-1;j>=0&&['me','nos','lo','le','les','la','las','los','se'].includes(n(ws[j]));j--)cliticos.unshift(cambia(ws[j]).toLowerCase())
  if(objeto.some(w=>analizarVerbo56(w).some(v=>v.persona===1&&!v.sinTilde)))return
  if(!plural&&cliticos.includes('se')&&n(ws[i-1])==='nos')return
  const exp=[...cliticos,verbo,...objeto.map(cambia)].join(' ')
  if(exp.length>58||/\b(?:undefined|null)\b/u.test(exp))return
  return {exp,lema:v.lema,pasado:v.tiempo==='pasado'}
 }
}
export function sucesos73(q){
 const frases=q.split(/[¡!;:,….\n]+|\s+(?:pero|aunque|mientras|y)\s+/iu)
 return frases.filter(Boolean).map(accion).filter(Boolean)
}
export function enlazarVivencia73(x,escena,antes,sumar){
 const {a,historia:h,q}=x,{p,hay}=a
 if(/[«»“”"]/.test(q)||p.length>50||hay('podria seria hubiera ojala habria quisiera queria'))return
 const eventos=sucesos73(q)
 escena.eventos=eventos
 const evento=eventos.at(-1),previo=antes?.eventos?.at(-1)
 const humor=escena.humor
 const cambio=hay('ahora resulta total termine acabe igual apenas final termino acabo cambio sorpresa todavia')
 const contraste=hay('aunque pero ni aun sino mientras pesar encima resulta')
 const logro=hay('fin primera logre consegui finalmente rato meses semanas años esperaba costado')
 const recuerdo=hay('infancia niño niña chicos niños chico chica pequeña pequeño antes abuelo abuela papa mama casa acostumbraba siempre solia años')
 const esDetalle=p[0]==='y'||p[0]==='porque'||p[0]==='es'&&p[1]==='que'||hay('ademas encima tambien hasta aun')
 if(eventos.length>1&&(contraste||cambio||humor)&&eventos[0].exp!==evento.exp&&evento.pasado){
  sumar((humor?'Jajaja, ¡primero ':'¡Primero ')+eventos[0].exp+' y luego '+evento.exp+'! '+(humor?'Vaya historia.':'No me esperaba ese giro.'),2.04,'secuencia')
 }
 if(evento&&evento.pasado&&previo&&cambio&&previo.exp!==evento.exp&&!hay('cambiando cierto nuevo tema')){
  sumar('Después de que '+previo.exp+', ¿te esperabas que fuera a pasar eso?',1.21,'consecuencia')
 }
 if(evento&&evento.pasado&&!recordar.has(evento.lema)&&!hay('ni nunca ayer todavia siempre')){
  if(humor&&esDetalle)sumar('Jajaja, ¡y luego '+evento.exp+'!',1.93,'remate')
  if(!humor&&esDetalle&&hay('hasta incluso tambien encima'))sumar('Y encima '+evento.exp+'.',1.01,'secuencia')
  if(logro&&!humor&&hay('fin logre consegui finalmente'))sumar('¡Al fin '+evento.exp+'! ¿Fue como te lo imaginabas?',1.98,'llegada')
  if(!h.length&&logro&&!humor)sumar('¿Y qué tal te sentiste cuando '+evento.exp+'?',1.24,'cambio')
  if(!h.length&&!humor&&!contraste&&!cambio&&!logro)sumar('¿Cómo fue que '+evento.exp+'?',1.05,'apertura')
 }
 if(h.length&&evento&&humor&&!esDetalle&&evento.pasado)
  sumar('Jajaja, me imaginé el momento en que '+evento.exp+'.',1.73,'imagen')
 if(evento&&recordar.has(evento.lema)&&evento.lema!=='echar'&&recuerdo)
  sumar('¿Qué es lo primero que te viene a la cabeza de esa época?',1.5,'recuerdo')
 if(!evento&&previo&&previo.pasado&&hay('porque')&&esDetalle)
  sumar('Ah, con razón '+previo.exp+'.',1.7,'causa')
 if(recuerdo&&hay('cuando chico chica niño niña infancia solia pequeña pequeño')&&!hay('hijo hija')&&p.length>=7)
  sumar('Se nota que tienes bien presente ese recuerdo. ¿Qué te lo trajo a la cabeza hoy?',1.36,'recuerdo')
 if(escena.humor&&previo&&previo.pasado&&hay('imaginate resulta encima todavia peor siquiera nunca'))
  sumar('Jajaja, y eso que '+previo.exp+'.',1.52,'giro')
}

// Pregunta retórica en un relato y reciprocidad al hablar de emociones.
// No presentar una inferencia sobre motivos como un hecho.
export function aparte73(q,a,historia,modo){
 if(!historia.length||!/[?¿]/u.test(q)||q.length>350)return
 const h=historia.at(-1)
 if(!h.persona&&!h.afecto&&!h.relato)return
 const {hay,p}=a
 if(hay('recuerdas donde cuantas cuantos definicion significa recomiendo como tarea calcula hipotesis resolver historia'))return
 const empieza=normal59(q.slice(Math.max(0,q.lastIndexOf('¿'))))
 const interlocutor=hay('ti tu vos')&&hay('tambien igual alguna pasa pasado sientes recuerdas')
 if(interlocutor&&hay('cariño acuerdas recuerdos ruido olor sonido nostalgia miedo extrañas apena enamoras')){
  const sentido=hay('sonido ruido')?'Un sonido puede traerte de golpe todo un lugar.':hay('olor aroma')?'Un olor a veces trae un recuerdo entero.':'Puedo entenderlo por lo que me cuentas.'
  return 'No tengo vivencias propias como las tuyas. '+sentido
 }
 if(p.includes('por')&&p.includes('que')&&hay('me soy siento hago cuesta sale termino digo quedo acabo')&&/^por que /.test(empieza)&&!hay('eliges piensas dijiste dices tal crees')){
  const tension=h.afecto?.fondo==='ira'||hay('enojo molesto bronca coraje')
  if(tension)return 'Quizá en ese momento te sale más fácil evitar el conflicto, aunque por dentro te siga molestando.'+(modo.preguntas&&!modo.escucha?' ¿Te suena o va por otro lado?':'')
  if(hay('cuesta pena vergüenza verguenza miedo nervios decirlo'))
   return 'Tal vez pesa imaginar cómo van a reaccionar. Es solo una posibilidad.'+(modo.preguntas&&!modo.escucha?' ¿Qué te pasa justo antes?':'')
 }
 if(hay('mal raro rara feo fea terrible normal exagerado exagerada egoista')&&hay('querer sentir sienta quiera necesite prefiera necesitar')&&
   hay('rato tiempo solo sola solas silencio descansar espacio nadie')){
  return 'Tiene sentido que quieras un rato para ti. Eso puede convivir con el cariño que les tienes a los demás.'
 }
}
