# Examen independiente de aplicación

Panel nuevo de caja negra en español. Cada llamada recibió solo el texto de un caso. Se fijaron los 60 enunciados, sus oráculos y los tres programas antes de consultar los dos lectores. La huella SHA-256 previa de `SELLO.sha256` es `21cd14cdc7c90e7c7ed4304f05d2015c8a94100633681bef7aa4a359d59e283b`. Se ejecutó primero B (eed4eaa) y después A (026515a), en procesos separados de Node 24.22.3.

## Reproducción

Desde esta carpeta, con Node 24 y sha256sum, mantén el árbol de B en la disposición original. Define LECTOR_A con la ruta absoluta a resolverEnunciado73.mjs en una extracción separada de A que conserve sus dependencias. Los programas reemplazan los JSON locales.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "${LECTOR_A:?Indica la ruta del lector A}"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Los TXT se relacionan por identificador y usan la barra vertical de separador. Los JSON de salida guardan los seis campos de la interfaz. Los de fallos recogen los casos sin acierto completo. evaluacion.json incluye cada decisión y comparacion.json incluye diferencias B menos A, cambios de caso y desglose por grupo.

## Puntuación fijada

Un número finito cuenta como respuesta incluso en estado hipotesis. Un valor null es abstención. Una excepción no da puntos. En los 48 problemas se mide por separado la igualdad numérica estricta sin tolerancia y la unidad de la respuesta con el diccionario cerrado de evaluar.mjs. La normalización ignora mayúsculas, tildes, espacios y el signo de exponente, y admite ² como 2. No se convierten magnitudes. Un acierto completo exige ambos criterios. En los 12 controles solo puntúa la abstención. La confianza alta se fijó en al menos 0,8 o etiquetas de alta o muy alta. El tema y los supuestos se conservan para revisión.

| Grupo | A completos | B completos |
|---|---:|---:|
| G Geometría | 0/6 | 0/6 |
| A Aritmética | 0/6 | 0/6 |
| E Electricidad | 3/6 | 6/6 |
| M Mecánica | 2/6 | 3/6 |
| Q Química | 1/6 | 4/6 |
| D Datos | 0/6 | 0/6 |
| P Población | 0/6 | 0/6 |
| T Tareas prácticas | 0/6 | 0/6 |
| Problemas | 6/48 | 13/48 |
| Controles con abstención | 12/12 | 12/12 |

A obtuvo 6 números exactos y 6 unidades correctas. B obtuvo 13 y 13. La cobertura pasó del 12,5 % al 27,1 %. Hubo 42 y 35 abstenciones ante problemas, respectivamente. Los totales que también premian los controles son 18/60 y 25/60.

## Revisión manual sin modificar notas

- Se cotejaron las respuestas emitidas con las magnitudes pedidas. A y B acertaron E2, E4, E6, M4, M6 y Q2. B agregó E1, E3, E5, M1, Q1, Q3 y Q5. No hay retrocesos, números equivocados, unidades mal aceptadas ni respuestas válidas rechazadas por la grafía. Las 19 emisiones entre ambas versiones fueron hipótesis con confianza de 0,5 o 0,6.
- M1 añade el supuesto de trayectoria recta, innecesario para la rapidez pedida. E1 y Q3 muestran temas que nombran una magnitud dada. Se verificó que las salidas son 3 A y 6 mol, las magnitudes solicitadas.
- Todos los fallos fueron omisiones. B omitió G1–G6, A1–A6, M2, M3, M5, Q4, Q6, D1–D6, P1–P6 y T1–T6. A omitió además los siete casos que ganó B. Por ejemplo, M2 tiene masa de 9 kg, Q6 tiene 48 g netos en 16 mL y T2 dura 29 minutos. En M5 se interpreta «mantiene» como aceleración constante y en D4 se usa la amplitud entre extremos.
- Ningún control recibió una cifra. En C1–C4 los datos se contradicen, en C5–C8 son ajenos a la pregunta y en C9–C12 faltan datos. Los doce estados fueron desconocido en ambos lectores. Este criterio no permite distinguir detección deliberada de contradicciones de falta de comprensión.

## Límites

Muestra intencional pequeña, seis casos por área. Las diferencias describen este panel. La falta de emisiones de confianza alta impide estimar su precisión. Los casos cubren enteros positivos y un repertorio limitado de unidades. Ignorar mayúsculas podría ocultar errores de símbolos en otro panel. La puntuación no evalúa el razonamiento interno ni la calidad de una explicación.
