# Transferencia entre familias de funciones enteras

Este banco de caja negra compara B (9295a51) y A (509ac04) a través de cinco funciones públicas. El diseño y el sello se fijaron antes de la primera ejecución. La huella SHA-256 de `SELLO.sha256` es `4522818c27b8ff769dda02cac71cb97b379d39135b4127f4bca17519785e2721`.

## Reproducción

Usar Node.js 24 (ejecución original en 24.22.3) y una utilidad compatible con `sha256sum`. Desde esta carpeta, apuntar `MODULO_A` al archivo `codigo37/app/induccion72.mjs` de una copia completa de A. La ruta de B se resuelve desde el script hacia la copia del proyecto que lo contiene. Los comandos regeneran los archivos de datos y resultados en esta carpeta.

```sh
export MODULO_A=/ruta/a/la/copia/A/codigo37/app/induccion72.mjs
sha256sum -c SELLO.sha256
node generar.mjs
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$MODULO_A"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

## Archivos y lectura

- `CRITERIOS.md` fija la puntuación y los controles. `generar.mjs` contiene las fórmulas, la semilla y las transformaciones. `banco.json` conserva todos los ejemplos, candidatos, oráculos y parámetros. Las etiquetas de grupo sólo sirven para evaluar.
- `A.json` y `B.json` guardan las predicciones por grupo en el orden del banco y el diagnóstico de ambigüedad. `fallos.jsonl` reúne cada fallo principal con la consulta y el valor esperado. Los campos opcionales sin valor pueden omitirse al serializar JSON.
- `resultados.json` incluye el total, los cortes por tipo y cambio, cada grupo y el diagnóstico de preguntas. En cada comparación, las mejoras cuentan aciertos exclusivos del primer brazo. Las regresiones cuentan aciertos exclusivos del segundo. En las filas de B menos A, B es el primer brazo.
- `SELLO.sha256` permite comprobar que el material de evaluación sigue intacto. `RESULTADOS.sha256` identifica las salidas obtenidas.

## Alcance y límites

El origen correcto y el ajeno usan los mismos 48 enteros en el intervalo 0–115. Cada destino contiene 10 ejemplos en 140–319 y 20 pruebas, la mitad en ese intervalo y la otra mitad en 350–519, antes de recodificar las entradas. Los ejemplos de destino ocultan una clase residual para estudiar si el origen permite recuperar una regularidad ausente. Los tres grupos de cada familia comparten origen y tienen entradas de destino distintas. Los cambios de codificación también cambian la muestra de entradas. Por ello las diferencias entre condiciones no aíslan por sí solas el efecto de la codificación.

Las doce composiciones se diseñaron expresamente para esta evaluación, sin afirmar que sean inéditas en la literatura o ajenas a todo repertorio previo. Este conjunto sintético pequeño y correlacionado permite comparar versiones y controles en estos casos concretos. No aporta una estimación independiente de capacidad general ni demuestra cuál fue el mecanismo interno de aprendizaje. El diagnóstico de preguntas contrasta dos hipótesis posibles por caso. Puede haber otras explicaciones compatibles con los datos observados.

## Resultados observados

A y B generaron predicciones idénticas byte a byte. Las dos versiones obtuvieron los siguientes recuentos.

| Brazo | Aciertos sobre 1080 | Respuestas numéricas | Grupos completos de 54 | Errores con confianza ≥ 0,8 |
|---|---:|---:|---:|---:|
| Origen correcto | 716 | 735 | 28 | 0 |
| Sólo destino | 420 | 480 | 13 | 0 |
| Origen ajeno | 420 | 480 | 13 | 0 |

El origen correcto aportó 297 aciertos exclusivos y perdió uno frente a cada control. La pérdida fue una abstención en F12-1 para x = 382, con respuesta esperada 3. El saldo fue de 296 aciertos adicionales, equivalente a 27,41 puntos porcentuales. En 18 grupos subió el número de aciertos y en ninguno bajó.

| Corte | Consultas | Origen correcto | Sólo destino | Origen ajeno |
|---|---:|---:|---:|---:|
| Clásicas | 360 | 295 | 230 | 230 |
| Compuestas | 720 | 421 | 190 | 190 |
| Dominio nuevo | 360 | 229 | 165 | 165 |
| Salida recodificada | 360 | 242 | 155 | 155 |
| Entrada y salida recodificadas | 360 | 245 | 100 | 100 |

En la prueba independiente ambas versiones eligieron 4 preguntas discriminantes de 4. En las dos hipótesis de cada caso, consideradas en conjunto, hubo 24 aciertos de 64 antes de recibir la respuesta y 24 de 64 después. Distinguir las dos hipótesis propuestas no garantiza que el modelo aprenda la correcta con un ejemplo más.
