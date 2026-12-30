# FRANKY 73 · Seguir el hilo de una conversación

La mejora más clara apareció al escuchar. La evaluación final reunió 30 conversaciones nuevas de cinco mensajes. Los agentes aceptaron **42 de 150 respuestas** del corte `3377533` frente a **31 de 150** de la base `3fcab99`. Esto equivale a un 28,0 % frente a un 20,7 %. Prefirieron la revisión en 15 diálogos, la base en 4 y empataron 11.

**La continuidad sigue siendo el problema principal.** En el lote de contexto cada versión consiguió 12 respuestas de 50. En toda la muestra la revisión apenas llegó a 3 quintas respuestas aceptadas de 30. Ninguna de las versiones sostuvo cinco respuestas seguidas aceptables. Estos resultados están lejos del objetivo de conversación fluida.

[Guía del chat](README.md) · [Juicios y conversaciones](Pruebas73/platicar/final/) · [Cómo reproducirlo](Laboratorio73/platicar/LEEME.md) · [Informe anterior](CHARLA.md)

## Dos aciertos y una pérdida

En el [diálogo 5 de escucha](Pruebas73/platicar/final/escucha/pares.json), la persona compartió dos sentimientos sobre la misma noticia.

> **Persona** · Me puse bien contenta por ella y de pasadita me dio envidia.
>
> **Base** · Se nota cuánto te alegra que le vaya bien. ¿Y tú cómo llevas el cambio?
>
> **Revisión** · Puedes alegrarte por alguien y desear algo así para ti también.

En el diálogo 7, la persona se reservó una parte de lo ocurrido. La versión anterior preguntó «¿Cómo te quedó?». La revisión contestó «Claro. Eso te lo puedes quedar para ti. Podemos hablar de otra cosa cuando quieras».

En el [diálogo 1 de contexto](Pruebas73/platicar/final/contexto/pares.json) la revisión empeoró. La persona contó «Mi papá se jubiló el viernes y el lunes a las seis ya estaba otra vez afuera de la fábrica. Sentí bien feo cuando me contó». La base preguntó qué le había dicho a su papá. La nueva versión respondió «Se nota que tienes bien presente ese recuerdo. ¿Qué te lo trajo a la cabeza hoy?». La interpretación de un recuerdo distante desplazó lo que la persona estaba contando de esa misma semana.

## Comparación a ciegas

| Lote final | Base | Revisión | Prefieren la revisión | Prefieren la base | Empates |
|---|---:|---:|---:|---:|---:|
| Plática libre | 10/50 | 14/50 | 5 | 2 | 3 |
| Escucha | 9/50 | 16/50 | 7 | 0 | 3 |
| Contexto | 12/50 | 12/50 | 3 | 2 | 5 |
| Total | 31/150 | 42/150 | 15 | 4 | 11 |

Se aceptaron 26 respuestas en ambas versiones, 16 solo en la revisión y 5 solo en la base. Ambas fallaron en 103. El saldo en contexto es cero porque hubo tres ganancias y tres pérdidas. La preferencia global procede de un juicio sobre el diálogo entero y puede depender de un momento especialmente bueno o malo.

| Posición de la respuesta | Primera | Segunda | Tercera | Cuarta | Quinta |
|---|---:|---:|---:|---:|---:|
| Base, de 30 | 15 | 4 | 3 | 7 | 2 |
| Revisión, de 30 | 18 | 7 | 5 | 9 | 3 |

La quinta intervención no tenía por qué ser una despedida. Es una medida de continuidad. Los cinco turnos de cada conversación se influyen entre sí.

### Cómo se separaron los exámenes

- La [primera ronda](Pruebas73/platicar/examen/resumen.json) se creó tras congelar `a7e4dd0`. La referencia consiguió 23/150 y el primer corte 32/150. Hubo 16 preferencias por la actualización, 4 por la base y 10 empates. Tras leer los resultados se usó como desarrollo. Dos mensajes del lote de escucha recibieron ajustes de redacción del autor después de sellar la copia que iba a ejecutarse. Se recuperó el texto con la huella original y se juzgaron exactamente los pares ejecutados. Se conserva la [revisión que quedó fuera](Pruebas73/platicar/examen/escucha/revision-no-ejecutada.json).
- La [evaluación final](Pruebas73/platicar/final/resumen.json) se redactó después del [segundo corte](Pruebas73/platicar/sello.sha256) por otros tres agentes. Los [150 mensajes normalizados](Pruebas73/platicar/separacion.json) son distintos. No coinciden literalmente con los 120 diálogos anteriores ni con los ejemplos cotejados de intención, cierre y desarrollo. La comparación no descarta semejanzas de temas o estructuras. Tampoco abarca todo el corpus de enlaces de la entrega anterior.
- La referencia siguió siendo la misma en los dos exámenes de esta campaña. El 35,3 % publicado en la entrega previa se obtuvo con otros mensajes y jueces. Para medir el cambio se ejecutó también esa versión sobre los nuevos mensajes. Comparar los porcentajes de distintas baterías sin repetir la base llevaría a una conclusión equivocada.
- Los jueces fueron agentes de IA, cada uno autor y evaluador de un lote. El orden se sorteó por diálogo con una clave oculta y se fijó la rúbrica antes de mostrar las respuestas. La separación fue por instrucciones en una máquina compartida. Un agente distinto podría valorar de otra manera una réplica. No hubo pruebas con usuarios humanos.

