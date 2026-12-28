# FRANKY IA 73 · Genesis

Comparación de la edición 72 en `730acc3` con el [motor final congelado](Pruebas73/congelacion.txt) en `f975abf`. Las versiones 71 y 72 conservan sus fuentes y sus paquetes. [Guía de uso](README.md) · [Reproducción](Laboratorio73/LEEME.md) · [Inventario](Pruebas73/auditoria/habilidades73.csv)

## Resultados inéditos de FRANKY 73

**FRANKY 73 identifica mejor algunos datos ausentes y reutiliza más mediciones del dominio de origen.** La prueba de conversación con una premisa cambiada quedó empatada. Tampoco se observó mejora al extrapolar a puntos lejanos. Ninguno de los tres objetivos porcentuales principales se alcanzó.

| Prueba independiente | FRANKY 72 | FRANKY 73 | Resultado de la 73 |
|---|---:|---:|---:|
| [Contexto y ambigüedad](Pruebas73/inedita/contexto/) | 16/60 | 25/60 | 41,67 % |
| [Conversaciones con una premisa variable](Pruebas73/inedita/chat/) | 8/72 | 8/72 | 11,11 % |
| Pares de conversaciones completos | 3/36 | 3/36 | 8,33 % |
| [Afirmaciones, cambios y conflictos](Pruebas73/inedita/revision/) | 11/56 | 12/56 | 21,43 % |
| Conflictos explícitos dentro de ese panel | 0/14 | 0/14 | 0 % |
| [Transferencia con origen relacionado](Pruebas73/inedita/transferencia/) | 504/792 | 564/792 | 71,21 % |
| Familias compuestas inventadas, incluidas arriba | 233/504 | 293/504 | 58,13 % |
| Experimentos que distinguen las dos leyes propuestas | 11/16 | 11/16 | 68,75 % |

Los examinadores diseñaron las reservas por separado, sin consultar los motores. Fijaron datos, oráculos y criterios antes de pedir la primera respuesta. Los diálogos se enviaron sin comandos ni pistas de operación, con reinicio del hilo entre historias. Se contabiliza una sola respuesta final por historia. Las abstenciones cuentan como fallo cuando se pide un valor determinado. Los controles de información insuficiente exigen reconocer el dato que falta.

Se conservaron los resultados automáticos al revisar los errores. Los casos agrupados comparten premisas y las familias numéricas comparten orígenes. No se deben sumar los paneles ni interpretar las filas como muestras independientes de la inteligencia general. Los agentes usaron un entorno compartido. Las huellas permiten detectar cambios posteriores. [Protocolo y fechas de corte](Pruebas73/inedita/README.md) y [manifiestos reproducidos](Pruebas73/validacion/reserva.log).

## Dónde mejora la conversación y dónde falla

| Condición | FRANKY 72 | FRANKY 73 |
|---|---:|---:|
| Contexto con respuesta disponible | 9/40 | 10/40 |
| Contexto con información insuficiente | 7/20 | 15/20 |
| Tríos completos con dos formas de preguntar y un dato ausente | 1/20 | 2/20 |
| Conversación cotidiana | 6/36 | 6/36 |
| Conversación en mundos inventados | 2/36 | 2/36 |
| Pares completos en mundos inventados | 0/18 | 0/18 |
| Afirmación directa en el panel de revisión | 8/14 | 8/14 |
| Corrección explícita | 3/14 | 1/14 |
| Conflicto entre versiones | 0/14 | 0/14 |
| Ausencia en ese mismo panel | 0/14 | 3/14 |

En contexto se ganaron nueve casos y no se perdió ninguno. Ocho ganancias fueron solicitudes de aclaración. La novena recuperó una hora. La información disponible sigue siendo difícil de extraer cuando se reformula la historia. En el chat cambiaron 31 respuestas finales y todas siguieron siendo incorrectas. En el par `salto` ambos motores contestaron «tinta» en las dos variantes. Acertar una de ellas por coincidencia no demuestra que respondan a la premisa.

