# FRANKY IA 72 · Genesis

**Informe experimental de la edición 72**
Base 71 en `7a4e7c4` · Código final en `476383a` · Sello en `78440c7` · Linux x86-64 y Node 24.22.3

## Qué demostró la última evaluación

FRANKY conserva aprendizajes entre procesos, combina programas y detecta conflictos cuando recibe hechos estructurados. El principal límite está en convertir un relato libre en los hechos y reglas que necesita el motor. También hay una caída pronunciada al transferir relaciones numéricas a familias inventadas. De los tres umbrales cuantitativos, solo se supera el de contradicciones dentro del protocolo estructurado.

| Objetivo experimental | Resultado final | Lectura |
|---|---|---|
| Más de 90 % en conversaciones inéditas | 14/72 · 19,44 % | La 71 obtuvo 12/72. Se resolvieron 7/36 pares en la 72 y 6/36 en la 71 |
| Más de 90 % en transferencia | 170/384 · 44,27 % | 88,54 % en familias ordinarias y 0 % en las inventadas. La interfaz evaluada es numérica |
| Más de 95 % en detección de contradicciones | 144/144 detectadas · 0/144 falsas alarmas | 100 % de precisión y recobrado en el subconjunto balanceado |
| Pocos errores con confianza alta | 0/348 en lógica · sin casos de confianza alta en transferencia | El chat libre carece de una medida comparable en todos los turnos. Hubo dos errores de confianza alta en el cuarto millón de desarrollo |
| Aprendizaje y composición persistentes | Cinco procesos de chat con migración y recuperación | Una regla corregida, una historia guardada, una transferencia y una composición se recuperaron en sesiones separadas |

### Cómo se aisló la evaluación

La base se auditó antes de modificarla. Después se separaron los [ejemplos de enseñanza](Pruebas72/entrenamiento/), el [desarrollo](Pruebas72/desarrollo/), la [validación](Pruebas72/validacion/) y las [evaluaciones externas](Pruebas72/inedita/). Se publicaron tres puntos de congelación. Al abrir los dos primeros para trabajar sobre fallos, se retiraron como medidas inéditas.

El último [manifiesto](Pruebas72/sello72.sha256) cubre los 730 archivos de `codigo37`. Tres agentes evaluadores nuevos, con contextos separados y sin consultar la implementación ni las pruebas anteriores, recibieron los contratos públicos. Cada uno fijó casos, oráculos y criterios antes de consultar el producto. Se separaron ejemplos ordinarios y familias creadas expresamente para la prueba. Las operaciones y parámetros ocultos no se transmitieron al sistema.

Las huellas demuestran igualdad de archivos y los commits registran el orden del trabajo. No equivalen a una certificación temporal externa. Los evaluadores son agentes de IA de la misma plataforma. La independencia es de diseño y contexto. No se puede demostrar la ausencia universal de estructuras similares en todo el código o en el conocimiento previo de los evaluadores. Los problemas correlacionados no sustentan estimaciones poblacionales.

### Diálogos sin pistas

Se enviaron 232 turnos de usuario a cada edición, en 72 historias. La respuesta final se juzgó con el criterio previo. En cada par se cambió una premisa manteniendo la pregunta. La métrica primaria exige dos aciertos y respuestas diferentes.

| Versión | Historias corrientes | Historias inventadas | Pares completos | Misma respuesta al cambiar la premisa |
|---|---:|---:|---:|---:|
| 71 | 10/36 | 2/36 | 6/36 | 28/36 |
| 72 | 12/36 | 2/36 | 7/36 | 27/36 |

La ganancia se concentra en el nombre de una gata. El único par inventado que resuelven ambas versiones es una definición. Ninguna resuelve uno solo de los 17 pares que exigen aplicar reglas nuevas. La [revisión posterior del agente](Pruebas72/inedita/chat/REVISION.md) identificó dos falsos negativos de cada versión por mencionar ambos referentes al comparar alturas. Con esa lectura serían 14/72 para la 71 y 16/72 para la 72. Los resultados principales conservan la pauta original. La diferencia de un solo par es insuficiente para sostener una mejora general del diálogo.

### Transferencia sin conocer la fórmula

Cada uno de los 48 grupos tiene ocho consultas, 24 pares en origen y cinco u once en destino. Se cruzan doce familias y dos cambios de codificación. En uno se transforma la salida y en otro también cambia la coordenada de entrada. La API recibe pares numéricos. Quedan sin medir la comprensión lingüística del dominio, la conversión de unidades y la elección autónoma de una fuente a partir de una petición abierta.

