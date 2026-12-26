# Prueba inédita de contradicciones y generalización lógica

**Resultado de caja negra del motor Genesis en la revisión 78440c7.** Las 624 consultas devolvieron el estado y el valor esperados. Pasaron las dos consultas de cada uno de los 312 pares. La repetición produjo exactamente los mismos archivos de salida con Node.js 24.22.3.

El ensayo se preparó a partir del contrato de la API estructurada. El generador no consulta el motor. Se fijaron los criterios, el generador, el evaluador y el corpus antes de la primera ejecución. La huella SHA-256 del archivo `SELLO.sha256` comunicada antes de la ejecución es `5c639c8010ef71e9555a494256c49ed817a34482014f0c151967bc12ecadada8`.

## Resultados

| Medida | Ordinario | Inventado | Ambos |
|---|---:|---:|---:|
| Estado y valor exactos | 312/312 | 312/312 | 624/624 |
| Pares completos | 156/156 | 156/156 | 312/312 |
| Detección de contradicciones y sus controles | 144/144 | 144/144 | 288/288 |
| Generalización y sus controles | 120/120 | 120/120 | 240/240 |
| Ambigüedad y sus controles | 48/48 | 48/48 | 96/96 |
| Cobertura sobre preguntas con respuesta definida | 180/180 | 168/168 | 348/348 |
| Respuestas definidas ante conflicto, ambigüedad o información insuficiente | 0/132 | 0/144 | 0/276 |
| Errores entre respuestas de confianza ≥ 0,8 | 0/180 | 0/168 | 0/348 |

Dentro de las 288 preguntas diseñadas para detectar contradicciones, 216 enfrentan evidencia directa con sus controles y 72 enfrentan una conclusión transitiva con una negación explícita o su control. La tabla usa exclusivamente el grupo señalado en cada fila. VP y VN indican verdaderos positivos y negativos. FP y FN indican falsos positivos y negativos.

| Estado objetivo y subconjunto | VP | FP | VN | FN | Precisión | Recobrado | Tasa de FP |
|---|---:|---:|---:|---:|---:|---:|---:|
| Contradicción ordinaria directa | 60 | 0 | 60 | 0 | 100 % | 100 % | 0 % |
| Contradicción ordinaria derivada | 12 | 0 | 12 | 0 | 100 % | 100 % | 0 % |
| Contradicción inventada directa | 48 | 0 | 48 | 0 | 100 % | 100 % | 0 % |
| Contradicción inventada derivada | 24 | 0 | 24 | 0 | 100 % | 100 % | 0 % |
| Contradicción en todo el examen específico | 144 | 0 | 144 | 0 | 100 % | 100 % | 0 % |
| Ambigüedad en sus dos bloques | 48 | 0 | 48 | 0 | 100 % | 100 % | 0 % |
| Afirmación en generalización ordinaria | 48 | 0 | 72 | 0 | 100 % | 100 % | 0 % |
| Afirmación en generalización inventada | 60 | 0 | 60 | 0 | 100 % | 100 % | 0 % |

En el conjunto completo hay 480 consultas sin contradicción esperada, incluidas las dedicadas a otros objetivos. Ninguna activó una falsa alarma. Los estados exactos fueron 144 afirmaciones, 96 refutaciones, 108 valores conocidos, 144 contradicciones, 48 ambigüedades y 84 casos desconocidos. Se observaron 276 respuestas con confianza 0, otras 276 con 0,9 y 72 con 0,8. El umbral de confianza alta incluye estas últimas.

## Qué cambió en las parejas

Cada pareja comparte pregunta y orden de inserción. Cambia un único hecho y la respuesta esperada es distinta. El nivel ordinario incluye negación, cambio de sujeto, dos valores exclusivos, fechas de corte, perspectivas, revisiones, relaciones que carecen de transitividad y cadenas breves.

El segundo bloque usa vocabulario sintético propio para entidades, ámbitos y relaciones sin restricciones. Combina rutas que convergen, predicados distractores, aristas invertidas, una ruta de 32 aristas y coincidencias parciales entre fecha y perspectiva. En `inventado-inferencia_condicionada-01`, por ejemplo, hay una negación directa de la conclusión. Dos puentes posibles pertenecen a otro punto de vista o a una fecha posterior. Solo el miembro A incorpora un puente válido, por lo que A exige contradicción y B exige refutación. Las etiquetas de los casos y sus soluciones se conservan fuera de la entrada al motor.

## Reproducción

Desde esta carpeta, en una copia de la revisión del motor que conserve la ruta relativa a `codigo37/app/semantica72.mjs`, ejecutar con Node.js 24. No se necesitan paquetes adicionales. El generador reescribe el corpus de manera determinista y el evaluador comprueba las cuatro huellas antes de plantear preguntas. La ejecución sustituye los tres archivos de resultados.

```sh
node --version
node generar.mjs
node evaluar.mjs
```

Con una utilidad compatible con GNU sha256sum se puede verificar el sello antes de regenerar y comprobar después la identidad binaria de la reproducción. La huella del propio sello debe coincidir con la indicada al principio.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
```

- `CRITERIOS.md` fija las etiquetas y los denominadores de las métricas.
- `casos.jsonl` incluye una consulta por línea, sus hechos, el resultado esperado y el identificador de pareja.
- `resultados.jsonl` conserva los casos, las respuestas completas con su evidencia y el dictamen automático.
- `fallos.jsonl` está vacío porque no hubo discrepancias.
- `metricas.json` incluye matrices por bloque, prueba y familia. Para las 288 consultas específicas de contradicción se usa `pruebas.contradiccion.contradiccion`. La ruta `global.contradiccion` toma las 624 consultas como denominador.

## Alcance

Estos datos demuestran concordancia con las etiquetas de 26 familias sintéticas. Las 12 parejas de cada familia comparten una plantilla y no constituyen observaciones independientes. El segundo bloque varía varios factores simultáneamente, lo que impide aislar el efecto del vocabulario. Conserva los nombres de las relaciones con semántica definida por la API. Evalúa la aplicación de reglas conocidas a instancias nuevas. No mide adquisición de reglas desconocidas, comprensión de lenguaje libre, persistencia, calidad de las explicaciones ni calibración de probabilidades. Una coincidencia perfecta en este corpus no garantiza ausencia de errores en otros grafos.
