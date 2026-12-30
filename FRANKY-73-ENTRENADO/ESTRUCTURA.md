# FRANKY IA 73 · Abstracción relacional y confianza

Base [`82c3b73`](https://github.com/guadalupejuan001-code/BBY-Q/commit/82c3b7351d60123c1aa4c2365175e9fd6c54963a) · Rama `franky/entrega-claude` · Aplicación local en `FRANKY-73-ENTRENADO` · [Guía](README.md)

## Resultado experimental

**FRANKY pudo aprender y transferir 14 de 19 leyes de redes inéditas. En conversación la puntuación conjunta quedó igual que en la base.** Al hacer explícitos los hechos y los roles, el motor encuentra programas que conserva y aplica en otros dominios. En lenguaje libre aún pierde información al identificar a los participantes, actualizar hechos o traducir una definición en una consulta.

| Medida final | Base 82c3b73 | Motor 4e5d4c4 |
|---|---:|---:|
| Diálogo cotidiano | 33/72 | 34/72 |
| Mundos inventados en español | 17/60 | 16/60 |
| Total descriptivo de ambos paneles | 50/132 | 50/132 |
| Preguntas con información suficiente | 28/88 | 26/88 |
| Controles con datos insuficientes o incompatibles | 22/44 | 24/44 |
| Transferencia en 19 leyes, dos consultas por par | Sin interfaz | 112/152 pares |
| Analogías estructurales con una imagen única | Sin interfaz | 72/72 |

El 37,88 % conjunto mezcla dos paneles de distinta dificultad. El aumento de dos controles acertados se compensó con dos respuestas resolubles perdidas. El objetivo del 90 % sigue distante. El oráculo de diálogo aceptó 7 de 8 conflictos en el nuevo corte. Algunos se resolvieron con una pregunta genérica, sin señalar el conflicto. La muestra es demasiado pequeña para sostener que FRANKY detecte el 95 % de las contradicciones.

Se mantuvieron los módulos anteriores, el perfil local y la ejecución sin servicios externos de IA. Se añadieron la inducción de programas sobre relaciones, la transferencia de predicados entre dominios, un lector de definiciones, el seguimiento de argumentos y fuentes, un cierre de órdenes parciales y dos estimadores de fiabilidad. Las mejoras en pruebas de componentes no se extrapolan a la inteligencia general.

## Examen final y familias desconocidas

Se congelaron dos versiones, [`927391a`](https://github.com/guadalupejuan001-code/BBY-Q/commit/927391ad96cd0b86db800838bec59253bd55efa6) y [`4e5d4c4`](https://github.com/guadalupejuan001-code/BBY-Q/commit/4e5d4c4ed7b057b10a4b28ce21d1bedbba3cec91). En cada ocasión tres agentes nuevos trabajaron sin el código ni los ensayos anteriores, con acceso a la interfaz indicada. Cada uno registró un sello de entradas, generador o guiones y oráculo antes de medir. Esta independencia es de ejecución y contexto dentro de la sesión. No se trata de una auditoría externa ni garantiza que toda operación elemental sea inédita. El segundo grupo produjo 132 historias y 744 consultas formales. Las respuestas y las comprobaciones están en la [ronda 7](Pruebas73/examen7/).

| Prueba en chat | Base | Segundo corte |
|---|---:|---:|
| Diálogo, resolubles | 22/48 | 20/48 |
| Diálogo, controles | 11/24 | 14/24 |
| Diálogo, pares completos | 11/24 | 10/24 |
| Diálogo, tríos completos | 5/24 | 6/24 |
| Mundos, resolubles | 6/40 | 6/40 |
| Mundos, controles | 11/20 | 10/20 |
| Mundos, pares completos | 3/20 | 3/20 |
| Mundos, tríos completos | 1/20 | 1/20 |

Los pares exigen acertar dos versiones de la misma historia que cambian un hecho y la respuesta esperada. El trío exige acertar también el control. En [diálogo](Pruebas73/examen7/dialogo/README.md), la ubicación del llavero de casa cambió de cajón a cesta y FRANKY siguió el cambio. En un itinerario corregido hacia Viena o Praga conservó Roma. En [mundos](Pruebas73/examen7/mundos/README.md) siguió la conexión entre huerto, acequia y cuidador al cambiar el riego, pero en una consulta sobre la madera de un horno devolvió el número del horno. Los aciertos determinados por profundidad de dos a cinco relaciones fueron 0, 4, 0 y 2 sobre diez en cada nivel. Son familias distintas y el patrón no establece una relación monotónica.

| Redes, sólo segundo corte | Aciertos | Abstenciones en casos determinados | Errores de valor | Controles ambiguos acertados |
|---|---:|---:|---:|---:|
| Inducción | 112/152 pares | 40 | 0 | 8/8 |
| Transferencia, incluidos controles determinados de simetría | 120/160 pares | 40 | 0 | 16/16 |
| Analogía | 72/72 focos | 0 | 0 | 24/24 |

El [evaluador de redes](Pruebas73/examen7/redes/README.md) define ocho pares por ley y reutiliza las leyes de inducción con otro vocabulario. Sobre las mismas 19 leyes, ambas pruebas acertaron 112 de 152 pares, **73,68 %**. Los ocho pares adicionales de transferencia comprueban que un intercambio de roles ajenos a la pregunta no impide responder. El resultado incluyendo estos pares fue 75 %. Es una interfaz nueva, sin base numérica comparable en `82c3b73`.

**Cinco leyes sin aciertos** corresponden a diferencia de conjuntos, grado exactamente dos, elección de un predicado según una condición, primera marca en un ciclo y ancestro común más profundo. Las 40 parejas afectadas por modalidad terminaron con estado `presupuesto`. Esa abstención evita inventar nodos y sigue siendo un fallo de resolución. El guardado de un conjunto finito de demostraciones tampoco garantiza identificar una función única entre todas las posibles.

## Calibración de confianza

La [regresión logística local](Laboratorio73/estructura/calibracion/README.md) usa 36 rasgos e intercepto. Se ajustó sobre 533 afirmaciones medibles de 851 consultas provenientes de 223 familias de desarrollo. Cada afirmación se evaluó por el valor propuesto. El regularizador se eligió por familias. El quinto examen publicado se excluyó de ese ajuste, aunque ya se había utilizado para desarrollar otros lectores. Ninguna respuesta de las rondas independientes de este ciclo intervino en el ajuste de estos pesos.

La [medición prefijada](Laboratorio73/estructura/criterios.mjs) conserva el texto y el juicio y cambia sólo la probabilidad. Las abstenciones, la evidencia sin valor y las explicaciones cuyo texto no coincide se excluyen del cálculo de confianza. El Brier es la media del error cuadrático de la probabilidad. El ECE promedia por tamaño de grupo la diferencia absoluta entre confianza media y fracción de aciertos. Se emplean diez intervalos uniformes. En ambos indicadores, menos es mejor.

| Mismas afirmaciones del motor final | Aciertos | Brier original → ajustado | ECE original → ajustado | Errores con confianza ≥ 0,80 |
|---|---:|---:|---:|---:|
| Diálogo | 20/35 | 0,2078 → 0,1370 | 0,1931 → 0,2031 | 0/10 → 1/13 |
| Mundos | 6/33 | 0,3231 → 0,2727 | 0,4221 → 0,3741 | 0/0 → 1/1 |

El Brier agrupado de las 68 afirmaciones bajó de **0,2638 a 0,2029**. En el panel de diálogo el ECE subió. El archivo [confianza-7.json](Pruebas73/estructura/confianza-7.json) contiene los conteos por intervalo, las observaciones comunes a ambos motores y los resultados a cobertura fija. `0/0` indica ausencia de afirmaciones en ese umbral. A las diez afirmaciones de diálogo mejor puntuadas, los errores pasaron de cero a uno. Al incluir las dieciocho primeras pasaron de cuatro a uno.

**Fallos de confianza alta.** En `mascota-c`, dos mensajes simultáneos atribuían nombres incompatibles a un cachorro y FRANKY eligió Chispa con 0,925. En `cera-x`, preguntado por quién había roto un sello, eligió el lugar Foz con 0,806. En mundos su confianza ajustada media fue 0,556 y la frecuencia observada de acierto fue 0,182. El modelo sigue sobreestimando la corrección de respuestas que confunden un participante con otro. En el informe del juez de diálogo se usan intervalos distintos. La [primera medición](Pruebas73/estructura/confianza-6.json) se conserva por separado.

## Qué falló en el primer examen

Tres evaluadores sin historial compartido con el equipo de desarrollo prepararon la [ronda 6](Pruebas73/examen6/) después de congelar `927391a`. Sellaron datos y criterios antes de ejecutar el motor. Después de revisar los fallos, esa ronda pasó a ser una batería de **regresión**. El [repaso](Pruebas73/estructura/repaso/) conserva las respuestas posteriores al cambio.

| Medida | Base 82c3b73 | Primer corte inédito | Segundo corte sobre lo conocido |
|---|---:|---:|---:|
| Diálogo libre, total | 30/72 | 33/72 | 33/72 |
| Diálogo con dato suficiente | 18/48 | 18/48 | 18/48 |
| Pares de diálogo completos | 6/24 | 6/24 | 6/24 |
| Mundos, variantes resolubles | 4/48 | 3/48 | 26/48 |
| Mundos, pares completos | 1/24 | 1/24 | 13/24 |
| Mundos, controles estrictos | 0/24 | 0/24 | 0/24 |
| Inducción de redes | Sin interfaz | 216/384 | 384/384 |
| Transferencia de redes | Sin interfaz | 216/384 | 384/384 |
| Correspondencias determinadas | Sin interfaz | 93/102 | 102/102 |

El [juez de mundos](Pruebas73/examen6/mundos/README.md) exigió palabras específicas y excluyó respuestas interrogativas. La auditoría inicial detectó diez posibles falsos negativos por motor. En el repaso, 13 de 16 controles con datos insuficientes y 7 de 8 con conflictos incluyen preguntas. Por ejemplo, en `farol-c` el segundo corte pide precisar el dique que custodia Nila. Contar un signo de interrogación no permite saber si la aclaración es útil. Se mantiene la puntuación original. En [diálogo](Pruebas73/examen6/dialogo/AUDITORIA.md), dos de los tres avances automáticos dependen de cómo el juez reconoce abstenciones. La revisión cualitativa explica por qué sigue importando medir los pares.

En las [redes del primer examen](Pruebas73/examen6/redes/README.md), nueve leyes de dieciséis se resolvieron en todas sus variantes. Siete quedaron a cero. La transferencia falló siempre que falló la inducción. Los dos resultados proceden de las mismas leyes renombradas y no se suman. La revisión incorporó búsqueda desde ambos extremos, medidas de vecindario, decisiones condicionadas y posiciones en rutas mínimas. El nuevo buscador conserva hipótesis rivales, comprueba que explican todas las demostraciones y rechaza desacuerdos. La puntuación de 384/384 se alcanzó después de inspeccionar las familias. Sólo la siguiente ronda evalúa el cambio frente a otras leyes.

En lenguaje, la revisión enlaza las clases de una definición local con las instancias del relato, distingue los argumentos de un predicado y conserva las cláusulas que participaron en la prueba. Una pregunta causal o sobre una denominación personal se deriva al lector que conoce ese tipo de relación. Persisten heurísticas lingüísticas, diccionarios y expresiones regulares para el análisis. Los mecanismos estructurales operan sobre las relaciones que el lector logró extraer.

## Aprendizaje a gran escala

El [lote principal](Pruebas73/estructura/induccion/retos/resumen.json) tiene **3.145.728 tareas** de diez tipos. El generador decide la regla antes de fabricar las escenas. Las demostraciones sirven para inducir una hipótesis local. Cada consulta se reserva para medir esa hipótesis. El entrenamiento persistente de este lote es una tabla de fiabilidad por tipo de programa. Los millones de grafos no se añaden al perfil de usuario.

| Partición | Tareas | Escenas de demostración | Aciertos iniciales con contraste | Dudas | Errores |
|---|---:|---:|---:|---:|---:|
| Ajuste | 2.097.152 | 6.293.303 | 1.562.543 | 525.079 | 9.530 |
| Desarrollo | 524.288 | 1.572.136 | 390.819 | 131.033 | 2.436 |
| Validación | 524.288 | 1.572.776 | 363.897 | 155.779 | 4.612 |

La validación cambia el vocabulario, la densidad de las aristas, la longitud de las cadenas y el peso de los atajos. Las particiones tienen semillas distintas, comparten un generador y rechazan duplicados exactos dentro de cada bloque. No hay una garantía de independencia entre topologías isomorfas. El laboratorio invoca la búsqueda básica sobre grafos indexados. La ampliación de operadores del segundo corte se aplica en la API pública cuando no basta esa búsqueda. Se evaluó por separado en los exámenes.

| Mismas 524.288 tareas de validación | Aciertos | Abstenciones | Errores |
|---|---:|---:|---:|
| Sólo explicaciones de coste mínimo | 401.305 | 41.865 | 81.118 |
| Buscar una ley rival sin el indicador directo | 363.897 | 155.779 | 4.612 |
| Dar otra demostración si compiten varias leyes | 516.252 | 8.036 | 0 |

La segunda estrategia evitó 76.506 respuestas erróneas y también sacrificó 37.408 aciertos. En la familia de correlación engañosa siguió con 0 aciertos en 52.429 casos, 47.817 dudas y 4.612 errores. La ley alternativa y la versión en que el enlace directo sí era válido podían describir las mismas demostraciones. En el tratamiento activo se pidieron **187.788 observaciones adicionales**. El simulador proporcionó la etiqueta de otra escena que podía romper la correlación. Ese acceso explica el 98,47 % de aciertos. No todas las aplicaciones reales cuentan con ese recurso.

El [piloto](Pruebas73/estructura/induccion/exploracion/) utilizó 1.572.864 tareas en dos pasadas y motivó la búsqueda de contraejemplos. Los resultados del piloto, las repeticiones de control y las tres estrategias sobre el mismo conjunto se contabilizan por separado. La tasa sintética de `/inferirred73` corresponde a los estratos observados en ajuste. Los programas nuevos sin estrato no reciben esa tasa. En validación hubo 368.509 afirmaciones, Brier 0,00619 y cero errores entre 359.393 afirmaciones con estimación de al menos 0,80 dentro de ese generador.

## Qué comprueban los números grandes

| Campaña de desarrollo | Volumen y oráculo | Resultado |
|---|---|---|
| [Órdenes parciales](Pruebas73/estructura/masiva/ordenes/resumen.json) | 67.108.864 grafos acíclicos de 20 vértices. Alcance por búsqueda en anchura | 12.750.684.160 pares sin discrepancias |
| [Ciclos](Pruebas73/estructura/masiva/ciclos.json) | 1.048.576 grafos dirigidos de cinco vértices sin lazos. Todas las permutaciones | 1.019.295 cíclicos y 29.281 ordenables, cero discrepancias |
| [Analogías](Pruebas73/estructura/analogias/resumen.json) | 131.072 pares pequeños. 2.772.336.474 permutaciones consideradas por el oráculo | 31.182 únicos, 29.443 ambiguos y 70.447 incompatibles sin discrepancias |
| [Investigación y transferencia](Pruebas73/estructura/induccion/transferencia/resumen.json) | 131.072 tareas con una regla directa o una composición de dos a seis pasos | 131.072 selecciones útiles y 131.072 transferencias correctas |

La primera campaña consulta cada uno de los 190 pares no ordenados de cada grafo etiquetado. De los 12.750.684.160 pares, 2.264.268.173 tenían enlace directo, 2.116.505.793 requerían varios pasos y 8.369.910.194 eran incomparables. El cierre transitivo se usa en el chat para ciertos extremos de órdenes de hasta 24 entidades. Las posiciones ordinales y restricciones de adyacencia conservan el mecanismo anterior. Las cifras miden un componente algorítmico. No representan conversaciones, aprendizajes persistentes ni estructuras todas distintas al renombrar sus vértices.

La analogía busca biyecciones de entidades y predicados que preserven las ternas dirigidas. Primero se descartaron incompatibilidades por multiplicidad. Tras observar problemas con simetrías se añadió [refinamiento al fijar cada correspondencia](Laboratorio73/estructura/simetria/LEEME.md), seguido de verificación exacta. El presupuesto puede seguir agotándose.

En transferencia controlada, dos explicaciones concuerdan en el ajuste. De dos experimentos posibles, sólo uno las separa. El selector recibe hechos y entradas, accede a la etiqueta elegida y luego traduce los predicados mediante una cadena puente asimétrica. La estructura de las consultas y el vocabulario cambian. La forma de las leyes, la disponibilidad de un experimento informativo y el tipo de puente están fijados por diseño. Este resultado no permite predecir por sí solo cuántas familias externas resolverá.

## Conservación, instalación y próximos experimentos

Los [1.065 identificadores históricos](Pruebas73/entrenamiento/habilidades.csv) siguen representando [1.050 registros y 1.045 descriptores de ejecución](Pruebas73/estructura/habilidades-resumen.json). La auditoría reconstruye nueve archivos y contrasta sus [huellas](Pruebas73/estructura/inventario.sha256). Las métricas de ejecución, combinación y aprendizaje se presentan por separado.

| Comprobación | Resultado |
|---|---:|
| Ejecutables por identificador con paridad en los controles | 1.065/1.065 |
| Superan las dos comprobaciones de chat del inventario | 1.063/1.065 |
| Usados en un paso del que depende otro en un plan verificado | 964/1.065 |
| Planes válidos con resultado exacto | 8.859/8.859 |
| Evidencia de aprendizaje individual por la mera ejecución del identificador | 0/1.065 |
| Pruebas de laboratorio 72 y 73 | 459/459 |
| Pruebas históricas de la distribución | 2.049/2.050 |
| Pruebas auxiliares del motor y observación | 71/71 |

Persisten [dos incidencias del inventario](Pruebas73/estructura/habilidades-incidencias.json), VII-21 y VII-38. La [prueba histórica pendiente](Laboratorio68/transferir68.test.mjs) requiere `Pruebas67/regreso.json` y conjuntos de las versiones 60, 64 y 67 ausentes de la distribución. Se conserva el fallo en el [registro de pruebas](Pruebas73/estructura/comprobaciones.json). El resultado de planes está condicionado a los [planes válidos](Pruebas73/estructura/habilidades-planes-resumen.json). La prueba también encontró 1.220 planes pendientes.

La [prueba de migración y aprendizaje](Laboratorio73/estructura/procesos.mjs) usa 23 procesos y dos perfiles temporales. En la primera apertura de la versión nueva se verifican los 87 campos heredados y la identidad byte a byte del perfil. Con dos demostraciones una relación directa compite con una composición. FRANKY elige la segunda de dos observaciones posibles, conserva sólo la informativa, se reinicia y resuelve una consulta con entidades nuevas. Integra la respuesta en un plan de química y traslada el programa a otro vocabulario. Una contradicción posterior bloquea la predicción hasta su rectificación. Se comprueban la pausa, el borrado, la separación entre perfiles y aprendizajes de versiones anteriores.

En las [baterías conocidas](Pruebas73/estructura/abiertas/) de la quinta ronda, el lenguaje libre pasó de 21 a 30 aciertos de 60, las cadenas de 13 a 30 de 54 y las situaciones resolubles del panel de incertidumbre de 14 a 36 de 36. En el panel de lenguaje libre de la cuarta ronda se mantuvieron 42 aciertos. Estos paneles sirvieron para el desarrollo y la búsqueda de regresiones.

**Para continuar**, la [guía de uso](README.md) incluye las órdenes para Termux y Linux. El [laboratorio reproducible](Laboratorio73/estructura/LEEME.md) documenta la restauración de los motores, la regeneración de errores por índice, el ajuste de los pesos, los bloques reanudables, los dos exámenes y los comandos de verificación. El paquete se prueba en Linux, incluido el modo `--termux` con un perfil aislado. La compatibilidad en un teléfono Android físico queda pendiente.

La siguiente campaña debería medir por separado tres problemas observados.

1. Comparar la lectura de un relato con una representación de relaciones anotada independientemente. Desglosar cuántas veces se pierde el sujeto, el tiempo, la fuente o el último paso de la cadena.
2. Separar las reglas que el lenguaje de programas no puede expresar de las que agotan el presupuesto. Registrar en qué expansión se agota el límite, contrastar hipótesis de predicado condicional, diferencia de conjuntos y alcance en árboles y probarlas con grafos de distinta estructura.
3. Entrenar la confianza con ejemplos de tipos incompatibles, fuentes en conflicto y conclusiones intermedias. Medir cobertura, probabilidad y errores graves con nuevos jueces. Mantener las rondas 6 y 7 como regresiones abiertas. Reservar vocabularios, estructuras y oráculos nuevos para el siguiente corte.