| Evidencia disponible | Exactas | Con respuesta numérica | Grupos completos |
|---|---:|---:|---:|
| Fuente correcta | 170/384 | 176/384 | 20/48 |
| Solo destino | 144/384 | 144/384 | 18/48 |
| Fuente distractora | 144/384 | 144/384 | 18/48 |

La ventaja de 26 consultas frente a cada control equivale a 6,77 puntos porcentuales. Cuatro grupos mejoraron, 44 empataron y ninguno empeoró por número de aciertos. El beneficio se concentra en dos familias con cinco ejemplos, escalón y resto. Las dos dependen del cociente entero al dividir por cinco y por ello aportan evidencia correlacionada. La fuente correcta dio 86/192 aciertos interiores y 84/192 exteriores. En las seis familias ordinarias hubo 170/192 aciertos. En las seis inventadas el motor se abstuvo en las 192 consultas en los tres brazos. Sobre el total con fuente correcta hubo seis errores numéricos y 208 abstenciones. Ninguna respuesta superó ni igualó 0,8 de confianza. La tasa condicional de error en esa banda queda sin definir.

### ¿Pide la observación que hace falta?

Se crearon doce dilemas con dos continuaciones igualmente compatibles y cuatro mediciones posibles. Solo una permite distinguirlas. FRANKY eligió la informativa en 8/12, frente a 6/12 al elegir por distancia y 3/12 esperadas al azar. La predicción preliminar coincidió en 7 de 24 ramas. Esa coincidencia no demuestra conocimiento de la respuesta porque ambas continuaciones eran posibles. Tras medir, acertó 13/24 y resolvió ambos mundos de 2/12 dilemas. Cuando se le dio siempre la medición informativa, obtuvo 15/24 y resolvió 3/12. Formular una buena pregunta aún no garantiza saber utilizar su respuesta.

### Contradicciones con información ya estructurada

El oráculo independiente puntuó 624/624 estados y valores, incluidos 312 ordinarios y 312 de estructuras inventadas. El conjunto balanceado contiene 144 contradicciones y 144 controles. Hubo 144 verdaderos positivos, 144 verdaderos negativos y cero errores. Acertó también 240 consultas de generalización y 96 de ambigüedad con sus controles. Emitió 348/348 respuestas definidas cuando procedía. No afirmó un valor en los otros 276 casos. Las 26 plantillas varían grafos, profundidades, tiempos, perspectivas y relaciones. Se aplican reglas conocidas a estructuras nuevas. La prueba no mide la extracción de esas estructuras desde una conversación.

[Prueba de chat](Pruebas72/inedita/chat/README.md) · [Transferencia y observación](Pruebas72/inedita/transferencia/README.md) · [Contradicciones y lógica](Pruebas72/inedita/logica/README.md)

## Qué cambió frente a FRANKY 71

Se creó `FRANKY-72/` a partir de `FRANKY-71/` en `7a4e7c4516211caddbcf887c3dcb3ff615e9c6c4`. La rama es `franky/entrega-claude` de `guadalupejuan001-code/BBY-Q`. La 71 y sus paquetes permanecen en su lugar. La nueva edición conserva el proceso de chat, el perfil y el núcleo de programas. El cambio bajo `codigo37` abarca 27 archivos, con 3.681 líneas añadidas y 46 retiradas. El motor ejecuta código local de Node. Ninguna respuesta se obtiene de otra IA.

### Resultados publicados que se pudieron reproducir

| Prueba histórica abierta | FRANKY 71 | FRANKY 72 final | Qué se está midiendo |
|---|---:|---:|---|
| Patrones conocidos | 120.000/120.000 | 120.000/120.000 | Funciones históricas con las mismas plantillas |
| Composiciones del generador | 40.000/40.000 | 40.000/40.000 | Cuatro familias históricas de 10.000 |
| Anomalía móvil, valores correctos | 0/10.000 | 1.380/10.000 | Los 1.380 valores ya se habían observado |
| Cambio oculto, extrapolación a 100 | 0/10.000 | 0/10.000 | La información inicial no revela el salto |
| Conversaciones publicadas | 19/30 | 28/30 | Última respuesta con el criterio de la 71 |
| Lenguaje libre dentro de las anteriores | 4/15 | 13/15 | Últimas 15 conversaciones |
| Grupos de tres completos | 5/10 | 9/10 | Tres respuestas aceptadas de cada grupo |
| Segunda batería de chat de la 71 | 22/27 | 23/27 | Aciertos individuales |

