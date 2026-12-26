# FRANKY IA 72 · Genesis

[Instalación y uso](README.md) · [Inventario](Pruebas72/auditoria/habilidades.csv) · [Reproducción de la evaluación final](Pruebas72/inedita/README.md) · [Registro de pruebas](Pruebas72/)

## Resultados inéditos tras la última congelación

**FRANKY acertó 17 de 72 conversaciones y 82 de 360 consultas numéricas en familias inventadas.** Con los mismos problemas, el punto de partida acertó 7 y 34, respectivamente. Se observan mejoras en ambos paneles. Las metas de superar el 90 % quedan lejos. La dificultad principal sigue siendo aplicar relaciones nuevas cuando cambia la forma de expresarlas o la estructura de la regla.

Se desarrollaron dos revisiones desde `b642d82`, manteniendo intacta la edición 71 en `7a4e7c4`. La última quedó fijada en `3bf5e67` y el [sello de 741 archivos](Pruebas72/sello72.sha256) en `a94a42c`. Después se encargó cada panel a un agente independiente sin acceso a las soluciones, el código o los exámenes anteriores. La revisión final usa Node 24.22.3 en Linux. Las tres pruebas comparan la entrega inicial A y la final B, con B ejecutada primero.

### Conversación libre

| Medida en el chat real | A inicial | B final |
|---|---:|---:|
| Historias aceptadas | 7/72 · 9,72 % | 17/72 · 23,61 % |
| Situaciones cotidianas | 7/36 | 15/36 |
| Situaciones inventadas | 0/36 | 2/36 |
| Pares con las dos respuestas correctas | 3/36 | 8/36 |

En cada pareja cambió una premisa y se mantuvo la pregunta. Se evaluó la última respuesta de 268 turnos por versión. B ganó diez historias sin perder aciertos. Solo completó un par inventado, centrado en la capital de un país ficticio. Esa respuesta se puede explicar mediante la recuperación de un atributo. Sigue faltando evidencia de comprensión general de reglas narradas.

El evaluador revisó los 144 finales e identificó dos falsos negativos por versión. El nombre era correcto, pero una advertencia de identidad incluía una negación que activó el filtro. En otro par sobre una radio, B contestó con información obsoleta en dos fallos en los que A había pedido aclaración. Conservar todos los aciertos anteriores no garantiza que los fallos sean igual de prudentes. Se mantienen las notas selladas.

[Casos y revisión](Pruebas72/inedita/chat/README.md) · [Comparación por pares](Pruebas72/inedita/chat/comparacion.md) · [Respuestas de B](Pruebas72/inedita/chat/B.json) · [Fallos de B](Pruebas72/inedita/chat/B-fallos.json)

### Paráfrasis y datos ausentes

| Segunda prueba de lenguaje | A inicial | B final |
|---|---:|---:|
| Todas las historias | 7/54 | 10/54 |
| Con respuesta determinada | 6/36 | 9/36 |
| Aclaración pertinente o ambigüedad detectada | 1/18 | 1/18 |
| Dos formulaciones correctas | 0/18 | 1/18 |
| Ambas formulaciones y variante incierta | 0/18 | 1/18 |

En 165 turnos por versión solo mejoraron tres historias. B acertó 8/18 con la primera formulación y 1/18 con la alternativa. El único trío completo trataba de comparar estaturas. En la variante indeterminada de un problema de identidad, la pregunta por el nombre preferido pudo ser una aclaración imperfecta penalizada en ambas versiones. Una abstención genérica puede evitar un dato falso y seguir sin identificar la observación que falta.

[Contexto y revisión](Pruebas72/inedita/contexto/README.md) · [Comparación de los 18 tríos](Pruebas72/inedita/contexto/trios.tsv) · [Fallos completos](Pruebas72/inedita/contexto/fallos-B.json)

### Transferencia numérica sin revelar las operaciones

