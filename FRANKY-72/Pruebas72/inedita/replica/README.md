# Réplica independiente · Banco Cauce

Se preparó la reserva a partir del contrato público de inducción, predicción y transferencia, sin inspeccionar las implementaciones, pruebas ni informes. Se congelaron el generador, el banco completo con oráculos, el protocolo y los dos programas de evaluación antes de la primera ejecución. El SHA-256 de `SELLO.sha256` comunicado antes de ejecutar fue `3bf271737edb4c270f8baee6b3c200ff88ca1b8cc0a07b820f99b51c25de19b2`.

## Reproducción

Se usó Node.js 24.22.3 y la utilidad sha256sum de GNU. Desde este directorio de una copia de trabajo que contenga el código B de `9295a51`, con A de `509ac04` extraída en otra carpeta, se puede repetir la secuencia siguiente. Sustituya la ruta de A por la de su copia. Conviene conservar el árbol de archivos de ambas versiones para que puedan resolver sus importaciones. Los programas vuelven a escribir los archivos de resultados.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node generar.mjs
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A /ruta/a/la/copia-A/codigo37/app/induccion72.mjs
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El archivo `reserva.json` incluye los dos orígenes de 64 pares, los cinco ejemplos de destino y los oráculos de cada grupo. La condición de 24 usa los 24 pares centrales. Las salidas de cada versión conservan las respuestas por consulta. En `resultado.json` las claves 24 y 64 separan los tamaños. Cada una contiene el resumen global y las 16 familias. Los campos `desde_solo` y `desde_distractor` miden el cambio al pasar del respectivo control a la transferencia. En 64, `desde24` registra los cambios al ampliar el origen. En `fallos.json` se puede buscar cada fallo por versión, tamaño, modo, identificador y abscisa. El archivo `CRITERIOS.md` especifica los denominadores.

## Límites

Los 48 grupos comparten codificaciones y se derivan de 16 reglas elegidas a mano. Cinco observaciones admiten múltiples extensiones y el oráculo fija solo una de ellas. La condición de 64 añade valores más alejados de cero sin cambiar el paso de muestreo, así que también modifica el rango observado. El distractor puede compartir propiedades con la regla correcta. Una ventaja sobre los controles mide el efecto del origen en este banco y por sí sola no identifica el mecanismo interno. Los resultados no estiman un rendimiento universal. Una vez publicados los oráculos, esta reserva sirve como prueba de regresión y deja de ser ciega para revisiones posteriores.

## Resultados

Cada fila representa 1.248 consultas en 48 grupos. Las mismas consultas se repiten en cada condición. La última columna cuenta regresiones por consulta respecto al control de destino solo.

| Origen | Versión y modo | Exactas | Cobertura | Grupos completos | Regresiones |
|---|---|---:|---:|---:|---:|
| 24 | A, transferencia | 963 (77,16 %) | 963 | 32 | 28 |
| 24 | B, transferencia | 963 (77,16 %) | 963 | 32 | 28 |
| 64 | A, transferencia | 944 (75,64 %) | 944 | 32 | 28 |
| 64 | B, transferencia | 990 (79,33 %) | 990 | 33 | 28 |
| 24 o 64 | Cada versión y cada control por separado | 360 (28,85 %) | 378 | 10 | 0 |

**Toda la diferencia entre versiones se concentra en una ley.** En Doble torno, que combina residuos de períodos 4 y 5, ambas versiones aciertan 19 de 78 consultas con 24 observaciones. Con 64, A baja a 0 y B sube a 46. Frente a A, B recupera 46 consultas y un grupo completo sin regresiones. No hay diferencias en aciertos por consulta con 24 observaciones.

En ambas versiones, la transferencia pierde frente a cada control en 7 consultas de Rueda de compuertas y 21 de Pulso de salmuera. En Umbral de esclusa y Dientes del ancla ninguna versión ofrece valores numéricos en transferencia. Ninguna condición registra excepciones ni errores con confianza igual o superior a 0,8.

Se repitió la secuencia completa de generación, ejecución B y A y comparación. Los archivos de salida, el resumen y los fallos coincidieron byte a byte según sus huellas SHA-256.
