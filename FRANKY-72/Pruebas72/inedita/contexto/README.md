# Contexto, reformulación y ambigüedad

Evaluación externa de FRANKY IA 72. Las 60 historias son originales y se escribieron sin consultar implementaciones ni resultados del sistema. La referencia A corresponde a `509ac04` y B a `9295a51`, según las versiones proporcionadas. Se probaron en orden B, A. El sello previo comunicado antes de la ejecución tiene SHA-256 `a884671aba402c8fb83be149bfe360cf46ce9ddacb51461bba65f167b8041c0a`.

## Diseño y puntuación

Cada uno de los 20 tríos contiene dos diálogos con la misma solución y un tercero en el que falta información. Hay 184 turnos de usuario por versión. Cada conversación tiene de dos a cuatro turnos. Los turnos siguen un guion fijo y solo puntúa la última respuesta. Se conservan todos los intercambios. El ejecutor público separa historias con `/nuevo` y utiliza un directorio de usuario temporal.

En `reserva.mjs` figuran las historias manuales, la solución, el dato necesario, los términos admitidos y las respuestas rivales. En `criterios.mjs` se normalizan mayúsculas, acentos y espacios. Para una pregunta resoluble se exige una respuesta breve o una afirmación compatible con el objetivo. Hay filtros de negación, incertidumbre, opciones rivales y menciones incidentales. En la variante incompleta se busca una pregunta o una indicación de incertidumbre específica del dato ausente. En casos de elección se permiten también alternativas explícitas. «Me faltan datos» por sí solo no identifica el hueco. Se admite declarar que se desconoce el dato concreto aunque no se formule una pregunta.

Cada historia vale un punto. Un par exige acertar ambas formulaciones resolubles del mismo trío. Un trío exige además acertar la variante incompleta. Los criterios son idénticos en las dos pasadas. El comparador comprueba de nuevo la evaluación y la correspondencia de los turnos con la reserva original.

## Resultados

| Unidad | Número | A | B | Solo B | Solo A | Ambas | Ninguna |
|---|---:|---:|---:|---:|---:|---:|---:|
| Historias | 60 | 7 | 10 | 4 | 1 | 6 | 49 |
| Directas | 20 | 4 | 6 | 3 | 1 | 3 | 13 |
| Reformuladas | 20 | 1 | 1 | 0 | 0 | 1 | 19 |
| Incompletas | 20 | 2 | 3 | 1 | 0 | 2 | 17 |
| Pares | 20 | 0 | 0 | 0 | 0 | 0 | 20 |
| Tríos | 20 | 0 | 0 | 0 | 0 | 0 | 20 |

La tasa de acierto pasa del 11,7 % en A al 16,7 % en B. En 55 de 60 historias las dos versiones dan exactamente la misma respuesta final. Ninguna acierta las dos formulaciones de un solo problema.

### Comparación individual

Cada celda da los puntos de A y B, en ese orden. En `comparacion.json` se incluyen las dos respuestas finales de cada caso, los cambios y el desglose de pares y tríos.

| Trío | Directa A/B | Reformulada A/B | Incompleta A/B |
|---|---:|---:|---:|
| gata | 1/1 | 0/0 | 1/1 |
| mudanza | 0/1 | 0/0 | 0/1 |
| butacas | 0/0 | 0/0 | 0/0 |
| postal | 1/1 | 0/0 | 0/0 |
| cubierta | 0/0 | 0/0 | 0/0 |
| edades | 0/0 | 0/0 | 0/0 |
| ceramica | 0/1 | 0/0 | 0/0 |
| parentesco | 0/0 | 0/0 | 0/0 |
| ensayo | 0/0 | 1/1 | 1/1 |
| clave | 0/0 | 0/0 | 0/0 |
| reloj | 0/1 | 0/0 | 0/0 |
| maleta | 0/0 | 0/0 | 0/0 |
| camino | 0/0 | 0/0 | 0/0 |
| parcela | 0/0 | 0/0 | 0/0 |
| taller | 0/0 | 0/0 | 0/0 |
| biblioteca | 1/0 | 0/0 | 0/0 |
| eco | 0/0 | 0/0 | 0/0 |
| receta | 0/0 | 0/0 | 0/0 |
| anden | 0/0 | 0/0 | 0/0 |
| turno | 1/1 | 0/0 | 0/0 |

Las mejoras se observan en la mudanza directa (Cuenca tras el traslado), la mudanza incompleta (pregunta por la nueva ciudad), las tazas (42 euros) y la película (18:45). En biblioteca directa, A sitúa el atlas en la balda de arriba y B solo responde «balda». Este es el único retroceso.

## Revisión manual sin cambios de nota

Se inspeccionaron las 120 respuestas finales, incluidas las coincidentes. No se detectaron errores inequívocos de puntuación. Hay límites que conviene tener en cuenta.

- Posibles falsos positivos con una lectura más exigente. En gata y ensayo incompletas ambas versiones contestan «No sé cómo se llama la gata» y «No sé para qué día lo apuntas ahora». Identifican el dato ignorado, pero repiten la pregunta en forma negativa. La puntuación no demuestra que comprendan por qué falta la información. En mudanza incompleta B también devuelve la pregunta, esta vez solicitando la ciudad.
- Posibles falsos negativos. En maleta incompleta ambas preguntan «¿A quién se refiere la indicación?». Podría servir para continuar la conversación, aunque no precisa cuál es la maleta perdida. En reloj incompleto se declara desconocer la hora de fin, sin mencionar la duración que permitiría calcularla. En camino reformulado se reproduce el orden de los letreros sin concluir a qué lado está la panadería. Los tres quedan fuera por criterios de especificidad.
- En cubierta directa ambas citan los dos colores sin identificar el elegido. El filtro evita premiar la mera aparición de «verde». En biblioteca directa «balda» no permite distinguir entre las dos ubicaciones.
- Los patrones léxicos pueden penalizar explicaciones válidas con sintaxis inesperada o premiar frases que repiten palabras objetivo. Las reformulaciones cambian en ocasiones la inferencia necesaria, el vocabulario o el número de turnos. La diferencia entre grupos no aísla una sola habilidad. Se trata de una muestra manual pequeña, con una pasada por versión y sin estimación de variación entre ejecuciones. Al publicarse, los diálogos dejan de ser una reserva ciega para futuras versiones.

## Reproducción

Desde este directorio, en una copia del árbol B con Node.js 24, establezca `RUTA_A` con la ruta absoluta al archivo `codigo37/app/reverse.mjs` de una copia independiente de A. El programa B se localiza respecto a este directorio. Se requiere el ejecutor compartido `../../../Laboratorio60/lotes.mjs`. Los comandos de ejecución sobrescriben los JSON locales. Para conservar los originales trabaje en una copia.

```sh
sha256sum SELLO.sha256
sha256sum --check SELLO.sha256
sha256sum --check RESULTADOS.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$RUTA_A"
node comparar.mjs
sha256sum --check RESULTADOS.sha256
```

El lote es de 40 historias y el paralelismo es 1. Los archivos `A.json` y `B.json` contienen todos los diálogos, oráculos, decisiones y motivos. Los archivos `fallos-A.json` y `fallos-B.json` recogen los errores de cada versión. El manifiesto de resultados cubre los JSON, este informe y el sello inicial. No incluye tiempos de ejecución ni rutas absolutas. El sello inicial cubre los cuatro módulos de este directorio. Los motores externos y el ejecutor compartido se proporcionan por separado.