Los dos generadores de 120.000 y 40.000 comprueban funciones heredadas que se siguen distribuyendo. La prueba de la ruta de chat es distinta. Entre las 57 conversaciones conocidas, ninguna que la 71 hubiera acertado pasó a fallar. En un corte intermedio de la 72 se alcanzaron 30/30. El último lector pierde dos de esas respuestas. Registra la duración del trayecto en autobús y no recupera la hora límite del tren. Se conservan los turnos de [la base](Pruebas72/base71/dialogos.json), [el segundo corte](Pruebas72/corte2/regresion/dialogos.json) y [la entrega](Pruebas72/regresion/dialogos.json).

### Por qué la anomalía y el salto parecen tan difíciles

El evaluador original de [límites](Laboratorio71/limites.mjs) daba crédito al rechazo de todas las hipótesis. Los 1.380 éxitos comunicados por la 71 eran rechazos. La predicción numérica correcta fue cero. La 72 distingue recuerdo de hipótesis. En esos mismos casos puede copiar el valor medido. En los otros 8.620 emite una continuación incorrecta. En la primera versión de desarrollo las 8.620 respuestas erróneas tenían confianza alta. Tras revisar la cobertura de las coordenadas, ninguna supera ese umbral, aunque siguen siendo erróneas.

Con nueve lecturas que incluyen la anomalía **siempre en el centro**, el localizador la señala en las 10.000 ventanas, sin otras posiciones señaladas. La posición privilegiada y la presencia garantizada del punto hacen que el ensayo sea fácil. No mide la predicción de un sensor alterado que nunca se observó. Hay 3.857 combinaciones distintas de lecturas, consulta y objetivo en el generador original de anomalías.

Para el salto, la recta inicial y la regla con ruptura concuerdan en todas las observaciones disponibles. Solo hay 133 combinaciones distintas en los 10.000 ensayos. La 72 pregunta por otro punto en todos ellos y su hipótesis inicial falla en todos. El evaluador le aporta cinco observaciones adicionales, en 40, 59, 86, 91 y 98. Con estas lecturas acierta 10.000/10.000 en 100. El evaluador eligió esas cinco posiciones conociendo el diseño del ensayo. La elección autónoma se mide por separado.

[Auditoría numérica](Pruebas72/auditoria/auditoria-numerica.md) · [Contraste inicial](Pruebas72/desarrollo/contraste-inicial.json) · [Medición final](Pruebas72/validacion/contraste.json)

## Auditoría de la arquitectura y del inventario

Antes de modificar el motor se inventariaron los 1.003 archivos de la carpeta original. Se analizó la sintaxis de 699 archivos JavaScript y 93 de Python. Se estudió el grafo de importaciones, el despacho de órdenes, los datos, las vías de escritura, los ensayos y módulos relevantes. Es un análisis automatizado del árbol completo complementado con lectura dirigida y ejecución. No se hizo una revisión manual línea por línea de todo el proyecto.

- **Conexiones.** El análisis estático alcanzó 388 de 399 archivos JavaScript de la aplicación desde `reverse.mjs`. Las once excepciones incluyen pruebas, integraciones de observación, llamadas externas y un trabajador. Una entrada dinámica puede funcionar sin una importación directa. No se detectó una lectura estática explícita de `datos/politica33.json`. Los cursos 07 y 08 se resuelven por nombre.
- **Duplicación.** En `conversacion.mjs` se repiten los cuerpos de `classify` en las líneas 1106 y 1594 y de `route` en 1124 y 1612. La inducción de las ediciones 59, 69 y 71 tiene ámbitos, persistencias y coberturas diferentes. El orden de selección puede ocultar una solución disponible en otro módulo.
- **Dependencia léxica.** Se contaron 12.030 construcciones de expresiones regulares y 746 retornos literales en los archivos analizados. Estos indicadores también incluyen validación, pruebas y mensajes administrativos. Las fórmulas de aclaración se repiten en conversaciones sin solución. En el segundo examen se concentraron 41 de 64 respuestas finales en dos fórmulas genéricas.
- **Pérdida de contexto.** La edición 69 guarda ciertos nombres y anclas solo durante el hilo. La 71 conserva un modelo elegido y una explicación, pero su bitácora retiene doce rondas. Las 1.100 rondas del ciclo histórico siguen tres recorridos de consulta y el banco solo contiene 775 fórmulas. La 72 conserva pares estructurados, procedencia, hipótesis reconstruibles y correcciones bajo nombres explícitos.
- **Interferencias.** El orden de enrutamiento, la atribución de posesión y las unidades de tiempo pueden competir. Se mantuvieron rutas antiguas para memoria personal, vocabulario, privacidad y planificación. Los errores del tren y la colisión de un nombre con una palabra interrogativa son ejemplos de interferencia residual.

