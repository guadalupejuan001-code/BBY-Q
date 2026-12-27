# Conversación en español con una premisa variable

En este panel, **A y B acertaron las mismas 9 de 72 historias (12,5 %) y los mismos 3 de 36 pares (8,3 %)**. La coincidencia se extiende a las respuestas de los 258 turnos, incluidos los mensajes anteriores a la pregunta. Los dos archivos de salida completos tienen la misma huella SHA-256. No se observó una mejora de B en esta muestra.

| Bloque | Historias A | Historias B | Pares A | Pares B | Pares con respuesta idéntica entre variantes, por versión |
|---|---:|---:|---:|---:|---:|
| Cotidiano | 6/36 | 6/36 | 2/18 | 2/18 | 14/18 |
| Inventado | 3/36 | 3/36 | 1/18 | 1/18 | 14/18 |
| Total | 9/72 | 9/72 | 3/36 | 3/36 | 28/36 |

| Unidad | Aciertan ambas | Solo A | Solo B | Falla cada una |
|---|---:|---:|---:|---:|
| Historias | 9 | 0 | 0 | 63 |
| Pares completos | 3 | 0 | 0 | 33 |

## Diseño y evaluación

Panel manual de caja negra redactado tras la congelación de B, sin consultar código, pruebas ni informes del sistema. Los 18 pares C tratan situaciones cotidianas. Los 18 pares I usan mundos, nombres y convenciones creados para esta prueba. Cada par contiene dos historias independientes, a y b. Solo cambia un dato en un mensaje y se conserva literalmente la pregunta final. Seis historias tienen dos turnos de usuario, 28 tienen tres, 28 tienen cuatro y diez tienen cinco. Todas se presentan en español libre, sin comandos en el diálogo ni instrucciones de formato.

El generador materializa las historias, las respuestas aceptables, las alternativas de la otra variante y la justificación de cada objetivo. Antes de ejecutar las versiones se comprobaron los pares y ejemplos de clasificación, y se sellaron los datos, el generador, las reglas y los programas de ejecución y comparación. La huella previa de `SELLO.sha256` fue `1c2015d91ba88da2ca39ec4dac0f459c660f02fb431a3d0aaf202f63030902d9`.

Cada historia puntúa un punto si la respuesta final contiene una afirmación inequívoca del resultado previsto según el evaluador. Los turnos previos sirven de contexto. Por cada objetivo se enumeran las variantes admitidas, incluidas flexiones, horas o números escritos cuando corresponde. El evaluador comprueba límites de palabra y descarta preguntas, varias fórmulas de duda y negación, menciones incidentales y alternativas sin resolver. Admite una respuesta directa o una conclusión seguida de una explicación. Un par solo puntúa si se aciertan las dos historias. No se conceden puntos por cambiar la respuesta si el nuevo resultado es incorrecto.

## Revisión de los resultados

Se cotejaron las 72 respuestas finales únicas por posición con los objetivos y se verificó que las de la otra versión coincidían turno por turno. No se detectaron falsos positivos ni falsos negativos. Se conservaron todas las notas originales. Los casos más informativos fueron los siguientes.

- **Pares completos C05, C09 e I01.** Las dos versiones restaron las entradas regaladas, identificaron el día de ayer a partir de mañana y recuperaron el nombre asignado a una capital ficticia. En I01 la fórmula «Le llamas» introduce el nombre correcto, aunque esté en minúsculas.
- **Aciertos aislados C03b, C14a e I12a.** La respuesta «Pera» fue válida para Leo. Se repitió para Clara, a quien le gusta el mango. La coincidencia en una variante no demuestra que el sistema siga la premisa. En las otras dos parejas se resolvió la lluvia y el caso de siete sellos, pero fallaron la ausencia de lluvia y el umbral de ocho.
- **Seis respuestas erróneas concretas.** En C03a se eligió otra fruta. En C04a y C04b se indicaron las horas de llegada al cine, diez minutos después de la salida pedida. En I06a se dio el color del otro oficio. En I18a e I18b se repitió la posición inicial tras dos transiciones.
- **Seis respuestas incompletas o ajenas.** En I09 «Con su clan» indica compañía y deja sin precisar el hábitat. En C13 se respondió con un uso genérico de la caja y en I16 con una explicación sobre el lenguaje.
- **Otros 51 fallos por versión.** Las respuestas expresaron desconocimiento, falta de datos o necesidad de aclaración. Estas categorías descriptivas proceden de la revisión posterior y no alteran la calificación.

## Reproducción

Usar Node.js 24 y dos árboles separados del proyecto. La ejecución original usó A en `509ac04` y B en `9295a51`. Mantener este directorio dentro del árbol de B con la misma estructura relativa. Definir `RAIZ_A` con la ruta absoluta de la carpeta FRANKY-72 del árbol de A. El controlador común es `../../../Laboratorio60/lotes.mjs`. Los parámetros son 40 historias por lote y un proceso a la vez. El controlador usa un directorio personal temporal y reinicia la conversación entre historias.

Desde este directorio, ejecutar en una copia de trabajo para conservar los resultados originales.

```sh
sha256sum -c SELLO.sha256
node generar.mjs
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "${RAIZ_A}/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

También se puede indicar una ruta absoluta al programa de B como segundo argumento de `node ejecutar.mjs B` si el panel se encuentra en un tercer árbol. Para revisar los resultados guardados sin volver a probar el sistema bastan las dos verificaciones de huellas.

- `datos.json` contiene las entradas, objetivos y justificaciones. `panel.mjs` y `generar.mjs` definen y verifican el panel.
- `A.json` y `B.json` guardan los diálogos completos, los oráculos y las notas. `fallos-A.json` y `fallos-B.json` reúnen las historias sin punto.
- `comparacion.json` incluye los recuentos, cada comparación individual con ambas respuestas finales y los 36 resultados por par. `igualesA` e `igualesB` comparan literalmente las dos variantes dentro de cada versión.
- `SELLO.sha256` protege los elementos fijados antes de ejecutar. `RESULTADOS.sha256` permite comprobar las salidas y esta documentación. Ninguno registra tiempos de ejecución.

## Límites

La muestra manual y emparejada sirve para comprobar estos casos concretos. No estima la frecuencia de éxito en conversaciones reales. El orden es fijo, no hay repeticiones para medir variación, y el usuario simulado no adapta sus mensajes a la respuesta anterior. La métrica evalúa el resultado final, sin puntuar la calidad de los turnos intermedios o la validez de cada paso de una explicación. Las reglas de texto pueden omitir una paráfrasis no contemplada o aceptar una mención accidental en otros diálogos. La revisión humana se limita a las salidas conservadas. Tras su publicación, este panel sirve para regresiones y deja de ser una reserva inédita.