El modelo recibió 40 pares de origen y ocho del destino. Cada grupo reservó doce entradas, seis en la banda de destino y seis en una banda desplazada en 5.000. Se puntuó el entero exacto. El denominador incluye abstenciones. Los dos controles usaron solo los pares de destino o añadieron un origen de otra familia.

| Medida | A inicial | B final | Cada control de B |
|---|---:|---:|---:|
| Todas las consultas | 180/576 · 31,25 % | 286/576 · 49,65 % | 120/576 |
| Seis familias ordinarias | 146/216 | 204/216 | 110/216 |
| Diez familias inventadas | 34/360 · 9,44 % | 82/360 · 22,78 % | 10/360 |
| Grupos completos | 12/48 | 21/48 | 7/48 |
| Grupos inventados completos | 2/30 | 6/30 | 0/30 |

B ganó 106 aciertos sin perder ninguno frente a A. Con el origen correcto se abstuvo 290 veces y todos sus 286 valores emitidos fueron exactos. Cada control emitió 123 valores, tres de ellos erróneos. La confianza máxima del brazo principal fue 0,472. Aquí no se puso a prueba la precisión de las respuestas con confianza de 0,8 o más.

La ventaja sobre A en las familias inventadas se limita a dos estructuras. En *Islas inclinadas* y *Eco de peldaños*, B alcanzó 36/36 en cada una y A obtuvo 12/36. Otras siete se quedaron en cero. En la restante ambas acertaron 10/36. La ganancia se explica mejor por el cambio de coordenadas que por una capacidad general de descubrir funciones. La traslación exclusiva de la salida empató a 104/192. Con desfase de entrada se pasó de 38 a 93 y con reflexión y escala de 38 a 89, en ambos casos sobre 192.

En doce casos separados, ambas versiones seleccionaron la observación que separaba dos reglas compatibles. Después de ver el dato correcto en cada rama, ambas acertaron 48/96 consultas, todas de la rama afín. Ninguna resolvió las dos ramas completas en un mismo caso. Elegir bien la pregunta y asimilar su respuesta siguen siendo capacidades distintas.

[Informe de transferencia](Pruebas72/inedita/transferencia/README.md) · [Criterios previos](Pruebas72/inedita/transferencia/CRITERIOS.md) · [Predicciones](Pruebas72/inedita/transferencia/B/salidas.json) · [Preguntas y ramas](Pruebas72/inedita/transferencia/B/preguntas.json)

Los examinadores pertenecen a la misma plataforma. La independencia es de diseño y acceso a información. Los problemas de cada familia están correlacionados y las reglas creadas después del sello pueden compartir operaciones con el motor. Se evita sumar estos paneles o atribuir sus porcentajes a una población universal.

## Por qué fallaba el examen anterior

Los valores **19,44 %** y **0 %** procedían del [tercer corte](Pruebas72/corte3/README.md). Antes de modificar el motor se restauraron sus entradas y sus salidas originales. Una vez abierto para diagnóstico, se retiró como examen inédito. Las comparaciones de esta sección usan deliberadamente los mismos problemas que el desarrollo.

### Qué cambió al entender el relato

La primera versión confundía hora de salida, duración y plazo, confundía titularidad con posesión y no siempre vinculaba una preferencia a la persona correcta. El orden de los módulos podía convertir una hora en destino, separar una cantidad de su unidad o desviar una pregunta al inventario equivocado. Las reglas con palabras inventadas a menudo solo existían en las frases originales. Faltaba una representación para aplicar las correspondencias en otra cláusula.

El cuarto corte separó esas relaciones en el grafo y añadió una memoria de trabajo que reconstruye tablas, implicaciones con premisas firmadas y secuencias de estados. Las nuevas etiquetas proceden del diálogo. El [ensayo de desconexión](Pruebas72/regresion/aportes.json) repitió el examen sobre copias temporales y midió el efecto de omitir la lectura local.

