# Cómo repetir la campaña 60

Usa el ZIP de la edición 60, Linux, Node.js y Python 3 con sus bibliotecas estándar. Las pruebas originales se ejecutaron con Node.js 24.24.0. Todos los comandos se lanzan desde la carpeta FRANKY-60. Los guiones usan perfiles desechables. Algunos ensayos lanzan centenares de procesos. Para evitar interferencias al medir tiempos conviene ejecutarlos en serie.

## Controles de identidad

```bash
sha256sum -c --quiet SHA256SUMS
sha256sum -c --quiet Pruebas60/motor60.sha256
(cd Laboratorio60 && sha256sum -c reserva.sha256 && sha256sum -c frontera.sha256)
salida=$(mktemp -d)
echo "$salida"
```

La aplicación instalada contiene los módulos y datos de `codigo37/app`. Los conjuntos de prueba se incluyen con los guiones de revisión en las fuentes anexas. El proceso de conversación recibe exclusivamente los turnos del caso. Los guiones de evaluación calculan puntuaciones fuera del chat. Este diseño separa el motor de los criterios y respuestas esperadas.

## Conversación

```bash
node Laboratorio59/evaluar.mjs Pruebas59/cierre.json > "$salida/cierre.json"
node Laboratorio59/evaluar.mjs Laboratorio60/reserva.json > "$salida/repaso.json"
node Laboratorio59/evaluar.mjs Laboratorio60/frontera.json > "$salida/frontera.json"
for n in reservada charlas ineditas; do
  node Laboratorio59/evaluar.mjs "Pruebas59/$n.json" > "$salida/$n.json"
done
node Laboratorio59/comparar.mjs 94271 > "$salida/variaciones.json"
```

La edición 59 original puede pasarse al evaluador como segundo argumento con la ruta a su `codigo37/app/reverse.mjs`. El archivo `cierre59.json` es la repetición de los treinta casos de cierre que motivaron el trabajo. Los cinco seguimientos corresponden a X06, X12, X18, X24 y X30.

El primer conjunto nuevo contiene 80 conversaciones. La primera candidata se evaluó antes del análisis de esos fallos. Para repetirla, aplica el siguiente comando a los archivos del ZIP completo. Solo se copian los módulos con las huellas correspondientes a la primera candidata. La ruta devuelta apunta a un directorio temporal nuevo.

```bash
motor=$(python3 -B Laboratorio60/restaurar.py)
node Laboratorio59/evaluar.mjs Laboratorio60/reserva.json "$motor" > "$salida/primera.json"
```

La repetición de las 80 conversaciones tras afinar el motor mide reparación. Las 50 de frontera se escribieron por separado y se probaron después de cerrar la candidata de la segunda ronda. Al aparecer dificultades se hizo un segundo repaso. Su primer resultado se sigue publicando y se puede repetir con el motor que devuelve `python3 -B Laboratorio60/restaurar.py frontera`. La entrega final se evaluó además con 30 diálogos separados de salida, que se repiten con `node Laboratorio59/evaluar.mjs Laboratorio60/salida.json`. Se conserva la revisión de cada etapa por separado. El fichero frontera60.json corresponde al primer intento y frontera-repaso.json al segundo. El conjunto salida se mantuvo fuera del ajuste. Es un conjunto pequeño, creado para esta campaña. No es una certificación externa. Los campos `pasa` y `resumen` de los evaluadores de la edición 59 comprueban expresiones. Las auditorías de la edición 60 examinan el significado de las respuestas frente al criterio de cada caso. Son valoraciones de IA revisables y se conservan separadas de las coincidencias automáticas. Las cantidades se cuentan por caso sin mezclar cohortes.

## Recuperación, conexiones y controles sin la lección

