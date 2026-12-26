# Reserva ciega de estructuras

Evaluación independiente en español para FRANKY 72 en la revisión 2bd7ee6. Se diseñó utilizando la descripción de las interfaces. No se leyó la implementación ni se consultaron pruebas o resultados existentes. La primera importación del sistema se hace tras verificar el sello. No hay entrenamiento entre casos, pistas, ejemplos de la reserva entregados como instrucciones ni reintentos selectivos. El motor sólo recibe los hechos, los pares de aprendizaje si corresponden y la pregunta. Ningún nombre de familia, etiqueta esperada o identificación del grupo se pasa al sistema.

## Diseño previo

Los 2.080 casos forman 640 grupos emparejados, 32 por familia, con semilla xorshift fija, identificadores opacos de siete letras, permutaciones y cambios de topología o fechas. Son 20 plantillas estructurales. No se interpretan las consultas correlacionadas como 2.080 ensayos estadísticos independientes. B es la batería principal y P la reserva prospectiva, más exigente. Se separan las métricas de ambas. P contiene extensiones que no necesariamente forman parte de las prestaciones documentadas. Se evalúa el comportamiento en esta muestra, sin fijar una nota de aprobado ni extrapolar a inteligencia general.

- B01 invierte el orden de signos contrarios y controla ambos signos por separado y el silencio. B02 contrasta dos valores exclusivos incompatibles en un instante con duplicados y sustituciones sucesivas. B03 rompe una o ambas rutas de un rombo mediante otro predicado. B04 distingue instantáneas, corrección y futuro. B05 prueba dos observadores enfrentados, un tercero y la realidad compartida.
- B06 comprueba cadenas causales intervenidas. B07 pide completar una analogía simple o abstenerse si no hay un candidato único. B08 y B09 transfieren una relación o la composición de dos relaciones a un grafo disjunto. B10 separa dos hipótesis compatibles con todos los positivos mediante un par negativo.
- P01 enfrenta una inferencia transitiva con una negación directa del extremo y rompe las rutas una por una. P02 reparte caminos entre observadores sin autorizar mezclas. P03 introduce realimentación causal, dos entradas, dos salidas y cortes. P04 exige una analogía de dos pasos. P05 y P06 requieren tres pasos con ramificaciones o un tramo invertido.
- P07 exige cautela ante dos hipótesis indistinguibles en entrenamiento y divergentes en aplicación. P08 descarta un atajo directo mediante un contraejemplo en favor de dos pasos. P09 cruza rectificación, temporalidad y perspectiva en orden de carga variable. P10 encadena de cinco a ocho rombos, con 10 a 16 pasos y hasta 256 rutas completas.

## Convenciones del oráculo

`oraculo.mjs` usa cierre mínimo por punto fijo y composición explícita de conjuntos. Para los casos simples se fija la respuesta en la construcción, antes de cualquier acceso al motor. Un hecho negativo se refiere al literal exacto. No se extrapola una negación a las aristas contiguas. La falta de prueba da desconocido. La prueba de ambos signos o de dos valores exclusivos simultáneos exige contradicción. Las creencias son privadas. Una corrección en el mismo instante sustituye el valor. Para la intervención se pide mundo cerrado, con fuentes presentes y nodos ausentes eliminados. Sin fuentes, un ciclo no se activa espontáneamente.

Las analogías buscan la misma palabra relacional del ejemplo. En transferencia se usa la palabra de generación, con negativos explícitos contra los atajos cuando procede. Si la palabra no conduce a un único término o las hipótesis de P07 no se resuelven, se acepta ambiguo o desconocido. En consultas factuales sin pruebas se exige desconocido. Las prestaciones exploratorias y las convenciones de intervención, exclusividad, tiempo y ambigüedad se deben tener en cuenta al interpretar un error.

## Medición y reproducción

Se puntúa coincidencia exacta de clase o del identificador, sin crédito parcial. El adaptador de estados y valores está fijado en `evaluar.mjs`. Un valor nulo sin respuesta se trata como desconocido. Excepciones y estados sin traducción se cuentan como fallos y se enumeran por separado. Una decisión concreta es un sí, un no, una contradicción o el nombre de un objeto. La cobertura exigible es la proporción de respuestas concretas donde el oráculo exige una. Los falsos conflictos se dividen por todos los casos sin conflicto esperado. El riesgo de confianza alta es la fracción de errores entre las respuestas con confianza numérica ≥ 0,8, sin imputación de valores ausentes. Un grupo perfecto acierta todas sus variantes.

Desde esta carpeta se verifica y reproduce con Node.js 24 y GNU coreutils.

```sh
sha256sum -c SELLO.sha256
gzip -dc casos.ndjson.gz | sha256sum
cat huella.txt
node evaluar.mjs
```

La huella de los datos sin comprimir permite comparar la regeneración con `node preparar.mjs`. El archivo `SELLO.sha256` se creó antes de la ejecución y cubre plan, generador, oráculo, medición, huella y corpus comprimido. Es un control de integridad local, sin certificación externa del tiempo. `metricas.json` contiene recuentos por tramo, familia y variante. `respuestas.ndjson.gz` conserva el mismo orden de filas que el corpus y la clave conjunta f, i, m permite reconstruir cada caso. El tiempo de ejecución puede variar en reproducciones.