En revisión hubo seis ganancias y cinco retrocesos. Se perdieron las rectificaciones de cocina y fotografía. En varios conflictos se repitió una sola fuente sin contrastar la otra. El examinador también detectó ocho probables falsos negativos en ausencia porque el dato se nombraba antes de «¿Puedes precisarlo?». Se mantuvo el 3/14. En contexto hubo un posible falso positivo y un posible falso negativo de la 72. Véanse las revisiones de [contexto](Pruebas73/inedita/contexto/README.md), [conversación](Pruebas73/inedita/chat/README.md) y [correcciones](Pruebas73/inedita/revision/README.md).

El lector de la 73 conserva evidencias de turno y cláusula. Se añadieron [versiones atribuidas y rectificaciones](Laboratorio73/CREENCIAS.md), [reglas locales, intervalos e intervenciones](Laboratorio73/MUNDOS.md), [cantidades y unidades](Laboratorio73/CANTIDADES.md) y [proyección de argumentos](Laboratorio73/PROYECCION.md). También se conservan títulos de varias palabras y se buscan causas explícitas. Una coincidencia parcial puede generar una pregunta. El hilo de papeles aprendidos tiene prioridad sobre esa aclaración. Sigue habiendo gramáticas, expresiones regulares, vocabularios y plantillas de respuesta. Una palabra desconocida puede clasificarse mal y un lector puede anticiparse a otro. La memoria de relatos es temporal.

## Transferencia, extrapolación e investigación

Cada una de las 22 familias se ensayó bajo tres transformaciones. Hubo doce consultas por bloque. Los tres métodos recibieron los mismos datos de destino. El control con fuente ajena permite distinguir si la relación entre dominios aportó información.

| Condición | FRANKY 72 | FRANKY 73 |
|---|---:|---:|
| Solo destino | 370/792 | 372/792 |
| Origen distractor | 370/792 | 372/792 |
| Origen relacionado | 504/792 | 564/792 |
| Consultas con respuesta numérica usando ese origen | 519/792 | 579/792 |
| Bloques íntegros | 38/66 | 38/66 |
| Familias ordinarias | 271/288 | 271/288 |
| Transformación de salida | 195/264 | 225/264 |
| Traslación | 187/264 | 217/264 |
| Cambio de la ley entre origen y destino | 122/264 | 122/264 |
| Consultas interiores | 261/396 | 321/396 |
| Consultas lejanas | 243/396 | 243/396 |

La 73 gana 192 consultas frente a sus dos controles y 60 frente a la 72, sin pérdidas en ese brazo. Todos los aciertos añadidos corresponden a entradas que, al deshacer el cambio de coordenadas, ya tenían una medición en origen. Cinco familias pasaron de 0 a 12 de 36 cada una. Son `fuelle`, `dientes`, `espejos`, `cizalla` y `bisagra`. No se completó ningún bloque adicional. Quedan 213 abstenciones y 15 predicciones incorrectas. Ninguna de las quince alcanzó 0,8 de confianza. La escala tiene límites internos y no está calibrada como probabilidad.

En los 16 experimentos ambiguos, ambas versiones hicieron 16 preguntas válidas y 11 informativas. Cumplieron el criterio de cautela en 52/52 contrastes. Después de la observación se alcanzaron 31/54 en la 72 y 30/54 en la 73. Las preguntas elegidas difieren y, por eso, también cambian algunos desenlaces evaluados. Ambas dominaron los dos mundos posibles en 2/16 experimentos. El cambio para [explorar límites](Laboratorio73/FRONTERAS.md) resolvió los espejos del lote retirado. Su ventaja general sigue sin demostrarse. [Método numérico](Laboratorio73/INDUCCION.md) · [Resultados y fallos por familia](Pruebas73/inedita/transferencia/README.md).

### Inducir programas a partir de ejemplos nuevos

Un quinto evaluador creó [30 leyes de una a cuatro entradas](Pruebas73/inedita/aprendiz/README.md). Solo la 73 ofrece esta interfaz. Cada condición recibió las mismas 240 consultas. La selección activa y la aleatoria pudieron pedir tres ejemplos adicionales entre doce candidatos por ley.

