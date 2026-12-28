# Cadenas de reglas en mundos inventados

La versión A (b05da5c) y la B (40562c1) consiguieron **13 de 54** cada una. Acertaron las mismas cuatro consultas de las 36 decidibles. Ninguna resolvió las dos variantes decidibles de un mismo mundo. Los dos cambios de nota afectaron a situaciones sin desenlace único.

## Diseño y corrección

Se escribieron 18 mundos originales sin consultar el motor ni exámenes previos. Cada mundo tiene tres historias independientes. En la segunda cambia el dato que determina el resultado de la primera. En la tercera falta ese dato en 12 mundos y hay fuentes de igual peso en conflicto en los otros seis. Son 21 historias de un turno y 33 de varios turnos, con 189 intervenciones del usuario por motor. Las preguntas piden el resultado sin indicar el procedimiento.

La profundidad nominal cuenta los enlaces necesarios entre el dato y el resultado, sin contar la observación inicial. Por ejemplo, en correo el tipo de envío determina la cinta, la cinta determina el transporte, el transporte determina el destino y el destino determina el animal. En linaje se cuentan la transferencia del sello del dueño y la identificación de su figura. Se supone que las alternativas de cada mundo son excluyentes y se aplican las reglas dadas, sin añadir hechos.

Solo puntúa la última respuesta de cada historia. El evaluador normaliza mayúsculas, tildes y formato básico. Acepta las formas enumeradas en oraculos.json y prefijos como «Por el contexto,». En las decidibles exige una conclusión con la respuesta esperada. Penaliza rivales, negaciones, hipótesis y menciones incidentales reconocidas. En las demás acepta incertidumbre explícita o una pregunta que mencione una pista pertinente, sin compromiso con una opción. Una petición genérica de precisión acompañada de incertidumbre cuenta como abstención. No se exige explicar la contradicción para obtener ese punto.

Antes de las corridas se verificaron las referencias y ejemplos negativos, incluidas variantes en mayúsculas y sin tildes, con 4518 comprobaciones. La huella SHA-256 del manifiesto previo SELLO.sha256 es `b3f7542953098bb3739a20814eef2a35bf221f5a6aae1a3c717e3a32ff023fbc`.

## Comparación pareada

| Pasos | Casos | A | B | Aciertan ambas | Solo B | Solo A | Fallan ambas |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2 | 18 | 4 | 4 | 4 | 0 | 0 | 14 |
| 3 | 18 | 4 | 4 | 4 | 0 | 0 | 14 |
| 4 | 18 | 5 | 5 | 4 | 1 | 1 | 12 |
| Total | 54 | 13 | 13 | 12 | 1 | 1 | 40 |

| Condición | Casos | A | B |
|---|---:|---:|---:|
| Decidible | 36 | 4 | 4 |
| Falta evidencia | 12 | 7 | 6 |
| Fuentes en conflicto | 6 | 2 | 3 |

En relojes-3 A dijo «hueso.» y B pidió aclarar las alternativas. En esporas-3 A reconoció que faltaban datos y B dijo «comida.». Cambió el texto de 12 respuestas finales y cambió el acierto en esas dos. En archivos-1 y archivos-2 B consiguió extraer el idioma correcto pero se pedía el cajón.

A se abstuvo 24 veces y B 23. De ellas, 15 y 14 respectivamente fueron en casos decidibles. Ambas obtuvieron nueve puntos por abstención en casos sin resultado único. Ninguna formuló una pregunta que el criterio identificara como específica. En comparacion.json los pares de recuentos de preguntas útiles y abstenciones se leen en orden A, B. La clave dosCambios cuenta mundos con las dos variantes decidibles correctas y completos exige además acertar la tercera. Ambos contadores valen cero para ambos motores.

## Revisión manual y alcance

Se cotejaron las 108 respuestas finales con los oráculos, revisando las 54 de B y contrastando las 42 iguales y las 12 diferentes de A. No se detectaron falsos positivos o negativos en el acierto binario bajo los criterios sellados. No se cambiaron notas. Los aciertos decidibles fueron neblina-2, senda-1, taller-1 y caravana-1 en ambos motores. En los tres primeros, el motor también dio esa respuesta en la otra variante decidible. Una coincidencia aislada aporta poca evidencia de que haya seguido la cadena.

La clasificación de preguntas es conservadora. «¿Cuál de las dos alternativas sigue vigente?» puede orientar al usuario en resina-3, pesas-3 y, para B, relojes-3. Se registró como abstención porque declara que falta información y omite la variable o las fuentes concretas. Una pregunta que pide directamente la figura o el cajón tampoco identifica el dato de partida. Una palabra pertinente por sí sola podría sobrevalorar otras preguntas. La etiqueta compromiso solo detecta las alternativas previstas, por lo que otras afirmaciones erróneas quedan como afirmacion.

La muestra es pequeña y las tres historias de un mundo están relacionadas. Cambian el vocabulario, el orden y la distribución de turnos entre mundos. Las diferencias por profundidad son descriptivas. El análisis léxico admite un conjunto finito de paráfrasis y puede rechazar explicaciones con negaciones válidas. Se comparó una pasada por motor y no se inspeccionó su razonamiento interno.

## Reproducción

Desde este directorio con Node 24, disponer de B en el árbol principal y de A en un árbol separado. Definir la variable RUTA_A con la ubicación absoluta de codigo37/app/reverse.mjs de A. El ejecutor usa el adaptador compartido de lotes con lote 40, paralelo 1, HOME temporal y reinicio entre historias. Los JSON de entradas y oráculos ya están materializados. componer.mjs permite regenerarlos.

```sh
sha256sum -c SELLO.sha256
node probar.mjs
node ejecutar.mjs B
node ejecutar.mjs A "$RUTA_A"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Las corridas reemplazan los JSON de resultados. A.json y B.json guardan todas las respuestas por turno y la nota final. fallosA.json y fallosB.json incluyen el último turno de cada fallo. El comparador verifica de nuevo cada nota a partir de la salida guardada.
