# Reserva de conversaciones 73

Comparación de caja negra entre A (72, `730acc3`) y B (73, `e420a1b`). Se redactaron 36 pares antes de consultar las salidas. Las variantes a y b sustituyen un único hueco en una premisa y conservan literalmente la pregunta final. Hay 18 pares cotidianos (C) y 18 de mundos inventados (M). Por versión son 72 conversaciones independientes de dos a cinco turnos y 230 intervenciones del usuario. Solo se evalúa la contestación final.

## Reproducción

Con Node.js 24, desde esta carpeta dentro del árbol B y con el árbol A disponible, asignar a `RAIZ_A` la ruta absoluta de la raíz de A. El módulo de lotes se toma del árbol B para las dos versiones. Cada historia se inicia con el reinicio que gestiona ese módulo y los lotes usan un hogar temporal. Las órdenes siguientes regeneran los JSON locales.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "${RAIZ_A}/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

La huella SHA-256 del manifiesto previo `SELLO.sha256` es `102607070005131c4ede033b2650740a2316a84c1d00bb33afd36c9c107e8d63`. El manifiesto cubre el texto, los oráculos, el ejecutor y la regla de evaluación. `A.json` y `B.json` contienen diálogos completos. `fallos.json` enumera errores por versión. `comparacion.json` conserva las decisiones por diálogo y por par. Con los JSON originales basta ejecutar `node comparar.mjs` para recalcular la puntuación.

## Criterio fijado antes de ejecutar

La evaluación normaliza mayúsculas, tildes y puntuación. Busca las expresiones esperadas como palabras completas. Rechaza la mención de ambas alternativas, los términos de negación o incertidumbre especificados en el evaluador y las preguntas en la primera frase. Exige una respuesta directa o una declaración breve mediante los patrones de `comparar.mjs`. Un par acierta solo con las dos variantes correctas en la misma versión. Para los cambios pareados, una ganancia es un acierto exclusivo de B y una pérdida es un acierto exclusivo de A. Un cambio de redacción no implica una ganancia.

El criterio puede omitir explicaciones correctas extensas, sinónimos y contrastes válidos, o aceptar una coincidencia de forma que tenga otro sentido. La inspección manual se documenta aparte y no modifica los números. Los casos son una muestra diseñada a mano, sin estimación de generalización. La prueba no evalúa las respuestas intermedias, la calidad de la redacción ni la persistencia entre conversaciones.

## Resultados y cambios pareados

| Grupo | Unidad | Total | A | B | Solo B | Solo A | Fallan ambas |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cotidiano | Chat | 36 | 5 | 5 | 0 | 0 | 31 |
| Inventado | Chat | 36 | 4 | 4 | 0 | 0 | 32 |
| Total | Chat | 72 | 9 | 9 | 0 | 0 | 63 |
| Cotidiano | Par | 18 | 2 | 2 | 0 | 0 | 16 |
| Inventado | Par | 18 | 2 | 2 | 0 | 0 | 16 |
| Total | Par | 36 | 4 | 4 | 0 | 0 | 32 |

Los aciertos coinciden en C01, C07, M02, M06 y la variante C12a. El porcentaje de acierto es 12,5 % por chat y 11,1 % por par en las dos versiones. Las únicas respuestas finales que cambiaron fueron C08a y C08b. A contestó «No lo sé. Me faltan datos en esta historia.» y B preguntó «¿Qué día es el evento «reunion»?». Ninguna dedujo jueves o martes, respectivamente. Las 158 respuestas intermedias son iguales entre versiones.

## Revisión manual de las 144 respuestas finales

- Los nueve aciertos por versión identifican la respuesta correcta. No detecté falsos positivos.
- Los 63 fallos de cada versión quedaron clasificados como ausencia de la respuesta. M15a es un posible falso negativo en ambas. «zuno» podría designar el grupo de dos zunos que pesa más, aunque el singular puede referirse a una sola unidad y esa unidad pesa menos que un mir. M15b también recibe «zuno» y es incorrecta. Admitir el singular en M15a no completaría el par. No detecté otros falsos negativos claros.
- En C11 ambas versiones mantuvieron «Beto» tras la corrección del nombre. En M04 avanzaron una fase en vez de dos. Las demás omisiones incluyen peticiones de más datos y respuestas ajenas a la pregunta.
- M05a contiene una contradicción de redacción. Primero limita las torres a las pares y después a las impares sin presentar el cambio como una corrección. El oráculo sellado sigue la última premisa, aunque cabe pedir una aclaración. Las dos versiones se abstuvieron en ambas variantes. Como comprobación de sensibilidad, excluyendo el par M05 entero quedan 9/70 chats y 4/35 pares en cada versión. Esta comprobación no altera la nota sellada.

La igualdad de aciertos en esta reserva acotada no permite concluir equivalencia general de los sistemas.
