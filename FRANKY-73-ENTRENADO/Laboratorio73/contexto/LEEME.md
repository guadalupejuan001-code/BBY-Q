# Reproducir el entrenamiento y los dos cortes

Trabaja en la carpeta `FRANKY-73-ENTRENADO` incluida en el ZIP, con Bash, GNU coreutils, Python 3 y Node 24.22.3. Usa una copia de trabajo y un directorio de salida temporal. Todo el entrenamiento, los ensayos y las comparaciones del chat se ejecutan en local, sin servicios de IA.

## Verificar las evaluaciones

```bash
salida=$(mktemp -d)
sha256sum --quiet -c Pruebas73/contexto/sello.sha256
node Laboratorio73/contexto/reserva.mjs 4
node Laboratorio73/contexto/reserva.mjs 5
node Laboratorio73/contexto/abiertas.mjs "$salida/anteriores"
diff -qr Pruebas73/contexto/repaso "$salida/anteriores"
```

Para repetir un panel, añade `libre`, `cadenas` o `duda` a `reserva.mjs 4` o `reserva.mjs 5`. El [restaurador](../restaurar.mjs) copia el motor y revierte diferencias binarias de los archivos cambiados. Los controles verifican todas las huellas del motor antes y después de cada ronda. La base es `b05da5c`. El corte de la ronda 4 es `2d82ec3` y el de la ronda 5 es `40562c1`. Se verifican los instrumentos y los resultados con `SELLO.sha256` y `RESULTADOS.sha256`. Las lecturas manuales se conservan como documentos de revisión. Los programas vuelven a generar las salidas y las notas automáticas.

La ronda 4 pasó a desarrollo tras abrirla. Para aplicar esa prueba ya conocida a la segunda versión usa `node Laboratorio73/contexto/reserva.mjs 4 --repaso`. Este modo actualiza la carpeta `Pruebas73/contexto/retiradas`. Mantiene el corrector original con el fallo de normalización documentado en [cadenas](../../Pruebas73/examen4/cadenas/README.md). Interpreta sus resultados con esa reserva.

## Repetir el ajuste y sus controles

```bash
node Laboratorio73/contexto/arbitraje/entrenar.mjs
node Laboratorio73/contexto/barrido.mjs "$salida/desarrollo" desarrollo 30
node Laboratorio73/contexto/barrido.mjs "$salida/validacion" validacion 36
diff -qr Pruebas73/contexto/arbitraje/desarrollo "$salida/desarrollo"
diff -qr Pruebas73/contexto/arbitraje/validacion "$salida/validacion"
node Laboratorio73/contexto/confianza.mjs > "$salida/confianza.json"
cmp "$salida/confianza.json" Pruebas73/contexto/confianza.json
node Laboratorio73/contexto/observaciones.mjs > "$salida/observaciones.json"
cmp "$salida/observaciones.json" Pruebas73/contexto/observaciones.json
node Laboratorio73/contexto/procesos.mjs > "$salida/procesos.json"
cmp "$salida/procesos.json" Pruebas73/contexto/procesos.json
node --test --test-concurrency=3 Laboratorio{72,73}/*.test.mjs Laboratorio73/entrenamiento/*/*.test.mjs $(find Laboratorio73/{contexto,profundizacion} -name '*.test.mjs' | LC_ALL=C sort)
```

`entrenar.mjs` vuelve a calcular pesos y umbral y compara los archivos. El argumento opcional `--guardar` escribe los parámetros. Si entrenas un modelo diferente hazlo en otra copia y prepara un corte nuevo. `FRANKY_SIN_FOCO=1` desconecta la selección de atributos abiertos y la elipsis que depende de ella. `FRANKY_SIN_CONTEXTO=1` desactiva el arbitraje nuevo. Para una comparación exacta con la base usa el restaurador.

`procesos.mjs` también acepta las rutas de los instaladores anterior y nuevo, en ese orden. Emplea perfiles temporales. Para repetir el inventario usa `node Laboratorio72/habilidades.mjs . "$salida/ids"` y después `node Laboratorio72/habilidadesPlanes.mjs "$salida/ids"`.

## Continuar las campañas

```bash
node Laboratorio73/profundizacion/campana.mjs "$salida/fuzz" 872611
diff -qr Pruebas73/contexto/fuzz "$salida/fuzz"
node Laboratorio73/profundizacion/campana.mjs "$salida/fuzz" 872611 investigacion 3
node Laboratorio73/profundizacion/campana.mjs "$salida/siguiente" 872612
```

Cada familia conserva un resumen y los índices comprimidos de sus fallos. Al interrumpir con Ctrl+C y repetir con la misma carpeta, la misma semilla y las mismas dependencias, el programa reutiliza las familias completas y empieza de nuevo las incompletas. Usa otra carpeta al modificar cualquier dependencia. El número tras el nombre de familia reconstruye un caso individual.

Para seguir investigando, agrupa los errores por el primer paso sin evidencia. Crea cambios mínimos que inviertan la solución y controles que eliminen la posibilidad de inferirla. Repite las pruebas anteriores, guarda el código en Git y calcula las huellas antes de redactar nuevas familias. Entrega a otros evaluadores únicamente la interfaz del chat, con perfiles separados. Verifica las respuestas de referencia, las negaciones y las variantes de mayúsculas antes del sellado. Una vez leídas las preguntas, conserva el panel como regresión y utiliza un panel nuevo para medir generalización.
