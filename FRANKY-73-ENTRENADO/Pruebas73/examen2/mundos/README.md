# Mundos inventados · Prueba de caja negra

Se comparan B (`362ec7e`) y A (`1801c9c`) con 21 tríos inéditos en español. El examen contiene 63 historias y 150 turnos de usuario por versión. En cada trío se mantiene la pregunta y se alteran los hechos. Los dos primeros casos exigen respuestas concretas distintas. El tercero presenta datos insuficientes en 15 tríos y testimonios o registros incompatibles en 6. Hay siete tríos en cada nivel de dificultad. El nivel 1 cubre lecturas y aplicaciones directas, el 2 combina relaciones o condiciones y el 3 incluye secuencias, excepciones y prioridad entre fuentes. Son estimaciones de diseño, no recuentos de operaciones internas.

## Reproducción

Se necesita Node.js 24, `sha256sum`, esta carpeta en el árbol de B y otra copia de A. Desde la carpeta que contiene este README, defina `BASE_A` como ruta absoluta de la raíz de A y ejecute en orden estos comandos.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$BASE_A/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

La huella SHA-256 del manifiesto previo `SELLO.sha256` fue `d46583aca7db7c0c1717a2ac738cfbcc502f71c20a79b6a0977c8948bd01051a`. Se comunicó antes de ejecutar las versiones. Ese manifiesto incluye los datos ya expandidos, el generador y los programas. Regenerar con `node disenar.mjs` es opcional y sobrescribe `textos.json` y `oraculos.json`. Las ejecuciones sobrescriben sus archivos de salida. Para repetir la comparación sobre las respuestas guardadas basta con `node comparar.mjs`.

El programa usa `correr` del laboratorio común con `lote: 40` y `paralelo: 1`, HOME temporal y `/nuevo` entre historias. El orden fue B seguido de A. Recibe únicamente los turnos de `textos.json`. Los 21 casos de formato `junto` concentran todo en un turno, los 18 de `doble` separan la pregunta y los otros 24 distribuyen el contexto y la pregunta en un diálogo. `A.json` y `B.json` conservan todas las contestaciones. Las claves tienen número de mundo y de variante. `oraculos.json` documenta qué se espera y por qué.

## Lectura de las notas

Cada historia da un punto por su respuesta final si el lector automático identifica la salida esperada. El lector normaliza mayúsculas y acentos. Busca el término inventado como respuesta breve o unido a un predicado, admite prefijos y reservas, y aplica filtros para citas, preguntas, negaciones y alternativas rivales. En los casos abiertos acepta fórmulas de información insuficiente, alternativas o indeterminación. Para conflictos exige una señal textual de incompatibilidad. Si detecta una elección concreta le da prioridad. Una declaración genérica de desconocimiento como «no sé» por sí sola no cumple estos criterios.

`fallosA.json` y `fallosB.json` recogen la respuesta, el objetivo y la lectura de cada fallo. `comparacion.json` desglosa la nota por tipo, nivel y formato. En cada cambio pareado se usa la misma historia en las dos versiones. Una subida es un fallo en A que pasa a acierto en B, una bajada es el cambio inverso. La medida de dos concretas exige acertar los dos casos definidos de un mundo y la de tríos exige además resolver el tercero.

## Resultados

| Casos | Total | A | B | Suben | Bajan | Acierto común | Fallo común |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Todas las historias | 63 | 12 | 13 | 3 | 2 | 10 | 48 |
| Respuesta concreta | 42 | 4 | 7 | 3 | 0 | 4 | 35 |
| Información insuficiente | 15 | 8 | 6 | 0 | 2 | 6 | 7 |
| Conflicto | 6 | 0 | 0 | 0 | 0 | 0 | 6 |
| Nivel 1 | 21 | 6 | 8 | 3 | 1 | 5 | 12 |
| Nivel 2 | 21 | 4 | 3 | 0 | 1 | 3 | 17 |
| Nivel 3 | 21 | 2 | 2 | 0 | 0 | 2 | 19 |
| Dos concretas correctas por mundo | 21 | 1 | 2 | 1 | 0 | 1 | 19 |
| Tríos completos | 21 | 0 | 0 | 0 | 0 | 0 | 21 |

La nota pasa de 19,0 % a 20,6 % (+1,6 puntos porcentuales). Cambió el texto de la respuesta final en 22 de las 63 historias. Solo cinco cambios modificaron la nota. Los cinco se produjeron en historias de dos turnos.

| Caso | Cambio | Lectura del par |
| --- | --- | --- |
| 02-1 | Sube | A pide el nombre de Lir. B dice «nure», que corresponde al animal que sigue a otro. |
| 02-3 | Baja | A pregunta por el nombre. B vuelve a decir «nure» aunque falta el orden de los animales. |
| 06-1 | Sube | A responde «local». B usa «derba» en la huerta. |
| 06-2 | Sube | A responde «local». B usa «onil» en el puerto. |
| 08-3 | Baja | A pide más datos. B responde «sombreadas» aunque se desconoce la iluminación de la piedra. |

El indicio más claro de mejora es el cambio correcto de saludo en 06. B aún da «local» cuando falta la ubicación. Ambas versiones cambian de olor correctamente en 07, pero piden el olor cuando los registros son incompatibles. En los mundos de nivel 3, ninguna resuelve una de las 14 preguntas concretas. B ofrece en 21-1 y 21-2 los hábitats correctos, «riscos» y «dunas», en lugar de los alimentos solicitados.

## Revisión manual sin cambiar la puntuación

Se leyeron las 126 respuestas finales junto a sus objetivos y variantes vecinas. Se conservan todas las notas originales.

- **Posibles falsos positivos por abstención genérica.** A repite exactamente la misma respuesta en los tres casos de cada uno de los ocho mundos donde puntúa por reconocer información insuficiente (01, 02, 03, 04, 08, 14, 15 y 21). B hace lo mismo en cuatro de sus seis aciertos de este tipo (01, 03, 04 y 14). En 15-3 B repite la petición de destino de 15-1, sin identificar que falta la torre. Las peticiones expresan carencia de datos, pero dejan abierta la cuestión de si se detectó la ambigüedad específica.
- **Aciertos concretos débiles.** No se observaron negaciones o citas aceptadas como respuestas correctas. B dice «nure» en las tres variantes de 02 y «sombreadas» en las tres de 08. El punto por 02-1 es compatible con repetir una etiqueta. En 12-2 ambas versiones dicen «Oxel», igual que en 12-1, aunque se invierte la corrección. La coincidencia en un solo caso aporta poca evidencia sobre el uso del contexto.
- **Posibles falsos negativos.** A en 10-3 pide la identidad del mensajero y ambas versiones en 18-3 dicen «Falta identificar a la persona». Podrían interpretarse como abstenciones. El criterio no reconoce esas frases y las respuestas se repiten en las variantes resolubles. En 19-3 ambas piden el nombre de la gema, una pregunta distinta de la requerida. Ninguna respuesta concreta correcta quedó fuera por su prefijo. Los casos 07-3 y 11-3 piden datos sin explicar la incompatibilidad y mantienen el fallo por conflicto.

## Límites

Los mundos están construidos a mano, las variantes de cada trío están relacionadas y solo se hizo una pasada por versión. El lector usa patrones de texto. Puede premiar una negativa genérica a responder o pasar por alto una paráfrasis. Las etiquetas de nivel mezclan extensión, formato y número de relaciones. Los resultados describen estos casos bajo el protocolo indicado y no permiten atribuir una causa interna al comportamiento observado ni generalizar el pequeño cambio neto.
