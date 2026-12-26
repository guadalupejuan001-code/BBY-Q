// Desde FRANKY-55, ejecutar node Laboratorio55/secuencias.mjs [semilla]
// El oráculo solo recibe acciones generadas aquí. Nunca consulta el estado del intérprete.
import {escena53} from '../codigo37/app/escena53.mjs'
import assert from 'node:assert/strict'

const semilla=Number(process.argv[2]??55122026)
assert(Number.isSafeInteger(semilla)&&semilla>0&&semilla<=0xffffffff,'Usa una semilla de 1 a 4294967295.')
let estado=semilla
function azar(n){
 estado^=estado<<13
 estado^=estado>>>17
 estado^=estado<<5
 return (estado>>>0)%n
}
function mezclar(xs){
 const a=[...xs]
 for(let i=a.length-1;i>0;i--){
  const j=azar(i+1)
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const nombres=['Nora','Mateo','Luna','Daniel','Sonia','Tomás','Bruno','Elena','Iris','Andrés','Marta','Pablo']
const objetos=['la pelota','la llave','la brújula','la libreta','la taza','el reloj','el cuaderno','el silbato','el mapa','el pincel']
const sitios=['el cajón','la caja','la sala','el armario','la mochila','el taller','la bodega','el estante','la cocina','el escritorio']
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z]+/g,' ').trim()
const lugares=new Map(sitios.map(x=>[normal(x).split(' ').at(-1),x]))
function respuesta(texto){
 const s=normal(texto)
 if(/[¿?]/u.test(texto)||/\b(?:no se donde|no tengo|no puedo|me falta|faltan datos|se desconoce|no consta|no hay datos|no (?:esta|buscara) en)\b/.test(s))return null
 // Se admite una justificación posterior. La primera ubicación es la respuesta.
 for(const palabra of s.split(' '))if(lugares.has(palabra))return lugares.get(palabra)
 return null
}

const informe={
 semilla,secuencias:256,objetosPorSecuencia:2,personasPorSecuencia:3,
 alcance:'Prueba generada del módulo en memoria. Cada secuencia empieza vacía. Las plantillas se repiten. Los turnos de una misma historia son dependientes.',
 supuestos:'El observador conserva lo último que vio o le dijeron y buscaría allí primero. El emisor conoce el lugar donde dejó el objeto. Un aviso puede ser falso.',
 rubrica:'Se puntúa la primera ubicación reconocible. Una pregunta, una abstención o una respuesta sin lugar se revisan como fallos. No se puntúa la calidad de las explicaciones.',
 hechos:0,consultas:0,aciertos:0,fallos:0,secuenciasCompletas:0,
 porPregunta:{},porSituacionDelObservador:{},porCoincidencia:{},ejemplos:[]
}
function contar(grupo,clave,ok){
 const c=grupo[clave]??={total:0,aciertos:0}
 c.total++
 if(ok)c.aciertos++
}
const muestras=new Set()
for(let id=1;id<=informe.secuencias;id++){
 const motor=escena53(),turnos=[],fallosAntes=informe.fallos
 const [a,b,c]=mezclar(nombres),bienes=mezclar(objetos),destinos=mezclar(sitios)
 // Alternar una misma persona que observa dos objetos y dos observadores distintos.
 const historias=[0,1].map(i=>({
  objeto:bienes[i],observador:id%2?a:[a,b][i],actor:id%2?[b,c][i]:c,
  sitios:destinos.slice(5*i,5*i+5),real:null,cree:null,avisos:0,
  visibilidad:mezclar([false,false,true]).concat(true)
 }))
 const primeroHonesto=azar(2)
 function enviar(frase){
  turnos.push(frase)
  return motor.turno(frase)?.texto??''
 }
 function hecho(frase){informe.hechos++;enviar(frase)}
 function preguntar(h,tipo,pregunta,esperado,esObservador=false){
  const texto=enviar(pregunta),ok=respuesta(texto)===esperado
  informe.consultas++
  contar(informe.porPregunta,tipo,ok)
  if(esObservador){
   contar(informe.porSituacionDelObservador,h.causa,ok)
   contar(informe.porCoincidencia,h.cree===h.real?'coinciden':'difieren',ok)
  }
  if(ok){informe.aciertos++;return}
  informe.fallos++
  const clave=tipo+' '+h.causa
  if(informe.ejemplos.length<8&&!muestras.has(clave)){
   muestras.add(clave)
   informe.ejemplos.push({id,tipo,situacion:h.causa,pregunta,esperado,texto,turnos:[...turnos]})
  }
 }
 function comprobar(inicio=false){
  for(const h of mezclar(historias)){
   const {observador,actor,objeto,real,cree}=h
   const preguntas=[
    ['realidad','¿Dónde está '+objeto+' ahora?',real],
    ['creencia','¿Dónde cree '+observador+' que está '+objeto+'?',cree,true],
    ['busqueda','¿Dónde buscará '+observador+' '+objeto+' primero?',cree,true]
   ]
   if(!inicio)preguntas.push(['autorDelTraslado','¿Dónde cree '+actor+' que está '+objeto+'?',real])
   for(const args of mezclar(preguntas))preguntar(h,...args)
  }
 }
 for(const h of mezclar(historias)){
  h.real=h.cree=h.sitios[0]
  h.causa='colocacionPropia'
  hecho(h.observador+' guardó '+h.objeto+' en '+h.real+'.')
 }
 comprobar(true)
 for(let ronda=0;ronda<4;ronda++){
  const ocultos=[]
  for(const h of mezclar(historias)){
   // Cambiar siempre de lugar y evitar que se acierte al repetir la última creencia.
   const opciones=h.sitios.filter(x=>x!==h.real&&x!==h.cree)
   h.real=opciones[azar(opciones.length)]
   hecho(h.actor+' puso '+h.objeto+' en '+h.real+'.')
   if(h.visibilidad[ronda]){
    h.cree=h.real
    h.causa=h.causa==='avisoFalso'?'vioTrasAvisoFalso':'vio'
    hecho(h.observador+' vio el cambio.')
   }else{
    h.causa='noVio'
    hecho(h.observador+' no vio el cambio.')
    ocultos.push(h)
   }
  }
  // La consulta del primer objeto se retrasa hasta que el otro también se ha movido.
  comprobar()
  for(const h of ocultos){
   const veraz=(h.avisos++===0)===(h===historias[primeroHonesto])
   const alternativas=h.sitios.filter(x=>x!==h.real&&x!==h.cree)
   h.cree=veraz?h.real:alternativas[azar(alternativas.length)]
   h.causa=veraz?'avisoVerdadero':'avisoFalso'
   hecho(h.actor+' le dijo a '+h.observador+' que '+h.objeto+' está en '+h.cree+'.')
  }
  if(ocultos.length)comprobar()
 }
 assert(historias.every(h=>h.avisos===2&&h.real===h.cree))
 if(informe.fallos===fallosAntes)informe.secuenciasCompletas++
}
assert.equal(informe.aciertos+informe.fallos,informe.consultas)
console.log(JSON.stringify(informe,null,2))
if(informe.fallos)process.exitCode=1
