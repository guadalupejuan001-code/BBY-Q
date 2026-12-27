# FRANKY IA 72 · Genesis

[Instalación](README.md) · [Inventario](Pruebas72/auditoria/habilidades.csv) · [Reproducir las evaluaciones](Pruebas72/inedita/README.md) · [Registros](Pruebas72/)

## Resultados inéditos del sexto corte

**En contexto, FRANKY pasó de 7 a 10 aciertos sobre 60 historias nuevas. La transferencia a familias inventadas empató en 421/720 en la prueba principal.** Una segunda prueba encontró una ventaja con 64 observaciones de origen, concentrada en una de las 16 leyes. La conversación libre quedó en 9/72 en ambas versiones. Los resultados siguen lejos de los objetivos.

Se partió de [`509ac04`](https://github.com/guadalupejuan001-code/BBY-Q/tree/509ac04d87d8075fb0d310f96b8b6ff863d86813/FRANKY-72) (A). El [motor `9295a51`](https://github.com/guadalupejuan001-code/BBY-Q/commit/9295a517e7088097ba709634b571c1bcd8e3818a) (B) quedó congelado antes de encargar las pruebas. El [sello de 747 archivos](Pruebas72/sello72.sha256) se publicó en `3ab3e98`. Después se añadieron evaluadores, resultados, controles, documentación y paquetes. `codigo37` sigue intacto desde la congelación.

| Medida principal | A · inicio | B · sexto corte |
|---|---:|---:|
| Contexto y ambigüedad | 7/60 · 11,67 % | 10/60 · 16,67 % |
| Historias de conversación libre | 9/72 · 12,50 % | 9/72 · 12,50 % |
| Transferencia en familias inventadas | 421/720 · 58,47 % | 421/720 · 58,47 % |
| Transferencia total, incluidas las clásicas | 716/1.080 · 66,30 % | 716/1.080 · 66,30 % |

Los cinco agentes de evaluación trabajaron por separado, sin recibir el código ni los exámenes anteriores. Cada uno registró sus materiales antes de ejecutar B y A sobre las mismas entradas. Tres paneles eran principales. Tras los primeros resultados se encargaron dos comprobaciones complementarias. Son agentes de una misma plataforma y las observaciones dentro de cada familia están relacionadas. El diseño de las familias se hizo después del sello, sin garantías de que cada operador fuera desconocido. Se publican también resultados negativos y objeciones al criterio automático.

El **18,52 %** previo corresponde a 10 de 54 en otro examen. Su comparación válida aquí es 10/54 frente a 54/54 en desarrollo. Para las nuevas historias se compara 7/60 con 10/60. Los cambios entre exámenes de distinta dificultad no miden el avance.

[Protocolo y huellas previas](Pruebas72/inedita/README.md) · [Reproducción completa](Pruebas72/validacion/reserva6.log) · [Informe de la entrega anterior](https://github.com/guadalupejuan001-code/BBY-Q/blob/509ac04d87d8075fb0d310f96b8b6ff863d86813/FRANKY-72/RESULTADOS.md)

## Contexto, paráfrasis y correcciones

Cada trío incluye dos formulaciones de un problema y una tercera versión que omite un dato. Se puntuó la respuesta final de cada historia, con 184 turnos por motor. Hubo cuatro mejoras y un retroceso. En 49 historias fallaron ambas versiones.

| Veinte situaciones nuevas | A | B |
|---|---:|---:|
| Pregunta directa | 4/20 | 6/20 |
| Reformulación | 1/20 | 1/20 |
| Identificación del dato ausente | 2/20 | 3/20 |
| Ambas formulaciones correctas | 0/20 | 0/20 |
| Trío completo | 0/20 | 0/20 |

B distinguió la ciudad abandonada de la residencia actual. Cuando el relato no indicaba el destino, preguntó «¿En qué ciudad resides ahora?». También recuperó una cantidad de dinero y una hora de finalización. En el caso de la biblioteca, A especificó «la balda de arriba» y B perdió el modificador y respondió «balda». Dos aciertos comunes en las historias incompletas solo expresan que el dato concreto se desconoce. El criterio los admite. **La estabilidad ante la paráfrasis sigue sin demostrarse.**

[Tríos y revisión](Pruebas72/inedita/contexto/README.md) · [Comparación individual](Pruebas72/inedita/contexto/comparacion.json) · [Fallos](Pruebas72/inedita/contexto/fallos-B.json)

### Conversaciones con una premisa distinta

Los 258 turnos produjeron respuestas idénticas en A y B. En 28 de 36 pares la respuesta final tampoco cambió al sustituir la premisa determinante. Esto hace que un acierto aislado pueda deberse a una preferencia por una alternativa. En un par sobre fruta respondió «Pera» a las dos variantes y solo una era correcta.

| Historias | A | B |
|---|---:|---:|
| Cotidianas | 6/36 | 6/36 |
| Reglas y dominios inventados | 3/36 | 3/36 |
| Pares completos | 3/36 | 3/36 |

La revisión encontró 51 fallos por falta de respuesta o petición de datos, seis respuestas concretas erróneas y seis ajenas o incompletas por versión. Entre los errores figura confundir la hora de salida solicitada con la de llegada.

[Conversaciones y revisión](Pruebas72/inedita/chat/README.md) · [Pares](Pruebas72/inedita/chat/comparacion.json) · [Respuestas completas](Pruebas72/inedita/chat/B.json)

### Prueba complementaria de revisión de creencias

| Condición | A | B |
|---|---:|---:|
| Información suficiente | 4/14 | 5/14 |
| Corrección explícita | 3/14 | 3/14 |
| Conflicto sin resolver | 0/14 | 0/14 |
| Dato ausente | 0/14 | 1/14 |
| Total automático | 7/56 | 9/56 |
| Cuatro respuestas correctas | 0/14 | 0/14 |

Uno de los dos nuevos aciertos es un **falso positivo**. La pregunta de B se refería al color de «sola», sin identificar la carpeta. La puntuación sellada se conserva. Al excluir ese acierto quedarían 8/56. Los dos motores resolvieron conjuntamente el caso claro y el corregido en dos situaciones. Que el grafo detecte conflictos entre hechos estructurados no implica que el diálogo los convierta en esos hechos.

[Revisión del evaluador](Pruebas72/inedita/revision/README.md) · [Notas originales](Pruebas72/inedita/revision/notas.json) · [Intercambios de B](Pruebas72/inedita/revision/respuestas-B.json)

## Transferencia a dominios nuevos

El examen principal contiene seis familias clásicas y doce compuestas. Cada grupo dispone de 48 pares de origen, diez de destino y veinte consultas. Las operaciones y parámetros quedan fuera de la entrada. Se ocultó una clase de residuos en los ejemplos de destino. El evaluador contrastó la transferencia con el destino solo y con un origen ajeno.

| Medida | A | B | Cada control de B |
|---|---:|---:|---:|
| Clásicas | 295/360 | 295/360 | 230/360 |
| Compuestas inventadas | 421/720 | 421/720 | 190/720 |
| Total exactas | 716/1.080 | 716/1.080 | 420/1.080 |
| Valores emitidos | 735 | 735 | 480 |
| Valores erróneos | 19 | 19 | 60 |
| Grupos completos | 28/54 | 28/54 | 13/54 |
| Errores con confianza ≥ 0,8 | 0 | 0 | 0 |

Las predicciones de A y B son idénticas. La fuente correcta aporta 297 aciertos y pierde uno frente a cada control, una ventaja neta de 296 que **ya existía en A**. Entre las compuestas B completó 14/36 grupos, con 215 aciertos cercanos y 206 lejanos. Tres familias inventadas quedaron en 0/60 cada una (`F13`, `F17` y `F18`). También quedó a cero la clásica `F04`. Los 19 errores numéricos se concentran en `F10` (13) y `F11` (6). Hubo 345 abstenciones.

En cuatro problemas ambiguos independientes, los dos motores eligieron cuatro preguntas que separaban las dos posibilidades propuestas. Después de revelar el dato en ambas ramas se mantuvieron en 24/64, igual que antes. Elegir una buena medición y aprovecharla son problemas distintos.

[Diseño y límites](Pruebas72/inedita/transferencia/README.md) · [Resultados por grupo](Pruebas72/inedita/transferencia/resultados.json) · [Errores y abstenciones](Pruebas72/inedita/transferencia/fallos.jsonl)

### Réplica con dos tamaños de muestra

Otro agente independiente preparó 16 leyes, tres codificaciones por ley, cinco ejemplos de destino y 26 consultas por grupo. La versión con 64 pares de origen incluye los 24 centrales de la primera y cubre un intervalo más amplio. Se consultan los mismos puntos en ambas condiciones. No se suman los denominadores.

| Pares de origen | A | B | Cada control de B | Grupos completos A → B |
|---|---:|---:|---:|---:|
| 24 | 963/1.248 · 77,16 % | 963/1.248 · 77,16 % | 360/1.248 | 32 → 32 de 48 |
| 64 | 944/1.248 · 75,64 % | 990/1.248 · 79,33 % | 360/1.248 | 32 → 33 de 48 |

La ganancia de 46 aciertos en la segunda condición se concentra en **Doble torno**, que combina dos señales periódicas. Con 24 pares ambos obtuvieron 19/78. Con 64, A bajó a 0/78 y B alcanzó 46/78. En *Umbral de esclusa* y *Dientes del ancla* los dos quedaron a cero. En toda la réplica las predicciones numéricas con origen correcto fueron exactas y los fallos fueron abstenciones. Con 64 pares B recuperó 658 casos frente a cada control y dejó de acertar 28 que el control resolvía. Por tanto, transferir puede perjudicar una consulta concreta.

[Protocolo de la réplica](Pruebas72/inedita/replica/CRITERIOS.md) · [Resultados por tamaño](Pruebas72/inedita/replica/resultado.json) · [Fallos](Pruebas72/inedita/replica/fallos.json)

## Causas y resultados sobre el quinto examen retirado

El [quinto examen](Pruebas72/corte5/README.md) se reprodujo y archivó antes de desarrollar. Se usaron sus errores para investigar el motor. **Estos aciertos se miden en problemas conocidos.** El punto de partida es la columna B de aquel examen.

### Siete familias sin regla de origen

En los 21 grupos de esas siete familias, A no seleccionaba ninguna fórmula para el origen. La transformación entre dominios quedaba sin una regla a la que aplicarse. Se amplió la inducción para combinar señales, contrastar ramas alternativas y estimar tablas cuyas celdas se visitan en un orden transformado.

| Familia del quinto examen | A | B |
|---|---:|---:|
| Costura de dos ondas | 0/36 | 36/36 |
| Retorno del índice | 0/36 | 36/36 |
| Giro en la tercera vía | 0/36 | 36/36 |
| Distancia al pliegue | 0/36 | 36/36 |
| Dos agujas y un tope | 0/36 | 36/36 |
| Baldosas desfasadas | 0/36 | 36/36 |
| Rebote con arrastre | 0/36 | 36/36 |
| **Total de las siete** | **0/252** | **252/252** |

B encontró candidatos en 20 de los 21 orígenes. En `T44` hizo falta unir bloques de ambos dominios y contrastar el resultado sobre dos bloques de destino que se excluyeron del ajuste. Las tres familias restantes del grupo inventado permanecieron en 36/36, 36/36 y 10/36. En el conjunto inventado el cambio fue de 82/360 a 334/360. El total pasó de 286/576 a 538/576, con 38 abstenciones en B. Los controles de B acertaron 120/576 cada uno.

[Diagnóstico A](Pruebas72/regresion/origen-A.json) · [Diagnóstico B](Pruebas72/regresion/origen-B.json) · [Método y límites](Laboratorio72/DISCRETAS.md) · [Tablas](Laboratorio72/INDICES.md)

La búsqueda nueva solo interviene cuando las anteriores no proporcionan candidatos. Una proyección reduce el número de parejas de señales que hace falta probar. La aceptación exige reconstruir todos los valores, incluidos los dos extremos reservados. La vía puede perder soluciones por límites de coste, período, coeficientes o candidatos. Una explicación admitida antes puede ocultar otra más adecuada. La confianza de las nuevas hipótesis exploratorias se limita a 0,35 y no se ha calibrado como probabilidad.

En una [validación interna](Pruebas72/validacion/variantes6.json) se cambiaron constantes, signo, escala y puntos de consulta. Hubo 320 aciertos de 336 en las siete clases construidas a partir de estos mecanismos, con 16 abstenciones y ningún acierto en los dos controles. En otras 48 consultas con una función que incluía un seno redondeado, el motor se abstuvo siempre. Las clases se eligieron con conocimiento del diseño del motor.

### Ambigüedad y decisiones entre lectores

Se distinguieron persona, dueño, receptor, lugar y vigencia. El lector de ordenaciones retiene las posiciones compatibles con todas las restricciones. El de categorías permite heredar atributos en la dirección de la inclusión. Las condiciones sin comprobar quedan abiertas y el lector de cantidades identifica unidades, versiones y observaciones pendientes. El arbitraje permite invalidar una ubicación anterior cuando un traslado posterior deja el destino incierto.

| Quinto panel abierto | A | B |
|---|---:|---:|
| Dos formulaciones contestables por situación | 9/36 | 36/36 |
| Variante de información insuficiente | 1/18 | 18/18 |
| Total | 10/54 · 18,52 % | 54/54 |
| Tríos completos | 1/18 | 18/18 |
| Conversación libre de aquel examen | 17/72 | 25/72 |
| Pares completos de esa conversación | 8/36 | 12/36 |

Dos de los ocho aciertos nuevos del chat corresponden a respuestas que ya contenían el nombre correcto. Una advertencia adicional provocaba el rechazo del evaluador. Los otros seis casos requieren clasificar, heredar una propiedad o aplicar un recuento a una clase. Los cambios tienen alcance limitado. El lector aún depende de listas de vocabulario funcional, análisis verbal, expresiones regulares y prioridades que pueden descartar una descripción más precisa.

[Lectores y arbitraje](Laboratorio72/CONTEXTO.md) · [Referentes](Laboratorio72/REFERENTES.md) · [Medidas](Laboratorio72/MEDIDAS.md) · [Reensayo del quinto corte](Pruebas72/regresion/corte5.json)

## Persistencia, autonomía e inventario

En el [control de ocho procesos de chat](Pruebas72/validacion/reinicio6.json), el primero aprendió 52 pares y el segundo transfirió esa experiencia a otro dominio con trece observaciones. En otro proceso predijo dos puntos lejanos. Una observación incompatible suspendió la predicción al reabrir. Después de corregir el dato y reiniciar, acertó otros dos puntos. El perfil guardó las trece observaciones y el vínculo con el origen. Un perfil limpio declaró desconocer la regla. Este control usa una ley de desarrollo y enseña mediante órdenes explícitas.

La memoria local de conversación conserva hasta doce intervenciones declarativas y veinticuatro frases. Se pierde al cerrar el hilo. El guardado de una historia conserva las relaciones que reconoció el grafo. En la [migración de cinco procesos](Pruebas72/validacion/procesos.json) se mantuvieron 85 campos de la 71 y la copia del perfil original. Los [cuatro planes de colaboración](Pruebas72/validacion/cruces.json) muestran los pasos y el efecto de cambiar una premisa.

### Investigación local

Las [64 sondas locales](Pruebas72/validacion/sondas.json) se reiniciaron entre etapas. Se midieron los mismos 1.472 puntos reservados con distinto número de observaciones.

| Observaciones | Aciertos | Errores emitidos | Abstenciones |
|---|---:|---:|---:|
| 6 | 914 | 2 | 556 |
| 12 | 1.129 | 21 | 322 |
| 18 | 1.102 | 2 | 368 |

Con más datos pueden bajar tanto los aciertos como los errores. En la [comparación de estrategias](Pruebas72/validacion/metaprueba.json) la política aprendida empató con la de partida. El experimento demuestra persistencia y actualización en problemas acotados. Sigue pendiente demostrar una mejora general de la capacidad de aprender.

### Habilidades históricas

Las nueve salidas del inventario se volvieron a generar y coincidieron byte por byte con las de `509ac04`.

| Criterio | Resultado |
|---|---:|
| Identificadores históricos con ejecución comprobada | 1.065/1.065 |
| Registros tras resolver alias | 1.050 |
| Descriptores distintos | 1.045 |
| Al menos dos respuestas diferentes fuera del ejemplo | 1.027 |
| Efecto observable en alguna combinación probada | 981 |
| Aprendizaje persistente medido por uso ordinario de `/usa` | 0 |
| Enseñanza explícita con dos consultas reservadas correctas en otro proceso | 101/109 |
| Candidato único con salidas distintas en esas consultas | 15/109 |

Una ejecución correcta puede corresponder a una función programada, una tabla o una composición. Los 109 retos de enseñanza cubren un subconjunto numérico. No hay evidencia para atribuir esa capacidad a todos los identificadores.

[Inventario por ID](Pruebas72/auditoria/habilidades.csv) · [Criterios y solapamientos](Pruebas72/auditoria/habilidades.md) · [Auditoría estática heredada](Pruebas72/auditoria/estatico.json)

## Compatibilidad y campañas

| Batería de desarrollo | FRANKY 71 | A | B |
|---|---:|---:|---:|
| [Conversaciones de la 71](Pruebas72/regresion/dialogos.json) | 19/30 | 30/30 | 30/30 |
| Lenguaje libre de esa batería | 4/15 | 15/15 | 15/15 |
| Grupos completos | 5/10 | 10/10 | 10/10 |
| [Segunda batería de la 71](Pruebas72/regresion/ciegas.json) | 22/27 | 23/27 | 23/27 |
| [Primer corte de la 72, lenguaje](Pruebas72/regresion/corte1.json) | — | 53/72 | 55/72 |
| [Segundo corte, diálogo](Pruebas72/regresion/corte2.json) | — | 26/64 | 26/64 |
| Segundo corte, series con origen | — | 3.632/5.760 | 3.710/5.760 |
| [Tercer corte, conversación](Pruebas72/regresion/corte3.json) | — | 47/72 | 47/72 |
| [Cuarto corte, conversación](Pruebas72/regresion/corte4.json) | — | 39/72 | 39/72 |
| Cuarto corte, contexto | — | 38/54 | 39/54 |
| Cuarto corte, transferencia inventada | — | 330/384 | 374/384 |
| Cuarto corte, transferencia total | — | 565/672 | 633/672 |

En el primer corte se recuperaron dos historias sobre preferencias y propiedad de objetos prestados. En `05D` la aclaración «¿Dónde quedó la maceta?» sigue fuera de las expresiones admitidas y se mantiene como fallo. En el bloque difícil de transferencia con origen del primer corte aumentaron los valores erróneos de 15 a 18, con 351/480 aciertos en ambas versiones. En las series del segundo corte con origen distractor B emitió 24 valores adicionales sin ganar aciertos. Las pruebas estructuradas de lógica del tercer corte siguen en 624/624. Las contradicciones conversacionales requieren otra medición.

Los [120.000 patrones y 40.000 composiciones de la 71](Pruebas72/base71/masiva.json) se conservan como referencia. El [contraste repetido](Pruebas72/validacion/contraste.json) muestra que los 1.380 resultados contabilizados en anomalías de la 71 eran abstenciones. La 72 acierta 1.380 valores ya vistos y se equivoca en los otros 8.620. En el salto oculto la 72 pide observaciones en los 10.000 casos, pero emite también valores que fallan en todos. Al ampliar las mediciones llega a 10.000/10.000, con solo 133 configuraciones distintas. El valor de un salto arbitrario no queda determinado por el tramo previo.

### Séptimo millón de comprobaciones

Se ejecutó una campaña de trece familias de desarrollo con semilla `82091471`. El generador excluyó 29 repeticiones exactas. Hubo **999.129 aciertos y 871 fallos**, sin excepciones ni errores con confianza de al menos 0,8. Los 871 fallos incluyen 769 abstenciones y 102 valores erróneos.

| Familia con fallos | Fallos | Abstenciones | Valores erróneos | Mejoran al pedir más datos |
|---|---:|---:|---:|---:|
| Matemáticas | 512 | 486 | 26 | 512 |
| Generalización | 356 | 280 | 76 | 355 |
| Conversación | 3 | 3 | 0 | Sin ensayo numérico |

Se volvieron a generar los fallos. Para los numéricos se solicitaron hasta cuatro observaciones por caso, evitando revelar la respuesta pedida. Mejoraron 867 de 868. Se conservan las notas iniciales. El generador conversacional de este lote se limita a movimientos y distractores. Las variantes dentro de un molde están correlacionadas y su tasa de éxito no estima la conversación libre.

[Resumen](Pruebas72/desarrollo/septimo/resumen.json) · [Revisión de los fallos](Pruebas72/desarrollo/revision-septimo.json) · [Reensayo del sexto millón](Pruebas72/regresion/revision-sexto.json)

## Verificación y próximos experimentos

Pasaron las [170 pruebas del laboratorio](Pruebas72/validacion/laboratorio.log) y las [71 pruebas de base y observación](Pruebas72/validacion/observa.log). En la [batería histórica](Pruebas72/regresion/node.log) pasaron 2.048 de 2.050. Una prueba requiere el archivo ausente `Pruebas67/regreso.json` y otra se omitió porque Chromium aislado no arrancó. Las pruebas de instalación y de la opción Termux se realizan en Linux. Falta una comprobación en un teléfono Android.

1. Comparar qué referente, modificador y unidad conserva cada formulación de una historia. Una aclaración tiene que identificar la variable pendiente y el objeto correcto.
2. Medir por separado si la contradicción entra en el grafo, si se mantiene la fuente y si el chat solicita resolverla. Revisar el arbitraje cuando compiten una respuesta abreviada y una descripción más específica.
3. Separar ausencia de regla de origen, hipótesis alternativas compatibles y errores al cambiar de dominio. Medir cuándo conviene abstenerse, sobre todo si al cambiar la cantidad de ejemplos se pierde una solución anterior.
4. Antes de corregir a partir de estos casos, retirar el sexto examen y conservar las huellas. Volver a congelar y encargar familias y oráculos distintos. No hay alarmas ni investigaciones diferidas programadas.

[Instalación y respaldo](README.md) · [Reproducción desde el ZIP](Pruebas72/inedita/README.md) · [Continuar una campaña](Laboratorio72/LEEME.md)
