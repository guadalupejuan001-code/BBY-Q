# Repetir o continuar FRANKY 73

Ejecuta las órdenes desde `FRANKY-73/` en el ZIP extraído o en el repositorio. Se usaron Bash, GNU coreutils, Python 3 y Node 24.22.3 para Linux x86-64. El laboratorio de la 73 trabaja localmente. Para aislar los experimentos usa una carpeta de salida nueva y mantén libre el terminal hasta que termine cada orden.

```bash
salida="$(mktemp -d)"
export HOME="$salida"
export NODE_NO_WARNINGS=1
sha256sum --quiet -c Pruebas73/sello73.sha256
node --test --test-concurrency=2 --test-reporter=spec Laboratorio{72,73}/*.test.mjs
```

## 1. Entrenamiento y validación de la política

```bash
node Laboratorio73/entrenar.mjs "$salida/politica.json" >"$salida/aprendizaje.json"
cmp "$salida/politica.json" codigo37/app/datos/politica73.json
cmp "$salida/aprendizaje.json" Pruebas73/validacion/entrenamiento.json
```

Se recorren 8 000 tareas de entrenamiento con semilla 44107 y otras 8 000 de validación con semilla 50239. Se compara el resultado exacto, el error y la abstención en tres consultas finales por tarea. La recompensa suma un punto por acierto, resta dos por error y deja la abstención en cero. La validación congela los ajustes. Comparte el generador con el entrenamiento. El archivo distribuido sólo contiene acumulados por método y categoría.

## 2. Desarrollo y contraejemplos

```bash
node Laboratorio73/campana.mjs "$salida/lote" 701417
diff -rq Pruebas73/desarrollo/lote "$salida/lote"
node Laboratorio73/contrastar.mjs "$salida/lote" >"$salida/revision.json"
cmp "$salida/revision.json" Pruebas73/desarrollo/revision.json
```

Se crean tres trabajadores en primer plano. Para limitar el paralelismo, ejecuta una familia por vez. Por ejemplo, `node Laboratorio73/campana.mjs "$salida/lote" 701417 investigacion`. Las cuotas y las diez claves están en [universos.mjs](universos.mjs). Para examinar el caso de índice 57 usa `node Laboratorio73/campana.mjs "$salida/lote" 701417 investigacion 57`. Se puede repetir cualquier índice de las listas de fallos `*.indices.gz` con su familia y su semilla.

Las diez familias prueban contratos distintos y tienen unidades diferentes. El resumen de cada una contiene los casos, variantes, muestras de fallos, una huella de la traza de entradas y respuestas y un SHA-256 de la lista completa de fallos. Se excluyen entradas idénticas dentro de un bloque con los primeros 64 bits del SHA-256 de la representación de entrada. Puede haber equivalencias por permutación o cambio de escala. Se probaron muchos valores de un conjunto acotado de estructuras. No hay diez millones de habilidades ni diez millones de conversaciones.

Para parar, pulsa Ctrl+C. Se registra el progreso cada 100 000 casos y al terminar cada familia. El mismo comando omite los bloques completos con firma coincidente y rehace desde el principio el bloque que quedó a medias. Una semilla o implementación distinta requiere otra carpeta. `contrastar.mjs` reproduce los cuatro bloques con fallos observados en esta entrega y comprueba primero sus respuestas contra oráculos independientes del motor. Cada caso recibe hasta cuatro medidas distintas de las consultas. El programa conserva los índices pendientes y ejemplos de las trazas. Una familia nueva con errores necesita un protocolo de revisión que corresponda a su oráculo.

## 3. Persistencia, inventario y pruebas heredadas

```bash
node Laboratorio73/procesos.mjs >"$salida/procesos.json"
cmp "$salida/procesos.json" Pruebas73/validacion/procesos.json
node Laboratorio72/habilidades.mjs . "$salida/ids"
node Laboratorio72/habilidadesPlanes.mjs "$salida/ids"
node Laboratorio73/capturas.mjs >"$salida/capturas.json"
cmp "$salida/capturas.json" Pruebas73/validacion/capturas.json
node Laboratorio73/regresion.mjs >"$salida/panel72.json"
cmp "$salida/panel72.json" Pruebas73/regresion/panel72.json
node Laboratorio71/segunda-reserva.mjs codigo37/app/reverse.mjs "$salida/dialogos.json"
node Laboratorio71/ciegas.mjs codigo37/app/reverse.mjs "$salida/ciegas.json"
for n in cruces autonomia contraste metaprueba; do
  node "Laboratorio72/$n.mjs" >"$salida/$n.json"
done
```