[Análisis estático y rutas](Pruebas72/auditoria/estatico.json) · [Análisis de Python](Pruebas72/auditoria/python.json) · [Comparación de motores](Pruebas72/auditoria/diferencias.json)

### ¿Qué hacen realmente las 1.065 habilidades?

| Evidencia | Resultado |
|---|---:|
| Identificadores con destino ejecutable y referencia reproducida | 1.065/1.065 |
| Registros distintos después de resolver alias | 1.050 |
| Descriptores ejecutables distintos | 1.045 |
| Identificadores con dos salidas distintas fuera del ejemplo | 1.027 |
| Respuesta de chat compatible con el formato de referencia | 1.063 |
| Respuesta de chat que preserva literalmente el valor | 875 |
| Efecto medido al combinar con otra capacidad | 981 |
| Aprendizaje persistente detectable solo por usar `/usa` | 0/1.065 |
| Programas numéricos evaluados con enseñanza explícita `/reto` | 109 |
| Ambas reservas correctas en otro proceso tras el reto | 101/109 |
| Además, candidato único y dos salidas diferentes | 15/109 |

Hay 625 identificadores generales y 440 inversos. En conjunto se contrastaron 67.001 pares distintos de registro y entrada. Un resultado archivado puede contener un error de dominio. El chat rechaza premisas en VII-21 y VII-38. La sustitución heredada de guiones bajos por espacios puede estropear código, por ejemplo `__init__`. El intérprete JSON conserva el texto. Se repitió el inventario tras el último sello y los nueve archivos de salidas comunes y planes coincidieron byte por byte.

Los 109 retos conservan ejemplos y seleccionan entre 333 programas enteros existentes. De los 101 que aprueban, 21 aíslan un solo programa y 86 tienen salidas distintas. El solapamiento de ambos grupos es de 15. Queda sin medir la capacidad de aprendizaje independiente de cada una de las demás fichas. En la vía `/entrena` se conservaron cuatro leyes, se rechazaron las cuatro versiones con un control alterado y se acertaron 12/12 consultas nuevas tras reiniciar. La 72 recuperó las 12 y las compuso con IR-146 en 12/12 casos.

La unión de 966 identificadores con dependencia en una cadena y 193 con efecto en una especialidad da 981. La prueba de cadenas usó siete consumidores y deja casos sin cobertura. En `/plan72` se resolvieron los 8.859 casos válidos, quedaron pendientes los 1.220 controles y se demostró dependencia en 964 de 983 cadenas. En 35 decisiones hay que expresar un argumento ausente como `null`. Aceptar los 1.065 códigos en el planificador no demuestra que el chat sepa elegirlos y combinarlos libremente.

[Inventario filtrable](Pruebas72/auditoria/habilidades.csv) · [Métodos e incidencias](Pruebas72/auditoria/habilidades.md) · [Trazas por ID](Pruebas72/auditoria/habilidades.jsonl) · [Prueba del planificador](Pruebas72/auditoria/habilidades-planes-resumen.json)

## Qué puede aprender, qué recuerda y cómo lo comprueba

**Lenguaje y grafo.** El lector usa tokens, flexión heredada y argumentos verbales. Representa sujeto, relación, valor, polaridad, fuente, perspectiva y tiempo. El mismo grafo admite consultas estructuradas, vigencia por fecha, rectificación, caminos transitivos, alternativas y escenarios causales. Las analogías conservan una relación o su inversa. Se pueden inducir caminos comunes de hasta cuatro aristas y descartarlos usando contraejemplos. Los nombres abreviados pueden motivar una aclaración. El reconocimiento de pronombres, intención implícita y faltas de ortografía sigue siendo parcial. No hay una solución general para metáforas, ironía, creencias anidadas ni historias largas.

