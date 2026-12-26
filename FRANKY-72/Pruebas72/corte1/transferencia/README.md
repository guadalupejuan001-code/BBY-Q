# Reserva independiente de transferencia de FRANKY 72

Se sellaron el protocolo, el generador, el corpus y el evaluador antes de cargar la API de 2bd7ee6. Solo se usaron las cinco funciones públicas autorizadas. Dos ejecuciones en Node 24.22.3 produjeron archivos idénticos, sin excepciones. Las huellas son locales y carecen de certificación temporal externa.

Desde esta carpeta, con el código congelado en su ubicación original, se puede repetir la prueba con estos comandos.

```sh
node generar.mjs
sha256sum -c SELLO.sha256
node medir.mjs
sha256sum -c RESULTADOS.sha256
```

Los 544 registros del corpus representan 720 historias al separar los mundos alternativos. Las 10 608 consultas, incluidos los turnos sucesivos y controles, son dependientes. En ninguna la confianza alcanzó 0,80. El máximo fue 0,718. Hubo cero errores a confianza alta, con cero respuestas en esa banda, por lo que su tasa es indeterminada.

## Transferencia inicial

Cada fila comprende 160 casos y 480 consultas. La ventaja se calcula sobre el total, incluyendo abstenciones.

| Nivel | Información disponible | Aciertos | Errores | Abstenciones | Tres aciertos |
|---|---|---:|---:|---:|---:|
| Ordinaria | Origen correcto y anclas | 120 | 0 | 360 | 40 |
| Ordinaria | Solo anclas | 60 | 0 | 420 | 20 |
| Ordinaria | Origen ajeno y anclas | 57 | 0 | 423 | 19 |
| Difícil | Origen correcto y anclas | 91 | 2 | 387 | 30 |
| Difícil | Solo anclas | 1 | 11 | 468 | 0 |
| Difícil | Origen ajeno y anclas | 1 | 11 | 468 | 0 |

El origen correcto mejora 12,50 y 13,13 puntos porcentuales frente a los controles ordinarios y 18,75 frente a ambos difíciles. Por casos gana 20 y 21 veces en ordinarias, 30 y 30 en difíciles, sin derrotas. **Toda la diferencia inicial se concentra en la condición de tres anclas con reescalado.** En las otras tres condiciones, con una o dos anclas, todos se abstienen. El diseño confunde la cantidad de anclas con el tipo de transformación. No identifica el efecto aislado del reescalado.

En ordinarias la ganancia frente a solo anclas procede de parábolas y ciclos. En los codos todas las anclas y objetivos están después del quiebre, lo que facilita el control. En difíciles se beneficia cada familia salvo bits. El caso 392 explica ambos errores del brazo correcto. Con transferencia insuficiente predice 233 y 263 en lugar de 221 y 251. Las tres estrategias coinciden en esos fallos.

## Evidencia adicional

Casos que a partir de cada turno ya aciertan los tres objetivos en todas las evaluaciones restantes. El último grupo seguía sin resolver después de seis datos. No hubo sustituciones de sondas.

| Nivel y brazo | 0 | 1 | 2 | 3 | 4 | 5 | 6 | Sin resolver |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Ordinaria con origen | 8 | 16 | 8 | 0 | 0 | 0 | 0 | 0 |
| Ordinaria solo destino | 4 | 10 | 8 | 2 | 0 | 0 | 0 | 8 |
| Ordinaria ajeno | 4 | 10 | 8 | 2 | 0 | 0 | 0 | 8 |
| Difícil con origen | 6 | 12 | 6 | 0 | 0 | 0 | 0 | 8 |
| Difícil solo destino | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 31 |
| Difícil ajeno | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 31 |

## Rechazo e incertidumbre

Con siete anclas incompatibles refuta 48 de 48 orígenes ordinarios y 36 de 48 difíciles, dejando 12 en reserva. Ninguno queda validado. Entre los controles ajenos con pocas anclas se validan 4 y 1 respectivamente. Pueden existir coincidencias fortuitas.

Las historias indistinguibles de dos mundos producen 117 aciertos, 117 errores y 6 abstenciones en ordinarias. En difíciles son 90, 90 y 60. Se valida la transferencia en 39 y 30 de los 40 pares, respectivamente, pese a la posibilidad de salto futuro. Una pregunta separa los dos mundos en 39 y 40 pares. Tras responderla quedan 117 aciertos, 3 errores y 120 abstenciones en ordinarias y 91, 2 y 147 en difíciles. La mejora consiste sobre todo en evitar errores. Elegir siempre la mayor coordenada separaría los 80 pares por construcción. El sistema lo hizo en 71, así que el resultado no demuestra búsqueda óptima de información.

## Incidentes

Cada nivel tiene 24 historias por tipo. Tras seis datos posteriores al incidente, se resuelven 24 limpias, 18 pulsos y 6 cambios permanentes en ordinarias. Entre las difíciles se resuelven 18 limpias, ningún pulso y ningún cambio. Los 18 pulsos resueltos requieren un dato posterior y los seis cambios requieren dos. La detección final del pulso es 18/24 en ordinarias y 0/24 en difíciles. Al primer dato se marcan también 18 saltos permanentes ordinarios, entonces indistinguibles del pulso. Al final no quedan falsas marcas.

## Alcance y auditoría

Los ámbitos y su vocabulario son metadatos sintéticos. La API únicamente observa pares numéricos. Se prueba la reutilización de relaciones entre series, sin medir comprensión semántica ni transferencia en entornos reales. La novedad es de diseño independiente y no certifica que una estructura esté ausente del sistema. Las familias difíciles incluyen patrones periódicos implícitos. Los resultados son descriptivos de esta semilla y de estos presupuestos.

El campo id une corpus.ndjson con registro.ndjson. Cada predicción contiene valor, confianza y la inicial de acierto, fallo u omisión. En pasos se guardan la sugerencia, coordenada utilizada y predicciones. Los mundos ambiguos siguen el orden continuidad y salto. Los incidentes siguen el orden limpio, pulso y cambio, con marcas y predicciones por turno. metricas.json contiene los conteos por nivel, familia y condición. Las claves omitidas de conteos valen cero. CRITERIO.md define los oráculos y la puntuación.
