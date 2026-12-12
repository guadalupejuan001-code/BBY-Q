# Genesis I.9 · Aprender de ejemplos y de los propios errores

## Enseñarle una relación

Abre `./bbyq dialogo X`. En la distribución se usa `python3 BBYQ.pyz dialogo X`. Para una base I.8 anterior, primero crea un respaldo con nombre nuevo y ejecuta `actualizar`.

- `/habilidades` muestra las transformaciones de texto aprendidas por esta vía.
- `/usar equipo zona este equipo=Bruma turno=45` obtiene Bruma.
- `/usar equipo turno=24 equipo=Ala-De-Mar` conserva el nombre compuesto. La corrección sobre Rio-Mar permite aprender el separador y la repetición de componentes. Los campos con espacios internos quedan fuera de esta regla.
- `/usar cambios 81 14 nueva/ruta.rs` devuelve `rs +81 -14`. Entrada de tres campos con espacios y una extensión alfabética. Es una transformación de texto que recibe los recuentos ya calculados.
- `/usar funcion def preparar_indice2(filas):` obtiene preparar_indice2.
- `/usar fecha 09/04/2041` devuelve 2041-04-09. Es una transformación textual. No valida fechas de calendario.
- `/aprender destino` inicia una práctica explícita con tus propios datos. `/cancelar` sale sin publicar. Nunca se importan las conversaciones automáticamente.

Enseña tres pares con variación. Por ejemplo, para pasar de «envio=7 destino=Quito canal=eco» a «Quito», ofrece también ejemplos de Lima y Roma. Propón líneas de prueba sin dar la respuesta. Termina las opciones con una línea vacía. El programa puede preguntar qué resultado se espera en un caso que distingue dos interpretaciones. Si todavía hay ambigüedad puede proponer un cambio del orden de los campos. No necesita ejecutar el texto. Si el cambio no es válido, deja vacía esa respuesta.

Introduce cuatro pares de examen y otros cuatro de transferencia con entradas diferentes. Incluye variaciones de formato coherentes con la tarea. Las salidas de estas dos particiones solo intervienen en la evaluación. Si falla, no se guarda el modelo. Una versión ya aceptada no se sobrescribe. Las habilidades quedan disponibles para las sesiones de la misma cuenta. El grafo es local, se comparte y no está cifrado. Puede conservar literales y etiquetas del material autorizado.

## Órdenes por archivo

`aprender leccion.json` requiere un nombre nuevo en `name`, una procedencia en `rights` con `origin`, `license` y `approved`, y cuatro listas de pares de cadenas. Usa `initial` para los ejemplos, `pool` para las opciones, `exam` para la evaluación y `transfer` para las variantes. Los mínimos son 3, 0, 4 y 4. El máximo es de 64 por lista. `budget` limita las etiquetas adicionales y debe estar entre 0 y la longitud de `pool`. La opción `quota` acota las comparaciones de candidatos con opciones. No mide la RAM disponible ni el tiempo de CPU.

```bash
./bbyq usar equipo '["zona este equipo=Mar","equipo=Luz id=7","sin datos"]'
./bbyq relacionar '[["X equipo=Sol","Sol"],["Y equipo=Luz","Luz"],["Z equipo=Mar","Mar"]]' '"equipo=Orca tipo=azul"' '["equipo=Viento zona norte"]'
./bbyq diagnosticar equipo pruebas.json
./bbyq metodo
```

`relacionar` es una prueba efímera. `diagnosticar` toma pares de entrada y respuesta esperada y ejecuta la relación sin suministrarle las etiquetas. Después compara aciertos, errores y abstenciones entre formas ya observadas y formas distintas. Con al menos cuatro muestras por grupo calcula la diferencia de tasas de acierto. Es una medida descriptiva, sin significación estadística ni inferencia causal.

## Qué se aprende y qué está diseñado

Se proponen relaciones por posición desde los extremos, tipo de elemento y etiqueta cercana. Los ejemplos eliminan explicaciones incompatibles. Las palabras de la salida que nunca varían se tratan como constantes. Una relación puede copiar, ordenar y unir campos. No aprende reglas de cálculo arbitrarias ni conversación libre.

I.2 ajusta en XI una probabilidad empírica por método y contexto a partir de sus propias predicciones correctas y fallidas. El peso aprendido cambia la elección de preguntas. El presupuesto, la búsqueda de discrepancias y el criterio de aceptación están programados. La vía de extracción conserva selectores en RVPC2 y la descripción de las relaciones en el grafo. El motor rechaza campos ausentes, anclajes duplicados y explicaciones supervivientes que discrepan. Ante una estructura desconocida puede equivocarse incluso con aparente acuerdo. Si el tamaño de la salida varía, intenta aprender la copia de un campo de longitud variable compuesto de identificadores y signos observados, delimitado por espacios o fin de línea. No admite secuencias de palabras arbitrarias.

La verificación compara las decisiones previas y posteriores con idénticos ejemplos. En los ensayos sintéticos la primera predicción interna no equivale a una respuesta entregada. Solo se cuentan como respuestas conservadoras las salidas aceptadas por el control de ambigüedad. En el caso de Python, el analizador AST proporciona el patrón de referencia sobre declaraciones reales. No forma parte de la inferencia. Las pruebas de nombres con cifras son regresiones posteriores a una corrección.

## Procedencia y corrección

La prueba de nombres compuestos enseña una sola corrección tras reproducir la pérdida de parte del nombre. Vuelve a probar los casos anteriores y reserva 16 nombres compuestos distintos. El soporte para secuencias es una extensión diseñada. El marcador y los separadores se infieren de los ejemplos.

En `data/changes_i9.json` se usan recuentos propios de `git diff --numstat --no-renames` con las tabulaciones convertidas a espacios. Las rutas de entrenamiento, consultas y examen proceden del cambio entre `80b750e` y `326147a`. Se retienen para transferencia las once rutas del cambio de `326147a` a `5df549c`, que se excluyen de las otras particiones. Se descarta una ruta sin extensión. El instructor comprueba que las rutas no se repitan. El paquete de ejecución excluye el archivo de enseñanza y los examinadores.

## Reproducir sobre la base anterior

Con las dependencias preparadas según el README, desde el repositorio y con destinos nuevos, ejecuta lo siguiente.

```bash
python3 integration/genesis_skills/verify_induction_i9.py base-i8.sqlite nueva-i9.sqlite resultados
python3 integration/genesis_entry/verify_upgrade.py base-i8.sqlite nueva-i9.sqlite
python3 integration/genesis_entry/package.py nueva-i9.sqlite distribucion
python3 integration/genesis_entry/verify_package.py distribucion
```

La colección de 625 objetivos se conserva. Los ejercicios antiguos, los operadores implementados y las relaciones aprendidas se informan por separado. Esta edición no acredita 625 habilidades completas.