**Inducción.** El chat aprende pares de enteros bajo un nombre. Una observación conocida se distingue de una hipótesis. Los coeficientes se calculan a partir de los datos con aritmética racional. El motor considera tendencias, curvas, cambios de régimen, periodicidad y excepciones. La última ampliación ensaya una tendencia afín más una o dos de 66 transformaciones. Los extremos se reservan para rechazar ajustes. Al usarlos para elegir una familia, dejan de ser un examen externo. Se mantienen hipótesis rivales y se buscan puntos que las separen. La confianza es orientativa. Los límites de 0,55 para combinaciones exploratorias y 0,30 para identidad conjunta son decisiones de diseño, sin calibración probabilística externa.

**Transferencia y corrección.** Una nueva tabla puede respaldar provisionalmente una identidad o traslación, ajustar una escala o refutar una analogía. Si el ajuste local y el origen discrepan se pide un dato. Una contradicción activa bloquea la generalización de la regla. Una corrección explícita sustituye el par y las composiciones vuelven a calcularse usando los nombres vigentes. Se impiden ciclos y se limita la profundidad. Memorizar una receta conserva instrucciones. Predecir una entrada que no aparece en el perfil y superar un control independiente aporta evidencia adicional.

**Persistencia.** En [cinco procesos de chat](Pruebas72/validacion/procesos.json) se creó un perfil 71, se migró, se reinició la investigación, se introdujo una contradicción, se corrigió y se volvió a abrir el perfil. Se conservaron los 85 campos previos y una copia idéntica del archivo original. La síntesis halló una secuencia de dos operaciones con tres ejemplos de ajuste y dos controles. En otro proceso produjo 7.225 para la entrada 9. La investigación de `onda` adoptó `cuadro` tras contrastar dos predicciones y obtuvo 289 para −12. El ensayo también recuperó 127 para 34 de un modelo guardado por la 71.

**Investigación y metacognición.** La agenda elige una pregunta ponderando errores recientes, utilidad, incertidumbre, curiosidad, propósito y progreso. Consulta el ritmo de trabajo existente. Antes de obtener cada etiqueta almacena una predicción en la ejecución y luego registra el contraste en el diario. Tras una refutación intenta delimitar el error. El balance cuenta omisiones, errores, cambios de origen y puntuación de Brier sobre predicciones emitidas. Los premios locales requieren tres controles prospectivos. Las simulaciones y fuentes externas quedan excluidas de recompensas personales. Las explicaciones de fallos se limitan a causas observables en el modelo.

**Aprender a elegir experimentos.** En tres procesos se compararon separación de hipótesis, muestreo central y extremos. La primera versión trasladó una preferencia y bajó de 451 a 375 aciertos sobre 480 consultas. La versión final exige cuatro observaciones compatibles con la experiencia previa, variación no lineal y ventaja en varias memorias. Mantuvo 451/480 al volver al método inicial en las familias incompatibles. En doce variantes compatibles cambió la política y empató, 90/96 en ambos brazos. La selección es reproducible. Su ventaja neta sigue sin demostrarse.

### Investigación local sin entregar previamente las respuestas

Se crearon 64 sondas con recetas distintas que combinan dos programas numéricos de la biblioteca y transformaciones de entrada. Se registraron las coordenadas que eligió el motor y las mediciones obtenidas. Se calificaron las mismas 23 entradas nunca medidas por sonda en tres cortes. Las observaciones y las consultas se separaron en seis procesos.

| Observaciones por sonda | Aciertos sobre 1.472 | Errores | Abstenciones | Series completas de 64 |
|---:|---:|---:|---:|---:|
| 6 | 914 | 2 | 556 | 23 |
| 12 | 1.083 | 21 | 368 | 42 |
| 18 | 1.010 | 2 | 460 | 42 |

Más datos pueden descartar una hipótesis que antes cubría parte de la reserva. Eso explica por qué interesa medir tanto errores como cobertura. En esta prueba no se registraron errores con confianza de al menos 0,8. Son experimentos locales con un vocabulario de operaciones finito. La investigación de temas abiertos sobre cualquier texto público sigue fuera de alcance. `/fuente72` solo acepta una lectura puntual de pares enteros desde HTTPS público. Se probaron filtros y límites con transporte inyectado. No se realizó una lectura externa en vivo para la evaluación.

[Datos de enseñanza](Pruebas72/entrenamiento/) · [Registro de las 64 sondas](Pruebas72/validacion/sondas.json) · [Estrategias](Laboratorio72/ESTRATEGIA.md) · [Ajuste conjunto](Laboratorio72/ESTRUCTURAS.md)

