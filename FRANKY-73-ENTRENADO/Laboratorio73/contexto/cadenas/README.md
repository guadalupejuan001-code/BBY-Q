# Pruebas de cadenas contextuales

El punto de entrada es `cadenaContextual73(pregunta, filas, previa)` en
`codigo37/app/razonarCadenaContextual73.mjs`. Cada fila contiene la frase
`s`, el turno `i` y el ordinal `j`. La pregunta previa permite sustituir
el sujeto final en una continuación breve. Ninguna pregunta se incorpora
a las premisas.

## Cómo se construye la prueba

1. `leerCadenaContextual73.mjs` identifica verbos y sintagmas y conserva el texto
   original. Distingue sujeto, predicado, complemento, signo y ámbito.
   Normaliza los plurales de clase y conserva los modificadores de los nombres.
2. Las reglas generales usan una variable compartida. Una regla sobre un
   objeto pesado que lleva una cinta exige las dos propiedades en ese mismo
   objeto. Una negación necesita evidencia explícita.
3. El razonador genera instancias solo para sujetos presentes en el relato.
   Cada hecho derivado conserva sus premisas. El proceso termina cuando no
   añade hechos. Si rebasa los límites de trabajo devuelve `null`.
4. El lector de preguntas selecciona la relación y el atributo solicitados.
   Puede recorrer nombres equivalentes, una referencia local única y relaciones
   de contención. Al preguntar por una ciudad, una sala intermedia sirve para
   continuar la búsqueda.
5. El resultado incluye las cláusulas que sustentan la respuesta. Si falta una
   condición, se recorren las reglas hacia atrás para preguntar por una premisa.
   Si una dependencia está afirmada y negada, la respuesta señala el conflicto.
   Los informes coordinados en desacuerdo explícito se comprueban aparte, sin
   incorporarlos como hechos.

Por ejemplo, «El arcón contiene la llave de Loa» y «El arcón está en el taller
de Aim» sustentan la respuesta «Aim» a «¿En qué taller está la llave de Loa?».
Si falta la segunda declaración, la ubicación del arcón queda pendiente.

## Reproducción desde la raíz del proyecto con Node.js 24

```sh
node --test Laboratorio73/contexto/cadenas/cadenas.test.mjs
node Laboratorio73/contexto/cadenas/medir.mjs > Pruebas73/contexto/cadenas/desarrollo.json
```

Las 18 pruebas de desarrollo incluyen sustituciones de entidades y propiedades,
cambios de orden, eliminación de premisas, condiciones en ámbitos distintos,
negaciones, ciclos, referencias ambiguas y separación entre consultas.

El segundo comando mide el componente aislado en el panel ya abierto
`Pruebas73/examen3/transferencia`. Compara el valor completo en minúsculas
y conserva las tildes. Para una abstención comprueba el estado esperado,
el valor nulo y una pregunta final. El registro incluye las respuestas para
revisar manualmente la pertinencia de las aclaraciones.

| Grupo del panel abierto | Casos | Aciertos del módulo | Fuera de alcance |
| --- | ---: | ---: | ---: |
| Directas con respuesta | 22 | 22 | 0 |
| Compuestas con respuesta | 22 | 16 | 6 |
| Información insuficiente | 20 | 13 | 7 |
| Informes incompatibles | 2 | 2 | 0 |
| Total | 66 | 53 | 13 |

El panel se consultó durante el desarrollo. Estas cifras describen el
componente aislado. La evaluación de la conversación completa depende además
de la segmentación del diálogo y la selección entre motores.

## Límites

Se admiten hasta 24 cláusulas, 400 instancias y 420 hechos diferentes.
La gramática se concentra en predicados en presente y reglas de una variable.
Las continuaciones y los pronombres tienen una interpretación local limitada.
Los verbos nuevos se reconocen por su posición, lo que puede fallar con
nombres homógrafos. Algunos modificadores de clase admiten varias lecturas.
Un ámbito omitido puede combinarse con uno explícito. El módulo no resuelve
relaciones temporales, comparaciones, recorridos de longitud precisa,
disyunciones generales ni cambios de opinión. Las puntuaciones de confianza
son heurísticas. Las preguntas fuera de alcance se delegan devolviendo
`null`.
