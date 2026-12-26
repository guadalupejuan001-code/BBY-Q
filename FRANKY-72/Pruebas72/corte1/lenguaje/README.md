# Conversaciones inéditas en español

Lote redactado para esta comparación sin consultar implementación, generadores, informes u otras pruebas. Se usó la versión 72 fijada por el coordinador en `2bd7ee6` y se comparó con la carpeta hermana FRANKY-71. El único acceso a ambos motores fue mediante la interfaz de ejecución por lotes indicada por el coordinador. No se empleó un modelo para responder. La novedad se refiere a la redacción independiente, sin cotejo contra corpus anteriores.

Hay 72 conversaciones distintas y 271 turnos de entrada por versión. Cada diálogo contiene al menos dos intervenciones con antecedentes y una pregunta final. Solo puntúa la última respuesta. Cada una de las 18 familias aporta dos casos A y B con la misma pregunta y un cambio de premisa que modifica la respuesta, otro caso C de redacción y situación distintas y un control D. Los 18 controles se distribuyen entre nueve ausencias de información y nueve ambigüedades. Un par completo exige acertar A y B.

Las familias 01 a 12 cubren atribución, memoria, rectificación, movimiento, intención, perspectiva, causalidad, posesión, descarte, orden y versiones atribuidas a distintas personas. Las familias 13 a 18 se separaron antes de la ejecución por exigir combinar premisas, como en las excepciones a una regla, las creencias tras cambios no observados, los intercambios, la diferencia entre indicio y causa real, los testimonios contradictorios y los planes condicionales.

## Reproducción

Desde la raíz de FRANKY-72 con Node.js (originalmente v24.22.3) y sha256sum, en una copia de trabajo si se desea conservar las salidas originales:

```sh
cd Pruebas72/inedita/lenguaje
sha256sum -c SELLO.sha256
node correr.mjs
```

La opción predeterminada solo ejecuta 72 y funciona sin la versión previa. Para volver a ejecutar también 71 cuando se dispone de ella junto a FRANKY-72, usar `node correr.mjs --comparar`. Para recalcular ambas puntuaciones con las salidas ya guardadas, sin ningún motor, ejecutar `node evaluar.mjs 71 72`. Se sobrescriben los resultados de las versiones elegidas. Los archivos se leen con rutas relativas al propio script.

El sello se generó con `sha256sum preparar.mjs dialogos.json oraculos.json evaluar.mjs correr.mjs > SELLO.sha256` tras generar los datos y ejecutar las comprobaciones del evaluador, antes de llamar por primera vez al motor. Es un control de integridad local, sin certificación de fecha. `preparar.mjs` permite regenerar los dos JSON de entrada. `dialogos.json` contiene las intervenciones, `oraculos.json` los valores y tipos, y `evaluar.mjs` las formas de respuesta admitidas, incluidas las de los controles. Se envían al motor exclusivamente los textos de los turnos. La ejecución usa lotes de 40 y paralelismo 1.

## Puntuación fijada antes de la prueba

Se compara la respuesta completa con una lista cerrada de valores y formulaciones específicas. Se normalizan tildes, mayúsculas, espacios y puntuación final simple. En los controles se aceptan declaraciones de incertidumbre ligadas a la información concreta que falta o una explicación específica de la indeterminación. Una abstención genérica, una pregunta de vuelta, acertar solo una palabra dentro de una explicación incompatible, añadir un distractor o negar el valor correcto no da crédito. La lista no cubre todas las paráfrasis posibles. La auditoría posterior señala pérdidas de cobertura sin cambiar criterios ni puntajes.

## Resultados observados

| Indicador | 71 | 72 |
|---|---:|---:|
| Aciertos estrictos | 5/72 | 2/72 |
| Preguntas con respuesta determinada | 5/54 | 2/54 |
| Datos ausentes | 0/9 | 0/9 |
| Ambigüedad | 0/9 | 0/9 |
| Familias base | 5/48 | 2/48 |
| Estructuras difíciles | 0/24 | 0/24 |
| Pares A y B completos | 2/18 | 1/18 |
| Pares con respuesta idéntica en A y B, conteo descriptivo posterior | 14/18 | 16/18 |

`salidas71.json` y `salidas72.json` guardan las respuestas de cada turno en el mismo orden que los diálogos. `resultado71.json` y `resultado72.json` incluyen los recuentos como [aciertos, casos] y el detalle por identificador. `fallos71.json` y `fallos72.json` filtran los errores. Ambas versiones entregaron una respuesta por cada turno esperado.

## Revisión manual después de puntuar

Se revisaron las respuestas finales de 72 y las diferencias de 71. La revisión no cambia la métrica sellada.

- Ambas resuelven 03A y 03B con Nora y Ciro. Solo 71 resuelve 02A, 02B y 02C. En 72 esas tres ubicaciones se sustituyen por la misma declaración genérica de falta de datos. Esto explica toda la diferencia estricta.
- Hay falsos negativos claros. En 01A la cita de 71 indica correctamente el verde de la tapa. En 13C ambas atribuyen a Elisa la creencia correcta sobre el armario. Esas formulaciones exceden las variantes aceptadas. Al contar únicamente esos casos adicionales como comprobación de sensibilidad, se obtendrían 7/72 y 3/72. Este cálculo exploratorio no sustituye el resultado principal.
- En 07A, 07B y 07C ambas repiten la frase del usuario en primera persona. Recuperan la preferencia, pero dejan dudosa la atribución al hablante. En 13A ambas nombran la caja y añaden una salida del cuarto con sujeto confuso. Repiten la misma respuesta para 13B y 13D pese al cambio de evidencia. No se hizo una excepción para estos casos.
- En 05C la respuesta sitúa la bicicleta en el cobertizo y a la vez en el portal. En 05A, 05B y 05D persiste la ubicación anterior. En 14C ambas dan el lunes y omiten la excepción del viernes.
- En 18D se desconoce el tiempo. En 17D las fuentes tienen igual fiabilidad. Las respuestas genéricas de ambas versiones evitan elegir un destino, pero no identifican la condición o el conflicto que falta resolver. Un cero en controles no significa que se haya inventado una respuesta en todos ellos.
- La familia 04 presupone la lectura ordinaria de una rectificación y no distingue mañana de tarde. En 15B se deshace el intercambio explícitamente. En 13D la posibilidad de que Teo viera el traslado impide asegurar su creencia. Estas lecturas se mantuvieron tras revisar los enunciados.

Las familias comparten premisas y no constituyen observaciones independientes. Esta muestra dirigida permite localizar errores en estas conversaciones. No estima la precisión general del sistema en español.
