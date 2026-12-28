// Serie local escrita tras fijar las huellas de los dos módulos.
// Las permutaciones de fuente y de orden de llegada comparten estructura.
// En los retos adicionales se ensayan construcciones menos regulares.
import {vigencia73} from '../../../codigo37/app/razonarVigencia73.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const huellas=readFileSync(new URL('../../../Pruebas73/profundizacion/vigencia/motor.sha256',import.meta.url),'utf8').trim()
for(const f of huellas.split('\n')){
 const [firma,ruta]=f.split('  ')
 const calculada=createHash('sha256').update(readFileSync(new URL('../../../'+ruta,import.meta.url))).digest('hex')
 if(calculada!==firma)throw Error('El motor no coincide con el usado para las variaciones. Revisa '+ruta)
}
const pruebas=[]
function prueba(serie,turnos,pregunta,esperado){
 const filas=turnos.flatMap((turno,i)=>turno.split('.').map((s,j)=>({i:i+1,j:j+1,s:s.trim()})).filter(f=>f.s))
 const r=vigencia73(pregunta,filas)
 const trazable=!r||r.evidencia.length&&r.evidencia.every(e=>filas.some(f=>f.s===e.contenido&&f.i===e.turno&&f.j===e.clausula))
 const recibido=r===null?'ceder':r.estado==='contradiccion'?'conflicto':r.estado==='desconocido'?'sin dato':r.valor
 pruebas.push({serie,turnos,pregunta,esperado,recibido,trazable:!!trazable,acierto:!!trazable&&esperado===recibido,frase:r?.texto??null})
}
for(const [a,b,c,obj,lugar1,lugar2] of [
 ['Ilya','Mica','Dena','furnio','cobertizo','desván'],
 ['Delia','Gus','Aaron','querno','baúl','muelle'],
 ['Yuri','Fran','Tania','zunel','hangar','granero'],
 ['Mikel','Violeta','Laur','gromal','cajón','armario']
]){
 const fuentes=[a,b]
 for(const asignacion of [[lugar1,lugar2],[lugar2,lugar1]]){
  const afirmaciones=fuentes.map((x,i)=>x+' dice que el '+obj+' está en el '+asignacion[i])
  for(const orden of [afirmaciones,[...afirmaciones].reverse()]){
   for(const [i,fuente] of fuentes.entries()){
    prueba('fuente y orden',orden,'¿Dónde está el '+obj+' según '+fuente+'?',asignacion[i])
    prueba('atribución inversa',orden,'¿Quién afirma que el '+obj+' está en el '+asignacion[i]+'?',fuente)
   }
   prueba('fuente ausente',orden,'¿Dónde está el '+obj+' según '+c+'?','sin dato')
   prueba('oposición',orden,'¿Se contradicen ambas personas?','conflicto')
  }
 }
}
const retos=[
 [['Reservé un viaje el lunes. En realidad es el jueves'],'¿Qué día será el viaje?','jueves'],
 [['El próximo coloquio es el martes','Nos lo han reprogramado para el viernes'],'¿Qué día es el coloquio?','viernes'],
 [['La inauguración es el jueves','La exposición comienza el jueves','Aplazaron la exposición hasta el martes'],'¿Cuándo es la inauguración?','ceder'],
 [['El camión estaba en Jaén','El tractor estaba en Foz','Perdona, estaba en Utrera'],'¿Dónde estaba el camión?','ceder'],
 [['El libro iba a Pamplona','El remitente cambió el destino del libro a Vigo'],'¿Qué destino tiene el libro ahora?','Vigo'],
 [['El tejido es gris','Perdón, no es gris'],'¿De qué color es el tejido?','sin dato'],
 [['La sesión es a las 11:20','La adelantaron a las 08:45'],'¿A qué hora es la sesión?','08:45'],
 [['La carrera es el sábado','Me dijeron que tal vez la pasarían al viernes'],'¿Cuándo es la carrera?','ceder'],
 [['El autobús de Ayamonte llega el lunes','El autobús de Cangas llega el jueves','Corrijo, el viernes'],'¿Cuándo llega el autobús de Ayamonte?','ceder'],
 [['El cuaderno es de seda','Han cambiado el material del cuaderno por lino'],'¿De qué material es el cuaderno?','lino'],
 [['Conforme a la jefa, la cerradura está rota','El técnico afirma que la cerradura está intacta'],'¿Coinciden sobre la cerradura?','conflicto'],
 [['Ivo dice que el vental flurea','Beatriz niega que el vental flurea'],'¿Hay alguna contradicción?','conflicto'],
 [['Nilo dice que el informe es falso','Luis sostiene que el informe es verdadero'],'¿Comparten la misma opinión?','conflicto'],
 [['Según Lía, el farol está apagado','Según Sil, el farol no está apagado'],'¿Hay un desacuerdo?','conflicto'],
 [['Según Nina, la silla es amarilla','Elías indica que la silla es cómoda'],'¿Están de acuerdo?','ceder'],
 [['Pilar asegura que la clase del martes es en Lugo','Pilar rectifica, la clase del martes es en León'],'¿Dónde será la clase del martes según Pilar?','León'],
 [['Según Alda, el lunes sale el barco','Según Gabi, el martes sale el barco','Gabi rectifica, sale el miércoles'],'¿Cuándo sale el barco según Alda?','lunes'],
 [['Según Alda, el lunes sale el barco','Según Gabi, el martes sale el barco','Gabi rectifica, sale el miércoles'],'¿Cuándo sale el barco según Gabi?','miércoles'],
 [['El correo dice que el evento será el miércoles','La web dice que el evento será el jueves'],'¿Existe algún conflicto entre lo que dicen?','conflicto'],
 [['Dicen que mi vuelo podría salir el sábado','No hay nada confirmado'],'¿Qué día sale mi vuelo?','ceder'],
 [['Sonia dice que enviará pan','Memo dice que enviará té'],'¿Qué enviará Memo?','té'],
 [['El plano indica que el recinto queda al este','El letrero indica que queda al sur'],'¿Qué dirección indica el letrero?','sur'],
 [['La lección estaba fijada para mañana','La suspendieron y todavía no sé cuándo será'],'¿Cuándo será la lección?','sin dato'],
 [['La ruta empieza en Salamanca','Cambió el final de la ruta a Osuna'],'¿Dónde empieza la ruta?','ceder']
]
for(const [turnos,pregunta,meta] of retos)prueba('retos variados',turnos,pregunta,meta)
const resumen={}
for(const p of pruebas){
 const r=resumen[p.serie]??={aciertos:0,total:0}
 r.total++
 if(p.acierto)r.aciertos++
}
console.log(JSON.stringify({huellas,resumen,pruebas},null,2))
