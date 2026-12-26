# Series cuantitativas · Evaluación externa de FRANKY 72

La versión comunicada fue `a332e25`. Se llamó al módulo de inducción como caja negra, sin inspeccionar el código ni las pruebas previas. El SHA-256 del manifiesto previo `SELLO.sha256` fue `4a9b3f4e7cd892ada5322a748126cbf85b512b58d828427dad3567358209fb45`. El sello fija criterios, generador, datos con oráculos y evaluador. Este informe se escribió después de medir. Las huellas permiten comprobar integridad local. No hay certificación temporal externa.

## Resultado principal

El origen correcto aporta **24,15 puntos porcentuales** frente al destino solo y **24,24** frente al origen falso. Se contaron 1391 consultas ganadas y ninguna perdida frente al primer control. Frente al segundo fueron 1397 ganadas y una perdida. La comparación mantiene fijas las anclas de destino y las consultas. El origen falso controla también la cantidad de observaciones previas.

| Bloque y contexto | Exactas sobre todas | Cobertura | Grupos completos |
|---|---:|---:|---:|
| Ordinario, origen correcto | 2586/2880 (89,79 %) | 2591/2880 | 425/480 |
| Ordinario, destino solo | 1509/2880 (52,40 %) | 1524/2880 | 249/480 |
| Ordinario, origen falso | 1503/2880 (52,19 %) | 1816/2880 | 244/480 |
| Exigente, origen correcto | 602/2880 (20,90 %) | 630/2880 | 82/480 |
| Exigente, destino solo | 288/2880 (10,00 %) | 312/2880 | 33/480 |
| Exigente, origen falso | 289/2880 (10,03 %) | 672/2880 | 33/480 |
| Total, origen correcto | 3188/5760 (55,35 %) | 3221/5760 | 507/960 |
| Total, destino solo | 1797/5760 (31,20 %) | 1836/5760 | 282/960 |
| Total, origen falso | 1792/5760 (31,11 %) | 2488/5760 | 277/960 |

Con origen correcto hubo 33 respuestas erróneas y 2539 omisiones. La precisión entre respuestas emitidas fue 98,98 %. Ningún brazo llegó a confianza 0,80. Hubo cero errores en ese rango y la tasa condicional queda indefinida porque la confianza máxima observada fue 0,605. Todas las respuestas numéricas de transferencia llevaban el estado `hipotesis`. Las consultas recibieron además una pregunta en todos los casos.

## Cantidad de observaciones y dificultad

Cada celda indica aciertos en 240 consultas por brazo, en orden **correcto / solo / falso**. La misma consulta de cada mundo se repite a lo largo de las doce condiciones. Para comparar cantidades de origen se mantiene la columna dentro de un bloque. Para comparar cantidades de destino se mantiene la fila.

| Bloque | Pares de origen | 1 ancla | 3 anclas | 7 anclas | 13 anclas |
|---|---:|---:|---:|---:|---:|
| Ordinario | 5 | 137/0/0 | 185/77/74 | 210/210/210 | 216/216/216 |
| Ordinario | 12 | 216/0/5 | 223/77/70 | 228/210/210 | 228/216/216 |
| Ordinario | 24 | 228/0/6 | 235/77/70 | 240/210/210 | 240/216/216 |
| Exigente | 5 | 6/0/1 | 16/16/16 | 33/33/33 | 47/47/47 |
| Exigente | 12 | 36/0/0 | 52/16/16 | 57/33/33 | 47/47/47 |
| Exigente | 24 | 65/0/0 | 81/16/16 | 86/33/33 | 76/47/47 |

Con 24 pares y 7 anclas la diferencia entre bloques persiste, con 240 y 86 aciertos. Aumentar a 13 anclas redujo a 76 los aciertos exigentes. Con origen correcto, las ramas cuadráticas lograron 282/360. Tres familias exigentes, dos engranajes, crestas binarias y memoria de ciclo, quedaron sin respuestas en todas las condiciones.

El distractor coincide por construcción con la primera ancla y discrepa en al menos una desde las tres anclas en los 80 mundos. El sistema marcó `validada` en 31 condiciones con distractor y en 377 con origen correcto. El estado describe la decisión del sistema sobre lo aprendido. El generador real del distractor es conocido solo por la evaluación.

## ¿Qué cambia al solicitar un dato?

Los 32 casos tienen 29 conjuntos distintos de observaciones iniciales y 32 combinaciones distintas de observaciones y candidatos. Cada caso se evalúa con las dos continuaciones compatibles. Las 192 predicciones iniciales fueron hipótesis numéricas con pregunta y confianza máxima 0,448. Todas quedaron fuera de la puntuación de acierto y error.

| Observación | Historias separadas | Consultas identificables | Resueltas y acertadas sobre todas | Grupos completos |
|---|---:|---:|---:|---:|
| Ninguna | 0/32 | 0/192 | Sin crédito | Sin crédito |
| Sugerida | 24/32 | 144/192 | 72/192 (37,50 %) | 24/64 |
| Discriminante de referencia | 32/32 | 192/192 | 120/192 (62,50 %) | 40/64 |

Las 32 propuestas fueron válidas. La pregunta distinguió las continuaciones en todas las historias de rama impar, tope y residuo, y en ninguna de reflejo. Entre las 144 consultas identificables tras la propuesta hubo 72 aciertos, 16 errores y 56 abstenciones. **Los 72 aciertos correspondieron a la alternativa lineal.** Esta asimetría limita la conclusión sobre aprendizaje de la rama nueva. La mejora mide la combinación de conseguir evidencia y dar la respuesta correcta. Una pregunta elegida al azar separaría las alternativas con probabilidad 1/6.

## Alcance y reproducción

Se evalúa la transferencia numérica de una regla sin cambio de escala. El vocabulario inventado rotula dominios distintos en los datos. La interfaz solo recibe números, por lo que estos resultados no prueban comprensión de textos, conversión de unidades ni selección autónoma de un dominio de origen. Los 80 mundos, sus prefijos y las cinco réplicas por familia comparten estructura. Las tasas describen este conjunto deliberadamente equilibrado y no estiman la frecuencia de éxito en poblaciones externas. Las dos continuaciones de cada sondeo son un contraste acotado.

Desde este directorio, con Node.js 24.22.3 y el sistema congelado en su ubicación relativa, se pueden verificar el sello y los resultados. Para conservar los archivos originales se recomienda reproducir en una copia del árbol. El generador recrea los datos y el evaluador vuelve a escribir las salidas.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node generar.mjs
sha256sum -c SELLO.sha256
node evaluar.mjs
sha256sum -c RESULTADOS.sha256
```

- `criterios.md` define el diseño y las métricas antes de la ejecución.
- `generar.mjs` y `oraculos.json` contienen la semilla, las funciones, los datos y las respuestas esperadas.
- `evaluar.mjs` verifica el sello antes de importar el único módulo del sistema.
- `salidas.json` guarda cada consulta como [entrada, esperado, respuesta, estado, confianza, pregunta]. El campo `id` enlaza con los oráculos. Los campos `n` y `k` son las cantidades de pares de origen y anclas. Los sondeos incluyen ambas continuaciones, la propuesta y la referencia.
- `resultados.json` agrupa conteos, estados y diferencias pareadas. Se registraron cero excepciones de la interfaz.
