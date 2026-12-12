# Genesis I.11 · Aprender a analizar series de datos

## Uso

Ejecuta `python3 BBYQ.pyz series` para consultar la capacidad, el campo que identifica a cada grupo y los campos numéricos. En el diálogo funcionan `/series` y `/serie nombre tabla_JSON`. Cada invocación procesa filas en orden, comenzando desde una historia vacía. Dentro de una tabla, las filas pueden mezclar identificadores. Las reglas aprobadas sí sobreviven al cierre del programa.

```bash
python3 BBYQ.pyz serie regresion '[{"prueba":"A","pasa":1},{"prueba":"B","pasa":0},{"prueba":"A","pasa":0},{"prueba":"A","pasa":0}]'
python3 BBYQ.pyz serie git '[{"archivo":"a.py","altas":5,"bajas":2},{"archivo":"a.py","altas":1,"bajas":8}]'
python3 BBYQ.pyz serie memoria '[{"proceso":"X","capacidad":100,"reserva":25,"libera":0},{"proceso":"X","capacidad":100,"reserva":5,"libera":15}]'
```

Los tres resultados son `[0,0,1,0]`, `[3,-4]` y `[75,85]`. Cada posición es la salida al incorporar la fila correspondiente.

También puedes pasar una tabla CSV local en UTF-8 con cabecera exacta, hasta 4 MiB. El orden de las columnas es libre. Por ejemplo, guarda el siguiente contenido como `lecturas.csv` y ejecuta `python3 BBYQ.pyz serie-csv latencia lecturas.csv`.

```csv
operacion,ms
leer,12
escribir,50
leer,15
escribir,45
```

El resultado es `[0,0,3,0]`. Las entradas deben tener de 1 a 4096 filas. Cada fila necesita un identificador de texto imprimible de 1 a 96 caracteres y de una a tres columnas enteras dentro de los límites publicados por `series`. Se rechazan nombres de columna repetidos, columnas ausentes o sobrantes, cantidades fraccionarias y valores fuera del intervalo. En el modo CSV se usan enteros decimales de hasta siete cifras. Cada procedimiento asume que las unidades, la secuencia temporal y la interpretación de los campos son correctas.

## Qué se aprende

Un aprendiz compartido busca programas consistentes con una o más demostraciones. Combina una operación de fila con una reducción y una lectura del estado, explorando tanto una cuenta global como una cuenta por grupo. Admite suma, extremos, primer valor, anterior, rachas y amplitud. Usa reglas algebraicas para eliminar expresiones equivalentes. Cuando sobreviven varias hipótesis, elige la consulta que más las separa en un conjunto de entradas sin etiqueta. Si la evidencia es insuficiente, el presupuesto se agota o ninguna regla explica las respuestas, se rechaza el aprendizaje.

El algoritmo de búsqueda en Python reutiliza las operaciones de I.2 y guarda ocho enteros inferidos en un estado RVPC2. Un solo operador XI recupera esos enteros, evalúa las expresiones y actualiza la memoria por grupo. El procesamiento interno por tramos de 192 filas conserva el estado. Los nombres de tareas, objetivos y funciones de referencia no intervienen en la selección de la regla. El vocabulario de operaciones y los tipos de entrada sí fueron diseñados. Los instructores y las referencias SQL de prueba se excluyen de la aplicación.

## Enseñanza asistida

`aprender-serie archivo.json` admite material propio o revisado. La lección usa `name`, `domain`, `rights`, `initial`, `pool`, `answers`, `exam` y `transfer`. La procedencia requiere `origin`, `license` y `approved`. Usa una licencia que corresponda a tus datos. Los límites opcionales `bounds` asocian el nombre de la columna a un intervalo de dos enteros entre −1.000.000 y 1.000.000.

- `initial` contiene entre uno y ocho pares de tabla y vector de respuestas. Cada tabla de práctica admite hasta 32 filas.
- `pool` contiene hasta 24 tablas de práctica sin etiqueta. Comienza con `answers` vacío. Cuando recibas `status=ask`, añade a `answers` el par formado por el índice solicitado y la lista de resultados. Repite la llamada con la lección actualizada. El máximo predeterminado de consultas es ocho, configurable con `quota` hasta 16.
- Cada una de las listas `exam` y `transfer` debe contener de ocho a 128 pares reservados, con un máximo de 32.768 filas por lista. Se exige separación de datos incluso al cambiar las etiquetas de grupo. Los conjuntos de evaluación quedan fuera de la búsqueda. Todas las predicciones deben coincidir al restaurar las reglas. También se exige que borrar la memoria en cada fila empeore el resultado en ambas pruebas.
- La publicación añade una regla al grafo mediante una transacción. Las lecciones de uso particular no se vinculan automáticamente al catálogo.

## Verificación

Desde la raíz del repositorio, con el entorno nativo preparado y la base I.10, usa rutas de salida nuevas.

```bash
python3 -B integration/genesis_skills/verify_series_i11.py base-i10.sqlite nueva-i11.sqlite evidencias
python3 -B integration/genesis_entry/verify_upgrade.py base-i10.sqlite nueva-i11.sqlite
python3 -B integration/genesis_entry/package.py nueva-i11.sqlite distribucion
python3 -B integration/genesis_entry/verify_package.py distribucion
```

Las 20 tareas tienen distintos programas. Cada una recibe 24 tablas de examen y 32 de transferencia con nuevos grupos, secuencias más largas y valores de mayor magnitud cuando el dominio lo permite. Se añaden tres comparaciones por tarea con funciones de ventana en SQLite. Las pruebas se restringen a estos procedimientos. El catálogo mantiene la distinción entre ejercicios auxiliares, evidencia parcial y dominio integral. No se instala ningún componente en el equipo del usuario.