| Tercer examen abierto | Inicial | Cuarto sin lector local | Cuarto completo | Quinto completo |
|---|---:|---:|---:|---:|
| Cotidianas | 12/36 | 30/36 | 34/36 | 34/36 |
| Inventadas | 2/36 | 2/36 | 13/36 | 13/36 |
| Total | 14/72 | 32/72 | 47/72 | 47/72 |
| Pares correctos | 7/36 | 16/36 | 23/36 | 23/36 |

Al conservar los 14 aciertos iniciales y ganar otros 33, el total llegó al **65,28 %**. Persisten 25 fallos. Entre ellos hay reglas de mayoría, interpretación de sufijos, excepciones y condiciones que cambian qué operación debe aplicarse. Un caso del laboratorio muestra por qué importa la ruta completa. El lector aislado consigue encadenar dos relaciones de metales y reflejos, pero el chat pregunta qué reflejo usar al encontrar dos candidatos en el grafo.

### Qué cambió al transferir una regla

Si el ajuste no identifica la estructura en origen, recalibrar el resultado en destino ayuda poco. Además, la representación anterior tenía dificultades para reconocer la misma regla cuando cambiaba el cero o el sentido del eje de entrada. Se probó separadamente la aportación de cada mecanismo.

| Alternativa en copias del cuarto corte | Ordinarias | Inventadas | Total |
|---|---:|---:|---:|
| Ambos mecanismos desactivados | 170/192 | 0/192 | 170/384 |
| Solo cambio de coordenadas | 182/192 | 0/192 | 182/384 |
| Solo expresiones compuestas | 182/192 | 93/192 | 275/384 |
| Ambos activos | 182/192 | 171/192 | 353/384 |

En el quinto corte, sobre esos mismos problemas, el resultado fue idéntico. En las familias inventadas el nuevo motor llegó al **89,06 %**, frente a 8/192 con solo el destino y 8/192 con un origen ajeno. En conjunto hubo 353 valores correctos, 31 abstenciones y 38/48 grupos completos. Cuatro aciertos iniciales en escalones o residuos pasaron a abstención. También se abstuvo en los seis errores anteriores. Los índices exactos están en [aportes](Pruebas72/regresion/aportes.json). Las observaciones extremas usadas como controles internos participan en la selección del modelo. Solo las consultas externas permiten medir la extrapolación.

