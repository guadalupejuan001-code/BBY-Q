# Contexto conversacional en español

Reserva de caja negra creada después de congelar B. A corresponde a FRANKY 72 (`730acc3`) y B a FRANKY 73 (`e420a1b`). Se redactaron las historias y las reglas sin consultar la implementación, otros bancos ni informes. El SHA-256 del manifiesto `SELLO.sha256` comunicado antes de las ejecuciones fue `25e193024bb5a40f5004f3d7e26dd138c4822f7e75e97b0dee5ecc5cf62787d3`.

## Diseño y lectura

Hay 20 tríos con 60 conversaciones y 183 turnos de usuario por versión. Cada conversación tiene entre dos y cinco turnos y se puntúa una vez, sobre la última respuesta. En `historias.mjs`, cada trío contiene el dato buscado, la respuesta, sus formas admitidas, posibles rivales, términos de referencia y las tres conversaciones en orden P, Q, H.

- P plantea la pregunta en una primera situación.
- Q cambia la formulación, normalmente también los detalles o la dificultad. Conserva la respuesta.
- H omite información decisiva. La respuesta debe identificar el hueco o preguntar por ese dato. Un «No lo sé» genérico no basta.

En P y Q el valor debe figurar como palabra o expresión completa en la primera frase, de hasta 22 palabras. El corrector normaliza mayúsculas y tildes, rechaza candidatos rivales en esa frase y filtra preguntas, dudas y negaciones. En H busca una referencia al dato y una expresión de desconocimiento o petición en la misma frase, con filtros para afirmaciones y conjeturas. Las reglas exactas y las comprobaciones internas están en `comparar.mjs`. No hubo reajustes tras ver las respuestas.

## Resultados pareados

| Medida | A | B | Mejoran | Empeoran | Acierto común | Fallo común |
|---|---:|---:|---:|---:|---:|---:|
| Conversaciones | 12/60 | 11/60 | 0 | 1 | 11 | 48 |
| P | 8/20 | 8/20 | 0 | 0 | 8 | 12 |
| Q | 0/20 | 0/20 | 0 | 0 | 0 | 20 |
| H | 4/20 | 3/20 | 0 | 1 | 3 | 16 |
| Ambas formulaciones P y Q | 0/20 | 0/20 | 0 | 0 | 0 | 20 |
| Trío completo | 0/20 | 0/20 | 0 | 0 | 0 | 20 |

El único cambio textual entre los 183 turnos fue la respuesta final de **20-horario/H**. Se había indicado que la biblioteca cerraba a las nueve de la noche y que el usuario quería ir a primera hora. Ante «¿A qué hora abre?», A contestó «No sé a qué hora abre.» y B «¿Cuánto tiempo dura la actividad?». A identifica el dato ausente. La duración solicitada por B no resuelve la pregunta.

## Revisión manual y límites

Se contrastaron las 60 respuestas finales por versión con sus historias. No se detectaron falsos positivos. Hay un posible falso negativo compartido en **09-bebida/H**. «Todavía no tengo ese dato sobre tu preferida.» retoma la bebida favorita por elipsis, aunque la regla no incluye «preferida». Se conservan las notas originales. En **13-banda/Q** aparece «violín» entre opciones en una pregunta, sin resolverla. En **16-mercado/P** se declara desconocer el precio. Ambos rechazos son apropiados. Las respuestas genéricas a H evitan inventar, pero dejan sin precisar qué dato falta.

Las reglas léxicas pueden perder sinónimos, rechazar explicaciones válidas o aceptar coincidencias de vocabulario. Varias Q añaden inferencias, distractores o cálculos, por lo que la diferencia entre P y Q no aísla la paráfrasis. Por ejemplo, en 16 se pasa de leer un precio a dividir el total. La muestra es pequeña, dirigida y agrupada en tríos. Un único cambio observado no permite estimar una tendencia general.

## Reproducción

Se usó Node 24.22.3. Desde esta carpeta con ambas versiones en directorios hermanos, ejecutar en el orden siguiente. Si A está en otra ubicación, ajustar únicamente el argumento de ruta al archivo de A. El lanzador busca B y el corredor compartido respecto de su propio módulo. El corredor usa un directorio personal temporal y reinicia cada conversación con `/nuevo`. El lote es 40 y el paralelismo es 1.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$(realpath ../../../../FRANKY-72/codigo37/app/reverse.mjs)"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

`A.json` y `B.json` conservan cada respuesta por turno en orden de trío y variante. `comparacion.json` incluye el resumen, los cambios y el detalle de los 60 casos. `fallos.json` agrupa los 49 casos que falla al menos una versión, con ambas respuestas y sus motivos. Las dos últimas filas de la tabla son medidas conjuntas, sin añadir conversaciones al denominador.
