# Inferencia conversacional en FRANKY 73

Esta vía busca el fragmento que ocupa el lugar de la incógnita de la pregunta. Aprovecha el analizador morfológico, la segmentación de fuentes y el contraste de versiones ya instalados. Funciona por inferencia local. No hubo ajuste de pesos ni se guardaron respuestas para las preguntas.

## Ejemplo de uso

```text
La circular indica que la matrícula comienza en marzo.
El boletín dice que la matrícula comienza en junio.
¿En qué mes comienza la matrícula?
/evidencia72
El boletín rectifica: la matrícula comienza en marzo.
¿En qué mes comienza la matrícula?
/nuevo
```

La primera consulta identifica las dos alternativas. Tras la rectificación de la segunda fuente se puede responder con el mes en que coinciden. La orden de evidencia permite inspeccionar las frases utilizadas y su procedencia.

## Cómo funciona

[La lectura](../../../codigo37/app/lecturaConversacion73.mjs) identifica el tipo de pregunta, los argumentos y el predicado. Una palabra sin lema conocido aún puede coincidir por su forma literal. Se buscan tramos de la declaración que concuerden con el tipo y la posición del dato pedido. Bajo condiciones de proximidad y coincidencia de la relación se admite un sujeto tácito o un complemento abreviado. La respuesta conserva la grafía del dato.

[La integración](../../../codigo37/app/razonarConversacion73.mjs) usa el contraste de fuentes de FRANKY 73, conserva la evidencia y permite que una pregunta corta sustituya un referente de la anterior si hay una sola interpretación con apoyo. El resultado lleva la marca `conversacion` en `/evidencia72`. Se respeta una respuesta previa con evidencia salvo revisiones y desacuerdos. No se calculan saldos a partir de un recuento inicial.

La ventana admite 24 frases de hasta 12 turnos declarativos. No se escriben en el perfil. Génesis aplica el filtro de datos reservados antes de entregar el turno al lector y borra su estado al reiniciar, pausar o cargar otra historia. La opción `FRANKY_SIN_CONVERSACION=1` desactiva esta vía.

## Verificación

Desde la raíz de la edición, con Node 24, los evaluadores siguientes regeneran los informes en [Pruebas73](../../../Pruebas73/entrenamiento/conversacion/).

```sh
node --test Laboratorio73/entrenamiento/conversacion/conversacion.test.mjs
node Laboratorio73/entrenamiento/conversacion/evaluar.mjs
node Laboratorio73/entrenamiento/conversacion/regresion.mjs
node --test --test-concurrency=3 Laboratorio72/*.test.mjs Laboratorio73/*.test.mjs Laboratorio73/entrenamiento/dialogo/dialogo.test.mjs
```

Los informes corresponden al momento en que se integró esta vía, junto al etiquetador del diálogo y antes de incorporar lectores posteriores. Los evaluadores alternan la misma versión activa y desactivada. Añadir otros lectores al chat puede cambiar ambas columnas.

| Conjunto | Casos | Sin esta vía | Con esta vía | Retrocesos |
| --- | ---: | ---: | ---: | ---: |
| Validación propia | 36 | 16 | 32 | 0 |
| Chat retirado | 72 | 8 | 8 | 0 |
| Contexto retirado | 60 | 25 | 36 | 0 |
| Revisión retirada | 56 | 12 | 40 | 0 |

La [validación propia](validacion.mjs) usa sesiones separadas de `crearGenesis72`. En las preguntas con dato se exige evidencia y coincidencia del valor normalizado. El conflicto requiere identificar ambas versiones sin elegir una. En los ocho controles sin dato basta con que no haya un valor, incluso si el lector se abstiene. La prueba puntúa el último turno. Dos preguntas sobre un cultivo quedan sin resolver. Otras dos respuestas de año son pertinentes al leerlas pero fallan el criterio estricto de valor y evidencia. Se conserva la puntuación automática. Pasaron siete pruebas de integración y aislamiento y las 244 pruebas anteriores de los directorios indicados.

Los tres paneles históricos se consultaron al desarrollar la vía y sólo sirven como controles abiertos. Se ejecutan mediante el chat real en perfiles temporales con reinicio entre historias. Se reutilizan los criterios originales sobre copias temporales de los paneles. Los casos emparejados comparten premisas. Las cifras no estiman la calidad de una conversación cualquiera.

## Límites

La concordancia gramatical por sí sola no comprueba la categoría semántica de un objeto desconocido. Si la clase pedida se infiere de la posición del complemento, se marca la respuesta como hipótesis. Una referencia abreviada puede confundir entidades parecidas. Una versión expresada con una paráfrasis lejana puede quedar fuera de la comparación. La vía cede coordinaciones complejas y no resuelve por sí sola historias que requieren encadenar reglas, cambios y efectos.
