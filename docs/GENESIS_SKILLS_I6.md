# Genesis I.6 · Aprender con ejemplos y revisar las propias predicciones

Partimos de la [PR 121](https://github.com/guadalupejuan001-code/BBY-Q/pull/121) en `980f04db469d53fa2a26e2a0ff80d386f09706b7`. Este incremento trabaja en BBY Q. Los datos son sintéticos propios y se entrenan localmente. No se despliega en otra máquina. Las pruebas y maestros numéricos están separados del ejecutable de inferencia.

## Uso

En el paquete, deja la semilla junto a la aplicación. Para una cuenta con datos de la entrega anterior, conserva una copia privada antes de actualizar. Estas órdenes aceptan `--db RUTA` antes del comando. La copia de respaldo contiene todas las sesiones de la cuenta local en texto legible.

```bash
python3 BBYQ.pyz respaldo antes-de-i6.sqlite
python3 BBYQ.pyz actualizar
python3 BBYQ.pyz dialogo X
```

La actualización añade modelos y eventos certificados en una transacción. Repetirla conserva la misma raíz. Si una versión local usa identificadores con contenidos distintos, la transacción falla sin sobrescribir tu trabajo. Una base recién creada con este paquete ya contiene los modelos nuevos.

Prueba «¿Dónde fallaste?», «¿Qué paso costó más?», «¿Dónde cambió más?» o «¿Cuándo llegaste a la meta?». En un empate se recupera el primer paso que cumple la condición. Si falta la evidencia, se conserva el paso anterior. Usa `/decir en` o `/decir tecnico` para expresar ese mismo hecho con otro modelo. La selección del estilo es manual. El contenido de las notas y conversaciones no se usa automáticamente como lección.

```bash
python3 BBYQ.pyz inferir '[[1,2,3,4,11],[4,2,7,3,34],[2,5,9,7,53]]' '[7,2,4,5]'
python3 BBYQ.pyz inferir '[[1,1,1,1,2]]' '[2,3,4,5]' '[[7,8,9,2],[6,3,8,7]]'
```

Cada ejemplo contiene cuatro enteros de −32 a 32 y una salida observada. La primera orden obtiene 38. La segunda solicita el resultado de una prueba elegida entre las opciones sin etiqueta. Para continuar se añade el par observado a los ejemplos y se quita la opción usada. Si faltan datos y no hay opciones, el programa puede abstenerse. Las consultas de inferencia no modifican el grafo. La confianza es una estimación sobre tareas similares a las ensayadas.

## Entrenar una regla por composición

La orden `descubrir` abre una tabla local revisada. `integration/genesis_entry/verify_upgrade.py` incluye un generador de ejemplo. El archivo contiene `name`, `rights`, `initial`, `pool`, `max_queries`, `holdout` y `transfer`. Los derechos indican el origen, la licencia y la aprobación. Se admiten datos propios o licenciados y revisados. Cada fila lleva ocho entradas numéricas y una salida. El aprendiz recibe inicialmente de 2 a 64 resultados. Solo recibe una etiqueta de la reserva de consultas cuando ha seleccionado esa entrada. Un examen de 4 a 128 filas y una transferencia de 16 a 4096 filas permanecen separados. Se rechazan cruces de entradas entre los cuatro conjuntos. Una lección solo se publica tras las dos pruebas.

```bash
python3 BBYQ.pyz descubrir Lecciones/Composicion.json
python3 BBYQ.pyz predict page:practica '[[3,4,5,0,0,0,0,0]]'
```

Se espera 37. Los modelos agregados por el usuario se consultan por nombre. La revisión con confianza utiliza el conjunto fijo de 89 reglas transferidas que sirvieron para calibrarla. Agregar una regla requiere nueva calibración antes de incluirla en esa selección. El límite de candidatos de la revisión es 4096 y los lotes se limitan a 128 entradas. No se truncan en silencio.

## Qué aprendió y cómo se midió

| Evidencia | Prueba local y límite |
|---|---|
| discovery | I.3 reutiliza los bancos anteriores. Busca todas las combinaciones por pares de páginas en tres tandas sucesivas de 12, 4 y 2 problemas. Aprende 18 relaciones y supera 2304 casos de transferencia con un evaluador separado. La composición final llega a profundidad tres. |
| review | XI compara las salidas de las 89 reglas numéricas y solicita ejemplos que distinguen hipótesis cercanas. La regla de ordenación y las cuatro categorías de evidencia son diseñadas. I.2 aprende la probabilidad de acierto de cada categoría a partir de 128 resultados de ocho tareas. Cuatro tareas distintas aportan 96 casos de examen. Las seis restantes aportan 384 casos de transferencia. El Brier pasa de 0,25 en frío a 0,0481. Solo la calibración se transfiere entre estos grupos. Las reglas subyacentes ya estaban aprendidas. |
| review | En 96 problemas emparejados con un máximo de cuatro preguntas adicionales, la revisión obtiene 95 correctas, una abstención y ningún error. En orden fijo obtiene 83 y al azar 90. Sin el filtro de probabilidad obtiene 93 aciertos y 3 errores con 69 preguntas frente a 164 con el filtro. Se rechazan 64 reglas desplazadas muy lejos de la distribución. No se garantiza detectar cambios de regla que imiten los ejemplos. |
| focus | A1 aprende la intención en español de 69 preguntas propias. Los selectores de pasos son operadores exactos y se ejecutan solo sobre episodios existentes. El primer desarrollo obtuvo 7/8 por un desequilibrio de «operación». Tras equilibrar el conjunto, se ensayaron 16 formulaciones nuevas en 17 episodios. De 68 consultas, 52 tenían un paso verificable y 16 carecían de él. |
| focus | El generador XI aprende el siguiente token condicionado por canal, acción y cambio observado. Cada estilo recibe 12 oraciones completas, cuatro de examen y cuatro de transferencia fuera de las anteriores. Se prueban 104 reformulaciones sobre hechos. Las distintas realizaciones pueden repetir oraciones. El dominio es pequeño. |
| retention-i6 | Se cotejan los 125 modelos, sus 650 eventos y 134 bloques anteriores. Se repiten 1931 resultados en bases restauradas. La nueva base tiene 147 modelos, 695 eventos y 156 bloques. Hay 58 entradas del catálogo con transferencia acotada y ninguna certificación general. |
| upgrade | Se comprueban apertura de sesiones anteriores, repetición de actualización, revisión, abstención, lección local, integridad y tres rechazos. |

Los perfiles de recuperación que fallaron cinco metas en I.5 permanecen experimentales. Los controles clásicos y los dos criterios de precisión de I-Q se mantienen. No se declara ventaja cuántica.

## Reproducción

Con las dependencias fijadas en [I.4](GENESIS_SKILLS_I4.md), ejecuta la secuencia del [README](../README.md) desde un checkout limpio. `train_i6.sh` reproduce primero I.5 y conserva su grafo en `prior/`. La prueba del paquete usa únicamente los archivos seleccionados por `stage.py`. Cada entrenamiento usa una carpeta de destino nueva. Los controles de conservación de I.4 e I.5 comprueban la línea base anterior a la sustitución de los lanzadores y comparan las diferencias ya aprobadas de la PR 121. La comprobación actual verifica también que el registro de la firma de A1 sea el único añadido en el recorrido del grafo anterior. Los resultados completos están en `build/genesis/*evidence.json`.

## Cuando el banco supera el presupuesto de búsqueda

En `descubrir`, si las combinaciones de páginas superan 64, el transporte calcula una condición necesaria para cada par usando solo los ejemplos iniciales aprobados. Evalúa antes las dependencias completas. Para una salida distinta de 0 y 1 que tampoco está entre los valores disponibles se pueden descartar las comparaciones, terminales y extremos. Una suma, resta, diferencia absoluta o multiplicación necesita que exista el operando complementario en el par. Basta una fila imposible para descartar ese par. El transporte retiene páginas enteras, en su orden, si existe algún par todavía viable. Esto puede dejar trabajo redundante.

El filtro no decide el programa. XI conserva la gramática y la elección de consultas. Si quedan demasiados pares o hay más de 65 536 pares para indexar, la operación avisa antes de pedir datos. Aportar ejemplos más informativos puede resolver el primer caso. El segundo exige ampliar la capacidad del índice. La prueba independiente comprueba 29 733 conjuntos y salidas frente a enumeración directa, dos rechazos por presupuesto y 128 predicciones después de restaurar, contrastadas con la búsqueda sin filtro. Una regla fuera de la gramática sigue pudiendo rechazarse.

## Consultas fuera de los intervalos observados

Cuando todos los ejemplos tienen la primera coordenada por debajo de 16, una regla y esa misma regla más uno a partir de 16 dan las mismas observaciones. Sin una medición fuera de ese rango el programa carece de datos que permitan distinguirlas. Una confianza alta en la hipótesis favorita puede acompañar una respuesta equivocada.

La salida de `inferir` ahora incluye `outside_columns` con los números de las entradas que salen de sus intervalos observados, contando desde uno. Si la lista contiene elementos, aparece una advertencia. Su decisión original se conserva para poder comparar.

`contrastar` usa el mismo motor y exige además que cada coordenada esté entre valores ya vistos y que una hipótesis concuerde con todos los resultados observados. Es una comprobación programada. Si están disponibles, pide ejemplos sin etiqueta que amplíen la cobertura, favorece la mayor cantidad de coordenadas cubiertas y resuelve empates por distancia y orden de entrada. Una vez cubiertos los intervalos, si va a responder y queda una opción más cercana a la consulta que cualquier ejemplo observado, pide esa medición antes de concluir. Usa la suma de diferencias absolutas. Devuelve `value` nulo si falta respaldo. Cuando la comprobación veta la hipótesis, la estimación original queda en `base_confidence`. Si hay contradicción pide revisar los datos mediante el motivo `conflicting_examples`. Hasta una sola medición con ruido puede causar una abstención.

```bash
python3 BBYQ.pyz contrastar '[[1,2,3,4,11],[4,2,7,3,34],[2,5,9,7,53]]' '[7,2,4,5]' '[[5,2,4,6],[9,1,5,7]]'
python3 BBYQ.pyz contrastar '[[1,2,3,4,11],[4,2,7,3,34],[2,5,9,7,53],[9,1,5,7,52]]' '[7,2,4,5]'
```

La primera consulta pide observar el segundo ejemplo propuesto. En esta lección el resultado observado es 52. Con él la siguiente consulta responde 38. Si se observa 53 en su lugar, se abstiene. El rango se comprueba por coordenadas individuales. No detecta todos los huecos ni las interacciones entre varias coordenadas. Las dos órdenes conservan el grafo intacto.
