import {correr} from '../Laboratorio60/lotes.mjs'
import {readFileSync as leer,writeFileSync} from 'node:fs'
const v=process.argv[2]||'69'
const preguntas=[
 ['En el taller, 2 piezas dan 7 puntos, 4 piezas dan 11 puntos y 7 piezas dan 17 puntos.','Si traslado esa regla a mi huerto, ¿cuántos puntos me dan 9 semillas?','¿Cómo lo sabes?','¿Dónde deja de servir esa regla?'],
 ['En el taller, 2 piezas dan 5 puntos, 4 piezas dan 11 puntos y 7 piezas dan 20 puntos.','Si traslado esa regla a mi huerto, ¿cuántos puntos me dan 9 semillas?'],
 ['Si traslado esa regla a mi huerto, ¿cuántos puntos me dan 9 semillas?'],
 ['La máquina transforma 2 en 7, 3 en 9 y 5 en 13.', '¿Y si cambio de tema y aplico la misma regla a 10 paquetes?', 'Te doy otro ejemplo. 6 → 18.', '¿Y con 10 paquetes?'],
 ['En el teatro se atiende primero al último en llegar.','Entendido.','Ahora entran Sol, Tierra y Luna. ¿Quién sale primero?','¿Y si Tierra tiene prioridad?'],
 ['En el teatro se atiende primero al primero en llegar.','Entendido.','Ahora entran Sol, Tierra y Luna. ¿Quién sale primero?'],
 ['Ahora entran Sol, Tierra y Luna. ¿Quién sale primero?'],
 ['Observa el patrón. A B C → B C A.','En otro juego tengo Azul Verde Rojo. ¿Cómo quedan con esa regla?'],
 ['Te doy ejemplos. 1 → 3, 2 → 5, 3 → 8.','Aplica esa regla a 11 trenes.'],
 ['En mi juego, 1 → 4 y 3 → 10.','/nuevo','¿Qué resultado da 8 aplicando la misma regla?'],
 ['En el taller la primera etapa puede hacer 8 objetos por hora y la segunda 5. Van en serie.','Traslada esa regla a dos máquinas de 24 y 15 etiquetas por minuto. ¿Cuántas etiquetas por minuto salen?'],
 ['En una isla los faros son puntos y las rutas los conectan.','En una biblioteca digital, las páginas están conectadas por enlaces. ¿Qué corresponde a qué?']
]
const anteriores=JSON.parse(leer('Pruebas68/reserva.json'))
const turnos=[...preguntas,...anteriores.map(c=>c.turnos)]
const respuestas=await correr(process.argv[3]||'../FRANKY-'+v+'/codigo37/app/reverse.mjs',turnos,{lote:10,paralelo:2})
const datos=turnos.map((t,i)=>({id:i<preguntas.length?'d'+(i+1):'r'+(i+1-preguntas.length),turnos:t,respuestas:respuestas[i]}))
writeFileSync('Pruebas69/diagnostico'+v+'.json',JSON.stringify(datos,null,2)+'\n')
for(const x of datos.slice(0,12))console.log(x.id,x.respuestas[Math.min(1,x.respuestas.length-1)].slice(0,110))