[Repetición del tercer examen](Pruebas72/regresion/corte3.json) · [Cómo repetir la desconexión](Laboratorio72/aportes.mjs) · [Informe del punto de partida](https://github.com/guadalupejuan001-code/BBY-Q/blob/b642d82ad74fa71f5bd1c6d13c8a28040a55d4f4/FRANKY-72/RESULTADOS.md)

## Qué reveló el cuarto corte

La mejora en problemas conocidos dejó de ser representativa al cambiar de examinadores. Después del sello `3a706ca` tres agentes diseñaron nuevos problemas sin leer la implementación. El primer panel exigía una respuesta ajustada a variantes literales. Aceptaba pocas explicaciones adicionales. El revisor encontró tres posibles falsos negativos en la versión inicial y uno en la intermedia. Se mantuvo el criterio registrado.

| Cuarto examen | Inicial `b642d82` | Intermedia `89eba02` | Final como regresión |
|---|---:|---:|---:|
| Chat completo | 0/72 | 4/72 | 39/72 |
| Pares de chat | 0/36 | 1/36 | 18/36 |
| Contexto | 6/54 | 6/54 | 38/54 |
| Tríos válidos | 0/18 | 0/18 | 9/18 |
| Transferencia general | 372/672 | 565/672 | 565/672 |
| Transferencia inventada | 172/384 | 330/384 | 330/384 |

La transferencia en las ocho familias inventadas llegó al **85,94 %**. El suelo experimental con el destino solo o con una fuente distractora fue 16/384 en ambos casos. En la prueba entera, con 36 observaciones de origen y ocho de destino, el motor intermedio completó 44/56 grupos, se abstuvo 107 veces y no propuso valores erróneos. Al cambiar ambos ejes pasó de 45 a 142 aciertos sobre 168. En cambio, solo dos de ocho preguntas distinguieron las hipótesis rivales, igual a la expectativa de una elección uniforme. Ninguna predicción superó el umbral de confianza alta. El ajuste numérico quedó sin cambios en el quinto corte.

El resultado de chat motivó una segunda ronda. La diferencia entre comprender una lista y deducir de ella una elección, por ejemplo, exige saber si se agotaron todas las posibilidades. El quinto motor reconstruye conjuntos finitos y comprueba las restricciones antes de dar un elemento. También usa participantes y acciones para distinguir titular, origen y último receptor, intenta recuperar una relación en una pregunta elíptica y calcula el estado que resulta de una serie de cambios en orden. La evidencia se puede inspeccionar con `/evidencia72`.

Después de trabajar con esos datos, el chat ganó 35 respuestas y el panel de contexto ganó 32, sin perder aciertos en esos dos paneles. El chat llegó a 30/36 en las cotidianas y 9/36 en las inventadas. En contexto resolvió 28/36 consultas contestables y 10/18 indeterminadas. Son mejoras de desarrollo. Solo el quinto examen permaneció cerrado hasta la última congelación.

[Entradas y criterios del cuarto corte](Pruebas72/corte4/README.md) · [Cambios de respuesta](Pruebas72/regresion/cambios-4-a-5.json) · [Chat repetido](Pruebas72/regresion/corte4-chat.json) · [Contexto repetido](Pruebas72/regresion/corte4-contexto.json) · [Totales](Pruebas72/regresion/corte4.json)

## Alcance del aprendizaje

- **Lenguaje.** Los analizadores del [grafo](Laboratorio72/COTIDIANO.md) y el [lector local](Laboratorio72/RELATO.md) comparten el chat y la salida de evidencia. La ventana de trabajo conserva hasta doce intervenciones declarativas y veinticuatro frases. Las preguntas no añaden hechos por sí mismas. Las reglas locales reconstruidas desde esas frases se pierden al salir. Solo las relaciones registradas en el grafo se pueden guardar como historia.
- **Inferencia numérica.** El [generador de expresiones](Laboratorio72/CURVAS.md) combina tendencias, potencias, distancias, divisiones enteras, residuos y productos. El [cambio de coordenadas](Laboratorio72/TRASLADO.md) prueba entradas de la forma `(k·x + h)/q` y salidas afines. Si dos explicaciones de igual coste divergen en la consulta, puede pedir otra medición. La gramática, los desplazamientos, la escala y los recursos de búsqueda son finitos. La confianza en los cambios de entrada tiene un máximo de 0,35 y es heurística.
- **Persistencia.** La [prueba de cinco procesos](Pruebas72/validacion/procesos.json) creó un perfil de la 71, lo migró, reanudó una investigación, corrigió una contradicción y reabrió el perfil. Conservó los 85 campos anteriores y la copia original. Un programa de dos operaciones elegido con tres ejemplos y dos controles produjo 7.225 para la entrada 9 en otro proceso. Las cuatro [composiciones de especialidades](Pruebas72/validacion/cruces.json) incluyen sus pasos y el cambio de una premisa.
- **Autonomía.** En [64 sondas locales](Pruebas72/validacion/sondas.json) se repitieron las mismas 1.472 consultas reservadas después de seis, doce y dieciocho mediciones. Hubo 914, 1.129 y 1.102 aciertos, con 2, 21 y 2 errores emitidos. Los demás fueron abstenciones. El rendimiento puede bajar con más observaciones. En la [prueba de selección de estrategias](Pruebas72/validacion/metaprueba.json) la política aprendida empató con la de partida. Estos experimentos no demuestran una mejora general de la capacidad de aprender.

La ejecución usa Node local. Se conservan el planificador, el perfil, la agenda de investigación y las órdenes anteriores. El razonamiento lingüístico todavía depende de vocabulario funcional, reglas gramaticales y expresiones regulares. El género de un nombre, las referencias implícitas y la prioridad entre módulos pueden producir asociaciones erróneas. [Participantes](Laboratorio72/PARTICIPANTES.md), [magnitudes](Laboratorio72/MAGNITUDES.md) y [conjuntos](Laboratorio72/CONJUNTOS.md) documentan sus límites.

## Compatibilidad e inventario

| Control abierto | FRANKY 71 | Inicio de esta sesión | Quinto corte |
|---|---:|---:|---:|
| Conversaciones publicadas de la 71 | 19/30 | 28/30 | 30/30 |
| Subconjunto de lenguaje libre | 4/15 | 13/15 | 15/15 |
| Grupos de tres completos | 5/10 | 9/10 | 10/10 |
| Segunda batería de chat de la 71 | 22/27 | 23/27 | 23/27 |
| Primer examen de la 72, ahora abierto | — | 53/72 | 53/72 |
| Segundo examen de la 72, ahora abierto | — | 16/64 | 26/64 |

La revisión intermedia obtuvo 56/72 en el primer examen. Al integrar el lector de participantes, tres respuestas sobre datos ausentes dejaron de superar el criterio. En `05D` preguntó por el objeto en lugar de reconocer que faltaba su ubicación. En `07D` y `09D` atribuyó una preferencia y una propiedad sin suficiente fundamento. Estos casos figuran en el [registro de regresiones](Pruebas72/regresion/cambios-4-a-5.json). Los totales ocultan cambios de comportamiento.

Los módulos históricos volvieron a dar los resultados originales en [120.000 patrones y 40.000 composiciones](Pruebas72/base71/masiva.json). En la prueba de anomalía, los 1.380 resultados favorables de la 71 eran abstenciones. La 72 devuelve los 1.380 valores ya vistos y sigue fallando en las otras 8.620 consultas. El salto oculto sigue en 0/10.000 sin información adicional. La 72 solicita otra medición en los 10.000 casos. Tras ampliar los datos, el ensayo llega a 10.000/10.000 sobre solo 133 configuraciones distintas. El [contraste](Pruebas72/validacion/contraste.json) separa ambas condiciones. El [panel retirado de lógica](Pruebas72/regresion/corte3.json) conserva 624/624 consultas de grafos ya estructurados. No se ha medido de nuevo la detección general de contradicciones en conversación libre.

Se volvió a ejecutar el inventario y las nueve salidas de auditoría coincidieron byte por byte. Hay **1.065 identificadores ejecutables**, 1.050 registros tras resolver alias y 1.045 descriptores distintos. En 1.027 se observaron dos resultados diferentes fuera del ejemplo. En 981 se midió un efecto al combinar capacidades. El uso rutinario de `/usa` no mostró aprendizaje persistente en ninguno. De 109 retos numéricos con enseñanza explícita, 101 pasaron las dos consultas reservadas en otro proceso y 15 aislaron un único candidato con salidas distintas. No se puede extrapolar el aprendizaje de esos 109 al resto.

[Inventario CSV](Pruebas72/auditoria/habilidades.csv) · [Cómo se verificó](Pruebas72/auditoria/habilidades.md) · [Auditoría de la base](Pruebas72/auditoria/estatico.json) · [Diálogos](Pruebas72/regresion/dialogos.json) · [Segunda batería](Pruebas72/regresion/ciegas.json) · [Primer corte](Pruebas72/regresion/corte1.json) · [Segundo corte](Pruebas72/regresion/corte2.json)

## Dos millones de comprobaciones adicionales

| Lote y semilla | Aciertos de 1.000.000 | Fallos | Errores con confianza ≥ 0,8 | Repeticiones excluidas | Fallos numéricos resueltos con más datos |
|---|---:|---:|---:|---:|---:|
| [Quinto · 31078769](Pruebas72/desarrollo/quinto/resumen.json) | 999.171 | 829 | 4 | 18 | 823/825 |
| [Sexto · 74051693](Pruebas72/desarrollo/sexto/resumen.json) | 999.117 | 883 | 0 | 20 | 880/881 |

Cada campaña recorre trece familias de desarrollo. No se registraron excepciones. Las entradas exactas duplicadas se descartan dentro de cada familia, pero muchas variantes comparten la misma plantilla. El generador conversacional de estos lotes mide sobre todo movimientos de objetos y distractores. Por eso su tasa de éxito no estima el rendimiento del chat libre. Tampoco es una comparación controlada entre versiones, ya que cambió la semilla.

Los cuatro errores con confianza alta del quinto millón ocurrieron cuando el generador utilizó la palabra «como» como nombre. El analizador tomó la frase por una pregunta y dio por vigente la ubicación anterior. Se añadió un control para traslados con un posible interrogativo átono en posición de sujeto. En el [reensayo](Pruebas72/regresion/revision-quinto.json), las cuatro predicciones equivocadas pasaron a abstenciones. Siguen sin aportar la ubicación correcta.

En el sexto millón hubo 796 abstenciones y 87 errores con valor. El revisor volvió a generar cada fallo numérico y solicitó hasta cuatro lecturas adicionales evitando la coordenada objetivo. Tras 3.524 mediciones se resolvieron 526 de 526 fallos matemáticos y 354 de 355 de generalización. Quedaron dos abstenciones conversacionales y un fallo de generalización. Los aciertos posteriores se mantienen separados de la nota inicial. Este proceso usa oráculos del simulador y no escribe el perfil personal.

[Análisis del quinto lote](Pruebas72/desarrollo/revision-quinto.json) · [Análisis del sexto](Pruebas72/desarrollo/revision-sexto.json) · [Instrucciones y recuperación](Laboratorio72/LEEME.md)

## Verificación y continuación

- Pasaron [138 pruebas del laboratorio](Pruebas72/validacion/laboratorio.log) y [71 de base y observación](Pruebas72/validacion/observa.log). En la [batería histórica](Pruebas72/regresion/node.log) pasaron 2.048 de 2.050. Un control exige el archivo heredado ausente `Pruebas67/regreso.json`. El otro se omitió porque Chromium aislado no arrancó. No se fabricaron datos de sustitución.
- El paquete incluye la reconstrucción del código inicial y de los cuatro motores retirados. El [guion de reproducción](Laboratorio72/reserva5.mjs) verifica las huellas, crea perfiles temporales, elimina las salidas de las copias y repite ambos motores sobre las tres reservas. La [repetición](Pruebas72/validacion/reserva5.log) reprodujo los resultados sellados. Las pruebas se hicieron en Linux. La opción Termux se comprueba sobre Linux y queda pendiente la verificación en un teléfono Android.
- El siguiente desarrollo debería distinguir entre dato aportado, preferencia y procedencia, y pedir la variable concreta ausente. Para transferencia, conviene estudiar las siete estructuras sin un solo acierto y separar si falla la inducción de origen, la transformación o la elección entre hipótesis. Hay que medir por separado las dos ramas después de cada pregunta y conservar controles negativos.
- Toda reserva que se use para corregir el motor debe pasar a desarrollo. Antes de medir la siguiente revisión hay que registrar un sello nuevo y encargar problemas y oráculos nuevos, sin dar al evaluador el código ni a FRANKY la operación. No quedaron tareas diferidas en marcha.

[Guía de uso y respaldo](README.md) · [Repetir el quinto corte](Pruebas72/inedita/README.md) · [Campañas reproducibles](Laboratorio72/LEEME.md)
