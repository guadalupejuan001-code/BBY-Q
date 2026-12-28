// Redacciones manuales independientes del generador. Las respuestas se
// fijan aquí y no proceden de calcular73. Reportamos todos los fallos.
import {problema73} from '../../../codigo37/app/resolverEnunciado73.mjs'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const preguntas=[
 ['recorrido',143,'m','Durante 11 segundos un ciclista mantiene 13 m/s. ¿Qué distancia cubre?'],
 ['posicion',-16,'m','Un vagón parte de 8 m, viaja durante 6 s a -4 m/s. ¿Dónde termina?'],
 ['impulso',-30,'N·s','En 10 s se sostiene una fuerza de -3 N. Obtén el impulso.'],
 ['trabajo',189,'J','Al mover un cajón 21 metros lo empujan con 9 newtons en la misma dirección. ¿Qué trabajo hacen?'],
 ['potencial',120,'J','En un planeta con gravedad 5 m/s², una caja de 4 kg está a 6 metros del piso. Calcula su energía potencial.'],
 ['carga',117,'C','Por la bobina pasa una intensidad de 9 amperios durante 13 segundos. ¿Cuántos culombios pasan?'],
 ['tension',52,'V','Una resistencia de 13 ohmios conduce 4 A. Busco la caída de tensión.'],
 ['energia',2400,'J','Una bombilla permanece 120 s encendida a 20 W. Dime su consumo de energía.'],
 ['energiainicial',219,'J','La batería guarda 19 julios y recibe durante 25 s una potencia de 8 W. ¿Energía final?'],
 ['momento',-35,'kg·m/s','Una ficha viaja a -7 metros por segundo y tiene una masa de 5 kilogramos. ¿Cuál es su momento lineal?'],
 ['atomos',69,'átomos','En cada una hay 3 átomos. Se reúnen 23 moléculas idénticas. ¿Cuántos átomos reúnen?'],
 ['muestra',216,'g','Considera una sustancia de 18 g/mol y toma 12 moles. ¿Qué masa obtienes?'],
 ['particulas',35,'nucleones','El núcleo estudiado contiene 18 neutrones junto con 17 protones. ¿Cuál es su número másico?'],
 ['ion',-2,'e','Observamos 18 electrones frente a 16 protones. ¿Qué carga neta tiene el ion?'],
 ['poblacion',103,'individuos','Inicialmente 99 gorriones. Mueren 7, luego nacen 11. ¿Cuántos quedan?'],
 ['balance',-9,'individuos','En otoño se marchan 32 golondrinas y llegan 23. ¿Qué saldo migratorio resulta?'],
 ['conteo',47,'individuos','Vimos 2 aislados y 5 grupos de 9 animales. ¿Cuántos individuos hay?'],
 ['censo',75,'individuos','El recuento registra 46 en el primer sector, 12 comunes y 41 en el segundo sector. ¿Cuántos individuos distintos hay?'],
 ['rectangulo',126,'cm²','Se corta una placa rectangular de 14 centímetros por 9 centímetros. ¿Qué superficie ocupa?'],
 ['perimetro',80,'m','El huerto tiene forma de rectángulo, 27 m de largo y 13 m de ancho. Averigua su perímetro.'],
 ['prisma',210,'mm³','Mido una caja rectangular de 7 mm por 10 mm por 3 mm. ¿Qué volumen tiene?'],
 ['indice',78,'índice desde cero','Mi tabla almacena 15 columnas. Busco la fila 5, columna 3. ¿Qué índice lineal corresponde?'],
 ['bloques',11,'bloques completos','Al distribuir 91 elementos en grupos de 8 elementos, ¿cuántos grupos completos salen?'],
 ['sobrante',7,'unidades','El envío contiene 67 piezas y se arma en paquetes de 12 unidades. ¿Qué sobra?'],
 ['anillo',8,'índice desde cero','Tengo un anillo de 12 posiciones. Parto de 3 y doy un salto -7. ¿Cuál es mi índice circular?'],
 ['libre',19,'elementos restantes','El auditorio tiene capacidad de 81 plazas, de ellas 62 ocupadas. ¿Cuántas plazas libres hay?'],
 ['tiempoparalelo',70,'ms','En paralelo, el primer hilo dura 31 ms y el segundo hilo 57 ms. La etapa final dura 13 ms. ¿Cuánto tarda en paralelo?'],
 ['espera',17,'ms','El servicio empieza a los 40 ms y la petición llega a los 23 ms. Calcula el tiempo de espera.'],
 ['almacen',1012,'bytes','Guardo 50 registros de 20 bytes por registro, con una cabecera de 12 bytes. ¿Cuánto ocupa?'],
 ['variacion',-47,'registros','Ahora hay 103 registros, antes había 150. ¿Qué variación observas?'],
 ['pendientes',32,'registros','El lote contiene 109 registros y ya se procesaron 77. ¿Cuántos quedan por procesar?']
]
const rechazos=[
 'Un camión circula a 14 m/s. ¿Qué distancia avanza?',
 'En 24 s se consume energía con potencia desconocida. ¿Cuántos julios?',
 'Se aplican 10 N y 20 N. Halla el impulso.',
 'Calcula la energía potencial de 17 kg a 30 metros de altura.',
 '¿Cuánto trabajo requiere empujar con 8 N en 12 segundos?',
 'La velocidad era 7 m/s y luego 12 m/s durante 4 s. ¿Qué distancia hicimos?',
 'Una varilla de 3 m y 1 cm. Encuentra el área del rectángulo.',
 '¿Cuál es el perímetro y el área del rectángulo de 8 metros por 12 metros?',
 'Se desplaza a 22 km/h durante 2 h. ¿Qué distancia recorre en metros?',
 'Se mueve a 8,5 m/s durante 15 s. Dime el recorrido.',
 'La caja mide 2 m por 8 m. ¿Qué volumen tiene?',
 'Averigua el área de un trapecio con lados de 14 cm y 30 cm.',
 'En un recinto hay 45 gansos y 22 patos. ¿Qué saldo migratorio hay?',
 'Había 13 osos, nacen 2 y mueren 19. ¿Cuántos quedan?',
 'El núcleo tiene 8 protones y 12 neutrones. ¿Cuántos electrones tiene?',
 'Hallar la carga neta de 8 protones y 9 protones.',
 'Llegaron 31 aves, llegaron 6 más. ¿Cuál fue el balance?',
 'Un lote de 78 registros en bloques de 0. ¿Cuántos bloques completos?',
 'Un artista durante 4 s pintó 8 flores. ¿Cuál es la distancia?',
 'A 9 m/s o 7 m/s, durante 14 s. ¿Qué distancia cubro?',
 'El paseo fue de 3 m/s durante -9 segundos. Calcula el recorrido.',
 'En la pista se recorren 50 metros durante 8 segundos. ¿Qué rapidez lleva?',
 '¿Cuál es la posición final si se mueve a 6 m/s durante 7 segundos?',
 'Sale a 8 m/s durante 10 s, ¿qué distancia recorre en kilómetros?',
 'Un objeto pesa 8 kg y avanza a 4 m/s. ¿Qué energía cinética posee?'
]
const leer=f=>readFileSync(new URL(f,import.meta.url))
const sha=datos=>createHash('sha256').update(datos).digest('hex')
const modelo=leer('../../../codigo37/app/datos/enunciados73.json')
const ajuste=JSON.parse(leer('../../../Pruebas73/entrenamiento/enunciados/ajuste.json'))
assert.equal(sha(modelo),ajuste.shaModelo)
assert.deepEqual(new Set(preguntas.map(p=>p[0])),new Set(Object.keys(JSON.parse(modelo).temas)))
const filas=[...preguntas,...rechazos.map(s=>[null,null,null,s])].map(([tema,valor,unidad,texto])=>{
 const r=problema73(texto)
 if(r.valor!==null){
  assert.ok(r.evidencia.curso.reglas.length&&r.evidencia.asignacion.length&&r.supuestos.length)
  assert.equal(r.estado,'hipotesis')
 }else assert.equal(r.estado,'desconocido')
 const correcta=r.valor===valor&&(valor===null||(r.tema===tema&&r.unidad===unidad))
 return {texto,esperado:{tema,valor,unidad},real:{tema:r.tema,valor:r.valor,unidad:r.unidad,entradas:r.entradas,frase:r.frase},correcta}
})
const respuestas=filas.filter(f=>f.real.valor!==null)
const aciertos=respuestas.filter(f=>f.correcta)
const resumen={preguntas:preguntas.length,correctas:aciertos.length,
 abstencionesEnPreguntas:filas.filter(f=>f.esperado.tema&&f.real.valor===null).length,
 controles:rechazos.length,abstencionesCorrectas:filas.filter(f=>!f.esperado.tema&&f.correcta).length,
 predicciones:respuestas.length,prediccionesErroneas:respuestas.length-aciertos.length}
const informe={resumen,shaModelo:sha(modelo),shaLector:sha(leer('../../../codigo37/app/resolverEnunciado73.mjs')),shaCasos:sha(JSON.stringify([preguntas,rechazos])),filas}
writeFileSync(new URL('../../../Pruebas73/entrenamiento/enunciados/validacion.json',import.meta.url),JSON.stringify(informe,null,1)+'\n')
console.log(resumen)
for(const f of filas.filter(f=>!f.correcta))console.log(f.texto,f.real)
