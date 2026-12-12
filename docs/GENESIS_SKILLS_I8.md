# Genesis I.8 · Entrenamiento en 29 lotes

De las 625 entradas del currículo, 64 tenían ejercicios anteriores con transferencia acotada. Esta versión vincula las otras 561 a microejercicios. Se conserva cada nombre original. La vinculación solo acredita la tarea descrita en la ficha. En especial, clasificar turnos médicos de ficción no acredita medicina, etiquetar una escena no produce una película y mover fichas no implica operar un dispositivo. El criterio de dominio general sigue sin cumplirse en las 625 entradas.

## Usar el grafo

Usa la base de distribución I.8. Una memoria de la distribución I.7 requiere respaldo y después `actualizar`. Se conservan los registros anteriores. Si difieren registros inmutables, por ejemplo por las medidas de duración incorporadas en un reentrenamiento independiente, se cancela toda la actualización. Conserva ambas copias. Para entrenar desde tu propia base I.7 usa el comando de reproducción incremental de abajo y un destino nuevo. No redistribuyas una copia de trabajo.

```bash
./bbyq lotes
./bbyq habilidad II-17
./bbyq habilidad II-17 '[7,4,25]'
./bbyq habilidad IV-17 '"Eva dibuja luna para Leo"'
./bbyq predict unit:II-17 '[[7,4,25],[7,4,30]]'
```

El primer ejercicio detecta que 7 páginas de 4 unidades superan 25. El texto conserva las palabras abiertas y traduce una relación con vocabulario restringido. La ficha muestra las posiciones aceptadas. Un valor nulo en la lista de posiciones indica un campo abierto. Las letras a, b, c y d de las precondiciones numéricas indican el orden de los campos. Una ficha anterior devuelve sus modelos originales. En el paquete usa `python3 BBYQ.pyz` en lugar de `./bbyq`.

## Qué aprende

La aplicación recibe observaciones y tipos. I.2 busca primero un programa aritmético congruente. Cuando no encuentra uno, Python ofrece columnas calculadas sin etiquetas y XI busca una combinación exacta. En texto, Python propone copias y tablas condicionales de una o dos posiciones observadas. XI selecciona una fuente por posición de salida. Las tablas y la estructura se guardan en el registro. El estado RVPC2 guarda los selectores o el programa I.2. Es necesario conservar ambos. Un mismo operador y un mismo bloque binario pueden servir a varias tareas. Los docentes sintéticos y sus generadores quedan fuera de la aplicación.

El lenguaje está acotado por formato, vocabulario y ejemplos. Una señal desconocida en posición cerrada produce abstención. Un campo abierto puede admitir texto sin sentido. No hay probabilidad calibrada. Si más de una función explica el entrenamiento, la primera exacta puede fallar en un caso nuevo. Los programas generados se tratan como texto. Ninguna operación observada se ejecuta por cuenta del usuario.

## Enseñar algo nuevo

`./bbyq practicar leccion.json` usa el mismo aprendizaje y conserva el resultado como `local-NOMBRE`, sin alterar las cifras del catálogo. El JSON, de hasta 1 MiB, incluye lo siguiente.

- `name` identifica la lección y `prompt` describe su alcance. El objeto `rights` indica `origin`, `license` y `approved`. Usa solo datos propios o revisados y autorizados.
- `kind` admite `integer` o `text`. Para números indica de dos a cuatro nombres distintos en `fields` y un booleano `signed`. Cada entrada es un vector de enteros entre 0 y 32 o entre −32 y 32. Para texto, cada entrada es una cadena con el mismo número de palabras separadas por un espacio.
- `train`, `exam`, `transfer` y `restart` contienen de 16 a 128 pares `[entrada, respuesta]` cada uno, sin repetir entradas. Solo el primero se entrega al ajuste. Se exige exactitud en los cuatro y superar la respuesta más frecuente en examen y transferencia. Un fallo durante la publicación revierte la transacción. El nombre debe ser nuevo.

El grafo de trabajo es privado, compartido por las sesiones de esa cuenta y sin cifrar. Guardará la configuración aprendida, información de procedencia y un ejemplo. No se entrena con conversaciones automáticamente.

## Reproducción y límites

Con las dependencias preparadas según el README, usa `./bbyq entrenar` para la cadena completa o parte de una base I.7 de distribución sin modificar.

```bash
python3 integration/genesis_skills/verify_batches_i8.py base-i7.sqlite nueva-i8.sqlite --folder resultados
python3 integration/genesis_skills/verify_challenges_i8.py nueva-i8.sqlite
```

El primer lote contiene 11 tareas. Siguen 27 de 20 y uno de 10. Se promueve un lote en una única transacción con relectura y registro de los identificadores. Se permite detenerse con `--stop N` y continuar con el mismo origen, destino y carpeta mediante `--resume`. Se comprueban el operador, las particiones, el orden y el inventario guardado. Si una interrupción ocurre entre la confirmación del lote y la escritura del informe, repite en otro destino desde la base inmutable.

Para cada tarea hay 96 ejemplos de aprendizaje, 32 de examen, 96 de transferencia y 32 para la reapertura. Las entradas se separan por huella. Se desplazan magnitudes numéricas o identificadores de texto. El examen usa los mismos generadores que el entrenamiento y las reglas se desarrollaron con conocimiento de estas familias. No es una prueba externa de competencia. El control por moda permite detectar respuestas constantes. No demuestra superioridad frente a algoritmos especializados. Se revisan los registros I.7 y sus predicciones. Las pruebas adicionales validan sintaxis con AST, señales sintéticas de dos bandas y rechazos. Los JSON de lotes, modelos, sesiones, migración y distribución quedan en las carpetas de resultados de la compilación.

## Selección sin indicar una habilidad

```bash
./bbyq seleccionar '[[[3,4],7],[[5,7],12],[[1,2],3],[[6,1],7]]' '[8,9]'
./bbyq seleccionar '[[[3,0],3],[[5,0],5],[[1,0],1]]' '[4,2]' '[[7,0],[4,5],[6,3]]'
```

El selector toma de 3 a 32 observaciones, una consulta distinta y, opcionalmente, hasta 64 entradas sin etiquetar. Busca en las unidades tipadas promovidas, incluidas las lecciones locales. Valida los dominios, agrupa cálculos idénticos y contrasta las predicciones con los ejemplos. El primer caso devuelve 17. El segundo no permite distinguir suma y resta. Puede pedir la observación que separa más pares de grupos de cálculo. Si todas las respuestas iniciales son iguales, incluye como control una función constante al elegir la pregunta. Añade la respuesta medida a los ejemplos y quita esa entrada del conjunto de opciones antes de repetir.

Se exige coincidencia exacta, variación de las respuestas observadas y acuerdo sobre la consulta entre los programas compatibles que admiten esa entrada. Si faltan datos, se abstiene o solicita otro ejemplo. El resultado es una conjetura dentro del banco disponible. Un programa ausente puede producir los mismos ejemplos y otra respuesta. No se identifica el significado de un problema por tener salidas coincidentes. El selector no escribe datos ni ejecuta las operaciones que aparecen en texto.

El ensayo `verify_selection_i8.py` oculta el identificador durante la selección. Usa seis ejemplos y hasta tres consultas de la partición de reapertura. Informa respuestas, peticiones pendientes, abstenciones e identificaciones únicas. Reutiliza datos de prueba del mismo docente, por lo que no suma un conjunto de transferencia independiente.
