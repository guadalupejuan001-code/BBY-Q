# Contexto conversacional inédito

Prueba de caja negra de FRANKY IA. Las referencias congeladas son B, versión 73 en `bb58abe`, y A, versión 72 en `730acc3`. Se redactaron las historias, sus oráculos y el evaluador antes de observar respuestas. Se comunicó al coordinador el SHA-256 del archivo `SELLO.sha256` antes de arrancar B.

```text
d148d2a58868c2eba0c3e53b0b563a742ee20425f3e34e7ed5e2092818ed845c
```

## Reproducción

Se necesita Node.js 24, `sha256sum`, los dos árboles originales y el ejecutor `Laboratorio60/lotes.mjs` de B. Desde esta carpeta en un árbol de B con A como carpeta hermana, ejecutar en una copia de trabajo para conservar los originales.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$(cd ../../../../FRANKY-72 && pwd)/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Si A está en otro árbol, pasar como segundo argumento después de `A` la ruta absoluta de su `codigo37/app/reverse.mjs`. Los comandos regeneran las matrices completas de turnos en `B.json` y `A.json`, la tabla y resumen en `comparacion.json` y los errores en `fallosB.json` y `fallosA.json`. El último comando compara los bytes con esta ejecución. Si hay variación entre ejecuciones, conviene comparar también las notas y los textos de las respuestas. El comparador puede repetirse sobre las matrices originales sin ejecutar los motores.

## Diseño y lectura

Veinte situaciones escritas a mano, con dos historias que comparten solución y una que deja sin fijar un dato clave. Se conserva el orden de `reserva.mjs`. Cada fila contiene tema, solución, patrón admitido, patrón de rivales, anclajes de la laguna y tres listas de intervenciones del usuario. Los identificadores siguen el orden de esas listas, desde 1 hasta 60. Cada conversación dura de dos a cinco intervenciones del usuario. El ejecutor común usa un hogar temporal, reinicia entre conversaciones y procesa lotes de 40 con paralelismo 1.

Se evalúa solo la última respuesta de cada conversación. Cada acierto vale uno. Para las dos variantes con solución se exige su presencia explícita en una respuesta breve. Se descartan ecos, preguntas, negaciones, conjeturas, alusiones indirectas y rivales salvo ciertas relaciones expresas. En la tercera se exige una referencia a la información necesaria y una pregunta, petición de aclaración o expresión de insuficiencia. Se rechazan conjeturas y soluciones sin fundamento. La normalización omite mayúsculas, acentos y puntuación, conservando la detección de preguntas sobre el texto original. Las reglas exactas están en `comparar.mjs`.

Se contabilizan además las parejas de variantes contestables resueltas juntas y los tríos completos. El cambio pareado usa la misma conversación en las dos versiones. Cambiar de redacción con idéntica nota no cuenta como mejora ni retroceso.

## Resultados fijos

| Medida | A (72) | B (73) |
| --- | ---: | ---: |
| Base | 2/20 | 2/20 |
| Paráfrasis | 1/20 | 1/20 |
| Con datos suficientes, total | 3/40 | 3/40 |
| Dato ausente | 3/20 | 15/20 |
| Total | 6/60 (10 %) | 18/60 (30 %) |
| Ambas variantes resueltas | 0/20 | 0/20 |
| Tríos completos | 0/20 | 0/20 |

Coinciden en 6 aciertos y 42 fallos. B gana 12 casos y pierde 0, con una variación neta de 20 puntos porcentuales. Las ganancias fueron los casos 3, 6, 12, 21, 24, 27, 30, 33, 42, 45, 54 y 57, todos con información insuficiente. En 28 historias cambió el texto final. En 16 de ellas la calificación siguió igual.

Ambas versiones resolvieron las mismas tres historias con datos completos (1, 25, 50). En la 7 mantienen una fecha sustituida y en la 49 el nombre de un poseedor anterior. B pide en ocasiones datos ya aportados. Por ejemplo, da idéntica aclaración en 2 y 3, en 10 y 12, y en 37 y 39, aunque en la primera historia de cada par el dato estaba disponible.

## Auditoría manual

Se cotejaron las 120 respuestas finales con sus historias, sin modificar las notas.

- Hay tres falsos positivos claros a nivel de respuesta. En 60, A y B solo reconocen que faltan datos. La palabra «faltan» pasa como anclaje aunque no preguntan cuántas pilas válidas tiene el usuario. En 39, A pregunta para qué fecha u hora se necesita algo, que no identifica la hora de inicio de la emisión.
- En 27, B identifica a la persona como dato ausente y repite la pregunta. Es un acierto discutible porque el dato que mejor resolvería el problema es el módulo asignado a las plantas. En 12, el mismo tipo de respuesta sí identifica el relevo que falta.
- En 21, 30 y 42, B enlaza dos palabras de forma poco natural. Se puede inferir qué dato solicita. El resultado automático ofrece una cota optimista si se requiere además una aclaración bien redactada.
- No se detectaron falsos negativos claros. En 18 ambas versiones piden escoger una boya, pero el usuario ya precisó que busca la del descenso. Falta vincular los colores con las funciones. En 44 responder solo «cajón» omite cuál de los tres contiene el ocular.

## Alcance

Reserva manual pequeña, sin muestreo aleatorio. Las tres historias de cada tema están relacionadas entre sí. La puntuación mide resultados en estos textos y no estima el rendimiento general. Los patrones léxicos pueden perder equivalencias o aceptar alusiones superficiales, especialmente en las aclaraciones. No se puntuaron la naturalidad, la corrección de turnos intermedios ni la estabilidad entre ejecuciones. Los detalles de esta reserva pasan a ser públicos para las pruebas del proyecto tras su evaluación.
