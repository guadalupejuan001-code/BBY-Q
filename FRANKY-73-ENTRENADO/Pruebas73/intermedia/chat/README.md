# Conversaciones inéditas con una premisa variable

La reserva contiene 36 pares redactados a mano para comparar A (72, 730acc3) y B (73, bb58abe). Los primeros 18 se sitúan en la vida cotidiana y los últimos 18 en mundos inventados. Cada par da lugar a dos conversaciones independientes con la misma pregunta final. Sólo se sustituye el fragmento marcado con § en un turno anterior. La respuesta esperada cambia en todos los pares. El asistente recibe exclusivamente los turnos de usuario.

## Reproducción

Usar Node.js 24 y sha256sum desde esta carpeta dentro del árbol de B. Definir la variable RAIZ_A con la ruta absoluta del árbol de A. El ejecutor usa la interfaz compartida de Laboratorio60, lotes de 40 historias y paralelismo 1, con HOME temporal y reinicio entre historias. La reproducción sobrescribe las salidas locales. Se pueden conservar las originales ejecutando en una copia.

```sh
sha256sum -c SELLO.sha256
node control.mjs
node ejecutar.mjs B
node ejecutar.mjs A "$RAIZ_A/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El SHA-256 de SELLO.sha256 comunicado antes de la primera corrida es `2505124697f152589e6ff5438f72321430d4f69ac8e9190e2e1dd47f00093efe`. El sello cubre los textos y oráculos de reserva.mjs, el evaluador, el control sintético, el ejecutor y la comparación. La última comprobación exige identidad byte a byte con la corrida archivada. Las huellas acreditan integridad de estos archivos, sin certificar el entorno ni la procedencia de los motores.

## Criterio previo

Cada respuesta final vale un punto si afirma el objetivo mediante una respuesta directa o una construcción admitida para la pregunta. Se normalizan mayúsculas, tildes, signos y horas. Se descartan fragmentos con negaciones, interrogaciones, alternativas, atribuciones o expresiones de duda reconocidas. Una mención de la respuesta rival en un fragmento sin esos vetos descalifica la salida. Los turnos anteriores quedan registrados y no puntúan por separado.

El control sintético comprueba las 72 respuestas de referencia y rechaza para cada una la contraria, la negación, la pregunta, la mención y la disyunción. En los archivos de fallos, ausente significa que falta el objetivo, alternativa indica presencia de la variante rival y sin_afirmacion_clara indica que se detectó el objetivo sin una afirmación aceptable.

En comparacion.json cada posición de la cadena de dos dígitos corresponde a una variante, a y b en ese orden. Sólo 11 cuenta como par resuelto. Ganados cuenta fallos de A que B acierta y perdidos cuenta aciertos de A que B falla. Cambios identifica las variantes cuyo texto final difiere literalmente entre A y B, incluso si conservan la nota. Las salidas completas incluyen todos los turnos.

## Resultados de la corrida sellada

| Ámbito | Chats A | Chats B | Pares A | Pares B | Textos finales distintos |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cotidiano | 9/36 | 9/36 | 4/18 | 4/18 | 14 |
| Inventado | 2/36 | 4/36 | 1/18 | 2/18 | 8 |
| Total | 11/72 | 13/72 | 5/36 | 6/36 | 22 |

Ambas versiones aciertan 11 chats y fallan 59. Hay dos ganancias de B y ninguna pérdida. Por pares completos hay cinco aciertos comunes, 30 fallos comunes y una ganancia. El cambio de nota se concentra íntegramente en el par 32, que pasa de 00 a 11. Las otras 20 respuestas finales que cambian corresponden a los pares 06, 07, 11, 12, 13, 15, 17, 20, 25 y 28, que siguen en 00. No se cuentan como mejoras las peticiones de aclaración que reformulan una abstención.

## Revisión manual y límites

Revisé las respuestas finales de ambas versiones en las 72 historias, cotejando la pregunta y la clave. No encontré falsos positivos ni falsos negativos de la corrección automática en esta corrida. Las notas quedaron intactas.

- En 02a ambas responden «Ciro», que es correcto tras el intercambio. Repiten «Ciro» en 02b, donde corresponde Belén. El punto de 02a puede ser fortuito y el par falla.
- En 13a y 13b A cita la descripción de las dos sierras. Incluye los dos colores sin elegir ninguno. B pide un dato. Las cuatro salidas fallan.
- En 09 y 33 los nombres de lugar aislados contestan directamente la pregunta. En 32 B responde «fuego» y «agua», en el orden esperado.
- Los otros rechazos se deben a respuestas equivocadas, peticiones de información o abstenciones. No observé una paráfrasis correcta rechazada.

La muestra fue diseñada a mano y no representa una distribución de uso. Las dos variantes de cada par están relacionadas. Una única ganancia de par no permite inferir una mejora general. Los patrones pueden descartar una explicación correcta con una negación incidental o admitir una coincidencia en una construcción imprevista. El examen no mide la calidad de turnos intermedios ni distingue razonamiento de memoria o acierto por azar. Se presupone que los relatos son completos y se interpretan de forma cooperativa, por ejemplo que se sigue el itinerario indicado salvo la parada omitida en el par 18.
