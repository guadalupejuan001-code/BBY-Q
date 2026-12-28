# Laboratorio de contexto y descubrimiento

Usa Bash, Python 3, GNU coreutils y Node 24.22.3. Los comandos se ejecutan en la raíz de `FRANKY-73-ENTRENADO`. La base A es `1801c9c837598acea72888e3ac7d3ec06738bdf5`. El primer motor se congeló en `362ec7eee5705c5801d7ccff33a7763a2e9382bd` y la segunda ronda en `23f49cb6861eaa6e5add90a63031a2e26056490f`. B se refiere al motor de su ronda. La comparación puede hacerse desde el ZIP sin acceso a Git, credenciales ni servicios externos.

## Volver a evaluar

```bash
sha256sum --quiet -c Pruebas73/profundizacion/sello.sha256
node Laboratorio73/profundizacion/reserva.mjs
node Laboratorio73/profundizacion/procesos.mjs
node --test --test-concurrency=3 Laboratorio{72,73}/*.test.mjs Laboratorio73/entrenamiento/*/*.test.mjs Laboratorio73/profundizacion/*/*.test.mjs
```

Para un solo panel añade su nombre al comando `reserva.mjs`. Para verificar una actualización instalada añade a `procesos.mjs` las rutas absolutas de los dos instaladores, primero el de `1801c9c` y luego el actual. Deja el ZIP actual junto al instalador actual con el mismo nombre base.

El [restaurador](../restaurar.mjs) hace dos copias temporales. Deshace en A las modificaciones de `codigo37` mediante las diferencias binarias guardadas en [base](../../Pruebas73/profundizacion/base/), coteja ambas listas SHA-256 y repite la comprobación al finalizar. `reserva.mjs` instala sólo los archivos de entrada sellados, el manual y las listas de huellas. Genera las salidas de nuevo y exige coincidencia byte por byte. El panel de secuencias utiliza sólo B porque A carece de esa interfaz. Los reproductores de campañas anteriores siguen disponibles.

La primera ronda usa `libre`, `mundos` y `reglas`. La segunda usa `contexto`, `transferencia` y `secuencias`. Las instrucciones de ejecución directa en cada README se refieren a su propio corte. Para conservar los resultados originales usa el reproductor anterior, que restaura todos los cortes automáticamente. En la segunda ronda también se puede volver sobre las dos pruebas de lenguaje de la primera con `node Laboratorio73/profundizacion/reserva.mjs --actual libre mundos reglas`. Esta operación regenera los cuatro archivos del [repaso abierto](../../Pruebas73/profundizacion/repaso/) y verifica que las nuevas salidas numéricas coincidan con las originales. El [delta del primer corte](../../Pruebas73/profundizacion/corte1/) se deshace antes del de la base.

Para reproducir **controles abiertos** con sus oráculos históricos

```bash
salida=$(mktemp -d)
node Laboratorio73/profundizacion/regresion.mjs "$salida"
diff -r Pruebas73/profundizacion/abiertas "$salida"
```

## Qué se aprendió

* [Lector cotidiano](cotidiano/README.md). Selección de argumentos con rechazo, calibrada en una partición de desarrollo. La variable `FRANKY_SIN_COTIDIANO=1` permite medir el efecto directo del lector.
* [Contraste](contrastes/ajustar.mjs). Se alinean dos proposiciones y se busca qué lado señala la evidencia. Una regresión logística sobre 28 rasgos de concordancia, relación y contexto puntúa las propuestas. Se entrenó con 24.000 escenas, semilla 170832. Las 6.000 de control usan semilla 331598, otro alfabeto para los términos ficticios y otras construcciones. El generador y el diseño son compartidos. El [registro](../../Pruebas73/profundizacion/contrastes/desarrollo.json) separa respuestas correctas, omisiones, errores y rechazos. Una falta de candidato cuenta como rechazo en los controles negativos del módulo aislado. `FRANKY_SIN_CONTRASTES=1` lo desactiva.
* [Fuentes](vigencia/README.md). La resolución de testimonios combina predicados, tiempos, fuentes y rectificaciones en la memoria del hilo. Se puede omitir con `FRANKY_SIN_VIGENCIA=1`. `FRANKY_SIN_PROFUNDIZACION=1` omite el conjunto nuevo de lectores. Las órdenes numéricas y textuales explícitas tienen una ruta propia.
* [Descubrimiento numérico](induccion/README.md). La ampliación de búsqueda y la calibración se miden por separado con 7.560 tablas para el ajuste y 1.440 en control. `FRANKY_SIN_DESCUBRIMIENTO=1` omite el buscador adicional. Las variables de diagnóstico se aplican en procesos Node directos. Los lotes crean su propio entorno aislado.
* [Secuencias](../../codigo37/app/secuencias73.mjs). El aprendizaje de cada tarea ocurre al recibir los ejemplos. Se generan operaciones de posición, orden, repetición, selección y reescritura delimitada por anclas únicas. Se prueban también composiciones y concatenaciones. La búsqueda une prefijos compatibles de todas las salidas y compara los programas de menor coste conservados. Se limitan el trabajo a 70.000 expansiones, el coste a 24, las piezas por programa a 10, las vías parciales por posición a 12 y las finales a 64. El acuerdo entre las vías retenidas no garantiza que la regla sea identificable. El perfil conserva observaciones y vuelve a inducir el patrón. Las preguntas de sondeo maximizan el número de salidas diferentes dentro de la lista propuesta.