```bash
node Laboratorio60/inventario.mjs > "$salida/inventario.json"
node Laboratorio60/fichas.mjs > "$salida/fichas.json"
node Laboratorio60/menciones.mjs > "$salida/menciones.json"
node Laboratorio60/composiciones.mjs 602491 > "$salida/composiciones.json"
node Laboratorio60/cruces.mjs 608975 > "$salida/cruces.json"
node Laboratorio60/cajas.mjs 884203 > "$salida/cajas.json"
node Laboratorio59/transferencia.mjs 35 602101 > "$salida/transferencia.json"
python3 -B Laboratorio60/bancos.py --muestras 128 > "$salida/bancos.json"
```

El inventario pide el código y coteja que aparezcan el código y el título. La prueba de fichas usa los 468 títulos antiguos en ambas ediciones para mantener el denominador. Sus pistas son palabras de la propia explicación una vez retirado el título. Una coincidencia por pistas mide búsqueda dentro de material conocido. Los enlaces por mención tienen una frase de procedencia, sin verificación de causalidad. Para evaluar la base anterior usa `node Laboratorio60/inventario.mjs ../FRANKY-59/codigo37/app/reverse.mjs` y `node Laboratorio60/fichas.mjs ../FRANKY-59/codigo37/app`.

En las composiciones, cada caso enseña dos funciones afines o cuadráticas y comprueba cada una con dos ejemplos adicionales. La pregunta de transferencia incluye pares de la composición, sin los nombres, con una sola ruta compatible en la búsqueda. Se miden por separado el orden, los pasos y el resultado. La comparación sin lecciones es sobre los mismos casos. En los cruces se retira una premisa de clase dejando las dos equivalencias. Se puntúan cantidad inicial, seguimiento, corrección y resta. Son variaciones generadas con plantillas.

En las cajas se reservan dos listas por tarea. Se usan ejemplos con resultados enteros en el dominio del evaluador. La semilla piloto fue 654711 y la final 884203. En la familia con reglas personales los dos grupos reciben las mismas listas y solo uno recibe las lecciones. La auditoría de bancos compara la ejecución de cada expresión sobre las mismas 128 listas con un cálculo independiente en Python. Las huellas por expresión evitan archivar decenas de millones de salidas. La ejecución de una fórmula dada y la selección espontánea se informan por separado.

## Regresión, instalación y memoria

```bash
python3 -B Laboratorio60/instalado.py > "$salida/instalado.json"
python3 -B Laboratorio60/retencion.py > "$salida/retencion.json"
bash codigo37/pruebas/verificar.sh ../FRANKY-59/FRANKY-59.sh
node Laboratorio59/continuidad.mjs --nombre revision60
```

El verificador también admite ejecución sin el instalador antiguo. En ese caso omite la actualización. Para las 661 comprobaciones históricas sitúa las ediciones completas 53, 55, 56, 57 y 58 como carpetas hermanas de la 60. El guion reutilizado guarda un archivo nuevo en `Pruebas59/previas` y conserva sus nombres de campos. En el resultado de esta ejecución, archivado en `Pruebas60/continuidad.json`, el campo `v59` representa el candidato 60. Compáralo con ese mismo campo de `Pruebas59/previas/final.json` para obtener las diferencias respecto de 59. El campo `v58` siempre es la referencia histórica 58.

Las verificaciones automáticas de integridad de la edición presente están en la raíz y en `Pruebas60`. Las huellas y documentos de `Pruebas59` describen exclusivamente la entrega histórica de la 59. Para regenerar el instalador en una copia de trabajo usa `python3 -B codigo37/empaqueta.py`. Los resultados de las campañas viven en el ZIP completo y no se cargan en la memoria de FRANKY.

## Historial de las revisiones

Después de la prueba de frontera se añadió una revisión de hasta ocho turnos recientes del usuario en el hilo. El verificador conserva también la versión anterior al repaso en `Pruebas60/antes-del-repaso`. Las dos instantáneas se reconstruyen a partir de los módulos sin cambios, sustituyendo solo los de sus manifiestos. Los archivos de resultados de la entrega actual en `Pruebas60` tienen prioridad sobre esos antecedentes.
