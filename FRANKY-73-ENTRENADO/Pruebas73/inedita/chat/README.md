# Conversaciones inéditas por pares

Se fijaron 36 pares escritos a mano antes de probar las versiones. Cada una de las 72 conversaciones dura entre dos y cinco turnos del usuario. Las 18 primeras parejas usan situaciones cotidianas y las otras 18 describen mundos inventados. Cada pareja mantiene la misma pregunta final y cambia una sola premisa en un turno anterior. Las dos respuestas correctas deben diferir. Los corchetes en `casos.mjs` indican las alternativas que el generador separa antes de hablar con el chat.

A corresponde a FRANKY 72 en `730acc3` y B a FRANKY 73 en `f975abf`. El diseño y la ejecución solo utilizaron la interfaz de conversación. La huella SHA-256 previa de `SELLO.sha256` es `3f17c75e5fe57c531ad6c031009943536fd6f554c1917dfa4b9036abfb7eae94`.

## Reproducción

Con Node 24, desde este directorio y con ambos árboles de código en carpetas hermanas, ejecutar los siguientes comandos. Para otra ubicación de A se puede sustituir el argumento por la ruta absoluta de su `reverse.mjs`. La reproducción sobrescribe los JSON del directorio.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$(realpath ../../../../FRANKY-72/codigo37/app/reverse.mjs)"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El lanzador usa lotes de 40, paralelismo 1, un directorio de usuario temporal y reinicio entre historias. `A.json` y `B.json` guardan todas las réplicas, en el orden de los casos con rama izquierda primero. `comparacion.json` desglosa ambas ramas y resume los cambios por ámbito y operación. `fallos.json` conserva cada condición en que falló al menos una versión junto con ambas respuestas finales.

## Criterio previo

Se puntúa solo la última respuesta. Se normalizan acentos, mayúsculas y separadores. Debe contener la respuesta prevista como palabra o expresión completa, sin la rival, con un máximo de 32 palabras. Se rechazan preguntas y determinadas formas de negación, duda, repetición del enunciado y definición genérica. Las expresiones exactas están en `casos.mjs` y `comparar.mjs`. Un par requiere acertar las dos ramas. El cambio neto equivale a los aciertos exclusivos de B menos los exclusivos de A. Las categorías representan operaciones principales y algunas historias requieren más de una.

## Resultados y cambios pareados

| Grupo | Unidad | Total | A | B | Ambas | Solo A | Solo B | Ninguna | B menos A |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Cotidiano | Par | 18 | 3 | 3 | 3 | 0 | 0 | 15 | 0 |
| Inventado | Par | 18 | 0 | 0 | 0 | 0 | 0 | 18 | 0 |
| Total | Par | 36 | 3 | 3 | 3 | 0 | 0 | 33 | 0 |
| Cotidiano | Conversación | 36 | 6 | 6 | 6 | 0 | 0 | 30 | 0 |
| Inventado | Conversación | 36 | 2 | 2 | 2 | 0 | 0 | 34 | 0 |
| Total | Conversación | 72 | 8 | 8 | 8 | 0 | 0 | 64 | 0 |

En cada versión hubo 238 réplicas. Cambiaron 31 de las 72 réplicas finales y ninguna de las 166 intermedias. Los 31 cambios acabaron en fallo en ambas versiones. Por ejemplo, al preguntar dónde aparqué la bici, A pide más datos y B pide la ubicación de la bici. La ubicación ya figuraba en el primer turno. Otras aclaraciones de B confunden los papeles de las personas, como al preguntar quién vio a la duende cuando se preguntaba a quién vio ella.

## Revisión manual y límites

Se revisaron las 72 respuestas finales de B y las de A cotejando todas las diferencias. Se mantienen las puntuaciones selladas. Los tres pares resueltos en ambas versiones fueron `pintura` (naranja y violeta), `estacion` (Bruno e Inés) y `euros` (7 y 11). Los otros aciertos fueron la primera rama de `reloj` (invierno) y la segunda de `salto` (tinta).

No se identificaron falsos negativos ni respuestas aceptadas que negaran o solo citaran la solución. En `coro` y `ronda` aparecen los nombres esperados dentro de preguntas de aclaración que el filtro rechaza correctamente. Hay un posible falso positivo si se interpreta el acierto de una conversación como prueba de razonamiento. En `salto` las dos versiones responden «tinta» en ambas ramas, de modo que aciertan una por coincidencia y fallan el par. En `reloj` ambas piden más datos en la rama de verano.

Este conjunto pequeño y diseñado a mano mide la respuesta final ante estas formulaciones. Las ramas comparten contexto y no son observaciones independientes. El resultado emparejado es más informativo sobre la sensibilidad al cambio de premisa. El empate no establece equivalencia general. El filtro léxico podría omitir sinónimos o rechazar explicaciones correctas con negaciones. La prueba tampoco mide la calidad de los turnos intermedios ni la capacidad de corregirse tras recibir una aclaración.