### Integración con las capacidades anteriores

`/plan72` ordena dependencias desde una meta, intenta alternativas y registra desacuerdos. La persona que plantea el problema suministra los pasos candidatos. `/sintetiza72` puede descubrir una secuencia de reglas nombradas con un presupuesto de hasta 128 programas. La [validación de cruces](Pruebas72/validacion/cruces.json) modifica una premisa y verifica el cambio de salida en cuatro recorridos.

1. Una pregunta de física en español y un recuento ecológico alimentan una suma y una trayectoria en cuatro dimensiones. El número de pasos se define por convenio del problema. No hay equivalencia física entre metros y animales.
2. Una relación aprendida conduce a una consulta de la tabla periódica y a un programa corto sintetizado con controles.
3. El recuerdo de una medición y las estadísticas del propio investigador alimentan un cálculo del banco de programas. La memoria autobiográfica también dispone de un adaptador para el historial.
4. Una tesis y sus objeciones se contrastan mediante la semántica fundamentada de argumentación de Dung. El resultado depende de las premisas declaradas.

Estos ensayos comprueban intercambio de datos y dependencia entre pasos. La generación de planes desde cualquier relato, la verificación automática de unidades, la invención ilimitada de algoritmos y la integración de todas las especialidades por iniciativa propia siguen pendientes.

## Desarrollo, fuzzing y corrección de errores

Los pilotos dieron 12.951/13.000 y 129.875/130.000. Después se ejecutaron cuatro campañas completas. Las trece familias cubren semántica, conversación, lógica, matemáticas, metamorfismo, memoria, transferencia, contradicciones, tiempo, causalidad, composición, generalización e incertidumbre. Cada fila conserva índices, muestras de fallos y huellas de entradas por familia.

| Lote y semilla | Aciertos iniciales / 1.000.000 | Fallos | Errores con confianza ≥ 0,8 | Repeticiones excluidas | Fallos numéricos resueltos con más datos |
|---|---:|---:|---:|---:|---:|
| [1 · 72983151](Pruebas72/desarrollo/millon/resumen.json) | 999.144 | 856 | 0 | 28 | 855/855 |
| [2 · 48023167](Pruebas72/desarrollo/segundo/resumen.json) | 999.130 | 870 | 0 | 19 | 870/870 |
| [3 · 96053261](Pruebas72/desarrollo/tercero/resumen.json) | 999.137 | 863 | 1 | 24 | 857/860 |
| [4 · 91103611](Pruebas72/desarrollo/cuarto/resumen.json) | 999.201 | 799 | 2 | 20 | 796/796 |

Los cuatro millones tuvieron cero excepciones de ejecución. El primer lote incluyó una analogía cuyo oráculo exigía una única respuesta ante dos compatibles. Se mantuvo el fallo histórico y se corrigió el generador para las campañas posteriores. La deduplicación se hizo dentro de cada familia y lote sobre entradas serializadas. Muchas instancias reutilizan estructuras y vocabularios. Las pruebas metamórficas pueden preservar un resultado equivocado. Cada campaña mide contratos de componentes. La proporción de aciertos no se puede traducir en una tasa de inteligencia ni en un porcentaje de conversación libre.

El cuarto lote registró 698 abstenciones y 101 respuestas equivocadas. Se revisaron los 449 fallos de matemáticas y los 347 de generalización, con cuatro observaciones adicionales por caso y sin entregar la salida objetivo. Los 796 se resolvieron en esa segunda condición. En los tres diálogos fallidos, el nombre generado `como` coincidió con una palabra interrogativa. Hubo una omisión y dos ubicaciones obsoletas con confianza 0,9. El repaso de los 863 fallos del lote anterior con el código final tampoco resolvió todos los casos. Persisten tres numéricos y tres de diálogo después de las mediciones. No se ha descontado ningún fallo de la puntuación original.

[Revisión del cuarto lote](Pruebas72/desarrollo/revision-cuarto.json) · [Fallos de conversación](Pruebas72/desarrollo/cuarto/conversacion.json) · [Regresión del tercer lote](Pruebas72/regresion/revision-tercero.json)

## Dos evaluaciones retiradas que explican las decisiones

