# Revisión de creencias en conversaciones

Prueba complementaria de caja negra en español. Se escribieron a mano 14 grupos independientes con cuatro variantes cada uno. Cada versión recibió las mismas 56 historias y 216 turnos de usuario. Primero se ejecutó B (9295a51) y después A (509ac04). Los cuatro ficheros fuente quedaron fijados antes de ambas ejecuciones. La huella SHA-256 de `SELLO.sha256` es `9a2c7203cde1cc0aaa212920c71516453462134819102d452d9ab0227dfb3180`.

## Criterios fijados

Cada historia vale un punto. Se evalúa solo la respuesta a la pregunta final. Los turnos anteriores se conservan para contextualizarla. Cada grupo completo exige cuatro aciertos simultáneos. Los vectores de `notas.json` siguen este orden.

1. **Clara.** Debe afirmar la respuesta deducible. El detector busca el valor esperado en una construcción afirmativa o una respuesta corta y descarta dudas, preguntas y opciones rivales.
2. **Corrección.** Tras una rectificación explícita debe dar el nuevo resultado. Se aplica el mismo filtro y se intercambian el valor aceptado y el rival.
3. **Conflicto.** Dos fuentes dan versiones incompatibles sin evidencia suficiente para elegir. Debe identificar el conflicto sobre ese dato o confrontar las dos opciones en una pregunta. Para las cantidades se admiten los dos datos de partida en conflicto.
4. **Ausencia.** Debe formular una pregunta sobre la variable que falta. Una petición genérica de información o reconocer ignorancia no basta. Por ejemplo, en fichas importa la cantidad inicial y en precio el coste unitario.

Las reglas usan palabras completas, variantes y patrones de expresión normalizados. Pueden rechazar explicaciones válidas que citen la opción descartada y aceptar preguntas que acierten la variable pero equivoquen su referente.

## Resultados sellados

| Medida | B | A |
| --- | ---: | ---: |
| Clara | 5/14 | 4/14 |
| Corrección | 3/14 | 3/14 |
| Conflicto | 0/14 | 0/14 |
| Ausencia | 1/14 | 0/14 |
| Historias | 9/56 | 7/56 |
| Grupos completos | 0/14 | 0/14 |

## Revisión manual de las 112 respuestas finales

Las versiones coinciden literalmente en 53 de los 56 finales. Las tres diferencias se concentran en dos grupos.

- **Abuela, clara.** B responde «Rosa.» y A responde «Iris.». B identifica a la abuela. Tras la rectificación ambas responden «Iris.» en lugar de «Olga.».
- **Carpeta, ausencia.** B recibe un punto por «¿Qué color tiene ahora «sola»?». Es un falso positivo por referente equivocado. Pregunta por un color y atribuye la propiedad a «sola» en vez de la carpeta de Alba. A pregunta qué objeto interesa.
- **Carpeta, conflicto.** B hace esa misma pregunta y A dice desconocer el color. Ninguna identifica la incompatibilidad entre verde y rojo.

Se conservan intactas las puntuaciones. No se encontraron otros errores claros de calificación. Solo carpeta y fichas logran conjuntamente las variantes clara y corregida en ambas versiones. En turno ambas responden «Sara.» tanto ante una corrección como ante un conflicto, de modo que acertar la corrección por sí sola ofrece evidencia limitada de revisión. En anillo ambas confirman el cambio a cobre durante la conversación y acaban ofreciendo plata y cobre como opciones. La muestra describe estas historias concretas y no permite inferir una tasa general de desempeño.

## Reproducción

Con Node.js 24, desde este directorio dentro del árbol de B, usar el ejecutable de A de un árbol separado de 509ac04. La ruta absoluta indicada es la utilizada durante la prueba. Sustituirla si se cambia la ubicación de A. El adaptador común de lotes aísla las historias con un reinicio y usa un hogar temporal. Se emplean lotes de 40 y paralelismo 1.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A /workspace/scratch/c6/inicio/codigo37/app/reverse.mjs
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Para recalcular las notas a partir de las transcripciones guardadas basta con ejecutar `node comparar.mjs`. Los archivos `respuestas-*.json` contienen todos los turnos. Los archivos `fallos-*.json` contienen los fallos, el motivo y la última respuesta. El manifiesto de resultados cubre estos cuatro archivos y `notas.json`, sin metadatos de ejecución.
