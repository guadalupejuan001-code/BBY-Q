# Comprobación diferencial de analogías entre grafos

Campaña de desarrollo de `analogiaRed73({origen,destino,foco})`, ejecutada en Linux con Node 24.22.3 y un núcleo lógico. Se comparan mundos hechos de ternas dirigidas de la forma [entidad, relación, entidad]. El foco es una entidad del origen. La pregunta pide todas sus posibles imágenes en el destino. Este ensayo usa directamente el módulo local. No mide conversación, transferencia a otras tareas ni rendimiento en un examen inédito.

## Resultado de desarrollo

La revisión coincidió con el oráculo en las 131.072 consultas. Se comprobaron 141.957 candidatos y los testigos de las 31.182 consultas con respuesta única. El oráculo ensayó 2.772.336.474 pares de permutaciones y encontró 4.743.289 biyecciones que conservaban todos los hechos.

| Resultado de referencia | Consultas | Discrepancias en la revisión |
|---|---:|---:|
| Incompatible | 70.447 | 0 |
| Una imagen del foco | 31.182 | 0 |
| Varias imágenes del foco | 29.443 | 0 |

En 6.068 casos las simetrías permitían varias biyecciones con una sola imagen del foco. Hubo 35.807 orígenes con bucles y 47.052 consultas con algún nombre compartido entre entidades y roles. El generador descartó 332 repeticiones antes de asignar vocabulario. La auditoría confirmó 2.048 entradas etiquetadas distintas por bloque. Las 64 huellas de entrada coincidieron con la primera ejecución y sólo cambiaron las huellas de salida de los bloques 41 y 58. La repetición con refinamiento individualizado en la segunda congelación volvió a contrastar el mismo conjunto completo. No se suman las repeticiones.

## Reproducir la campaña

Desde la raíz de FRANKY 73 se pueden verificar las huellas de la campaña archivada, probar el oráculo, auditar los bloques y reproducir cualquier caso. La comprobación de bloques regenera las entradas y detecta repeticiones incluso si cambia el orden de las ternas. El ejemplo usa el índice 38, donde ocho biyecciones dan cuatro respuestas distintas.

```sh
lab=Laboratorio73/estructura/analogias
datos=Pruebas73/estructura/analogias
sha256sum -c "$datos/SELLO.sha256"
node --test "$lab/oraculo.test.mjs"
node "$lab/verificar.mjs" "$datos"
node "$lab/campana.mjs" "$datos" 7310121 64 38
node "$lab/campana.mjs" "$datos" 7310121 64 fallos
```

Para repetir el cálculo con el motor actual se usa otra carpeta. Elija un núcleo disponible si el 3 no está permitido por el entorno. En sistemas sin `taskset` se puede ejecutar directamente `node`. El proceso de la campaña recorre los bloques en serie.

```sh
salida="$(mktemp -d)"
taskset -c 3 node "$lab/campana.mjs" "$salida" 7310121 64
cmp "$datos/resumen.json" "$salida/resumen.json"
node "$lab/verificar.mjs" "$salida"
```

El programa termina con código 1 después de guardar el resumen si hay discrepancias, incluidas las búsquedas inconclusas por presupuesto. Para reanudar se repite la misma orden con la misma carpeta. Cada bloque se publica mediante un cambio de nombre tras completar la escritura y se reutiliza sólo si su sello, semilla, versión y tamaño coinciden. Un corte durante el cálculo requiere repetir como máximo 2.048 casos. Los índices empiezan en 0. La opción `fallos` reconstruye las consultas discrepantes y emite una línea JSON con entrada, referencia y respuesta por caso.

## Qué se contrasta

[El generador](generar.mjs) usa la semilla 7310121 y 64 bloques de 2.048 consultas. Un generador xorshift32 por bloque baraja vocabularios e inserción de hechos. El origen contiene de tres a ocho entidades y de uno a cuatro roles. Las doce familias incluyen grafos desconectados, estrellas, caminos, ciclos, grafos bipartitos, arcos paralelos y bucles. Se cambia el vocabulario, el sentido de arcos, sus roles, extremos o cantidad, y a veces se genera el destino independientemente. Los nombres de roles y entidades pueden coincidir, pero pertenecen a espacios distintos. Una mutación puede conservar la estructura. El resultado esperado se determina siempre a partir de las ternas finales.

Se rechazan repeticiones de la combinación de origen, destino y foco en cada bloque antes de asignar los nombres de texto. La firma usa los índices de los dos grafos y ordena sus ternas. También se auditan las entradas ya nombradas. Pueden repetirse topologías isomorfas e incluso los mismos grafos si cambia el foco.

[El oráculo independiente](oraculo.mjs) enumera el producto de las permutaciones de entidades y de relaciones. Descarta de entrada los pares con cantidades distintas de entidades, roles o hechos. En los demás casos exige que cada terna traducida pertenezca al destino. Al haber igual número de ternas distintas y traducciones biyectivas, esto demuestra igualdad de los dos conjuntos. La referencia agrupa las traducciones válidas por imagen del foco y compara el conjunto completo de candidatos, incluido el vacío. Para respuestas únicas se verifica además que el testigo dado por el motor sea biyectivo, conserve todas las ternas y lleve el foco al valor comunicado.

Los bloques guardan huellas SHA-256 separadas de las entradas y de las parejas de resultados, junto con los índices de discrepancias. El [resumen](../../../Pruebas73/estructura/analogias/resumen.json) conserva los sellos de los bloques. Las permutaciones contabilizadas son tentativas del oráculo. El número de biyecciones sólo incluye las que preservan la totalidad de los hechos.

## Qué motivó la segunda ejecución

El piloto de 2.048 consultas recorrió 40.853.616 combinaciones de permutaciones sin discrepancias. Ese bloque forma parte de la serie completa y se cuenta una sola vez. La primera campaña de 131.072 consultas detectó dos búsquedas agotadas por presupuesto, en los índices 85969 y 120378. En ambos casos FRANKY devolvió un valor nulo. El oráculo comprobó 120.960 combinaciones en cada uno y no encontró una sola traducción compatible.

Los dos ejemplos tienen siete entidades y cuatro relaciones. En el origen hay siete pares ordenados de entidades, cada uno con cuatro roles. Tras cruzar dos aristas, el destino tiene nueve pares ordenados con multiplicidades 1, 1, 3, 3, 4, 4, 4, 4 y 4. Los grados de entrada y salida se conservan, pero esas multiplicidades impiden una biyección. El motor revisado compara tres proyecciones de pares antes de buscar correspondencias. Se puede inspeccionar cada caso directamente.

```sh
node "$lab/campana.mjs" "$datos" 7310121 64 85969
node "$lab/campana.mjs" "$datos" 7310121 64 120378
```

Los bloques publicados corresponden a la última ejecución, que incorpora además el [refinamiento individualizado](../simetria/LEEME.md). La incidencia se conserva en esta lectura de desarrollo. La huella interna del primer resumen fue `73182df55dd0a3d4661b97762a039db636f2e30ef59ce4baae634aeb5ba234a7`. Para comprobar la identidad de las entradas se unen en orden las 64 huellas de entrada de los bloques, cada una seguida de un salto de línea. El SHA-256 de la secuencia en la primera campaña fue `2d7d281e85940b98309e1f09757831feb72228e17dce309d41c862325e9a99e9`.