### Segunda lectura del examen final

Para saber si el criterio se aplicaba de forma consistente, otros tres agentes recibieron la misma rúbrica y los mismos pares, sin ver el juicio del autor. Repitieron las 300 calificaciones binarias y coincidieron en la preferencia global en 29 de 30 casos. En el diálogo 7 de contexto el primer juicio fue un empate y el segundo favoreció a la base. El [registro de acuerdo](Pruebas73/platicar/final/acuerdo.json) muestra los dos recuentos.

Es una comprobación adicional sobre las mismas respuestas. Todos los agentes utilizan el mismo modelo y pueden compartir sesgos. Los juicios no son una muestra de opiniones humanas independientes. Las cifras principales corresponden al primer juicio y no se suman las dos lecturas.

## Pláticas que cambiaron según la respuesta

Tres agentes adicionales abrieron dos conversaciones cada uno. Repitieron cada apertura en las dos versiones y eligieron qué decir después de leer cada respuesta. Se obtuvieron 12 chats completos con 60 respuestas en total. Cada interlocutor calificó sus dos situaciones sin conocer la asignación. La prueba se hizo por consola y se reprodujeron los 60 turnos con éxito.

| Medida | Base | Revisión |
|---|---:|---:|
| Respuestas aceptadas | 5/30 | 5/30 |
| Chats con los cinco turnos aceptados | 0/6 | 0/6 |
| Preferencia global | 1/6 | 3/6 |

Hubo dos empates. Es una muestra exploratoria y los mensajes posteriores a la apertura son diferentes. En esta prueba no hay una mejora demostrada en la proporción de respuestas aceptadas. Sumarlas a las del examen de guiones fijos ocultaría el resultado.

En la [primera situación del interlocutor uno](Pruebas73/platicar/vivo/uno/sesion.json), la persona le dijo «te quiero» al conductor del camión por accidente. FRANKY tomó la cita por una intención. Más tarde, cuando preguntó con qué cara volvería a subir al camión, FRANKY preguntó qué era lo que más le ilusionaba. La [sesión del interlocutor dos](Pruebas73/platicar/vivo/dos/sesion.json) muestra otro límite. Al pedir ayuda para decirle a su hija que la extrañaba, la persona recibió una propuesta de poner a prueba una idea. La respuesta pertenecía a una ruta de trabajo que no correspondía a la plática.

[Ver todas las sesiones](Pruebas73/platicar/vivo/) · [Ver el recuento](Pruebas73/platicar/vivo/resumen.json)

## Qué cambió en FRANKY

El programa usa los modelos y las memorias locales de FRANKY. La campaña no descargó modelos de lenguaje ni agregó una API de generación. Los agentes externos se usaron para desarrollar y evaluar el software. Se conservan las rutas previas, los modelos de actos y antecedentes y el acceso a `/charla clasico`.

### Dos ajustes aprendidos

- El [clasificador de despedidas](codigo37/app/despedir73.mjs) aprendió 47 coeficientes con 477 intervenciones originales y 507 variantes de contraste. La [validación interna](Laboratorio73/platicar/cierre/resultado.json) del mismo autor incluye 105 intervenciones. Detectó 41 despedidas y 60 continuaciones, perdió tres despedidas y cerró antes de tiempo en un caso. La puntuación no está calibrada como probabilidad de una buena respuesta.
- El [selector de intervenciones](codigo37/app/continuidadVoz73.mjs) aprende de los juicios ya publicados en la campaña anterior. El primer ajuste usó 600 respuestas. En las otras 300 hubo 62 pares con una sola respuesta aceptada. [Eligió la aceptada en 41 de esos pares](Laboratorio73/platicar/seleccion/desarrollo.json). La puntuación de Brier fue 0,216 frente a 0,229 de la predicción constante de referencia. El ajuste final usó las 900 respuestas calificadas. Solo conserva coeficientes. El selector aporta una señal sobre repetición, forma y relación con los turnos anteriores. Se combina con el análisis de la anécdota cuando hay varias alternativas.

