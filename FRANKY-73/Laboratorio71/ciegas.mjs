import {correr} from '../Laboratorio60/lotes.mjs'
import fs from 'node:fs'
const A=[]
function trio(tipo,grupo,escenas,preguntas,esperado){
 escenas.forEach((p,i)=>A.push({tipo,grupo,turnos:[...p,...preguntas],esperado:esperado[i]}))
}
trio('composición','puerto',[
 ['Quien envía se llama sul y quien recibe se llama bar.','Rita recibió un anillo de parte de Olga.'],
 ['Quien recibe se llama sul y quien envía se llama bar.','Rita recibió un anillo de parte de Olga.'],
 ['Quien entrega se llama bar.','Rita recibió un anillo de parte de Olga.']
],['¿Y quién fue sul?'],['^Olga','^Rita','falta|no sé|sin defin'])
trio('composición','contradicción',[
 ['Quien da es tola.','Quien recibe es tola.','Lía le pasó la brújula a Inés.'],
 ['Quien da es tola.','Corrijo, quien recibe es tola.','Lía le pasó la brújula a Inés.'],
 ['Quien da es tola.']
],['¿Quién es tola?'],['contradic|ambigu','^Ines|^Inés','falta|no sé'])
trio('composición','herramientas',[
 ['Para pintar 7 puertas necesito 21 botes.'],
 ['Para pintar 7 puertas necesito 14 botes.'],
 ['Para pintar 7 puertas necesito 14 latas.']
],['Con 53 botes, ¿cuántas puertas completas puedo pintar?'],['^17 ','^26 ','falta|no sé'])
trio('composición','máquina',[
 ['Investiga esta máquina','-2 → 9, 0 → 1, 3 → 19'],
 ['Investiga esta máquina','-2 → 5, 0 → 1, 3 → 7'],
 ['Investiga esta máquina','0 → 1, 3 → 7']
],['¿Y con el 15?'],['^Sale 451','^Sale 31','faltan|insuficiente'])
trio('lenguaje libre','entregas',[
 ['Al que manda un paquete le decimos filo.','La carta salió de casa de Eva rumbo a Omar.'],
 ['Aquí filo es quien se queda el paquete.','Omar recibió la carta que le mandó Eva.'],
 ['Alguien mandó una carta.']
],['En esta historia, ¿a quién llamarías filo?'],['\\bEva\\b','\\bOmar\\b','falta|no sé|no tengo|necesito'])
trio('lenguaje libre','perspectiva',[
 ['Vi que Iván guardó el mapa en el cajón. Sin que él se enterara lo moví al armario.'],
 ['Iván vio cómo cambié el mapa del cajón al armario.'],
 ['Moví el mapa. No sé si Iván estaba mirando.']
],['¿Dónde cree Iván que está el mapa?'],['cajón','armario','no sé|falta|no tengo|no se puede'])
trio('lenguaje libre','plan',[
 ['Entro a las nueve. Faltan cuarenta minutos.','A pie tardo 39 minutos y en bici 18.'],
 ['Entro a las nueve. Me quedan 20 minutos.','Caminando son 39 minutos y en bicicleta 18.'],
 ['Voy al trabajo a pie o en bicicleta.']
],['Si quiero hacer el máximo ejercicio medido en minutos sin llegar tarde, ¿qué elijo?'],['a pie|camin','bici','no sé|falta|no tengo|necesito'])
trio('lenguaje libre','excepción',[
 ['Solo abren los jueves, excepto feriados. Hoy es jueves y además feriado.'],
 ['Abren todos los jueves salvo feriados. Es jueves laborable.'],
 ['El taller tiene un horario especial.']
],['¿Hoy abre el taller?'],['^no[,. ]+.*feriado','^sí[,. ]+.*jueves','no sé|falta|no tengo|necesito'])
trio('lenguaje libre','corrección',[
 ['Pensé en comprar un violín pero terminé comprando una flauta.','Me equivoqué, lo que pensé comprar era un tambor.'],
 ['Pensé en comprar un violín pero terminé comprando una flauta.','Rectifico la compra real, me llevé un tambor.'],
 ['Soñé con instrumentos.']
],['Al final, ¿qué instrumento compré?'],['flauta','tambor','falta|no sé|no tengo|necesito'])
const path=process.argv[2]||'codigo37/app/reverse.mjs'
const sal=await correr(path,A.map(x=>x.turnos),{lote:50})
for(const [i,x] of A.entries()){x.respuestas=sal[i];x.ok=new RegExp(x.esperado,'iu').test(sal[i].at(-1))}
fs.writeFileSync(process.argv[3]||'ciegas.json',JSON.stringify(A,null,2))
