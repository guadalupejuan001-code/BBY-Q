# Síntesis de leyes enteras

Se comparó A (54a7ee3) con B (a1602bc) por su interfaz pública. El examinador preparó esta reserva después de la congelación, sin consultar implementaciones, informes ni pruebas anteriores. Los nombres y oráculos permanecieron en el evaluador. El sistema recibió filas numéricas, entradas de consulta y candidatos sin respuestas.

## Diseño fijado

Hay 40 leyes en ocho familias consecutivas de cinco, descritas en `oraculos.mjs`. Se distribuyen en 7 unarias, 10 binarias, 9 ternarias y 14 de cuatro entradas. Para cada ley, `generador.mjs` usa una semilla fija, de 7 a 34 ejemplos iniciales y 20 candidatos. Los 24 puntos de prueba son ajenos a ambos conjuntos. Doce se toman en el intervalo inicial y doce fuera de él en al menos una coordenada, hasta triplicar el radio. En L36–L40 las dos primeras entradas coinciden durante el ajuste inicial y varían independientemente en el banco y la prueba.

Se comparan el ajuste inicial, cuatro candidatos al azar (los primeros de un banco generado aleatoriamente) y cuatro consultas secuenciales con reajuste. Ante un sondeo nulo se usaría el primer candidato libre. Las dos ediciones eligieron las 160 consultas principales y las 24 de control sin ese respaldo. En cada ley de ambas ediciones, el conjunto elegido por sondeo difería del aleatorio.

Un acierto exige igualdad numérica exacta. Un valor nulo cuenta como abstención. La columna de alta confianza incluye solo errores con confianza ≥ 0,90 y es un subconjunto de los errores. Una ley completa exige 24 aciertos y un grupo completo exige cinco leyes completas. Los controles quedan fuera de los denominadores principales.

## Resultados y revisión

| Edición | Mediciones | Aciertos / 960 | Errores | Alta confianza | Abstenciones | Leyes / 40 | Grupos / 8 |
|---|---|---:|---:|---:|---:|---:|---:|
| A | Inicial | 49 | 1 | 0 | 910 | 2 | 0 |
| B | Inicial | 241 | 1 | 0 | 718 | 10 | 0 |
| A | Azar | 120 | 0 | 0 | 840 | 5 | 0 |
| B | Azar | 336 | 0 | 0 | 624 | 14 | 0 |
| A | Sondeo | 120 | 0 | 0 | 840 | 5 | 0 |
| B | Sondeo | 336 | 0 | 0 | 624 | 14 | 0 |

En la base, B convirtió 192 abstenciones de A en aciertos y conservó todos los aciertos. Ganó L03, L04, L07, L09, L10, L19, L20 y L33. Con cuatro mediciones ganó también L40, para un total de 216 abstenciones convertidas en aciertos, sin pérdidas. B alcanzó 168/480 aciertos en cada tramo con cuatro mediciones.

La única equivocación inicial compartida apareció en L40 con entradas (−39, 26, −27, 27). Ambas ediciones dieron 0 con confianza 0,70. El oráculo a·d + b·c da −1755. Al recibir cuatro mediciones, B pasó de un acierto, un error y 22 abstenciones en esa ley a 24 aciertos. A se abstuvo en los 24 puntos. Las demás mejoras por consultas se concentraron en L37–L39.

En cada edición, los dos métodos de selección produjeron la misma clasificación punto por punto. Este ensayo muestra una mejora al añadir ejemplos en las leyes vinculadas, sin ventaja observable del sondeo sobre el azar. El 65 % de abstenciones de B con cuatro mediciones limita la cobertura. En particular, B no completó ninguna ley de cocientes, compuertas ni bits. Una sola semilla por ley y un solo conjunto aleatorio por comparación limitan la generalización. Los puntos de una misma ley comparten ajuste.

### Controles de indeterminación

Cada uno de tres pares de mundos comparte todos los ejemplos y candidatos con sus respuestas, y discrepa en los 24 puntos reservados. El comparador verifica que coincidan las consultas y predicciones dentro del par. A y B se abstuvieron en 144/144 pruebas en las tres modalidades. Es una conducta compatible con la incertidumbre. La abstención por sí sola no prueba que el modelo detectase la ambigüedad.

## Reproducción

Utilizar Node.js 24 desde esta carpeta de B, conservando la estructura del árbol. Definir la variable de entorno RAIZ_A con la ruta absoluta al árbol de A.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "${RAIZ_A}/codigo37/app/programas73.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Los archivos A.json y B.json incluyen consultas y predicciones individuales. Los archivos fallos reúnen errores y abstenciones. comparacion.json contiene los cambios pareados, desgloses y controles.

La primera ejecución guardó ambas salidas antes de que se interrumpiera el comparador al distinguir −0 de 0 en una referencia serializada como JSON. Se conservan el comparador y el sello iniciales. Antes de repetir B y A se selló una corrección de una línea que aplica el mismo formato JSON a la referencia durante la validación. Las cuatro huellas de salidas y fallos se repitieron exactamente. No cambió ningún oráculo, dato, criterio ni cálculo de puntuaciones.

```sh
sed 's/  comparar.mjs$/  comparar.inicial.mjs/' SELLO.inicial.sha256 | sha256sum -c -
diff -u comparar.inicial.mjs comparar.mjs
```
