# Selección de respuestas en conversaciones cotidianas

El lector [reconstruye las acciones del hilo](../../../codigo37/app/escenaCotidiano73.mjs) y [puntúa fragmentos de las declaraciones](../../../codigo37/app/lectorCotidiano73.mjs). Un préstamo puede tener tres argumentos distintos. Si una persona presta un objeto y luego recibe otro de su interlocutor, buscar los dos nombres en una frase no basta. Importan el verbo, el sentido de la transferencia y el papel de cada nombre. El lector intenta conservar esa información en las preguntas de seguimiento.

## Qué se entrenó

El [generador local](corpus.mjs) produjo 12.800 consultas distintas con 2.588 negativas. Los nombres, objetos, horarios y lugares varían. Hay distractores con el mismo verbo, predicados diferentes para la misma persona, cambios de destino, permutas y preguntas que omiten el predicado. Los ejemplos de entrenamiento se construyen desde los roles, sin importar los exámenes históricos ni los registros del usuario.

La segmentación, las familias de verbos, el tratamiento de clíticos y los límites de la evidencia son explícitos. En cada cláusula se proponen sintagmas. El [ajuste](entrenar.mjs) usa regresión logística por descenso estocástico con orden reproducible, regularización y 22 épocas. Aprende 116 pesos con 59.451 candidatos. Un fragmento positivo debe contener el valor buscado y corresponder a un hecho vigente compatible. Los demás fragmentos aportan negativos, incluidos los de preguntas con respuesta. En 34 consultas con respuesta el analizador no produjo ningún fragmento con el valor buscado.

El desarrollo tiene 3.586 consultas de otra semilla, sin duplicados literales del ajuste. Se eligieron el umbral y la distancia mínima entre alternativas maximizando aciertos menos cuatro veces los errores. Comparte construcciones y vocabulario con el ajuste. En las 2.838 consultas con dato hubo 2.826 aciertos y 12 omisiones. Se rechazaron las 748 negativas. El [registro](../../../Pruebas73/profundizacion/cotidiano/ajuste.json) conserva huellas, recuentos y comparación con pesos nulos.

El módulo solo lee [los parámetros](../../../codigo37/app/datos/cotidiano73.json). Las 24 frases recientes y la pregunta previa proceden de la sesión. La pregunta previa solo sirve para interpretar una continuación. Cada respuesta expone sus premisas por turno y cláusula. La confianza es orientativa. Los parámetros no incluyen nombres propios ni entidades de las historias.

## Control manual de desarrollo

Las [20 historias](validacion.mjs) se redactaron aparte. Cada una tiene dos consultas con respuesta y una laguna. La [primera medición](../../../Pruebas73/profundizacion/cotidiano/primera.json) del lector aislado obtuvo 34/40 respuestas, cinco omisiones, un error y 20/20 rechazos. Al revisar el error apareció un verbo regular ausente del inventario morfológico. También se observó que un nombre compuesto podía leerse como un verbo. Se amplió la conjugación regular del vocabulario funcional y se revisó el análisis de nombres y complementos. El corpus y los pesos conservaron su huella.

El [control abierto](../../../Pruebas73/profundizacion/cotidiano/validacion.json) registra 38/40 respuestas, dos omisiones y 20/20 rechazos del lector aislado. Los dos datos omitidos piden identificar el contenido de recipientes por su descripción. Solo cinco de los 20 rechazos incluyen una pregunta de aclaración. Dejar la consulta a otro lector también cuenta como rechazo en el módulo aislado. Con los pesos a cero y el umbral en cero, conservando los tipos de argumento disponibles, se obtienen 31/40 respuestas y 18/20 rechazos. El control comparte autor y temas con el ajuste. Los resultados posteriores a la revisión son de desarrollo.

Las columnas `sin` y `con` comparan la misma versión de Genesis cambiando únicamente `FRANKY_SIN_COTIDIANO`. Otros lectores participan en ambas y pueden imponer un resultado diferente. La comparación exige evidencia y coincidencia del valor tras normalizar mayúsculas y tildes. Penaliza por ello dos respuestas del grafo que expresan correctamente la hora en minutos desde medianoche. En los controles se exige valor nulo y se cuenta aparte si la respuesta contiene una pregunta. La medición usa `crearGenesis72` en memoria. Las columnas de integración pueden variar si cambian los otros lectores o el arbitraje. El registro de la primera medición se conserva como historial de ese corte.

## Reproducción

Desde la raíz de FRANKY-73-ENTRENADO, con Node 24 y sin variables que desactiven lectores, ejecutar en orden los comandos siguientes. El primer paso regenera los pesos y el registro del ajuste. El último conserva la primera medición y actualiza el control abierto.

```sh
node Laboratorio73/profundizacion/cotidiano/entrenar.mjs
node --test Laboratorio73/profundizacion/cotidiano/cotidiano.test.mjs
node Laboratorio73/profundizacion/cotidiano/evaluar.mjs
```

## Límites

La concordancia de género en nombres propios es aproximada. El análisis de coordinación y de sujetos tácitos puede confundir una enumeración con dos hechos. El cambio de posiciones presupone dos referentes identificables. Una selección por adjetivo no demuestra que el contenido de un recipiente sea comestible. Las familias de verbos pueden perder diferencias de significado. La respuesta es extractiva y carece de cobertura general para alusiones implícitas, inferencias sociales o cambios múltiples sin sujeto expreso.
