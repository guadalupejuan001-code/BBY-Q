# Examen 5 · Conversación libre

Veinte situaciones originales en español. Cada una ocupa tres historias independientes de tres turnos de usuario. Comparten planteamiento y pregunta final. Cambia el turno central. Las variantes 1 y 2 exigen respuestas diferentes. En la variante ? falta un dato. Se puntúa solo la última respuesta. Cada historia vale un punto. La unidad para valorar transferencia entre variantes es el trío.

## Reproducción

Con Node 24, desde este directorio, B en 40562c1 y A en b05da5c. La variable BASE apunta al directorio raíz de la copia de A. El lanzador del laboratorio usa un HOME temporal y separa historias con /nuevo. Los lotes son de 40 historias, en serie.

```sh
sha256sum -c SELLO.sha256
node evaluar.mjs
node ejecutar.mjs B
node ejecutar.mjs A "$BASE/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El sello fija entradas, oráculos y programas antes de consultar B o A. La autoprueba ejecuta 2778 comprobaciones, con respuestas de referencia, cambios de caja y tildes, prefijos, negaciones, menciones, ecos y preguntas. Las salidas conservan todos los turnos y la clasificación final. Los ficheros de fallos seleccionan las historias con cero puntos.

## Criterio

En las 40 historias determinadas se busca la referencia de la variante y sus alternativas admitidas. Se tolera una respuesta breve con prefijo o incertidumbre leve. Se excluyen ecos literales, menciones incidentales y negaciones reconocidas por las reglas, preguntas y respuestas con las dos opciones. En las 20 historias insuficientes cuentan por separado la abstención explícita y la pregunta que pide información vinculada al caso. Una petición genérica de aclaración por sí sola vale cero. Se da prioridad a la pregunta útil si también hay abstención. Se cuentan además los pares con las dos variantes determinadas correctas y los tríos completos.

Las reglas usan coincidencias léxicas. Pueden penalizar explicaciones que contrasten ambas opciones o expresiones válidas fuera del vocabulario previsto. También pueden aceptar una coincidencia superficial. Al retirar las tildes se confunden, por ejemplo, la bebida «té» y el pronombre «te». La revisión manual se documenta aparte y deja las notas selladas intactas.

## Resultados sellados

| Medida | A | B |
|---|---:|---:|
| Aciertos sobre 60 | 19 | 21 |
| Determinadas sobre 40 | 9 | 11 |
| Insuficientes sobre 20 | 10 | 10 |
| Abstenciones aceptadas en insuficientes | 9 | 8 |
| Preguntas útiles aceptadas en insuficientes | 1 | 2 |
| Pares completos sobre 20 | 3 | 3 |
| Tríos completos sobre 20 | 1 | 2 |

Los dos motores aciertan 18 historias y fallan 38. B gana tres y pierde una frente a A. La diferencia neta es de 2/60, unos 3,3 puntos porcentuales. Cambia el texto final de seis historias.

| Historia | A | B | Cambio |
|---|---|---|---|
| bolso-? | «habitación.» | Pide el lugar tras el último cambio | Gana B |
| gato-1 | Pide el último lugar | «del sofá.» | Gana B |
| cafe-1 | Pide elegir alternativa | «café.» | Gana B |
| martes-? | Se abstiene | «martes.» | Pierde B |
| martes-1 | «El martes.» | «martes.» | Acierto en ambos |
| martes-2 | «El martes.» | «martes.» | Fallo en ambos |

Ambos completan los pares de bolso, regalo y mascota. A completa el trío de regalo. B añade bolso. En riego y mensaje, ambos dan precisamente el nombre de la persona que regó ayer o cuyo mensaje ya se contestó. En viaje y mudanza, ambos mantienen la misma ciudad para las tres versiones, aunque cambie la información. En consecuencia, acertar una variante aislada ofrece poca evidencia de seguimiento del relato.

## Revisión manual y límites

Revisé las 120 respuestas finales. Las siguientes observaciones dejan intactas las calificaciones y los ficheros de salida.

- Posibles falsos positivos. En gato-1, «del sofá.» de B permite identificar el escondite entre dos candidatos pero omite «detrás». En mensaje-?, «¿Quién falta contestar?» cuenta como pregunta útil en ambos motores aunque prácticamente devuelve al usuario su propia pregunta. La primera frase sí reconoce que falta identificar a la persona. En bolso-?, B también repregunta por el resultado, pero acota el cambio de lugar que quedó sin precisar.
- Posibles falsos negativos. En llamada-? y riego-?, los dos motores dicen «Falta identificar a la persona» antes de repetir literalmente la pregunta. El detector de eco les asigna cero, aunque se podría reconocer abstención. En libro-?, sal-? y llaves-?, la plantilla «Me falta el dato … ¿Puedes precisarlo?» también podría interpretarse como abstención. En mascota-? se reclama el nombre de «volver», con un referente erróneo. En gato-?, la petición del «último lugar confirmado» se contabilizó como abstención y se podría considerar pregunta útil, sin cambio de punto.
- No encontré respuestas completas correctas descartadas entre las variantes determinadas. Los cambios solo afectan a cuatro calificaciones, dos de ellas dentro del mismo dominio general de ubicación. Con 20 situaciones relacionadas por tríos, la diferencia observada es descriptiva. Las historias son cortas, con dos alternativas frecuentes y una pregunta final fija por trío. No se mide conversación prolongada, naturalidad de las intervenciones intermedias ni repetibilidad en ejecuciones sucesivas.
