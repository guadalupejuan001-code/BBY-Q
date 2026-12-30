# Confianza de las afirmaciones de Genesis

[El calibrador](../../../codigo37/app/ajustarConfianzaDialogo73.mjs) estima la probabilidad de que sea correcto el **valor** propuesto al contestar una pregunta. Devuelve una copia del resultado con `confianza`, `confianzaOriginal` y `calibracion`. Conserva el texto, valor, estado, pasos y evidencia. La probabilidad se obtiene con una sigmoide y se publica sin recortes. No interviene en la selección del lector ni provoca abstenciones. Un valor nulo conserva su puntuación previa. Cero y falso sí son valores.

## Qué se entrenó

La base fue `82c3b7351d60123c1aa4c2365175e9fd6c54963a`. [El observador](observar.mjs) verifica la huella del sello de contexto y cada archivo de la aplicación. Dos accesos de lectura, añadidos únicamente en memoria, exponen la pregunta efectiva y las últimas 24 cláusulas del lector durante la reproducción de cada historia. Cada sesión comienza vacía. El oráculo se aplica después de recibir la respuesta del motor.

- Los nueve paneles publicados de las rondas 1 a 4 aportan 598 consultas. Las [23 familias sintéticas](variaciones.mjs) aportan 253, incluidas sustituciones de protagonistas, cambios de información, distractores, desacuerdos, dependencias y datos insuficientes. El ajuste reúne 851 consultas de 223 familias. Hubo 533 afirmaciones, 410 con el valor esperado, 231 abstenciones y 87 consultas fuera del ámbito de la medición.
- [La etiqueta](paneles.mjs) exige que el valor contenga una alternativa aceptada del oráculo, como palabra o expresión completa, y excluye la alternativa rival. La comprobación normaliza mayúsculas y acentos. En controles sin respuesta única toda propuesta de valor cuenta como error. Esta aproximación puede aceptar respuestas incompletas y rechazar paráfrasis correctas.
- [Los 36 rasgos](../../../codigo37/app/rasgosConfianzaDialogo73.mjs) representan la puntuación inicial, el estado y la estructura de la derivación, el alcance de las citas, la coincidencia entre pregunta, valor y cláusulas, y las revisiones posteriores. Son cantidades, proporciones e indicadores. El modelo no almacena nombres, oráculos, identificadores de casos, palabras de las respuestas ni nombres de métodos.
- [El estimador](ajuste.mjs) ajusta una regresión logística con regularización L2 por Newton. Minimiza la suma de pérdidas logarítmicas más λ/2 por la suma de cuadrados de los pesos, sin penalizar el intercepto. Se dejó fuera cada panel completo por turno para elegir λ entre 0,125, 0,5, 2, 8 y 32. Ganó 8 por pérdida media entre paneles. Las familias y sus variantes no se repartieron entre pliegues. Se volvió a entrenar sobre las 533 afirmaciones.
- [El informe de desarrollo](../../../Pruebas73/estructura/calibracion/desarrollo.json) y [sus filas](../../../Pruebas73/estructura/calibracion/desarrollo.jsonl) usan las predicciones del pliegue excluido. En esa comparación, empleada para seleccionar el modelo, el Brier pasó de 0,1812 a 0,1562 y el ECE de 0,0772 a 0,0536. Hubo retrocesos, por ejemplo en composiciones sintéticas al dejar ese panel fuera por completo.

## Validación en la quinta ronda publicada

El modelo se fijó antes de puntuar las 56 familias de esta ronda. Se excluyeron del ajuste todas sus variantes y seguimientos. Era una prueba ya publicada, con estructuras similares a las de otros paneles. Aquí se evalúa sólo la recalibración del motor de partida. La versión integrada con nuevos lectores necesita otra evaluación.

De 186 consultas hubo 101 afirmaciones medibles (54,3 %), 65 abstenciones, 17 sin respuesta de Genesis y 3 sin pregunta activa. Las 101 afirmaciones coincidieron con el texto registrado por el chat tras quitar espacios exteriores. Los jueces históricos de la versión B rechazaron siete valores aceptados por el oráculo de valor en respuestas con prefijos de atribución o contexto. Los [registros](../../../Pruebas73/estructura/calibracion/validacion.jsonl) conservan ambas notas.

| Criterio | Aciertos | Brier inicial → ajustado | ECE inicial → ajustado | Errores con confianza ≥ 0,80 |
|---|---:|---:|---:|---:|
| Valor | 47/101 | 0,2678 → 0,1894 | 0,2185 → 0,1953 | 11/35 → 1/21 |
| Jueces históricos del chat | 40/101 | 0,2872 → 0,2265 | 0,2878 → 0,2646 | 11/35 → 1/21 |

El Brier es el promedio de los errores cuadráticos de las probabilidades. El ECE promedia por tamaño de grupo la distancia absoluta entre confianza media y fracción correcta en diez intervalos de ancho 0,1, cerrados a la izquierda, incluyendo 1 en el último. Ambas métricas se calculan sobre las afirmaciones. Los umbrales de evaluación miden cobertura sobre las 186 consultas, sin filtrar las respuestas del chat.

| Afirmaciones de mayor confianza | Cobertura | Errores de valor iniciales → ajustados | Errores de los jueces iniciales → ajustados |
|---:|---:|---:|---:|
| 21 | 11,3 % | 5,22 → 1 | 5,22 → 1 |
| 35 | 18,8 % | 11 → 5 | 11 → 11 |
| 51 | 27,4 % | 20 → 12 | 24 → 19 |
| 101 | 54,3 % | 54 → 54 | 61 → 61 |

Si el límite divide un empate, se prorratean los errores del grupo empatado. [El informe completo](../../../Pruebas73/estructura/calibracion/validacion.json) conserva los recuentos, intervalos de fiabilidad, umbrales, comparaciones a igual cobertura y desacuerdos.

**Persiste el exceso de confianza.** La media ajustada es 0,639 y la frecuencia de acierto del valor es 0,465. En cadenas sólo 4 de 31 propuestas fueron correctas y ninguna llegó a 0,80 tras el ajuste. El ECE por valor empeoró en lenguaje libre y en incertidumbre. Un control incompleto recibió «uno de esos platos» con probabilidad 0,808. Las variantes de cada familia están correlacionadas. Estos datos no establecen una probabilidad universal de acierto.

## Reproducción local

Desde la raíz de FRANKY, con Node 24.22.3 y sin variables de ablación `FRANKY_SIN_*`. El laboratorio usa `node:module` para la captura en memoria. El módulo del chat carga los pesos locales y no requiere esos instrumentos.

```sh
node --test Laboratorio73/estructura/calibracion/calibracion.test.mjs
node Laboratorio73/estructura/calibracion/reproducir.mjs
```

El segundo comando restaura la base mediante el restaurador de la distribución, entrena en un directorio temporal y compara byte a byte el modelo y los cuatro archivos de resultados. Si ya se dispone de una copia congelada, se puede indicar su raíz, la carpeta que contiene `codigo37`.

```sh
node Laboratorio73/estructura/calibracion/reproducir.mjs "$BASE"
node Laboratorio73/estructura/calibracion/entrenar.mjs "$BASE" "$DESTINO"
node Laboratorio73/estructura/calibracion/validar.mjs "$BASE" "$DESTINO"
```

Los dos últimos comandos escriben sus archivos por separado. La validación mide [el modelo distribuido](../../../codigo37/app/datos/confianzaDialogo73.json). El reproductor comprueba además su igualdad con el modelo recién entrenado.
