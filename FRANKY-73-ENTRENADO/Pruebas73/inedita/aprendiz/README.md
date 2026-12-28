# Aprendizaje de leyes enteras con tres observaciones adicionales

Ensayo a ciegas del motor B de FRANKY 73 en la revisión `f975abf`. El panel se diseñó sin consultar el motor, las pruebas previas ni sus informes. No hay brazo de FRANKY 72 para esta interfaz.

## Reproducción

Usar Node.js 24 y GNU sha256sum desde este directorio, con la revisión indicada del motor disponible en su ubicación original. La ejecución de referencia usó Node.js 24.22.3.

```sh
sha256sum SELLO.sha256
node generar.mjs
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node comparar.mjs
sha256sum -c RESULTADOS.sha256
sha256sum RESULTADOS.sha256
```

Antes de la primera ejecución de B se fijaron el generador, las respuestas correctas y los dos programas de evaluación. La huella SHA-256 de `SELLO.sha256` es `00e258496f25bfd0490c3230f6a96c0187bc013ba17c9310a6055f3aef255302`. La de `RESULTADOS.sha256` es `4fd6e0b021b8cea177be08eb69117cc18cfc9bb8aadc1d4efe1ac8717490445a`. La segunda ejecución completa reprodujo ambas. La comparación regenera el manifiesto de resultados, por lo que conviene cotejar también su huella con la aquí indicada.

## Diseño

Las 30 funciones de `generar.mjs` incluyen operaciones básicas, reglas condicionales, relaciones entre entradas, aritmética modular y combinaciones propias como tensión y reloj. El número de entradas varía de una a cuatro. Un generador xorshift de 32 bits con semilla `0x13e7af93` produce los ejemplos de `oraculos.json`. Cada ley tiene tres o cuatro filas iniciales, doce candidatas barajadas y ocho consultas distintas. Dentro de cada ley estos conjuntos son disjuntos. Tres consultas tienen coordenadas entre −12 y 12, dos son negativas y dos positivas de mayor magnitud, y la última tiene magnitudes de 100 a 899.

Quince leyes empiezan con vectores aleatorios entre −12 y 12 (N). Las otras quince restringen el inicio a coordenadas positivas (P), iguales (D), ordenadas (C) o con la última en cero (Z). Esas restricciones permiten que distintas reglas coincidan en los ejemplos iniciales. Por ejemplo, en la diagonal, sumar dos entradas coincide con duplicar la primera.

- **Base** aprende solo de las filas iniciales.
- **Azar** observa en orden las primeras tres candidatas de la reserva barajada.
- **Activa** elige una candidata en cada paso mediante `sondear73`, que recibe únicamente el modelo y copias de las entradas disponibles. Si la elección es nula o inválida se toma la primera disponible y se registra el uso del respaldo. No hizo falta usarlo.

Cada brazo comienza de nuevo. La etiqueta de cada candidata se incorpora después de elegirla y el modelo se induce de nuevo con todas las filas acumuladas tras cada observación. El motor recibe únicamente filas o entradas numéricas. Las ocho consultas se plantean al final sin realimentación.

## Resultados

| Brazo | Aciertos exactos | Cobertura | Leyes con 8/8 | Abstenciones | Errores numéricos | Errores con confianza ≥ 0,8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Base | 53/240 | 71/240 | 3/30 | 169 | 18 | 0 |
| Azar | 68/240 | 72/240 | 8/30 | 168 | 4 | 0 |
| Activa | 68/240 | 72/240 | 8/30 | 168 | 4 | 0 |

Cada respuesta numérica finita cuenta para cobertura. Solo la igualdad exacta con la etiqueta puntúa. Las abstenciones siguen en el denominador. Cada ampliación ganó 33 aciertos y perdió 18 frente a la base, con saldo de 15 aciertos adicionales. Mejoraron seis leyes y empeoraron cuatro. Activa eligió conjuntos diferentes de azar en las 30 leyes y ambas acertaron exactamente las mismas consultas. La confianza máxima fue 0,25 en base y 0,4375 tras ampliar. El umbral de 0,8 quedó sin observaciones.

Ambas ampliaciones pasaron de 15 a 44 aciertos sobre 120 en los inicios restringidos y de 38 a 24 sobre 120 en los mixtos. Por ejemplo, en la ley filtro se pasó de siete aciertos a ocho abstenciones. Los cuatro errores numéricos finales corresponden a la mediana de tres entradas. Ninguna ley de cuatro entradas obtuvo aciertos tras ampliar.

## Archivos y límites

`salidas-B.json` contiene selecciones con índices desde cero y las predicciones. `fallos.json` recoge cada error y abstención junto al valor esperado. `resumen.json` desglosa los resultados por ley, número de entradas e inicio. Las ganancias y pérdidas comparan la corrección de cada consulta entre dos brazos.

Este panel usa una sola semilla y un solo orden de referencia por ley. Los perfiles de inicio se aplican a leyes distintas, lo que impide aislar el efecto del perfil. Ocho aciertos son evidencia sobre esas consultas y no demuestran la identificación universal de una función. El empate observado tampoco establece equivalencia general entre las estrategias. El sello cubre los archivos de prueba y la revisión identifica el motor externo.