La prueba con instaladores se invoca mediante `node Laboratorio73/procesos.mjs /ruta/FRANKY-72.sh /ruta/FRANKY-73.sh` con el ZIP de la 73 junto al segundo instalador. Crea perfiles temporales para las instalaciones. El [inventario](../Pruebas73/auditoria/habilidades.md) usa referencias históricas. La [captura voluntaria](capturas.mjs) se prueba por separado. Los laboratorios de ediciones previas se conservan como documentación y regresiones. Para ejecutar scripts antiguos que requieran archivos históricos ajenos al motor, consulta el árbol de la edición respectiva.

```bash
node --test --test-concurrency=3 --test-reporter=spec codigo37/pruebas/*.test.mjs Laboratorio{54..71}/*.test.mjs Laboratorio{54..71}/test-*.mjs
node --test --test-concurrency=2 --test-reporter=spec codigo37/pruebas/base/*.test.mjs codigo37/app/observa/*.test.mjs
```

En esta rama falta `Pruebas67/regreso.json` y la primera orden anterior termina con estado de error. El [informe](../RESULTADOS.md) identifica la prueba y la omisión por navegador.

## 4. Reproducción de evaluaciones independientes

```bash
node Laboratorio73/reserva.mjs primera >"$salida/primera.log"
cmp "$salida/primera.log" Pruebas73/validacion/primera.log
node Laboratorio73/reserva.mjs segunda >"$salida/segunda.log"
cmp "$salida/segunda.log" Pruebas73/validacion/segunda.log
node Laboratorio73/reserva.mjs desarrollo >"$salida/retirada.json"
cmp "$salida/retirada.json" Pruebas73/regresion/retirada.json
node Laboratorio73/reserva.mjs confirmacion >"$salida/intermedia.json"
cmp "$salida/intermedia.json" Pruebas73/regresion/intermedia.json
node Laboratorio73/reserva.mjs final >"$salida/reserva.log"
cmp "$salida/reserva.log" Pruebas73/validacion/reserva.log
```

Se restauran dos árboles en un directorio temporal. Se verifica cada motor, se copian las entradas y los evaluadores sellados, se generan de nuevo los datos donde procede y se ejecuta primero B y después A. El panel aprendiz ejecuta solo B, la única versión con esa interfaz. El programa compara las huellas de los resultados y vuelve a verificar los motores. Los archivos `restaurar.json.gz` guardan las diferencias de cada versión con el motor final. Esto permite repetir las mediciones sin descargar un repositorio. Para un único panel final, por ejemplo, usa `node Laboratorio73/reserva.mjs final contexto`.

Los modos `primera` y `segunda` reconstruyen los diálogos de las primeras congelaciones con sus propios motores. El panel numérico de la segunda congelación se reproduce en `final`, con la misma implementación de inducción. `desarrollo` y `confirmacion` repiten los problemas ya expuestos sobre el motor final y se guardan como regresiones.

## 5. Próxima campaña

1. Guarda un punto de recuperación y conserva los conjuntos publicados como regresiones. Registra los fallos que se mantienen al reformular, cambiar un solo dato, añadir un distractor o retirar la evidencia.
2. Para continuar desarrollo usa otra semilla y carpeta. Ensaya una mejora en una copia y mide qué resultados correctos se pierden. Compara siempre con el motor anterior y controles de perfil vacío o fuente independiente.
3. Tras elegir el motor, registra el commit, la versión de Node y el manifiesto SHA-256 antes de diseñar el examen. Separa a los evaluadores del código y de las respuestas anteriores. Pide nuevos relatos, relaciones y leyes con entradas lejanas que no tengan equivalente observado en origen.
4. Fija las entradas, respuestas, penalizaciones, controles y umbral de confianza antes de ejecutar. Informa aciertos sobre todas las consultas, cobertura, errores de alta confianza, grupos completos, abstenciones justificadas y cambios pareados. Ante varias leyes compatibles mide el valor informativo de la pregunta y ambos desenlaces. Retira el examen en cuanto se use para corregir.

La reconstrucción de los paquetes se realiza con `python3 codigo37/empaqueta.py "$salida"`. Conserva el árbol original sin registros locales adicionales para comparar bytes con la distribución.
