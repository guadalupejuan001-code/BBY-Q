# Seguimiento de eventos en conversaciones

Desde la raíz del proyecto, con Node 24, se pueden reproducir dos comprobaciones del módulo.

```sh
node --test Laboratorio73/contexto/eventos/eventos.test.mjs
node Pruebas73/contexto/eventos/comprobar.mjs
```

Las 10 pruebas unitarias pasaron. Cubren saldos por persona, transferencias, conflictos, correcciones, cambios de lugar, recipientes, descartes, bifurcaciones, ciclos, comparaciones y posiciones. También comprueban que se citen frases reales del hilo y que la incertidumbre vaya acompañada de una pregunta. Las entradas están congeladas y se repite cada llamada para detectar dependencias accidentales del estado anterior.

El segundo programa construye 64 grafos de precedencia entre tres participantes y consulta cada uno de los tres puestos. Un oráculo enumera las seis permutaciones y comprueba qué nombres quedan en cada posición. Las 192 consultas pasaron.

| Resultado esperado | Consultas |
| --- | ---: |
| Un solo nombre posible | 42 |
| Más de un nombre compatible | 30 |
| Ningún orden compatible | 117 |
| Sin restricciones de precedencia, el módulo devuelve null | 3 |

## Alcance

El motor se invoca mediante `eventoContextual73(pregunta, filas, previa)`. Los saldos se actualizan por unidad y titular. Los desplazamientos propagan un conjunto de destinos alcanzables durante el número indicado de pasos. El orden se calcula por programación dinámica sobre los subconjuntos de elementos ya colocados, con restricciones de precedencia y dominio por posición. En un conjunto cerrado, volver a mencionar una alternativa no basta para descartarla.

Las comprobaciones son de desarrollo y usan directamente el módulo. No miden el diálogo completo ni la generalización a texto no examinado. El reconocimiento lingüístico es heurístico. El código limita los órdenes a diez participantes, las rutas a 64 pasos y la entrada a las últimas 24 frases. Nombres compuestos, cambios de tema, coordinaciones y pronombres ambiguos pueden impedir un análisis fiable. Fuera del ámbito reconocido, la función devuelve `null` para que intervengan los demás analizadores.