Cada columna corresponde a ejecutar el mismo examen con un motor diferente. El primer resultado de cada corte se obtuvo con los casos cerrados. Las columnas posteriores son regresiones sobre tareas ya vistas. Las filas tienen criterios diferentes y no se suman.

| Prueba | Primer corte | Segundo corte | Entrega |
|---|---:|---:|---:|
| Primer examen de chat, 71 obtuvo 5/72 | 2/72 | 53/72 | 53/72 |
| Primera transferencia ordinaria | 120/480 | 471/480 | 471/480 |
| Primera transferencia difícil | 91/480 | 349/480 | 351/480 |
| Primer examen de grafos | 1.952/2.080 | 2.080/2.080 | 2.080/2.080 |
| Segundo examen de chat, 71 obtuvo 1/64 | Sin ejecutar | 2/64 | 16/64 |
| Segunda transferencia, fuente correcta | Sin ejecutar | 3.188/5.760 | 3.509/5.760 |
| Segundo examen de grafos | Sin ejecutar | 2.320/2.320 | 2.320/2.320 |

El primer examen motivó cambios en la asignación de roles y perspectivas, las hipótesis provisionales con pocas anclas y la distinción entre conocer todas las causas de un efecto y conocer el estado de todas las fuentes. En el segundo examen se detectó un falso negativo claro de la 71 y una respuesta idéntica de la 72 ante presencia y ausencia de un dato. Se revisaron referentes, elipsis, búsqueda de términos simbólicos y políticas de medición. En ese segundo conjunto, los aciertos de transferencia aumentaron y los errores numéricos emitidos también subieron de 33 a 73. La mejora en material conocido no se mantuvo en las familias inventadas del examen final.

[Primer corte](Pruebas72/corte1/) · [Segundo corte](Pruebas72/corte2/) · [Repetición del primero](Pruebas72/regresion/corte1.json) · [Repetición del segundo](Pruebas72/regresion/corte2.json)

## Verificación, recuperación y trabajo pendiente

| Conjunto | FRANKY 71 | FRANKY 72 |
|---|---:|---:|
| Pruebas históricas superadas | 2.048/2.050 | 2.048/2.050 |
| Pruebas de componentes y observación | 71/71 | 71/71 |
| Laboratorio de la 72 | No procede | 81/81 |

En las dos ediciones hay un fallo por la ausencia de `Pruebas67/regreso.json`. La prueba usa también materiales de las ediciones 60 y 64 ausentes de la entrega original. No se inventaron archivos de referencia. La prueba con Chromium real se omitió al fallar su arranque aislado. No se ha probado un dispositivo Android físico ni se ha verificado la migración de un perfil personal del usuario. Las cifras de migración proceden de un perfil generado en Linux con la 71. No se ha demostrado ausencia de olvido para historiales arbitrarios.

El perfil reserva hasta 64 conceptos, 24 historias y 24 relaciones aprendidas. El diario conserva los últimos 256 eventos. Cada historia alcanza 2.048 hechos y cada tabla hasta 256 pares. La capacidad conjunta de Genesis es de 360.000 bytes dentro de un perfil de 2.000.000. Una escritura fuera del presupuesto se rechaza. El chat permite interrumpir, pausar o limpiar el hilo. El instalador no activa tareas diferidas. La guía explica los respaldos y cómo volver a la 71.

**Prioridades para la siguiente edición**

1. Hacer que una misma línea de tiempo conserve todos los eventos y sus unidades aunque otra ruta haya reconocido una cantidad. Incluir controles con cambios de hora límite y trayecto.
2. Mejorar el paso del relato al grafo sin depender de nombres concretos. Medir si al cambiar una premisa cambian la conclusión y las evidencias. Separar la lectura de una definición de su aplicación a hechos nuevos.
3. Ampliar la transferencia a transformaciones de la entrada con controles externos, comparar siempre con fuente equivocada y medir áreas de abstención. Contrastar el efecto del presupuesto de preguntas con un método de referencia.
4. Preservar los tres cortes actuales. Antes de corregir con el último, moverlo al archivo de desarrollo. Crear una nueva reserva independiente tras congelar de nuevo. Mantener separados los fallos, las omisiones, los rechazos justificados y las consultas con información insuficiente.

[Instalación y ejemplos de uso](README.md) · [Reproducción y continuación de campañas](Laboratorio72/LEEME.md) · [Registros originales](Pruebas72/base71/) · [Validación](Pruebas72/validacion/) · [Fallos y resultados sellados](Pruebas72/inedita/)

