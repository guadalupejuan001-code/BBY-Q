# Evaluación externa de grafos y lógica

**2.320 aciertos en 2.320 ensayos.** Hubo 976 casos normales en 12 familias y 1.344 difíciles en 16. El corpus usa etiquetas opacas con historias y reglas expresadas como hechos estructurados. Cada ensayo se ejecutó en un grafo nuevo. Solo se importaron los dos módulos públicos autorizados. La referencia de versión facilitada fue `a332e25`.

| Bloque | VP | FP | VN | FN | Precisión | Recobrado | Incertidumbre correcta | Errores con confianza ≥ 0,8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Normal | 80 | 0 | 896 | 0 | 100 % | 100 % | 248/248 | 0/528 |
| Difícil | 256 | 0 | 1.088 | 0 | 100 % | 100 % | 336/336 | 0/552 |
| Ambos | 336 | 0 | 1.984 | 0 | 100 % | 100 % | 584/584 | 0/1.080 |

El subconjunto específico de contradicción empareja 336 choques con 336 controles sin choque. Resultaron 336 VP y 336 VN, sin FP ni FN. Los VN de la tabla general incluyen también tareas de otra naturaleza. [Resultados por familia](resultados.md) detalla todos los recuentos, las excepciones y los intervalos de confianza declarada. Ninguna familia registró un fallo según los [criterios previos](criterios.md).

## Qué se puso a prueba

El bloque normal alterna signos, separa opiniones y fechas, revoca hechos, introduce colisiones de valor único y prueba relaciones aprendidas con ejemplos nuevos. El difícil combina, entre otros, estos escenarios.

* En un archivo con varios cronistas se enmienda una entrada, se reciben novedades posteriores y se pregunta por una fecha y un cronista concretos.
* Un reglamento se distribuye entre fuentes o se completa tarde. Una prohibición explícita puede entrar en conflicto con una conclusión solo cuando todos los eslabones están disponibles.
* Una red de propagación conserva o pierde una segunda ruta tras bloquear uno o varios nodos intermedios. El oráculo recorre las rutas válidas por anchura.
* Dos explicaciones de los mismos ejemplos compiten. Un contraejemplo descalifica una de ellas. Otros ensayos exigen invertir un paso, componer tres relaciones o reconocer que hay varios destinos.

Los 584 casos de incertidumbre incluyen tanto desconocimiento estricto como abstención permitida por falta de evidencia o por ambigüedad. Los 336 choques se miden aparte. Ninguno de estos dos grupos llegó a confianza 0,8. Las 320 respuestas de valor en analogía y transferencia también quedaron por debajo del umbral. Así, la ausencia de errores de alta confianza cubre 1.080 casos del total. La confianza expresa la reportada por la API, sin suponer que estime la probabilidad de acertar el estado de incertidumbre.

## Alcance y reproducción

Los ensayos varían nombres, orden, signos y, según la familia, profundidad, topología y número de muestras. Comparten plantillas. No equivalen a 2.320 problemas independientes de uso real. La parte difícil no agotó el rendimiento observable. No se infiere comprensión de relatos en lenguaje natural, calibración probabilística, generalización a reglas arbitrarias ni ausencia de defectos. No se puntuaron explicaciones ni evidencias.

En esta carpeta, con Node.js 24.22.3 y el código indicado, se puede reproducir sin sobrescribir la serie original.

```bash
set -eo pipefail
sha256sum --check SELLO.sha256
node generar.mjs | cmp - corpus.jsonl
node evaluar.mjs | cmp - respuestas.jsonl
node medir.mjs | cmp - resultados.md
sha256sum --check SALIDA.sha256
```

`SELLO.sha256` se generó antes de ejecutar la API e incluye generador, criterios, corpus, evaluador y cálculo del informe. La huella de salida es posterior. La segunda ejecución coincidió byte a byte. Los identificadores enlazan cada registro del corpus con su salida normalizada, que guarda estado, valor, confianza y nombres de campos sin copiar el contenido de las evidencias. Las huellas verifican integridad local y no constituyen certificación externa de fecha.
