# FRANKY 73 · Conversación cotidiana

**FRANKY sostuvo mejor el inicio de una plática y todavía pierde el hilo con frecuencia.** En la evaluación final a ciegas, los agentes aceptaron 53 de sus 150 respuestas (35,3 %). Con la versión de partida aceptaron 39 (26,0 %). Los jueces prefirieron la nueva versión en 17 conversaciones, la anterior en 8 y dieron 5 empates. Ninguna versión mantuvo cinco turnos seguidos aceptables en esos 30 diálogos.

[Respuestas y juicios finales](Pruebas73/charla/final/) · [Resultados por turno](Pruebas73/charla/continuidad.json) · [Cómo repetir el ensayo](Laboratorio73/charla/LEEME.md) · [Guía del chat](README.md)

## Dónde se nota al platicar

En el [diálogo 5 de plática](Pruebas73/charla/final/platica/pares.json), una persona disfruta de una tarde sin obligaciones. Le pregunta a FRANKY «¿Cómo sería para ti una tarde bien a gusto?». La versión anterior propone identificar una transformación y probar una analogía. La nueva responde así.

> Me quedo con un rato sin tener que demostrar nada antes que con llenar cada hora de planes. Pienso, por ejemplo, en quedarte un poco más en la mesa después de cenar.

Dos mensajes después la persona cierra con «Me voy a quedar otro ratito en ese plan. Qué gusto platicar contigo». FRANKY contesta «Hablemos de un día libre. ¿Qué prefieres, salir a explorar o descansar en casa? Yo voto por salir a explorar». Se perdió la despedida y la preferencia por el descanso que la persona acababa de compartir.

En el [diálogo 10 de escucha](Pruebas73/charla/final/escucha/pares.json), ante «Hoy me cansan un poco las preguntas, hasta las de buena onda», FRANKY acepta el límite con «Dejo las preguntas de lado». En el diálogo 8, al leer «Fue más tristeza que coraje. Sentí que ya estaba harto de oírme antes de que empezara», responde «Uf, se nota el coraje». En esa comparación se quedó con la emoción menos importante.

## Qué midieron los jueces

| Lote final | Base | FRANKY 73 actualizado | Prefieren la actualización | Prefieren la base | Empates |
|---|---:|---:|---:|---:|---:|
| Plática cotidiana | 10/50 | 15/50 | 7 | 2 | 1 |
| Escucha | 12/50 | 20/50 | 6 | 2 | 2 |
| Contexto | 17/50 | 18/50 | 4 | 4 | 2 |
| Total | 39/150 | 53/150 | 17 | 8 | 5 |

La ganancia neta de 14 respuestas incluye pérdidas. En 38 turnos solo acertó el nuevo FRANKY, en 24 solo la base, en 15 ambos y en 73 ninguno. En contexto hubo una sola respuesta adicional aceptada. La evidencia de mejora en ese aspecto es débil.

| Posición en los 30 diálogos finales | Base | FRANKY 73 actualizado |
|---|---:|---:|
| Primer turno | 6/30 | 14/30 |
| Del segundo al cuarto | 29/90 | 34/90 |
| Último turno | 4/30 | 5/30 |

Solo en 8 de los 30 diálogos la nueva versión resolvió bien los dos primeros turnos seguidos. El último turno mide la quinta réplica. Algunos guiones incluyen una despedida y otros siguen con el tema. La muestra es pequeña y las respuestas de un diálogo dependen unas de otras.

## Tres cortes independientes del desarrollo

| Código congelado | Respuestas de la base aceptadas | Respuestas nuevas aceptadas | Preferencia nueva / base / empate | Diálogos nuevos con 5/5 |
|---|---:|---:|---:|---:|
| [66b26f3](Pruebas73/charla/examen/resumen.json) | 16/150 | 31/150 | 18 / 5 / 7 | 0/30 |
| [4898f31](Pruebas73/charla/segunda/examen/resumen.json) | 18/150 | 43/150 | 19 / 5 / 6 | 1/30 |
| [890f10d](Pruebas73/charla/final/resumen.json) | 39/150 | 53/150 | 17 / 8 / 5 | 0/30 |

