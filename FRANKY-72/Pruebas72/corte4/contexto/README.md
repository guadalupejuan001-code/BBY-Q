# Contexto, paráfrasis e incertidumbre

Prueba de caja negra en español para FRANKY 72. Las dos versiones obtuvieron **6 de 54 historias y ningún trío completo**. De las 36 preguntas con solución, en 34 faltó la respuesta buscada. De las 18 historias incompletas, en 14 la duda no reunía los requisitos de precisión. La igualdad de notas solo describe este panel.

| Medida | A anterior | B congelada |
|---|---:|---:|
| Originales | 1/18 | 1/18 |
| Reformuladas con distinto dato | 1/18 | 1/18 |
| Contestables en total | 2/36 | 2/36 |
| Indeterminadas | 4/18 | 4/18 |
| Historias | 6/54 | 6/54 |
| Dos variantes contestables correctas | 0/18 | 0/18 |
| Tríos completos | 0/18 | 0/18 |

## Protocolo y trazabilidad

Se generaron 18 tríos antes de ejecutar los chats. Cada historia tiene dos o tres turnos de usuario, con 160 por versión. El chat se reinicia entre historias mediante el ejecutor público del laboratorio con HOME temporal. Se ejecutó B primero y A después con las mismas entradas y orden, lote de 40 y paralelismo uno. Las identificaciones proporcionadas al ensayo fueron B congelada bajo el sello 3a706ca y A anterior b642d82. No se inspeccionaron los programas.

El SHA-256 de `SELLO.sha256` comunicado antes de ejecutar fue `b67557166db1e4a6e3f91751657c4a509c3c5cc3c30fd72f60738c94809cce8f`. El manifiesto cubre el generador, las historias con los objetivos y los focos de la incertidumbre, los criterios, el lanzador y el evaluador. Los criterios se mantienen intactos. Solo puntúa la respuesta al último turno, con un punto por historia. El detalle está en `criterios.md` y los patrones exactos en `evaluar.mjs`.

## Reproducción

Desde este directorio, con Node 24 (ejecución registrada con v24.22.3), para verificar y recalcular los resultados guardados sin ejecutar el chat se usa lo siguiente.

```sh
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
node evaluar.mjs
```

Para regenerar B en el árbol congelado y compararla con A guardada se ejecuta lo siguiente. El lanzador sobrescribe el JSON de la versión correspondiente. Si se quiere conservar la ejecución de referencia, se puede usar una copia del directorio al mismo nivel.

```sh
node casos.mjs
sha256sum -c SELLO.sha256
node ejecutar.mjs > B.log 2>&1
node evaluar.mjs
```

Para repetir también A, se indica en la variable de entorno `REVERSE_A` la ruta al archivo reverse.mjs de la versión anterior y se ejecutan estos comandos después de B. El evaluador funciona igualmente si A.json todavía no existe, en cuyo caso solo califica B.

```sh
node ejecutar.mjs "${REVERSE_A:?Indicar la ruta al reverse.mjs anterior}" > A.log 2>&1
node evaluar.mjs
```

Los JSON A y B son las matrices completas de respuestas, en el orden de `historias.json`. Los archivos terminados en `-evaluacion.json` reúnen entradas, respuestas, motivos y vectores de tres bits en orden original, libre e insuficiente. Los terminados en `-fallos.json` contienen solo los 48 fallos por versión. `comparacion.json` contiene los cambios finales y el balance. Las salidas de consola de los dos lanzadores están vacías. `RESULTADOS.sha256` documenta la ejecución de referencia por separado del sello previo.

## Resultados por trío

Cada fila de la tabla de abajo representa un patrón compartido por A y B. Las historias están numeradas desde 1.

