# Transferencia de reglas numéricas en FRANKY 72

**B acertó 565 de 672 consultas (84,08 %) y A acertó 372 (55,36 %)** con el origen correcto. La ganancia neta fue de 193 consultas, equivalente a 28,72 puntos porcentuales. Toda la ganancia se concentró en los dos bloques con desplazamiento de entrada. Cada control obtuvo 195 aciertos en ambas versiones.

Esta prueba de caja negra se preparó sin consultar implementación, documentación, informes ni pruebas previas. Las versiones indicadas para la comparación fueron B congelada con sello en `3a706ca` y A en `b642d82`. El SHA-256 de `SELLO.sha256` comunicado antes de ejecutar fue `bde29a36f9e0aff6630490e5b1984a34b2c1515cff10bfdf6688733394665d17`. El sello cubre protocolo, generador, datos con oráculos, ejecución y puntuación. `RESULTADOS.sha256` se calculó tras la primera ejecución. La segunda pasada, incluida la regeneración de los datos, reprodujo byte por byte los nueve archivos de resultados.

## Resultados

Cada fila usa las mismas 672 consultas, agrupadas en 56 problemas de 12. La cobertura indica cuántas respuestas dieron un valor finito. Un grupo completo exige 12 aciertos.

| Versión y origen | Aciertos | Cobertura | Valores erróneos | Sin valor | Grupos completos |
|---|---:|---:|---:|---:|---:|
| B correcto | 565 | 565 | 0 | 107 | 44 |
| A correcto | 372 | 383 | 11 | 289 | 29 |
| B sin origen | 195 | 223 | 28 | 449 | 14 |
| B distractor | 195 | 223 | 28 | 449 | 14 |
| A sin origen | 195 | 223 | 28 | 449 | 14 |
| A distractor | 195 | 223 | 28 | 449 | 14 |

B dejó 35 consultas en estado `ambiguo` y 72 en `desconocido` con origen correcto. No hubo excepciones de la API. Ningún brazo llegó a una confianza de 0,8. El máximo observado fue 0,469. Cero errores de confianza alta aporta poca información en estas condiciones.

| Subconjunto | Consultas | A correcto | B correcto | Cada control | Mejoras B sobre A | Regresiones |
|---|---:|---:|---:|---:|---:|---:|
| Convencionales | 288 | 200 | 235 | 179 | 37 | 2 |
| Inventadas | 384 | 172 | 330 | 16 | 158 | 0 |
| Misma regla | 168 | 146 | 146 | 41 | 0 | 0 |
| Cambio solo en salida | 168 | 141 | 141 | 69 | 0 | 0 |
| Cambio solo en entrada | 168 | 40 | 136 | 40 | 98 | 2 |
| Cambios en ambas | 168 | 45 | 142 | 45 | 97 | 0 |
| Cerca | 336 | 189 | 287 | 101 | 98 | 0 |
| Lejos | 336 | 183 | 278 | 94 | 97 | 2 |

Las filas representan tres particiones alternativas del mismo conjunto. En las ocho familias inventadas B completó 27/32 grupos, A completó 14/32 y cada control completó 1/32.

- B frente a A con origen correcto logró 195 mejoras y 2 regresiones. Mejoraron 17 grupos, 39 empataron y ninguno perdió aciertos netos. Las dos regresiones fueron abstenciones por ambigüedad en el grupo 34, suma decimal con cambio de entrada. A acertó −51 para x = −13729 y −71 para x = −13760.
- Frente a cada control, B con origen correcto ganó 372 consultas y perdió 2, con ventaja neta en 32 grupos y empate en 24. En A ganó 177 y perdió 0, con ventaja en 15 grupos y empate en 41. Se cumple el criterio de ventaja agregada de transferencia en las dos versiones y también para las familias inventadas.
- Los dos controles coincidieron en el valor devuelto, incluidas abstenciones, para las 672 consultas de cada versión. Las debilidades de B incluyen zigzag (12/48 aciertos), calendario (24/48) y escalera (28/48).

## Qué se probó