| Condición | Aciertos | Errores | Abstenciones | Leyes completas |
|---|---:|---:|---:|---:|
| Ejemplos iniciales | 53 | 18 | 169 | 3/30 |
| Tres ejemplos aleatorios más | 68 | 4 | 168 | 8/30 |
| Tres ejemplos elegidos por FRANKY | 68 | 4 | 168 | 8/30 |

Ambas ampliaciones ganaron 33 consultas y perdieron 18. La selección activa eligió conjuntos distintos en las 30 leyes y empató en todas las decisiones de acierto. No hubo predicciones con confianza de 0,8 o más. Tras ampliar los ejemplos, no hubo aciertos en las leyes de cuatro entradas. El resultado limita el alcance del ejemplo de transferencia de cuatro entradas de la guía.

## Qué aprendió y qué conservó al reiniciar

El entrenamiento de la política comparó cuatro formas de elegir experimentos en 8 000 tareas. Cada sesión puntúa tres entradas de control con +1 por acierto, −2 por error y 0 al abstenerse. El chat recibe acumulados por categoría. La validación se ejecutó con otra semilla y 8 000 tareas del mismo generador. Se reprodujeron los parámetros byte a byte.

| Validación sobre 24 000 consultas | Aciertos | Errores | Abstenciones | Puntos |
|---|---:|---:|---:|---:|
| Estrategia fija de separación | 21 890 | 257 | 1 853 | 21 376 |
| Política aprendida | 21 823 | 200 | 1 977 | 21 423 |

La política evita 57 errores a costa de 67 aciertos y gana 47 puntos bajo esa penalización. En los tres millones de controles del bloque de metaaprendizaje logra 2 723 027 aciertos frente a 2 724 306 con la estrategia fija. No se ha demostrado una ventaja de precisión. [Registro de entrenamiento y validación](Pruebas73/validacion/entrenamiento.json).

La biblioteca almacena observaciones y controles por separado. Reconstruye programas cortos al consultarlos. Una regla única con tres controles independientes del ajuste y resultados variados puede incorporarse a otra tarea. Una refutación suspende su uso. [Siete procesos independientes](Pruebas73/validacion/procesos.json) verificaron la copia exacta del perfil de la 72 y sus 85 campos originales. Con cinco capturas de VI-08 y tres controles se resolvió una tarea dependiente con resultado 2055. Un perfil vacío con los mismos datos de destino se abstuvo. Un control contradictorio bloqueó la transferencia, y tras corregirlo se obtuvo −117 en una entrada distinta y 38 dentro de un plan.

| Inventario histórico y ensayo voluntario | Resultado |
|---|---:|
| Etiquetas accesibles y con paridad de referencia | 1 065/1 065 |
| Registros únicos y descriptores ejecutables únicos | 1 050 y 1 045 |
| Etiquetas con al menos dos salidas distintas fuera del ejemplo | 1 027 |
| Contrato de presentación de chat satisfecho | 1 063 |
| Composición observada en cadenas o especialidades históricas | 981 |
| Adaptación demostrada por repetir `/usa` con captura desactivada | 0 |
| Etiquetas con ejemplo numérico compatible con la captura | 136 |
| Seis observaciones guardadas íntegramente | 134/136 |
| Cinco respuestas de control correctas en otro proceso | 82/136 |
| Además con salidas variadas | 81 etiquetas, 80 registros únicos |

La captura voluntaria se probó en 21 procesos, con 457 aciertos, 11 errores y 212 abstenciones sobre 680 consultas. Los perfiles vacíos carecían de las tareas. VII-09 y VII-30 agregan una explicación al resultado. El capturador descartó esas salidas por formato. El oráculo de este ensayo es la propia habilidad de origen. Se mide si se puede reproducir su conducta con entradas nuevas. El título de una ficha no demuestra dominio de la disciplina. [Inventario ampliado](Pruebas73/auditoria/habilidades73.csv) · [Protocolo de verificación](Pruebas73/auditoria/habilidades.md) · [Entradas y respuestas](Pruebas73/validacion/capturas.json).

