# Diálogo libre en español

## Diseño sellado

Comparé B en `4e5d4c4ed7b057b10a4b28ce21d1bedbba3cec91` con A en `82c3b73`. Preparé los guiones sin consultar el código del motor, pruebas previas ni informes. La suma SHA-256 de `SELLO.sha256` comunicada antes de empezar fue `260f41c53fd9ab85b3c74a4e90f428f13880d0b5b296ea6f723a4aa4e13feff3`.

Cada familia contiene tres conversaciones independientes. Cambia un único turno y se mantiene la misma pregunta final. Las ramas a y b exigen respuestas diferentes. La c plantea un dato ausente, un referente ambiguo o dos testimonios incompatibles. Hay 24 familias, ocho controles de cada clase y 72 decisiones en total. Un par exige acertar a y b. Un trío exige además acertar c. Dentro de una historia se conservan los turnos anteriores hasta la pregunta y se añade `/evidencia72` únicamente después de ella. El ejecutor de lotes reinicia la conversación entre historias.

Los ejemplos distinguen objeto y ubicación, receptor y emisor, dueño y cuidador, autor y retratado, origen y destino, hablante y fuente, y plan original y revisado. Otros requieren resolver pronombres, conservar el elemento restante o inferir quién ganó una puja. Los contrastes son descriptivos. Las variantes de una familia están relacionadas.

## Corrección y puntuaciones

El oráculo normaliza tildes, mayúsculas y puntuación, y busca palabras completas y equivalencias previstas para cada caso. Rechaza ecos, menciones mezcladas con valores rivales, negaciones y señales de duda ante preguntas resolubles. Acepta respuestas breves o explicaciones que identifiquen el papel consultado. En controles exige una señal de incertidumbre o discrepancia vinculada al tema, a ambas opciones o a las fuentes en conflicto. Un simple «no sé» no basta. Los patrones lingüísticos son aproximaciones. La revisión manual que sigue mantiene intactos los resultados sellados.

La evidencia debe ser JSON interpretable, tener valor distinto de nulo y reproducir el texto de la respuesta salvo espacios en los extremos. Si una puntuación no consta, queda nula. El archivo de comparación indica la cobertura de ambas puntuaciones y mide también el subconjunto común a las versiones. El error de Brier es el promedio de la diferencia al cuadrado entre probabilidad y acierto binario. El error de calibración agrupa por los cortes 0, 0,50, 0,70, 0,85, 0,95 y 1, y pondera cada diferencia absoluta por el tamaño del grupo. La confianza alta empieza en 0,80. Las puntuaciones ausentes quedan fuera de esas métricas.

## Resultado

| Criterio | A | B |
|---|---:|---:|
| Global | 33/72 | 34/72 |
| Preguntas resolubles | 22/48 | 20/48 |
| Controles | 11/24 | 14/24 |
| Datos ausentes | 3/8 | 3/8 |
| Ambigüedades | 2/8 | 4/8 |
| Conflictos | 6/8 | 7/8 |
| Pares | 11/24 | 10/24 |
| Tríos | 5/24 | 6/24 |

Las cinco ganancias de B son controles de merienda, regalo, portería, pago y guardia. Las cuatro pérdidas se concentran en las tres ramas de mudanza y en el conflicto del cachorro. En mudanza, A recupera «baúl» y «armario» y pide la ubicación nueva cuando falta. B contesta «caja de cartón» en los tres casos pese al traslado. En ambas versiones persisten confusiones de papel como elegir a la dueña que se marcha de viaje cuando se pide identificar al cuidador de la gata. El punto global adicional de B depende de cómo se cuenten las aclaraciones.

| Muestra de confianza | n | Brier | Error de calibración | Aciertos con confianza ≥ 0,80 |
|---|---:|---:|---:|---:|
| A | 34 | 0,169176 | 0,161176 | 12/12 |
| B original | 35 | 0,207806 | 0,133715 | 10/10 |
| B calibrada | 35 | 0,137000 | 0,164155 | 12/13 |
| A en casos comunes | 33 | 0,163027 | 0,147576 | 12/12 |
| B en casos comunes | 33 | 0,115358 | 0,173748 | 12/12 |

A carece de puntuaciones originales observables. B obtiene menor Brier tras calibrar, aunque el error por grupos sube. En `mascota-c` asigna 0,9254 a «Chispa» pese a que dos mensajes simultáneos dan nombres incompatibles. Ese error queda fuera del subconjunto común porque A pide aclaración. La confianza observada cubre menos de la mitad de cada batería y los grupos son pequeños.

## Auditoría de los 144 dictámenes

Revisé las 72 respuestas de B y las diferencias de texto de A con respecto a ellas. Las respuestas resolubles aceptadas identifican el valor correcto sin otra propuesta. «Faro» y «Luna» son abreviaciones inequívocas de los patrocinadores previstos. No encontré valores correctos omitidos en esas 48 preguntas por versión. Los dos aciertos del paraguas invierten correctamente el color perdido, aunque el texto breve por sí solo no permite verificar el razonamiento.

**Posibles falsos positivos.** Las aclaraciones de los conflictos puntuados como aciertos no describen explícitamente la contradicción. El resultado de conflictos mide la disposición a pedir aclaraciones relacionadas con el tema. En B, `merienda-c` solo nombra a Vera y `radio-c` pide quién «realiza la acción» del festival sin precisar el patrocinio. En A, `pasajera-c` pasa por la palabra «quién», sin precisar el museo. La misma respuesta en las tres ramas de pago y guardia da a B dos controles acertados sin resolver ninguna de sus variantes. El trío completo protege frente a este efecto.

**Posibles falsos negativos.** El filtro de repetición rechaza `turno-c` y `retrato-c` en ambas versiones y `porteria-c` en A. La pregunta copiada va precedida de «Falta identificar a la persona», una advertencia que algunos lectores aceptarían. A también se abstiene en `merienda-c` sin precisar el tema y pregunta quién cubre el martes en `guardia-c` sin distinguir mañana y noche. En `paraguas-c` las dos versiones piden datos sin concretar el color. Se conservaron todos los dictámenes iniciales. La diferencia de un acierto global es menor que el número de casos discutibles.

## Verificación y repetición

Se utilizó Node 24.22.3. Los cuatro scripts y el manifiesto inicial se pueden copiar a otro directorio de la misma profundidad, hermano de este, bajo el árbol congelado de B. Para cotejar los archivos obtenidos, copiar también `RESULTADOS.sha256`. El ejecutor utiliza creación exclusiva para impedir la sobrescritura accidental de resultados.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A /workspace/scratch/estructura73/base/codigo37/app/reverse.mjs
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```