Cada modelo recibe pares numéricos sin nombres de familias, parámetros ni fórmulas. Hay 36 pares de origen, 8 de destino y 12 consultas nuevas por problema. El distractor reordena etiquetas de origen conservando los valores y sus frecuencias. El brazo sin origen usa únicamente el destino. `CRITERIOS.md` recoge las reglas de puntuación y el diseño de los cuatro cambios de codificación.

Las familias convencionales incluyen una recta, una cuadrática, una escalera por división entera, una tabla periódica, dos rectas según paridad y una suma de cifras. Las ocho construcciones creadas para la prueba usan tablas sorteadas para cada grupo. Sus definiciones exactas están en `generar.mjs`.

| Construcción | Regla de origen | Aciertos A de 48 | Aciertos B de 48 |
|---|---|---:|---:|
| Dorso | Tabla de cinco posiciones con inversión de signo por vuelta | 12 | 36 |
| Relé | Una tabla desplaza la posición de lectura de otra | 24 | 48 |
| Trenza | Tendencia lineal más diferencia entre dos recorridos de una tabla | 24 | 48 |
| Timón | Pendiente por bloque con signo y ajuste según la fase | 28 | 42 |
| Esclusa | Dos tendencias, una de ellas escalonada con retardo variable | 24 | 48 |
| Islas | Tendencia cuadrática con corrección según distancia a la fase central | 24 | 48 |
| Zigzag | Tabla de tres posiciones con inversión de signo y ajuste en ciclo de cuatro | 12 | 12 |
| Estela | Cuadrado local más producto de vecinos y avance por bloques | 24 | 48 |

## Preguntas discriminantes

Este panel independiente contiene ocho problemas. Una recta y una segunda regla con un salto de 17 en una clase de residuos explican exactamente todos los datos visibles. Solo dos de ocho entradas candidatas diferencian las dos explicaciones. Ambas versiones eligieron opciones válidas 8/8 veces y discriminantes 2/8 veces. Este último resultado coincide con la esperanza de elegir al azar uniformemente. Tras actualizar por separado para cada respuesta posible se obtuvieron 48/64 aciertos en ambas versiones. Una recta por sí sola también lograría 48/64 en ese diseño. El panel no demuestra ventaja al elegir preguntas.

## Reproducción

Desde este directorio, con Node 24 (se usó v24.22.3), indique en `MODULO_A` la ruta al archivo `codigo37/app/induccion72.mjs` de la copia anterior. El comando de B usa por defecto el módulo situado en la raíz de FRANKY-72. Ambos comandos aceptan una ruta como segundo argumento. La ejecución vuelve a escribir los datos y resultados locales.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node generar.mjs
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "${MODULO_A:?Defina la ruta del módulo A}"
node puntuar.mjs
sha256sum -c RESULTADOS.sha256
```

Para recalcular únicamente las métricas sobre las respuestas guardadas, basta ejecutar `node puntuar.mjs`. Los archivos `salidas-*.jsonl` contienen cada predicción pública completa junto con su objetivo. `fallos-*.jsonl` incluye tanto errores como abstenciones. `preguntas-*.json` conserva la elección y ambas ramas de actualización. Los archivos `resumen-*.json` y `comparacion.json` desglosan resultados por tipo, codificación, familia, distancia e instancia.

## Límites

El panel mide funciones enteras sintéticas sin ruido, con pocos desplazamientos y transformaciones afines de salida. Varias construcciones admiten una descripción equivalente por ciclos o polinomios por fase. Haber creado nuevas fórmulas para la prueba no permite garantizar que el sistema desconozca estructuras equivalentes. Cada combinación de familia y codificación tiene una instancia propia. Comparar los distintos tipos de codificación mezcla ese cambio con diferencias en los parámetros y las muestras. Las doce consultas de una instancia comparten un modelo y están relacionadas. El distractor altera la asociación de los datos de origen, sin probar el caso de una regla rival coherente. Los resultados describen este panel y no permiten inferir capacidad general, calibración de confianza ni aprendizaje en dominios abiertos.