### Qué sigue dependiendo de lo programado

El [coordinador](codigo37/app/conversar73.mjs) decide qué voz puede contestar. La [lectura del tono](codigo37/app/afectoDiscurso73.mjs) separa emociones mencionadas, negadas o atribuidas a otra persona. El [seguimiento de la escena](codigo37/app/compartir73.mjs) recupera apodos y objetos en el historial reciente. Las asociaciones nuevas de este módulo se limpian al abrir otro hilo. El aprendizaje persistente de significados sigue siendo explícito.

La [transposición de acciones](codigo37/app/vivencia73.mjs) usa el conjugador de FRANKY. Por ejemplo, para «Hoy llevé mi trompeta al parque» puede recuperar «llevaste tu trompeta al parque». Descarta varios casos de sujeto ambiguo. En [opiniones](codigo37/app/opinar73.mjs) se distingue la preferencia de FRANKY de la de la persona. El [juego verbal](codigo37/app/imaginarCharla73.mjs) puede proponer un nombre combinando elementos de la escena.

El análisis todavía usa expresiones regulares, vocabularios y reglas de prioridad. La redacción combina elementos de la charla con frases y razones escritas de antemano. Los modelos ajustados ayudan a tomar decisiones. No se reentrenan en cada mensaje y no garantizan una respuesta original o acertada.

## Pruebas de desarrollo y conservación

El banco de desarrollo usa 11.000 parejas sintéticas, 22.000 diálogos y 69.000 entradas, incluidas 6.000 de control. Al sustituir nombres, lugares y verbos inventados por etiquetas se distinguen 9.900 secuencias. Se repitió el mismo conjunto en los dos cortes.

| Corte | Cumple los criterios | Fallos | Derivado a otro módulo | Sin dictamen |
|---|---:|---:|---:|---:|
| [Primer corte](Pruebas73/platicar/primera/practica/desarrollo.json) | 21.363 | 200 | 232 | 205 |
| [Corte final](Pruebas73/platicar/practica/desarrollo.json) | 21.563 | 0 | 232 | 205 |

El fallo en las metas tenía dos causas. Al adelantarse la respuesta emocional, el objetivo podía quedar sin registrar. Una vez corregido ese orden, pasó una muestra corta. En el conjunto completo quedaron 200 diálogos en los que una transición como «por cierto» anulaba el objetivo nuevo. Se separó el cambio de tema de la extracción de la meta. Al repetir los 2.000 diálogos de esa categoría se recuperaron los datos esperados en todos. El ensayo comprueba propiedades concretas del coordinador. Una frase torpe con el dato correcto puede cumplirlas.

- Se repitieron [12 guiones de desarrollo](Pruebas73/platicar/desarrollo-chat.json) de la consola completa con 54 intervenciones. La [prueba de memoria](Pruebas73/platicar/procesos.json) usó 27 procesos y un perfil temporal de 87 campos heredados.
- Pasaron [2.656 de 2.657 comprobaciones de software](Pruebas73/platicar/compatibilidad.json) del último corte. La prueba histórica de la edición 68 requiere `Pruebas67/regreso.json` y otros archivos ausentes en la versión de partida. No se alteró esa prueba. El [inventario anterior](Pruebas73/entrenamiento/habilidades.csv) se conserva sin volver a certificar las habilidades.
- Se comprobaron los 868 archivos del código congelado y se reprodujeron las 600 respuestas fijas de ambos cortes y sus referencias. Los juicios siguen siendo los de los evaluadores. La prueba del instalador se realiza en Linux. Queda pendiente la instalación en un teléfono Android físico.

## Siguiente campaña

La prioridad es separar la voz de la persona de lo que cita, detectar qué acaba de corregir y revisar si la respuesta candidata corresponde a su última petición. Para localizar el primer desvío conviene leer ambas ramas del [ensayo en vivo](Pruebas73/platicar/vivo/) y marcar cuándo se mantiene una interpretación que la persona ya descartó. Después de las correcciones harán falta otros interlocutores y aperturas nuevas. La [guía de reproducción](Laboratorio73/platicar/LEEME.md) conserva los comandos y límites de los ensayos.