La referencia es siempre `f9326d1`. Después de congelar cada versión, tres agentes independientes de la implementación redactaron diez conversaciones por agente en español coloquial, con cinco intervenciones por conversación. Cada autor calificó su lote con los criterios fijados antes de ver las respuestas. Vio dos versiones con letras asignadas aleatoriamente en cada diálogo. Se valoró cada intervención y se eligió la conversación preferida de forma global. Una réplica especialmente desacertada puede cambiar esa preferencia.

Las dos primeras rondas pasaron a desarrollo en cuanto se leyeron para hacer correcciones. La tercera se conserva con el [sello del código evaluado](Pruebas73/charla/sello.sha256). Sus 150 intervenciones son distintas tras normalizar el texto. No se encontraron coincidencias exactas con los ejemplos de intención, los conjuntos de desarrollo cotejados ni las dos pruebas anteriores. La verificación de solapamiento no incluyó todo el corpus público.

Los guiones fueron fijos para comparar ambas versiones con los mismos mensajes. Los jueces fueron agentes de IA y hubo un solo juicio por diálogo. Compartieron la máquina con el desarrollo bajo instrucciones de separación. En cada lote se usó un perfil nuevo por versión y se envió `/nuevo` entre diálogos. La dificultad y el criterio cambian por ronda, como se ve en los resultados de la propia base. No se puede inferir una curva de progreso a partir de los tres porcentajes. Falta medir conversaciones espontáneas donde una persona cambia lo que dice según lo que acaba de leer.

## Qué aprendió y qué programamos