Para repetir el entrenamiento de los lectores trabaja en una copia del ZIP. Los siguientes comandos vuelven a escribir los archivos de parámetros y registros en esa copia.

```bash
node Laboratorio73/profundizacion/cotidiano/entrenar.mjs
node Laboratorio73/profundizacion/cotidiano/evaluar.mjs
node Laboratorio73/profundizacion/contrastes/ajustar.mjs
tmp=$(mktemp -d)
node Laboratorio73/profundizacion/induccion/entrenar.mjs "$tmp/modelo.json" > "$tmp/ajuste.json"
cmp "$tmp/modelo.json" codigo37/app/datos/descubrimiento73.json
node Laboratorio73/profundizacion/induccion/validar.mjs > "$tmp/validacion.json"
cmp "$tmp/validacion.json" Pruebas73/profundizacion/induccion/validacion.json
sha256sum --quiet -c Pruebas73/profundizacion/sello.sha256
```

## Lectores de la segunda ronda

* [Selección y descarte](eleccion/README.md), [concordancia entre fuentes](discordancia/LEEME.md) y [composición de relaciones](enlaces/LEEME.md). Estos lectores son simbólicos. Los casos abiertos de la primera ronda ya se habían consultado al desarrollarlos.
* [Orden](../../codigo37/app/ordenContexto73.mjs). Para una cadena dirigida se comprueba que no haya bifurcaciones. Las relaciones parciales se cierran por transitividad y se calcula el intervalo de posiciones posibles de cada elemento. Dos tablas de asignaciones pueden unirse por el conjunto de símbolos compartidos. Los intercambios modifican sólo la copia del hilo.
* El enrutador mantiene los vetos de privacidad. Datos que parecen una dirección o una clave pueden anular una premisa ficticia. No cambies esos controles para elevar una nota.

```bash
node Pruebas73/profundizacion/enlaces/prueba.mjs
node Laboratorio73/profundizacion/eleccion/variar.mjs
FRANKY_CHROMIUM="$(command -v chromium)" node --test --test-concurrency=3 codigo37/pruebas/*.test.mjs Laboratorio{54..71}/*.test.mjs Laboratorio{54..71}/test-*.mjs
node --test --test-concurrency=2 codigo37/pruebas/base/*.test.mjs codigo37/app/observa/*.test.mjs
```

La prueba de regresión 68 requiere colecciones antiguas que no acompañan al proyecto. El [registro de verificación](../../Pruebas73/profundizacion/verificacion.json) recoge la incidencia. Se puede volver a medir el inventario con `node Laboratorio72/habilidades.mjs . "$tmp/ids"` y `node Laboratorio72/habilidadesPlanes.mjs "$tmp/ids"` tras definir `tmp=$(mktemp -d)`.

## Campaña de regresión

```bash
lote=$(mktemp -d)
lab=Laboratorio73/profundizacion
node "$lab/campana.mjs" "$lote" 999538
node "$lab/contrastar.mjs" "$lote" > "$lote/contraste.json"
node "$lab/contrastar.mjs" "$lote" "$lote/contraste.json" > "$lote/contraste2.json"
diff -r Pruebas73/profundizacion/campana/nueva "$lote"
```

El generador [universos](../universos.mjs) produce diez familias. Se descartan entradas duplicadas por bloque. Se pueden reanudar familias completas al repetir el comando con la misma semilla y directorio. Se verifican la firma del generador y sus dependencias directas, y el listado comprimido de índices fallidos. Un bloque parcial vuelve a empezar. Para la referencia se utilizó `Laboratorio73/entrenamiento/campana.mjs` desde el árbol exacto de `1801c9c` y la misma semilla. Las huellas de las trazas permiten comparar la sucesión de entradas, respuestas y oráculos.

Para recuperar un caso concreto se indican la familia y el índice original. La segunda línea abre una campaña de desarrollo con otra semilla y una sola familia.

```bash
node "$lab/campana.mjs" "$lote" 999538 invencion 170
node "$lab/campana.mjs" "$(mktemp -d)" 1640929 investigacion
```

Los dos contrastes vuelven a estudiar los fallos con observaciones adicionales de los generadores conocidos. Se excluyen las entradas de prueba. Los registros separan predicciones, contraejemplos e índices pendientes. Estos diagnósticos no se suman al resultado inicial y no escriben en un perfil.

## Continuar sin contaminar los exámenes

1. Conserva la rama, la lista de huellas, el ZIP y los expedientes del examen actual. Guarda una copia del perfil de trabajo en privado.
2. Usa como desarrollo cualquier panel que abras. Prioriza las familias fallidas completas, las respuestas seguras sin fundamento y los casos en que cambia el referente sin cambiar las palabras principales. Añade un control de ausencia de datos por cada par nuevo.
3. Separa generadores, vocabularios y familias de ajuste, selección y validación. Conserva también las ejecuciones que empeoren y mide el rendimiento con cada lector desactivado.
4. Al modificar el motor, crea otro corte y conserva la diferencia reversible con el anterior. Haz un commit antes de pedir problemas nuevos a evaluadores que sólo conozcan la interfaz.
5. Fija los oráculos y las huellas de cada instrumento antes de usar ambos motores. Si corriges un instrumento tras leer salidas, conserva el resultado original como histórico y retira ese examen de la reserva. Repite el proceso con problemas nuevos.

No se programan tareas. Las campañas terminan al completar la cuota y se pueden detener con Ctrl+C.