Los [cuatro planes de integración](Pruebas73/validacion/cruces.json) comprueban efectos al cambiar datos de física, conteo ecológico, cálculo vectorial, relaciones, química, memoria de experimentos y argumentación. El planificador requiere que los pasos sean compatibles. La investigación local aprovecha curiosidad, propósito y ritmo para acotar las mediciones. No se probó investigación general en Internet ni una capacidad universal de elegir por sí solo las herramientas adecuadas.

## Diez millones de comprobaciones de desarrollo

El [lote reproducible](Pruebas73/desarrollo/lote/resumen.json) terminó con **9 679 668 aciertos y 320 332 fallos**. Se excluyeron 16 duplicados exactos dentro de sus bloques. No hubo excepciones. Se repitió la campaña desde cero y se compararon los archivos. La repetición no se añade al total. El porcentaje agregado depende de las cuotas y de la facilidad de las plantillas. No estima el rendimiento de FRANKY en una conversación libre.

| Bloque | Controles realizados | Aciertos | Qué se examinó |
|---|---:|---:|---|
| Semántica | 2 000 000 | 2 000 000 | Correspondencia de variables, anclas y roles repetidos en secuencias simbólicas |
| Abstracción | 1 800 000 | 1 780 577 | Predicción de reglas enteras pequeñas |
| Metacognición | 1 500 000 | 1 500 000 | Compatibilidad o abstención, contradicción inyectada y pregunta nueva |
| Causalidad | 1 200 000 | 1 200 000 | Intervenciones en grafos acíclicos generados |
| Metaaprendizaje | 1 000 000 | 844 837 | Tres predicciones correctas por tarea |
| Memoria | 800 000 | 800 000 | Serialización y reconstrucción de un grafo en el mismo proceso |
| Composición | 600 000 | 600 000 | Un programa de Génesis conectado a una trayectoria |
| Investigación | 500 000 | 359 808 | Una observación elegida antes de la consulta |
| Invención | 300 000 | 294 446 | Síntesis dentro de una gramática corta |
| Simulación | 300 000 | 300 000 | Movimiento lineal y vuelta en 2 a 21 dimensiones |

La prueba metacognitiva admite una abstención compatible. No comprueba contradicciones expresadas libremente. Algunos bloques no exponen confianza y otros imponen techos. El contador de errores de alta confianza del lote no mide una calibración global.

### Reinvestigación de todos los fallos

Se verificaron los índices originales y se repitió cada tarea fallida con cuatro observaciones adicionales distintas de las preguntas. Las nuevas etiquetas proceden del oráculo de cada problema. El procedimiento evalúa si la regla se puede identificar con más evidencia. No se alteró el resultado inicial ni se añadieron las soluciones al perfil distribuido.

| Bloque | Fallos iniciales | Resueltos después | Solo pendientes por abstención | Con algún error |
|---|---:|---:|---:|---:|
| Abstracción | 19 423 | 19 354 | 69 | 0 |
| Metaaprendizaje | 155 163 | 151 937 | 2 902 | 324 |
| Investigación | 140 192 | 139 619 | 573 | 0 |
| Invención | 5 554 | 4 868 | 638 | 48 |
| Total | 320 332 | 315 778 | 4 182 | 372 |

Quedan 4 554 tareas pendientes. Hay 1 281 328 mediciones adicionales y 16 717 refutaciones registradas. [Índices, mediciones y ejemplos](Pruebas73/desarrollo/revision.json).

## Regresiones y comparabilidad histórica

Los conjuntos abiertos se usaron para desarrollo. Sus resultados son útiles para detectar pérdidas y estimar qué se corrigió. Las cifras de esta sección no sustituyen los exámenes independientes.

| Panel retirado de la 72 | FRANKY 72 | FRANKY 73 |
|---|---:|---:|
| Contexto | 10/60 | 28/60 |
| Conversación | 9/72 | 33/72 |
| Pares completos | 3/36 | 16/36 |
| Revisión de hechos | 9/56 | 40/56 |
| Transferencia | 716/1 080 | 981/1 080 |
| Familias compuestas | 421/720 | 631/720 |
| Réplica con 24 observaciones en origen | 963/1 248 | 1 097/1 248 |
| Réplica con 64 observaciones en origen | 990/1 248 | 1 146/1 248 |