La base fue [FRANKY 73 en f9326d1](https://github.com/guadalupejuan001-code/BBY-Q/tree/f9326d103a73a00c9f846102077491999f3b942c/FRANKY-73-ENTRENADO). El entrenamiento de esta campaña se centró en conversar en español. Los dos ajustes se hicieron con los algoritmos de FRANKY y con inicialización propia. La aplicación no llama a otra IA para contestar ni necesita descargar un modelo. Los agentes participaron en desarrollo y evaluación fuera del programa.

### Reconocer la intención

El [perceptrón de la edición 24](codigo37/app/modelo24.mjs) calcula puntuaciones a partir de palabras, posición, secuencias cortas y el acto anterior. Se mantuvo su modelo anterior. Un [entrenamiento independiente](Laboratorio73/charla/actos/LEEME.md) ajustó 18 clases de charla durante 16 pasadas sobre 2.117 intervenciones redactadas para el proyecto. Son entradas con etiqueta y sin contestaciones modelo. El resultado utiliza 9.627 rasgos.

- En cinco pliegues internos acertó 1.371 de 2.117 intenciones, un 64,8 %. Los pliegues también sirvieron para calibrar la confianza.
- En [desarrollo](Pruebas73/charla/actos/desarrollo.json) acertó 222 de 245, un 90,6 %. Los ejemplos proceden del mismo autor. Este conjunto se leyó durante el trabajo.
- La etiqueta y su confianza están disponibles con `/charla estado`. La cifra estima la clasificación de la intervención. Una respuesta puede ser desacertada incluso cuando se acertó el acto.

### Encontrar a qué mensaje se refiere alguien

Usé como texto de práctica [OpenAssistant Conversations, OASST1](https://huggingface.co/datasets/OpenAssistant/oasst1) con licencia Apache 2.0. De 43.288 mensajes marcados en español, el filtro de calidad y la separación por árbol dejaron 18.105 para entrenamiento, 2.221 para desarrollo y 2.260 para validación. No incorporé los chats de este usuario al conjunto de entrenamiento. La metáfora que motivó la campaña se probó en desarrollo.

El [selector de antecedentes](codigo37/app/enlazarTurnos73.mjs) compara cada réplica con mensajes de los dos interlocutores. Ajusté 18 coeficientes con el entrenador de FRANKY 73. Hubo 4.273 relaciones auténticas entre mensajes, cada una con 160 candidatos incorrectos de otros hilos. De las 683.680 comparaciones se tomaron 34.184 contrastes para ajustar el selector. Los coeficientes son locales. No contienen textos del corpus.

| Validación con 12 candidatos por consulta | Coincidencia de palabras | Selector entrenado |
|---|---:|---:|
| Todos los mensajes con antecedente | 431/549 | 442/549 |
| Solo continuaciones de la persona | 67/118 | 69/118 |

La mejora fue pequeña. Los distractores vienen de otros hilos y pueden ser más fáciles de descartar que dos mensajes recientes de la misma persona. La segunda fila es un subconjunto. El [registro del entrenamiento](Pruebas73/charla/enlace/resultado.json) incluye las particiones y el descenso de la pérdida.

### Construir la respuesta

El [chat manual](codigo37/app/reverse.mjs) consulta las rutas previas, conserva sus efectos de aprendizaje y permite que el [coordinador de conversación](codigo37/app/conversar73.mjs) proponga la voz final. El modo `/charla clasico` permite volver a las respuestas anteriores. El modo `/charla auto` activa la selección normal. `/charla libre` amplía los casos que atiende la conversación.

El coordinador conserva hasta 16 intercambios que atendió. El [lector personal](codigo37/app/hiloCharla73.mjs) conserva hasta 24 cláusulas de 12 turnos declarativos. Usa la escena de FRANKY, los lemas, las relaciones, las negaciones y los nombres. Puede separar personas, corregir una mención y pedir una aclaración entre antecedentes compatibles.

La redacción combina partes del relato, cambios de persona gramatical, reglas, preferencias y fragmentos escritos en español. Hay vocabularios temáticos, alternativas preparadas y expresiones regulares. [Opinión](codigo37/app/opinar73.mjs), [escucha](codigo37/app/acompanar73.mjs), [juego verbal](codigo37/app/imaginarCharla73.mjs) y [anécdotas](codigo37/app/anecdota73.mjs) comparten el turno y el historial. El tono, los giros y los argumentos disponibles dependen en parte de lo que programamos. Los dos modelos entrenados ayudan a interpretar el turno. Ninguno genera libremente una conversación completa.

### Aprendizaje personal después de cerrar el chat

En [esta prueba abierta](Pruebas73/charla/desarrollo-chat.json), al oír «fedear» y luego «fedeado» como metáfora, FRANKY mantiene el referente y el objetivo expresado más tarde. Si falta el matiz exacto lo reconoce y rechaza guardar una definición incompleta. Es un ejemplo utilizado durante el desarrollo.

En una prueba distinta enseñé dos usos con `/aprende67` y los conservé con `/guardar67`. Uno describía potenciar un proyecto y otro darle ventaja al rival. Después de cerrar el proceso cambié el objeto de la frase.

> **Persona** · Ponte a fedear a Franky para mejorar la conversación
>
> **Con perfil vacío** · ¿Qué quieres que pase con Franky cuando dices «fedear»?
>
> **Después de enseñar y reiniciar** · Quieres potenciar a Franky para mejorar la conversación. Lo entendí por «conversación».

El [lector de expresiones](codigo37/app/sentidoCharla73.mjs) recupera ejemplos del perfil, selecciona un sentido con las pistas disponibles y aplica la acción a un nuevo objeto. La pista «conversación» estaba presente en el ejemplo. Es transferencia cercana. Detectar una expresión desconocida sin indicaciones sigue siendo limitado, sobre todo fuera de las formas en `-ear` y las citas.

Las ventanas nuevas se limpian al iniciar otro hilo o pausar. El vocabulario guardado sigue disponible y la arquitectura anterior conserva sus propios mecanismos de aprendizaje. `/nuevo` no borra el perfil. Evita introducir datos sensibles. La [guía](README.md) incluye el procedimiento para ensayar con un perfil temporal.

## Qué se probó fuera del examen

Los [ensayos de desarrollo por parejas](Laboratorio73/charla/practica/LEEME.md) cambiaron nombres, orden, correcciones, tono y permisos, entre otras propiedades. Las tres ejecuciones usaron el mismo banco de 11.000 parejas sintéticas de 2 a 6 turnos. Contiene 22.000 diálogos y 69.000 entradas, incluidas 6.000 de control. Al sustituir los nombres, lugares y verbos inventados por etiquetas quedan 9.900 secuencias distintas.

| Ensayo | Cumplen todos los criterios | Incumplen alguno | Derivación a otro módulo | Sin dictamen |
|---|---:|---:|---:|---:|
| [Primero](Pruebas73/charla/primera/practica/desarrollo.json) | 21.342 | 0 | 223 | 435 |
| [Segundo](Pruebas73/charla/segunda/practica/desarrollo.json) | 21.288 | 200 | 230 | 282 |
| [Final](Pruebas73/charla/practica/desarrollo.json) | 21.486 | 0 | 232 | 282 |

En la segunda ronda, cuando alguien pedía que FRANKY dejara de preguntar y después le volvía a dar permiso, a veces seguía vigente el límite anterior. Se corrigió la actualización de esa preferencia. La [comprobación del chat por consola](Pruebas73/charla/permisos.json) pasó de 8/10 a 10/10. También se repitieron [12 conversaciones abiertas de desarrollo](Pruebas73/charla/desarrollo-chat.json) con 54 turnos.

El ensayo sintético comprueba propiedades puntuales del coordinador, como conservar un nombre tras una corrección. Una respuesta puede incluir el dato esperado y sonar absurda. Los turnos derivados dejan sin verificar la respuesta del siguiente módulo. Estos recuentos no miden la calidad de una plática libre.

### Persistencia y compatibilidad

- El [registro de 27 procesos](Pruebas73/charla/procesos.json) verifica la lectura de 87 campos de un perfil de prueba heredado, el significado aprendido tras reiniciar, la separación entre perfiles y la pausa. La prueba utilizó copias temporales.
- De [2.622 comprobaciones de software](Pruebas73/charla/compatibilidad.json) del último corte, pasaron 2.621. Se corrigió una regresión de la segunda ronda en la que una instrucción en plural se trataba como anécdota. La [prueba histórica de la edición 68](Laboratorio68/transferir68.test.mjs) quedó sin resolver. Intenta abrir `Pruebas67/regreso.json` y otros datos ausentes en la distribución de partida. No se cambiaron las respuestas esperadas.
- El examen se repitió por consola tras la calificación. Las 300 respuestas de las dos versiones coincidieron con las publicadas. Los juicios se conservan tal como se entregaron.
- El [inventario de habilidades](Pruebas73/entrenamiento/habilidades.csv) es el de la entrega previa. Esta campaña se concentró en la conversación. Queda pendiente comprobar el instalador en un teléfono Android físico.

## Cómo seguir

Usa la [guía de instalación](README.md) para abrir el chat. El [laboratorio](Laboratorio73/charla/LEEME.md) explica cómo reconstruir las versiones, repetir las sesiones y verificar los entrenamientos.

La siguiente prioridad es encontrar el primer momento en que FRANKY deja de seguir a la persona. Conviene distinguir una rectificación de una comparación, respetar las despedidas y comprobar antes de contestar si se va a pedir algo que la persona ya contó. Las próximas pruebas deberían incluir personas que decidan cómo continuar después de leer la respuesta, con su consentimiento. Los tres exámenes de este informe ya son material conocido para esa etapa.
