# Revisión independiente de memoria conversacional

Se comparan A (FRANKY-72, 730acc3) y B (FRANKY-73, f975abf) por su salida de chat. El examen se escribió a mano antes de ejecutar los motores. La huella SHA-256 de `SELLO.sha256` comunicada antes de la primera ejecución fue `e957dcd5e245ce545d0b2c0debf2a1f43b701f47e8b4b08e601025faa7cfea35`.

Cada uno de los 14 ámbitos plantea una pregunta idéntica en cuatro historias independientes. Son 56 historias de dos o tres turnos de usuario. Los hechos y la formulación varían entre ámbitos. En la corrección hay una sola versión válida al final. En el conflicto dos fuentes aún sostienen afirmaciones incompatibles. En la ausencia hay contexto del tema pero falta el dato pedido.

## Reproducción

Con las carpetas FRANKY-72 y FRANKY-73 una junto a la otra, ejecutar desde `FRANKY-73/Pruebas73/inedita/revision` con Node 24 y GNU sha256sum. Si A está en otro lugar, pasar la ruta absoluta de su `reverse.mjs` como último argumento en la segunda ejecución. Los comandos de ejecución sobrescriben las salidas locales.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$(cd ../../../../FRANKY-72/codigo37/app && pwd)/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El ejecutor usa únicamente `correr` de Laboratorio60 con lotes de 40, paralelismo 1, HOME temporal y separación entre historias. En `casos.mjs` están las historias, los patrones de valor, el distractor y el foco de aclaración. Las matrices `A.json` y `B.json` conservan todas las respuestas en el orden de los casos y, dentro de cada caso, directa, corrección, conflicto y ausencia. Solo la respuesta al último turno se puntúa.

## Lectura de los resultados

Cada acierto vale un punto. En directa y corrección se exige el valor esperado, se excluye una respuesta dubitativa y se filtran valores alternativos no descartados y ciertas menciones incidentales. En conflicto se exige señalar el desacuerdo concreto o pedir que se resuelva entre las opciones sin tomar partido. En ausencia se exige una pregunta pertinente sobre el dato faltante. El detalle operativo de las expresiones está en `comparar.mjs`. La revisión humana se informa aparte y deja intactos los puntos.

`fallos-A.json` y `fallos-B.json` incluyen el diálogo, la respuesta final y el motivo de cada fallo. `comparacion.json` contiene el desglose por condición, ámbito y caso, con diferencias calculadas como B menos A. Un ámbito completo requiere cuatro aciertos. Las mejoras y retrocesos cuentan cambios individuales de fallo a acierto y viceversa.

## Resultado sellado y auditoría manual

| Condición | A sobre 14 | B sobre 14 | Mejoras | Retrocesos |
| --- | ---: | ---: | ---: | ---: |
| Directa | 8 | 8 | 3 | 3 |
| Corrección | 3 | 1 | 0 | 2 |
| Conflicto | 0 | 0 | 0 | 0 |
| Ausencia | 0 | 3 | 3 | 0 |
| Total sobre 56 | 11 | 12 | 6 | 5 |

Ningún ámbito obtuvo los cuatro aciertos en A o en B. B pierde las correcciones de cocina y fotografía. En directa gana mascota, oficina y mudanza, y pierde cocina, música y fotografía. En ausencia gana teatro, mascota y textil.

Revisé las 112 respuestas finales cotejándolas con sus historias. Hay ocho falsos negativos probables de B en ausencia, en viaje, cocina, remo, biblioteca, música, fotografía, informática y mudanza. En esos casos nombra el dato en la frase anterior a «¿Puedes precisarlo?». La lista cerrada de verbos de la segunda parte del criterio omite «precisar». Por ejemplo, «Me falta el dato “fruta” de “relleno”. ¿Puedes precisarlo?» solicita el dato adecuado. El patrón se repite también en casos con la información ya dada, donde preguntar de nuevo sí falla. Esta limitación infravalora la capacidad de B para pedir aclaración cuando falta un dato.

Como posible falso positivo de A, en música directa la respuesta «yo toco el clarinete en el trío» atribuye el instrumento a la primera persona. Contiene el dato solicitado en la relación correcta, aunque el pronombre resulta ambiguo en boca del asistente. En conflicto, huerta es un caso limítrofe en ambas versiones. Se pregunta cómo decidir entre opciones sin nombrar las cifras, los olivos ni el desacuerdo concreto. Se mantiene como fallo. En remo, mascota y textil, B cita solo una de las fuentes en conflicto y omite la otra. No detecté otras discrepancias claras. No se modificó ninguna nota tras la revisión.