Se mantuvieron seis errores numéricos y se perdió un acierto en F10-1. La diferencia entre estos resultados y las reservas nuevas muestra el riesgo de optimizar sobre un conjunto ya conocido. [Comparación completa de los cinco paneles](Pruebas73/regresion/panel72.json).

| Ronda diseñada para la 73 | FRANKY 72 | Motor de la ronda | Repetición con motor final |
|---|---:|---:|---:|
| Primera, contexto | 12/60 | 11/60 | 23/60 |
| Primera, chat | 9/72 | 9/72 | 9/72 |
| Primera, transferencia | 417/576 | 417/576 | 417/576 |
| Primera, preguntas discriminantes | 0/8 | 0/8 | 8/8 |
| Segunda, contexto | 6/60 | 18/60 | 17/60 |
| Segunda, chat | 11/72 | 13/72 | 13/72 |

La primera ronda se retiró para corregir el tratamiento de horas, argumentos, aclaraciones y fronteras numéricas. La segunda congelación interfería con seis diálogos heredados. Se corrigió la prioridad entre lectores a partir de esas regresiones y se encargaron nuevas pruebas de lenguaje. La repetición perdió un acierto en el segundo panel de contexto. Se conservan la [primera ronda](Pruebas73/retirada/), la [segunda ronda](Pruebas73/intermedia/) y sus [repeticiones](Pruebas73/regresion/).

En los sensores históricos de la 71, los 1 380 aciertos de anomalía entre 10 000 correspondían a valores ya vistos por el procedimiento heredado de la 72. En los saltos fuera de la muestra se obtuvo 0/10 000. Al añadir observaciones más allá del cambio, manteniendo oculto el objetivo, se llegó a 10 000/10 000 en esa familia específica. Solo hay 3 857 instancias distintas de anomalía y 133 de salto. El [registro histórico](Pruebas73/validacion/contraste.json) mantiene las etiquetas internas del evaluador de la 72 y ejecuta la implementación incluida en la 73. El experimento permite medir el valor de observar el cambio. No hay fundamento para adivinar un salto arbitrario antes de verlo.

## Verificación y trabajo pendiente

- [Pruebas locales de 72 y 73](Pruebas73/validacion/laboratorio.log) con 237/237 aprobadas y [pruebas de base](Pruebas73/validacion/base.log) con 71/71.
- La [batería heredada](Pruebas73/validacion/heredadas.log) registró 2 048 aprobadas, un fallo y una omisión sobre 2 050. Falta el archivo histórico `Pruebas67/regreso.json`. Chromium aislado no arrancó en este entorno. Ambas incidencias ya estaban en la 72.
- En dos lotes de la 71 ya publicados se recuperaron [30/30 diálogos](Pruebas73/regresion/dialogos.json) y [23/27 casos](Pruebas73/regresion/ciegas.json). Los porcentajes de reservas distintas no son directamente comparables.
- En [64 investigaciones locales](Pruebas73/validacion/autonomia.json), al pasar de 6 a 12 mediciones se subió de 931 a 1 160 aciertos entre 1 472. Con 18 se bajó a 1 102, mientras los errores pasaron de 13 a 2. Más datos también pueden revelar hipótesis incompatibles.

La siguiente prioridad es separar la entidad consultada de su atributo y de la fuente que lo afirma. Cada caso debe comprobarse con una paráfrasis, otra fuente y una rectificación. En transferencia toca evaluar cambios de ley en coordenadas que falten en ambos dominios. Para aprender a elegir experimentos se necesita superar el muestreo aleatorio con el mismo presupuesto y repetir la comparación con leyes ajenas a la gramática.

El motor se probó en Linux con Node 24.22.3. La ruta de Termux se ensaya en Linux, sin dispositivo Android físico. [Instalación y recuperación](README.md) · [Repetición y continuación de las campañas](Laboratorio73/LEEME.md).
