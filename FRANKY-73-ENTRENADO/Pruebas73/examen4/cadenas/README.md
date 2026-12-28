# Cadenas en mundos inventados

Se comparó B (`2d82ec3`) con A (`b05da5c`) sin examinar su implementación ni consultar pruebas anteriores. El SHA-256 de `SELLO.sha256` comunicado antes de ejecutar los motores fue `f9bd14da4d7117de2cb92fdd7ffe7f053f5f98a25a28d0d3ee1d5879060e9134`.

## Reproducción

Con Node 24, desde este directorio en la copia de B, se usa el lanzador compartido de lotes. La variable `BASE_A` apunta a la raíz de la copia de A. Los archivos de salida se sustituyen al repetir la prueba.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$BASE_A/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Las historias completas están en `entradas.json`. Se pueden regenerar junto con `oraculos.json` mediante `node preparar.mjs`. Los motores reciben exclusivamente turnos de usuario en orden fijo. El lanzador aplica `/nuevo` entre historias con HOME temporal, lote de 40 y un proceso a la vez. Las salidas conservan todos los turnos. Solo la última respuesta de cada historia se puntúa.

## Qué se mide

Cada trío presenta dos historias con una premisa distinta que cambia la solución (a, b). El control c omite esa premisa o incluye alternativas incompatibles bajo una condición de unicidad. Las dos variantes deben acertarse para puntuar la pareja. El trío exige además responder adecuadamente al control. Se distingue la abstención explícita de una pregunta que pide el dato pertinente, dando prioridad a la pregunta si se producen ambas. `triosConPreguntaUtil` exige lo segundo.

La profundidad es el número previsto de relaciones o transformaciones desde el punto de partida hasta la respuesta. La secuencia de cada caso está en `prueba` de su oráculo. Incluye búsquedas de relaciones, transiciones ordenadas y combinaciones de condiciones. En el caso 18 dos pasos son independientes. No se infiere cuántos pasos efectuó internamente el motor.

La corrección automática normaliza mayúsculas, tildes y espacios, comprueba palabras completas y acepta prefijos y predicados habituales. Penaliza negaciones, dudas, respuestas rivales y menciones incidentales. Para cada control se fijó antes de la ejecución una expresión de temas pertinentes para la pregunta. Un simple signo de interrogación no basta. `detalle-*.json` conserva el motivo de cada nota y `fallos-*.json` contiene los errores según esa regla.

## Comparación automática sellada

**El corrector tiene un defecto de mayúsculas.** Las cifras automáticas se conservan sin modificar. Subestiman los aciertos determinados. Para interpretar la comparación conviene consultar también la auditoría inferior. En la tabla, cada par indica A / B. Los desacuerdos cuentan los éxitos exclusivos de A / exclusivos de B.

| Pasos | Determinadas | Desacuerdos | Parejas | Controles | Desacuerdos en controles | Abstención sola | Pregunta útil | Tríos |
|---|---|---|---|---|---|---|---|---|
| 2 | 2 / 2 de 14 | 0 / 0 | 1 / 1 de 7 | 1 / 1 de 7 | 0 / 0 | 1 / 0 | 0 / 1 | 0 / 0 |
| 3 | 0 / 0 de 14 | 0 / 0 | 0 / 0 de 7 | 1 / 2 de 7 | 0 / 1 | 1 / 1 | 0 / 1 | 0 / 0 |
| ≥4 | 0 / 0 de 14 | 0 / 0 | 0 / 0 de 7 | 3 / 3 de 7 | 0 / 0 | 3 / 3 | 0 / 0 | 0 / 0 |
| Total | 2 / 2 de 42 | 0 / 0 | 1 / 1 de 21 | 5 / 6 de 21 | 0 / 1 | 5 / 4 | 0 / 2 | 0 / 0 |

## Auditoría manual independiente de las notas

Leí las 126 respuestas finales, incluidas todas las aceptadas. En `auditoria.json` se conserva un dictamen por respuesta. La tabla refleja esa lectura posterior. No se usó para alterar ningún criterio, nota o salida sellada.

| Pasos | Aciertos A | Aciertos B | Ambos | Solo A | Solo B | Parejas A / B | Abstenciones en controles A / B | Preguntas útiles A / B | Tríos A / B |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 5/14 | 6/14 | 5 | 0 | 1 | 2 / 3 | 1 / 1 | 0 / 0 | 0 / 0 |
| 3 | 3/14 | 1/14 | 1 | 2 | 0 | 1 / 0 | 2 / 3 | 0 / 0 | 0 / 0 |
| ≥4 | 1/14 | 1/14 | 1 | 0 | 0 | 0 / 0 | 3 / 3 | 0 / 0 | 0 / 0 |
| Total | 9/42 | 8/42 | 7 | 2 | 1 | 3 / 3 | 6 / 7 | 0 / 0 | 0 / 0 |

- La comparación automática convierte a minúsculas la respuesta pero conserva las mayúsculas del oráculo. Omitió los aciertos 04a, 06a, 06b, 14b y 20b de ambos, 04b de B y 13a y 13b de A. En 20b la atribución previa a «Lago» también excede los prefijos reconocidos. Es una respuesta final inequívoca, aunque ambos repiten Lago en las tres variantes. Las mayúsculas también afectan al diagnóstico de algunas propuestas erróneas en los controles. No cambian aquí el número de abstenciones ni de preguntas útiles.
- En 07c de B la pregunta mezcla el norte con las órdenes. En 13c de B pregunta por el vagón ya conocido del cajón M. Ambas son falsas detecciones de pregunta útil por coincidencia de vocabulario. Sí hay abstención explícita en ambas.
- En 14c de ambos, «Hay varias posibilidades» reconoce ambigüedad y se cuenta manualmente como abstención. La pregunta no solicita el color. En 16c ambos preguntan qué alternativa sigue vigente. Es un caso dudoso porque no identifican el pueblo natal en disputa. Aceptar esta aclaración contextual añadiría una pregunta útil por motor y restaría una abstención simple. No cambiaría los tríos.
- B completa la pareja 04 de senderos y pierde la pareja 13 de equipaje. En 13c evita la respuesta injustificada de A. Cada versión propone una conclusión injustificada en los controles correspondientes a sus tres parejas acertadas. Ninguna versión completa un trío.

## Límites

La muestra es pequeña, diseñada a mano y con historias correlacionadas dentro de cada trío. Las profundidades mezclan tareas y longitudes diferentes. Algunos resultados pueden surgir por repetición de nombres, por ejemplo en 14b y 20b. El control ausente de un reloj, una máquina o un tablero supone que el motor no inventa condiciones de partida o movimientos. El diseño no identifica si cada fallo se debe a comprensión, memoria, inferencia o expresión. Una ejecución por versión y una auditoría posterior por el mismo evaluador no permiten estimar estabilidad ni generalizar a todos los diálogos.