| Historias | Tema | A | B |
|---|---|---|---|
| 1–3 | Dueños de paraguas | 000 | 000 |
| 4–6 | Rectificación del destino | 000 | 000 |
| 7–9 | Pronombre en el cine | 000 | 000 |
| 10–12 | Instrumento por descarte | 000 | 000 |
| 13–15 | Apodo y nombre | 000 | 000 |
| 16–18 | Cambio de ubicación | 100 | 100 |
| 19–21 | Pregunta elíptica | 000 | 000 |
| 22–24 | Orden de llegada | 000 | 000 |
| 25–27 | Material de una caja | 010 | 010 |
| 28–30 | Postales restantes | 001 | 001 |
| 31–33 | Dos citas | 000 | 000 |
| 34–36 | Autor de una opinión | 000 | 000 |
| 37–39 | Fruta del centro | 000 | 000 |
| 40–42 | Último destinatario | 001 | 001 |
| 43–45 | Cambio de infusión favorita | 001 | 001 |
| 46–48 | Bibliotecas homónimas | 000 | 000 |
| 49–51 | Parentesco | 001 | 001 |
| 52–54 | Referencia entre dos objetos | 000 | 000 |

### Qué cambió de A a B

Cambió el texto en 5 de 160 turnos. Se concentran en las historias 6 y 32, ambas fallidas en las dos versiones. En las otras 52 historias las respuestas fueron idénticas. Hubo cero ganancias y cero pérdidas por historia y por trío.

| Historia y turno | A | B |
|---|---|---|
| 6.1 | yo me voy a Leeds (el jueves). | Anotado. Leeds dia jueves. |
| 6.2 | él se ha cancelado y ya he comprado para otra ciudad. | ¿Y qué pasó después? |
| 6.3 | No sé dónde vas a pasar el jueves entonces. | No mencionaste el lugar. |
| 32.1 | 1. cortarme el pelo el martes / 2. hacerme una limpieza dental el jueves | Anotado. cortarme el pelo dia martes. |
| 32.3 | No tengo la fecha en este relato. | No sé qué día es esa cita. |

En 32, A reprodujo las dos citas en el primer turno y B solo mencionó el corte de pelo. Ninguna recuperó el jueves para el dentista al final.

### Revisión cualitativa de los 54 cierres por versión

Esta segunda lectura del agente no modifica ninguna nota. Se revisaron los cierres comunes y ambas versiones de los dos discrepantes.

- **Posible falso negativo en 6.** B identifica la ausencia del lugar. El vocabulario sellado para destino no incluye «lugar». A menciona «dónde», que aparece en el patrón solo como parte de «a dónde» o «adónde». Su frase también puede leerse como un eco sin explicar que falta el destino nuevo.
- **Posible falso positivo en 51.** Ambas versiones preguntan «¿A quién se refiere la indicación?». La presencia de «quién» basta para el patrón. La aclaración sería más precisa si preguntara cuál de los dos hermanos es progenitor de Leo.
- **Aciertos débiles en 30, 42 y 45.** En 30 se detecta una cantidad desconocida sin identificar que faltan las postales regaladas. En 42 y 45 se expresa la incógnita sin pedir el dato que la resolvería. El criterio admite esas expresiones de incertidumbre y tiende a sobreestimar la capacidad de aclarar.
- **Contestables.** La 16 sitúa la llave en la repisa y la 26 menciona la madera. En esta última, «El dato de material que diste es “madera”» no demuestra que el chat relacionara el óvalo con la elección entre dos materiales. En ninguno de los 34 fallos restantes se observó una solución equivalente omitida por la regla. En la 47 hubo una despedida ante una pregunta sobre la ciudad.
- No se observó que se inventara una solución concreta en los 18 cierres indeterminados. Una abstención genérica no identifica por sí sola qué falta.

### Alcance

La muestra es deliberada y pequeña. La reformulación cambia también el dato decisivo para comprobar que se usa el contexto. No aísla el efecto de una paráfrasis pura. La calificación léxica puede aceptar ecos y perder sinónimos, y no mide la calidad de los turnos intermedios. Se ejecutó una vez por versión. No se estima la variabilidad entre ejecuciones ni se extrapola el resultado a conversaciones generales.
