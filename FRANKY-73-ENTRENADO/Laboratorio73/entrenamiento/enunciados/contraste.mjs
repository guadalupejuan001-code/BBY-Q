// Muestra manual posterior al segundo ajuste. No interviene en entrenar.mjs.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {problema73} from '../../../codigo37/app/resolverEnunciado73.mjs'

const preguntas=[
 ['La alfombra rectangular tiene 55 cm por 38 cm. Indica su área en cm^2.',2090,'cm²'],
 ['Con dimensiones 5 mm, 12 mm y 7 mm, ¿cuál es el volumen de la caja en mm³?',420,'mm³'],
 ['Quiero el perímetro de un cuadrado cuyo lado mide 27 cm.',108,'cm'],
 ['Un cubo tiene una arista de 17 cm. ¿Qué volumen ocupa en centímetros cúbicos?',4913,'cm³'],
 ['Al frenar una pieza se aplica una fuerza de -12 N durante 4 s. ¿Impulso en N·s?',-48,'N·s'],
 ['Una máquina de 115 vatios permanece encendida 6 s. Calcula el consumo eléctrico en J.',690,'J'],
 ['El tren se mueve a 31 m/s durante 14 s. ¿Qué distancia habrá viajado en metros?',434,'m'],
 ['En el acuario se contaban 66 peces. Fallecieron 2 y nacieron 9. ¿Cuántos peces sobreviven?',73,'peces'],
 ['Se distribuyen 115 objetos entre 13 destinatarios. ¿Qué cantidad queda sin repartir?',11,'unidades'],
 ['Un fichero consta de 40 mensajes, 7 bytes por unidad y 9 bytes extra. ¿Cuánto ocupa en bytes?',289,'bytes'],
 ['Con 14 moléculas de C₂H₆, ¿cuántos átomos de hidrógeno contabilizo?',84,'átomos'],
 ['Hay 12 moléculas de PCl5. ¿Cuántos átomos en total?',72,'átomos'],
 ['En la caja de 24 plazas hay 8 ocupadas. ¿Cuántas vacantes hay?',16,'elementos restantes'],
 ['Se repartieron 44 archivos. Ya procesé 16. ¿Cuántos pendientes?',28,'registros']
]
const controles=[
 'Una placa rectangular de 18 cm y 3 cm. Halla la superficie en m².',
 'Un patio rectangular de 7 m por 6 m. Dime el área en m³.',
 'Un móvil va a 12 m/s por 90 segundos. Halla el recorrido en kilómetros.',
 'Se sabe que la corriente es de 9 A durante 24 segundos. ¿Qué carga se expresa en amperios?',
 '¿Cuántos átomos hay en 9 moléculas de (CH3)2O?',
 'En una mezcla de NH3 y CH4 cuento 5 moléculas. ¿Cuántos átomos de hidrógeno contiene?',
 'Si una población tuvo 9 altas y 3 bajas, ¿cuántos habitantes quedan?',
 'Un fichero de 45 registros incluye una cabecera de 6 bytes. ¿Qué tamaño tiene en bytes?'
]
const casos=[...preguntas,...controles.map(s=>[s,null,null])]
const filas=casos.map(([texto,valor,unidad])=>{
 const r=problema73(texto)
 return {texto,valor,unidad,obtenido:[r.valor,r.unidad],tema:r.tema,correcta:r.valor===valor&&r.unidad===unidad}
})
const preguntasOk=filas.filter(f=>f.correcta&&f.valor!==null).length
const controlesOk=filas.filter(f=>f.correcta&&f.valor===null).length
const sha=f=>createHash('sha256').update(readFileSync(new URL(f,import.meta.url))).digest('hex')
const resumen={preguntas:preguntas.length,preguntasOk,controles:controles.length,controlesOk,
 abstencionesEnPreguntas:filas.filter(f=>f.valor!==null&&f.obtenido[0]===null).length,
 shaLector:sha('../../../codigo37/app/resolverEnunciado73.mjs'),shaModelo:sha('../../../codigo37/app/datos/enunciados73.json')}
writeFileSync(new URL('../../../Pruebas73/entrenamiento/enunciados/contraste.json',import.meta.url),JSON.stringify({resumen,filas},null,1)+'\n')
console.log(resumen,filas.filter(f=>!f.correcta))
