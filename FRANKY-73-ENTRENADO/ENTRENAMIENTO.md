# FRANKY IA 73 · Genesis entrenado

[Instalación y uso](README.md) · [Reproducción](Laboratorio73/entrenamiento/LEEME.md) · [Inventario completo](Pruebas73/entrenamiento/habilidades.csv)

## Resultado experimental

La mejora más clara está en inducir cálculos con varios argumentos. Con cuatro observaciones adicionales, la edición entrenada resolvió **14 de 40 leyes completas** frente a 5 de la original. La selección activa y el muestreo aleatorio empataron. En diálogo libre y transferencia de series, las mejoras de desarrollo no se reprodujeron de forma consistente en los exámenes independientes.

Se partió de [FRANKY 73 en 54a7ee3](https://github.com/guadalupejuan001-code/BBY-Q/tree/54a7ee3c9b9cf550138a32518a3004edb0f92434/FRANKY-73). Se conservaron la edición, el formato del perfil y los programas históricos. La variante se instala en el mismo hogar de FRANKY. El entrenamiento y la inferencia son locales. Los ejemplos personales se separan de los parámetros distribuidos.

| Panel de caja negra | Original | Entrenada | Corte evaluado |
|---|---:|---:|---|
| [Conversación cotidiana](Pruebas73/examen/chat/) | 12/48 | 11/48 | a1602bc |
| [Fuentes y revisiones](Pruebas73/examen/revision/) | 11/56 | 12/56 | a1602bc |
| [Síntesis con cuatro mediciones](Pruebas73/examen/sintesis/) | 120/960 | 336/960 | a1602bc |
| [Diálogos en tríos](Pruebas73/examen/dialogo/) | 13/72 | 13/72 | 026515a |
| [Series con fuente correcta](Pruebas73/examen/series/) | 309/576 | 309/576 | 026515a |
| [Problemas determinados](Pruebas73/examen/problemas/) | Sin esa interfaz | 2/40 | 026515a |
| [Nuevos enunciados con unidad](Pruebas73/examen/aplicacion/) | 6/48 en 026515a | 13/48 | eed4eaa |
| [Deducción tras reiniciar](Pruebas73/examen/integracion/) | Sin comparador | 18/24 | eed4eaa |
| [Planes con traza](Pruebas73/examen/integracion/) | Sin comparador | 10/13 | eed4eaa |

Los grupos comparten estructura y no son observaciones independientes. No se promedian aciertos de conversación, leyes, puntos numéricos y abstenciones. Los objetivos del 90 % en conversación y transferencia y del 95 % en contradicciones siguen abiertos. El resultado de cada panel corresponde al motor indicado.

## Conversación y contradicciones

En el primer examen de conversación hubo 11 aciertos comunes y un retroceso. El evaluador rechazó tres respuestas nuevas acertadas que comenzaban con «Por el contexto». Se mantienen sus notas automáticas. Hay [revisión manual de las cuatro diferencias](Pruebas73/examen/chat/README.md). El examen de fuentes tuvo 4/14 respuestas directas, 0/14 rectificaciones, 1/14 contradicciones y 7/14 situaciones indeterminadas en el primer corte. El único acierto de contradicción resultó ser un falso positivo del evaluador, que aceptó una negación. El [informe de revisión](Pruebas73/examen/revision/README.md) incluye también un falso negativo.

El segundo examinador de diálogo obtuvo 2/48 respuestas con datos y 11/24 controles en la edición entrenada. Ambas versiones completaron cero de 24 tríos. En un mismo grupo la versión entrenada repitió un color ante tres condiciones diferentes. Acertar una variante aislada no demuestra que entienda el cambio. Los [fallos por historia](Pruebas73/examen/dialogo/) permiten revisar las salidas originales.

El etiquetador se ajustó con 12.882 frases y 83.926 tokens. Se seleccionó la época con un conjunto separado de 2.033 frases. El lector de fuentes conserva declaraciones recientes, cambios de versión y límites de perspectiva. El extractor se entrenó en 12.000 historias sintéticas y devuelve un fragmento de la conversación con evidencia. La última validación de su generador obtuvo 1.014/1.468 respuestas y 932/932 rechazos. Compartir las estructuras de las plantillas simplifica esta prueba.

| Controles ya abiertos de 73 | Original | Entrenada |
|---|---:|---:|
| Conversación libre | 8/72 | 12/72 |
| Contexto y ambigüedad | 25/60 | 38/60 |
| Revisión y fuentes | 12/56 | 40/56 |
| Series | 564/792 | 564/792 |
| Leyes tras observación activa | 68/240 | 100/240 |

Estos [controles abiertos](Pruebas73/entrenamiento/abiertas.json) se usaron para diagnosticar fallos. Se corrigió también una interferencia con el seguimiento de personas en una prueba histórica. La pregunta sobre quién envió a quién necesita distinguir al hablante y al destinatario. El extractor literal ahora cede ese turno al motor especializado.

## Aprendizaje y transferencia

La síntesis recibió 20.000 tablas de una a tres entradas. Se descartaron 669 sin variación. Los pesos aprendidos priorizan composiciones de operaciones en una búsqueda limitada. Las reglas deben reproducir todos los ejemplos recibidos. El sistema mantiene alternativas y se abstiene si discrepan. Las cuatro entradas se reservaron para probar recombinación.

| Validación de la síntesis | Sin ampliar | Orden uniforme | Orden aprendido |
|---|---:|---:|---:|
| Cinco dominios sintéticos, tres mediciones | 1.939/9.600 | 4.000/9.600 | 8.540/9.600 |
| Distribución uniforme de operaciones | 2.213/9.600 | 3.993/9.600 | 5.254/9.600 |
| Histórico retirado, tres mediciones | 68/240 | 76/240 | 100/240 |

En la distribución uniforme, las respuestas erróneas pasaron de 181 a 198 respecto de la original. [Ablaciones, parámetros y límites](Laboratorio73/entrenamiento/sintesis/README.md). En el examen independiente se pasó de 49 a 241 aciertos sin sondeos y de 120 a 336 con cuatro. En este último caso quedaron 624 abstenciones y cero respuestas numéricas incorrectas. Ninguna versión completó una de las ocho familias enteras. Ambas se abstuvieron ante 144 controles con evidencia insuficiente. El evaluador corrigió la validación de cero negativo tras una interrupción de lectura de JSON. Se conservaron ambos sellos y las métricas originales.

En series se seleccionaron 1.200 columnas a partir de 414.368 observaciones en 12.949 señales. En [validación](Pruebas73/entrenamiento/series/validacion.json) la transferencia pasó de 3.270 a 3.618 aciertos sobre 4.320 y de 76 a 69 errores. En el examen independiente las dos ediciones dieron resultados idénticos.

| Condición del examen de series | Aciertos | Errores | Abstenciones | Series completas |
|---|---:|---:|---:|---:|
| Solo destino | 227 | 122 | 227 | 17/48 |
| Fuente equivocada | 227 | 122 | 227 | 17/48 |
| Fuente correspondiente | 309 | 122 | 145 | 20/48 |

La fuente correcta aportó 82 aciertos. Las dos versiones completaron cuatro de doce familias. La confianza máxima fue 0,646. La falta de errores por encima de 0,8 se explica por el rango de puntuación. La confianza no se ha calibrado como probabilidad.

## Ciencias, programación e integración

El curso aprendió 37 modelos enteros y cinco mecanismos binarios que superaron sus controles. Dos de las 44 tareas se excluyeron por discrepancias. Cada eje de una trayectoria de hasta 64 dimensiones reutiliza el modelo de posición. Los [registros del curso](Pruebas73/entrenamiento/curso/registro.json) separan el ajuste del control. Los experimentos de intervención binaria comparan coberturas mínimas compatibles. Solo describen qué se deduce bajo un mecanismo estable y entradas manipulables. La argumentación incluye ejercicios sobre apoyo y refutación. No se ha demostrado competencia filosófica general.

En la primera versión del lector, el contraste entre 29/31 respuestas en validación del desarrollador y 2/40 en el examen independiente reveló problemas al asignar cantidades y unidades. El último ajuste amplió el corpus a 19.840 enunciados distintos de 31 temas. Se entrenaron además 21 relaciones físicas y de cantidades con 13 observaciones y 237 controles por relación. Comparten dos operaciones elementales. El sistema puede aislar una incógnita si es identificable, exige resultado entero y verifica la sustitución.

En el [panel retirado](Pruebas73/entrenamiento/dimensiones/regresion.json) se resolvieron 18/40, con diez abstenciones justificadas, 22 omisiones y una discrepancia de unidad. Con el lector ampliado solo se resolvieron 13/40. Los resultados siguientes proceden de exámenes nuevos.

En el [examen independiente de aplicación](Pruebas73/examen/aplicacion/) se comparó el último lector con el del segundo corte. Se pasó de 6 a **13 resultados correctos con unidad sobre 48 problemas**. Los dos rechazaron los doce controles. El último se abstuvo en 35 problemas resolubles. Acertó 6/6 en electricidad, 3/6 en mecánica y 4/6 en química. Los cinco grupos restantes quedaron en cero. No emitió ninguna respuesta con confianza alta.

En [81 procesos de integración](Pruebas73/examen/integracion/) un examinador independiente verificó 18/24 deducciones y 10/13 planes con evidencia de los pasos. Hubo nueve omisiones y ningún valor incorrecto en estas dos tareas. El control sin el aprendizaje personal se abstuvo en los 37 casos. Una cadena enlazó dos reglas personales y dos modelos del curso, con valores intermedios 64, 192 y 197 hasta llegar a 591. Se omitieron tres reglas con constante aditiva. Tampoco se demostró la revisión de una regla de x + 8 a x + 9, porque el sintetizador se abstuvo antes y después de corregirla. Esta limitación afecta la vía de ejemplos del laboratorio 73. La vía de series univariadas de la 72 sigue disponible.

El ensayo por procesos comprobó la conservación de 87 campos del perfil anterior y el archivo intacto tras la primera consulta, una investigación local, el rechazo de una regla refutada y su recuperación después de corregirla. Tras otro reinicio el plan combinó una tarea aprendida de cuatro entradas con un modelo del curso para obtener 726 J. El control con perfil vacío conservó las capacidades distribuidas y carecía de esa tarea privada. [Ocho sesiones reproducibles](Pruebas73/entrenamiento/procesos.json).

## Inventario de habilidades

El [CSV consolidado](Pruebas73/entrenamiento/habilidades.csv) contiene 1.065 identificadores públicos, 1.050 registros y 1.045 descriptores de ejecución. Se mantiene la distinción entre nombres, programas y aprendizaje. Los 1.065 nombres entraron en el ajuste de selección. Las funciones históricas deterministas conservan su lógica.

| Verificación | Resultado |
|---|---:|
| Identificadores con paridad de referencia | 1.065/1.065 |
| Títulos resueltos sin ambigüedad | 1.061/1.065 |
| Identificadores con dos controles completos por chat | 1.063/1.065 |
| Identificadores en una prueba de cadena | 983/1.065 |
| Identificadores con dependencia demostrada en el planificador | 964/1.065 |
| Registros con contraste empírico de estructura | 1.050/1.050 |
| Registros con relaciones numéricas aprendidas | 283/1.050 |

El selector aprendió con 6.423 peticiones derivadas de fichas, 103 formulaciones manuales, 21.797 contrastes y 8.445 entradas de referencia. En 90 peticiones nuevas del mismo desarrollador, el primer candidato fue correcto en 83. Recomendó 51 y se abstuvo en 39. Con JSON adjunto hizo 75 recomendaciones correctas, una errónea y 14 abstenciones. Hubo tres falsos positivos en 24 solicitudes ajenas con vocabulario próximo. [Desglose por condición](Pruebas73/entrenamiento/selector/evaluacion.json).

El verificador aprendió 436 relaciones numéricas y distinguió campos opcionales mediante 7.371 intervenciones. Las alertas en entradas válidas bajaron de 36 a una. También perdió sensibilidad, de 1.952 a 1.869 avisos ante 2.004 entradas rechazadas tras suprimir información. Solo detectó 435/820 alteraciones numéricas de una unidad. Una forma compatible no garantiza una respuesta correcta. [Registro por programa](Pruebas73/entrenamiento/contratos/registros.jsonl).

## Diez millones de comprobaciones

Se conservaron los diez bloques, los oráculos y la semilla 872391. El ensayo se repitió con tres configuraciones y se eliminaron trece entradas duplicadas en cada ejecución. Los bloques proceden de generadores de desarrollo. Un cambio de parámetros o de semilla no crea una familia inédita.

| Versión | Aciertos sobre 10.000.000 | Diferencia respecto de la original |
|---|---:|---:|
| Original | 9.679.737 | 0 |
| Primer ajuste de estrategias | 9.679.298 | −439 |
| Estrategia con grupos de ejemplos correlacionados | 9.680.476 | +739 |

La variación se concentró en el bloque de selección de experimentos. El primer ajuste de 28.000 ejercicios mejoró su validación pero perdió 439 casos en la campaña. Se separaron condiciones con columnas constantes, entradas paralelas, signos y orden compartidos. El segundo ajuste de 49.000 ejercicios se validó en otros 12.000. En esas 36.000 predicciones pasó de 32.785 a 32.887 aciertos y de 845 a 768 errores. En las tres predicciones por caso del bloque masivo se obtuvieron 2.724.678 aciertos, frente a 2.723.153 de la estrategia original y 2.724.366 si siempre se elige separar hipótesis. Es una ventaja pequeña.

| Bloque de desarrollo | Aciertos | Casos |
|---|---:|---:|
| Semántica estructurada | 2.000.000 | 2.000.000 |
| Abstracción | 1.780.432 | 1.800.000 |
| Metacognición | 1.500.000 | 1.500.000 |
| Causalidad | 1.200.000 | 1.200.000 |
| Selección de experimentos | 846.140 | 1.000.000 |
| Memoria | 800.000 | 800.000 |
| Composición | 600.000 | 600.000 |
| Investigación | 359.772 | 500.000 |
| Invención | 294.132 | 300.000 |
| Simulación | 300.000 | 300.000 |

Se revisaron los 319.524 fallos del último ajuste sin comunicar las respuestas de prueba al selector. La primera ronda tomó 1.278.096 mediciones y recuperó 314.728 casos. Sobre los 4.796 pendientes se tomaron 38.368 mediciones nuevas y se recuperaron otros 4.782. Quedaron nueve abstenciones y cinco errores. Los resultados de esta revisión dependen de disponer de un instrumento que permita más observaciones. No se suman a la nota inicial ni constituyen un entrenamiento persistente de todos esos casos. Los [índices y trazas](Pruebas73/entrenamiento/campana/) permiten localizar los fallos restantes.

## Verificación y próximos pasos

El [sello final](Pruebas73/entrenamiento/sello.sha256) identifica el motor y los datos distribuidos. Se conservaron dos cortes previos y los criterios de cada examinador. El examen de problemas del segundo corte quedó retirado en cuanto se investigaron sus fallos. El tercer corte cambió únicamente el lector de problemas y sus dependencias. Ninguna de las notas de los paneles iniciales se presenta como un examen ciego del último corte.

Se regeneraron los diez archivos de parámetros y se compararon byte por byte. Las 275 pruebas de los laboratorios 72, 73 y entrenamiento pasaron, además de 71 pruebas auxiliares. De las 2.050 pruebas históricas pasaron 2.048. Una falló por la ausencia heredada de `Pruebas67/regreso.json`. Se omitió la de Chromium aislado por no poder iniciarlo. Los nueve archivos de auditoría coincidieron con los históricos. [Verificación detallada](Pruebas73/entrenamiento/verificacion.json).

Se probó en Linux con Node 24.22.3. La opción de Termux se ejercitó sobre Linux. Queda pendiente un dispositivo Android físico. El panel de integración utiliza Node 24 y la ruta temporal de Linux `/tmp`. El instalador incluye el motor y el ZIP de fuentes. Para volver a la versión anterior conviene conservar por separado el instalador original y una copia privada del perfil.

Para continuar, conviene entrenar la resolución de referencias ambiguas con interlocutores distintos, el seguimiento de cambios de estado y la identificación de qué observación distingue dos hipótesis. Las siguientes campañas deberían incluir fuentes de transferencia engañosas, controles que exijan preguntar, conversiones de unidades no vistas y familias completas con una misma regla subyacente. Hay que revisar en especial las 122 predicciones erróneas de las series, la falta de transferencia de las plantillas de diálogo y el elevado número de abstenciones.

[Instrucciones de reproducción, reanudación y nueva evaluación](Laboratorio73/entrenamiento/LEEME.md) · [Parámetros reproducidos](Pruebas73/entrenamiento/modelos.json) · [Resultados históricos de la edición original](RESULTADOS.md)
