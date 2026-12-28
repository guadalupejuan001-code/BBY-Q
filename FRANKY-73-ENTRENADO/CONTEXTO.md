# FRANKY IA 73 · Contexto, razonamiento e incertidumbre

Se trabajó en `FRANKY-73-ENTRENADO` sobre [b05da5c](https://github.com/guadalupejuan001-code/BBY-Q/commit/b05da5cd0301c6a63c12c0de39bb282899d95587), rama `franky/entrega-claude`. El [primer corte](https://github.com/guadalupejuan001-code/BBY-Q/commit/2d82ec3b51dd11ad53d36891084be4316ec0244e) y el [motor final](https://github.com/guadalupejuan001-code/BBY-Q/commit/40562c1124ddf9feae70a06b79f56ea08967bc16) se congelaron antes de generar sus respectivas evaluaciones. El [informe anterior](PROFUNDIZACION.md) documenta la versión de partida.

## Resultado experimental

**FRANKY mejora en el seguimiento de algunas conversaciones y tras recibir aclaraciones. Sigue fallando al encadenar reglas desconocidas y al reconocer información contradictoria.** Los resultados de las pruebas nuevas quedan lejos de los objetivos del proyecto.

Seis agentes independientes, tres por corte, escribieron y sellaron los instrumentos antes de probar el chat. La segunda ronda compara directamente `b05da5c` y `40562c1` en 56 tríos. Cada trío contiene dos historias resolubles cuya respuesta cambia y un control incompleto o conflictivo. Se examinaron 168 historias y 18 respuestas de seguimiento por motor. No se usaron otras IA para responder en nombre de FRANKY.

| Segunda ronda, casos nuevos | Base | Final |
|---|---:|---:|
| [Lenguaje libre, total](Pruebas73/examen5/libre/comparacion.json) | 19/60 | **21/60** |
| Lenguaje libre con respuesta determinada | 9/40 | 11/40 |
| Lenguaje libre, tríos completos | 1/20 | 2/20 |
| [Mundos inventados, total](Pruebas73/examen5/cadenas/comparacion.json) | 13/54 | **13/54** |
| Mundos con respuesta determinada | 4/36 | 4/36 |
| Mundos, tríos completos | 0/18 | 0/18 |
| [Recuperación tras aclarar](Pruebas73/examen5/duda/comparacion.json) | 8/18 | **11/18** |
| Conflictos explícitos en el panel de incertidumbre | 1/6 | **0/6** |

Las muestras se diseñaron a mano. Las variantes de un trío comparten estructura y los evaluadores utilizan criterios distintos. No hay base para sumar porcentajes, estimar un nivel universal de inteligencia ni atribuir significación estadística a dos aciertos de diferencia.

## Qué entiende al conversar

En lenguaje libre hubo 18 aciertos compartidos, tres exclusivos de la revisión y uno exclusivo de la base. Las dos versiones resolvieron las dos variantes con respuesta de 3 de 20 familias. El caso del bolso explica uno de los avances.

> He dejado el bolso en el recibidor y el abrigo en la cocina. Luego me llevé el bolso a otra habitación. ¿Dónde ha quedado el bolso?
>
> Falta información. ¿Dónde quedó «bolso» tras el último cambio?

La misma inferencia falla en otro contexto. Tras cambiar una excursión prevista a León por «otra ciudad», FRANKY respondió «León». En otro relato acertó qué bebió Sara entre dos elecciones distintas. El corrector aceptó «del sofá» para una pregunta cuya respuesta precisa era «detrás del sofá». La [auditoría de lenguaje libre](Pruebas73/examen5/libre/README.md) conserva las notas originales y detalla las dudas.

| Lenguaje libre | Base | Final |
|---|---:|---:|
| Controles aceptados | 10/20 | 10/20 |
| Abstenciones sin pregunta específica aceptada | 9/20 | 8/20 |
| Preguntas consideradas útiles | 1/20 | 2/20 |

La revisión usa concordancia de género y número, elecciones anteriores y participantes de una acción. Las terminaciones irregulares, los cambios de sujeto tácitos y las referencias a situaciones implícitas todavía provocan confusiones. El seguimiento temporal admite una aclaración simple cada vez, con una ventana de 24 cláusulas y hasta 12 turnos declarativos. `/nuevo` limpia ese estado. `/evidencia72` conserva las declaraciones utilizadas cuando interviene esta capa.

## Razonamiento de varios pasos

El motor compone relaciones nominales de dentro hacia fuera, recorre contenedores, considera órdenes parciales y aplica transiciones repetidas. Un recorrido circular no demuestra por sí mismo un destino. El cálculo de posiciones examina extensiones compatibles del orden con hasta diez participantes. Las reglas se aplican dentro del relato. No se promueven automáticamente a verdades persistentes.

| [Mundos inventados](Pruebas73/examen5/cadenas/README.md) | Base | Final |
|---|---:|---:|
| Dos pasos, incluyendo controles | 4/18 | 4/18 |
| Tres pasos, incluyendo controles | 4/18 | 4/18 |
| Cuatro pasos, incluyendo controles | 5/18 | 5/18 |
| Premisas insuficientes reconocidas | 7/12 | 6/12 |
| Conflictos reconocidos | 2/6 | 3/6 |
| Pares resolubles completos | 0/18 | 0/18 |

Hay una ganancia en un conflicto de relojes y una pérdida en un control sobre esporas. Ninguna versión formuló una pregunta específica aceptada en este panel. En las tres variantes de esporas la revisión respondió «comida», confundiendo una categoría con la respuesta. Falta comprobar que la conclusión satisface todos los argumentos de la pregunta y que cambia al cambiar las premisas.

## Incertidumbre y confianza

| [Panel de incertidumbre](Pruebas73/examen5/duda/README.md) | Base | Final |
|---|---:|---:|
| Con respuesta suficiente | 16/36 | 14/36 |
| Pares correctos | 8/18 | 7/18 |
| Abstenciones ante información insuficiente | 12/18 | 12/18 |
| Aclaraciones aceptadas | 4/18 | 5/18 |
| Soluciones tras recibir el dato | 8/18 | 11/18 |
| Tríos completos | 5/18 | 5/18 |

El corrector penalizó algunos prefijos válidos. La recuperación del caso 18 pasó de «Con el cambio, junio» a «junio». La lectura humana encontró dos mejoras sustantivas en la recuperación, además de ese cambio de forma. También detectó pérdidas en preguntas con fuentes concordantes. En el caso 14 el motor pregunta por un día aunque el cartel y la circular coincidan. Una abstención tampoco prueba que se haya detectado una contradicción.

El [diagnóstico posterior de confianza](Pruebas73/contexto/confianza.json) reproduce cada consulta en el motor interno y sólo incluye resultados con confianza numérica cuyo texto coincide exactamente con la salida del chat tras quitar espacios exteriores. De las 186 consultas por versión se pudieron cotejar 160 de la base y 166 de la revisión.

| Afirmaciones con confianza de al menos 0,80 que el juez rechazó | Base | Final |
|---|---:|---:|
| Lenguaje libre | 4/7 | 5/11 |
| Cadenas | 0 afirmaciones altas | 3/3 |
| Incertidumbre y seguimientos | 1/18 | 3/21 |
| Total en el subconjunto medible | 5/25 | **11/35** |

La confianza declarada es una heurística y está mal calibrada. El subconjunto cambia de tamaño entre motores y puede incluir errores del corrector. Son prioritarios el veto a respuestas genéricas como «persona», la vigencia de los datos y el acuerdo entre fuentes. El siguiente entrenamiento debe medir el coste de afirmar sin pruebas frente al de pedir una aclaración innecesaria.

## Entrenamiento, desarrollo y primera ronda

Se ajustó una [regresión logística de 17 coeficientes](codigo37/app/datos/focoAbierto73.json) para vincular atributos y referentes abiertos con observaciones del hilo. Usa rasgos de correspondencia entre argumentos. El umbral de 0,95 se eligió en desarrollo penalizando el triple una asociación falsa. Es un umbral de selección interno. Las nuevas reglas lingüísticas, el arbitraje y los algoritmos de orden y transición se programaron explícitamente.

| [Selección de atributos](Pruebas73/contexto/arbitraje/ajuste.json) | Pares | Patrones de rasgos | Errores |
|---|---:|---:|---:|
| Ajuste | 17.712 | 25 | 0 |
| Desarrollo | 5.076 | 32 | 108 |
| Validación | 10.176 | 32 | 192 |

Una comprobación distinta sobre [16 familias generadas](Laboratorio73/contexto/barrido.mjs) dio 204/480 en la base y 450/480 en la [primera ejecución de desarrollo](Pruebas73/contexto/arbitraje/diagnostico-previo.json). Tras corregir las comparaciones parciales, el motor logró 480/480. En [validación](Pruebas73/contexto/arbitraje/validacion/resumen.json) la base obtuvo 244/576, la revisión 576/576 y la revisión sin el selector y la elipsis asociada 432/576. Se comparte la gramática entre particiones y cambian vocabulario y semilla. Estas mediciones sólo verifican estructuras controladas.

| Primer examen independiente, ya retirado | Base | Primer corte |
|---|---:|---:|
| [Lenguaje libre](Pruebas73/examen4/libre/README.md) | 27/66 | 29/66 |
| [Cadenas resolubles, corrector original](Pruebas73/examen4/cadenas/README.md) | 2/42 | 2/42 |
| [Cadenas resolubles, revisión humana](Pruebas73/examen4/cadenas/auditoria.json) | 9/42 | 8/42 |
| [Incertidumbre, resolubles](Pruebas73/examen4/duda/README.md) | 28/44 | 26/44 |
| Recuperación | 10/22 | 10/22 |

En cadenas, el primer corrector normalizó sólo un lado de la comparación y omitió nombres con mayúsculas. Se conservan la prueba original y la auditoría separada de 126 respuestas. Al abrir esa ronda se retiró como examen inédito. El [repaso de lenguaje libre](Pruebas73/contexto/retiradas/libre.json) subió a 42/66 después de trabajar esas estructuras. El segundo examen independiente utilizó otras historias y correctores con autocomprobaciones previas.

## Regresiones, investigación y habilidades

| [Pruebas conocidas del chat](Pruebas73/contexto/repaso/) | Base | Final |
|---|---:|---:|
| Contexto con respuesta | 12/44 | 44/44 |
| Contexto, abstención y aclaración pertinente juntas | 1/22 | 22/22 |
| Transferencia, total | 39/66 | 63/66 |
| Transferencia, respuestas compuestas | 4/22 | 20/22 |
| Lenguaje libre anterior | 60/66 | 60/66 |
| Mundos anteriores | 53/63 | 53/63 |
| Chat, diálogo y revisión | 43/48, 39/72, 49/56 | 43/48, 39/72, 49/56 |

La [campaña de diez millones](Pruebas73/contexto/fuzz/resumen.json) con semilla 872611 dio 9.680.939 aciertos por versión. Se descartaron 20 entradas duplicadas y no hubo excepciones. Se repitieron las mismas entradas con la base, el primer corte y el motor final. Los registros coinciden. La prueba cubre mecanismos internos y no mide conversación inédita. Se guardan los índices de los 319.061 fallos. Hubo 154.462 en metaaprendizaje, 139.412 en investigación, 19.627 en abstracción y 5.560 en invención.

En un [seguimiento de 12.000 problemas numéricos](Pruebas73/contexto/observaciones.json) se dieron dos ejemplos iniciales compatibles con varias reglas. El investigador eligió observaciones sin ver la consulta final. Con una adicional acertó 8.635 y con dos acertó 11.874. Las 126 abstenciones restantes persistieron hasta la cuarta observación. Se reutilizaron cinco tipos de ambigüedad conocidos. El ensayo mide el beneficio de observar más dentro de esa gramática.

Se volvieron a comprobar los [1.065 identificadores históricos](Pruebas73/entrenamiento/habilidades.csv). Los [nueve archivos](Pruebas73/contexto/inventario.sha256) coinciden con la auditoría de referencia. Hay 1.050 registros y 1.045 descriptores de ejecución. [1.065 identificadores](Pruebas73/contexto/habilidades-resumen.json) tienen ejecución con paridad, 1.063 completan los dos controles de chat y [964 participan como dependencia](Pruebas73/contexto/habilidades-planes-resumen.json). De 8.859 planes válidos, 8.859 dieron el resultado exacto. Persisten las [dos incidencias](Pruebas73/contexto/habilidades-incidencias.json) de VII-21 y VII-38. No se demostró aprendizaje individual por uso de cada etiqueta.

## Verificación y continuación

| Control en Linux con Node 24.22.3 | Resultado |
|---|---:|
| Pruebas de las ediciones 72 y 73 | 399/399 |
| Pruebas históricas | 2.049/2.050 |
| Pruebas auxiliares | 71/71 |
| [Persistencia y migración](Pruebas73/contexto/procesos.json) | 14 procesos, 87 campos preservados |

En el primer corte se detectaron tres regresiones de las ediciones 57 y 58. Se restauró la delegación de las preguntas sobre evidencia, la respuesta completa del grafo ante una corrección y la unidad con la operación de un saldo. La prueba histórica restante depende de `Pruebas67/regreso.json`, ausente en la distribución. Se mantuvo visible el fallo.

Se prueban los modos Linux y Termux del instalador en Linux con perfiles desechables. Queda pendiente comprobar un dispositivo Android real. La [guía de uso](README.md) explica la instalación. El [laboratorio](Laboratorio73/contexto/LEEME.md) permite restaurar las versiones sin Git, reproducir los dos exámenes y reanudar el fuzzing. Las huellas de [primer corte](Pruebas73/contexto/corte1/sello.sha256) y [segundo corte](Pruebas73/contexto/sello.sha256) cubren el motor completo. Los paneles ya publicados se pueden utilizar para regresión. La próxima medición inédita requiere otras familias tras un nuevo corte.
