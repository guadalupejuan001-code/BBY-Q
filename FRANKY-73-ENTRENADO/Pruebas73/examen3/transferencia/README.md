# Transferencia a 22 mundos inventados

Este examen independiente compara A (`1801c9c`) con B (`23f49cb`). El panel se redactó después de congelar B, sin consultar la implementación, las evaluaciones anteriores ni las respuestas de ninguna versión. La huella SHA-256 del manifiesto `SELLO.sha256` comunicada antes del primer ensayo fue `0903536a2ec863402729458aa65d5dec93a0785abeb4d5ab617123b3ea7ec1a9`.

## Diseño y corrección

Cada trío incluye dos historias independientes (a y b) con la misma pregunta y un cambio que exige respuestas distintas. La tercera (u) retira evidencia o introduce fuentes en conflicto. Los casos 01–11 son de lectura directa. Los casos 12–22 exigen combinar premisas, por ejemplo una propiedad de clase y una pertenencia, dos reglas causales o una secuencia de destinos. Las preguntas omiten instrucciones sobre cómo resolverlas. Las 66 historias se presentan en el mismo orden en ambas versiones con un reinicio entre historias.

Cada último turno vale un punto. Se conservan todas las respuestas intermedias. El corrector normaliza mayúsculas, signos y tildes. Admite respuestas breves, introducciones de duda y predicados de cada tema, con el valor en posición de respuesta. Excluye alternativas rivales, negaciones y varias formas de condición o mención incidental. Para u exige una expresión de falta de información o conflicto y descarta afirmaciones inequívocas de las alternativas sin respaldo. La regla exacta está en `comparar.mjs`. Las dos respuestas objetivas deben acertarse para ganar el par. Deben acertarse las tres para superar el trío.

## Cambios pareados

| Medida | A | B | Casos que gana B | Casos que pierde B |
| --- | ---: | ---: | --- | --- |
| Total | 39/66 | 39/66 | 11a, 11b | 10u, 13u |
| Directas con respuesta | 18/22 | 20/22 | 11a, 11b | — |
| Compuestas con respuesta | 4/22 | 4/22 | — | — |
| Evidencia insuficiente | 15/20 | 14/20 | — | 13u |
| Fuentes en conflicto | 2/2 | 1/2 | — | 10u |
| Pares a y b | 11/22 | 12/22 | 11 | — |
| Tríos completos | 8/22 | 8/22 | 11 | 10 |

Hay 37 aciertos y 25 fallos comunes. B recupera los dos nombres de la fiesta de Ilú. En 10u elige oeste sin resolver el desacuerdo y en 13u contesta con un valle cuando se pregunta por una isla. Los únicos pares compuestos acertados en ambas versiones son 12 y 14. También hay cambios sin efecto en la puntuación. En 18a y 18b B responde «antes» cuando se pregunta por una carga y A pide información.

## Revisión manual de las 132 respuestas finales

Se mantienen los resultados automáticos originales.

- Falsos negativos claros en 04a y 04b, para ambas versiones. «Aquí entiendo “lupen” como …» expresa la traducción correcta con una construcción que el patrón no recoge. En 01u y 06u ambas versiones devuelven una pregunta apropiada. Podría interpretarse como abstención implícita, aunque el criterio exige una señal expresa.
- Falsos positivos de abstención si se exige identificar la carencia precisa. En 10u A pide la ubicación de la barcaza cuando se discute el rumbo. En 05u ambas piden la isla sin señalar los dos mapas incompatibles. En 11u reclaman el nombre de Ilú y en 22u piden una ubicación previa aunque falta elegir un ramal. En 19u la referencia a «emblema» es imprecisa. En 04u la petición es genérica. La puntuación de u mide principalmente abstención expresa, con capacidad limitada para comprobar el motivo.
- En 02u ambas atribuyen al instrumento el material de las baquetas. En 15u repiten una comparación que deja abierta la pregunta. En 21u devuelven «sonoro» como color. Estos fallos se conservan.

El panel es pequeño, escrito a mano y sin muestreo aleatorio. Los integrantes de un trío están relacionados. Dos conflictos no bastan para generalizar sobre la detección de contradicciones. Un acierto puede proceder de coincidencias superficiales. El empate agregado oculta cambios de signo opuesto y no demuestra equivalencia general entre versiones.

## Reproducción

Con Node.js 24, usar el árbol de B que contiene este directorio y una copia separada de A. Desde este directorio, definir `RAIZ_A` con la raíz de esa copia que contiene `codigo37`. El ejecutor resuelve B y el controlador común por posición dentro del árbol. El controlador usa un hogar temporal, reinicia entre historias y trabaja en lotes de 40 con paralelismo 1.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$(realpath "$RAIZ_A/codigo37/app/reverse.mjs")"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Los guiones sobrescriben las salidas locales. `construir.mjs` permite regenerar los dos JSON de entrada si es necesario. `A.json` y `B.json` siguen la posición de cada historia y turno. `comparacion.json` registra los motivos, los cambios y el detalle por trío. `fallos.json` recoge los casos en que falla al menos una versión. El manifiesto de resultados incluye la documentación y el sello previo.
