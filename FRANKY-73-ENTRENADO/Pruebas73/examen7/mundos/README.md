# Mundos y relaciones

Prueba de caja negra en español por CHAT. Se prepararon 20 mundos independientes. En cada uno, una definición local atribuye un sentido a una palabra o expresión y una o más relaciones permiten identificar el referente. Las dos versiones reciben los mismos turnos. A es la base 82c3b73 y B es 4e5d4c4ed7b057b10a4b28ce21d1bedbba3cec91.

## Diseño previo

Cada familia genera tres diálogos que solo difieren en un turno del usuario. El turno variable puede intercambiar dos papeles para preservar los distractores. En a y b cambia la respuesta válida. En x falta un dato imprescindible y no hay una conclusión única. Las preguntas omiten instrucciones sobre el formato y sobre cómo razonar. La profundidad cuenta las definiciones y los hechos relevantes para resolver la versión determinada, aunque dos hechos estén en un único turno. El control hereda la profundidad de la familia. Cada nivel de 2 a 5 contiene cinco familias.

El juez se fijó antes de consultar las versiones. Normaliza acentos, mayúsculas y signos. Admite respuestas breves y frases naturales con el objetivo y términos de la pregunta. Si se da un motivo explícito, exige que se pueda identificar como fragmento de los hechos. Rechaza ecos literales, alternativas, dudas en casos determinados y afirmaciones adicionales que no reconoce. Para x busca abstenciones o solicitudes de información adicional, con restricciones léxicas y sin proponer candidatos. Es un clasificador conservador de texto. Una paráfrasis válida puede quedar fuera y una frase que use un patrón de duda sin expresar una abstención pertinente puede entrar. La auditoría manual se documenta aparte y no modifica los resultados.

Un par exige acertar a y b de la misma familia. Un trío exige además acertar x. La coincidencia en una sola variante podría ser casual. El recuento de controles se presenta aparte porque una abstención sistemática podría acertar los veinte. La última intervención técnica de cada diálogo solicita la evidencia de la respuesta anterior. Las dos confianzas quedan en null ante evidencia ausente, valor nulo o diferencia de texto tras recortar espacios externos.

## Reproducción

Node 24, con las versiones congeladas en las rutas indicadas. El ejecutor compartido separa historias mediante /nuevo. El sello cubre las entradas generadas localmente, el juez y ambos programas. El ejecutor externo y las versiones se identifican por sus respectivas ubicaciones. La huella SHA-256 de SELLO.sha256 comunicada antes de ejecutar fue 022d52c28399771cafdc8993d65dfc896ee26a93267ec0fdccc7eb3967d80889.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A /workspace/scratch/estructura73/base/codigo37/app/reverse.mjs
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

## Resultados de una ejecución por versión

| Versión | Determinadas | Controles | Pares | Tríos | Total | Con confianza |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 6/40 | 11/20 | 3/20 | 1/20 | 17/60 | 30/60 |
| B | 6/40 | 10/20 | 3/20 | 1/20 | 16/60 | 33/60 |

| Profundidad | Errores A en 10 determinadas | Errores B en 10 determinadas | Errores A en 5 controles | Errores B en 5 controles |
| --- | ---: | ---: | ---: | ---: |
| 2 | 10 | 10 | 2 | 2 |
| 3 | 6 | 6 | 2 | 3 |
| 4 | 10 | 10 | 2 | 2 |
| 5 | 8 | 8 | 3 | 3 |

Ambas resuelven las dos variantes de huertos, panes y reparto. Solo panes completa el trío. B cambia el texto de doce respuestas. El único cambio de puntuación sucede en telares-x, donde A reconoce que le falta el dato y B responde «ese traje.». En telares-a y telares-b las dos versiones fallan. Una diferencia de un control no basta para establecer una tendencia general.

## Auditoría manual posterior

Se revisaron los 60 textos de B agrupados por respuesta y los doce que difieren en A. Se mantuvieron el juez, las entradas y las puntuaciones originales.

- Los seis aciertos determinados por versión nombran exactamente a Lidia, Dante, anís, menta, Celia y Julián en los casos correspondientes. No encontré falsos positivos ni negativos en las determinadas. En barro y fragata ambas devuelven un elemento intermedio de la cadena. En copas repiten la definición sin nombrar la copa. Ninguno resuelve la pregunta.
- Todas las aceptaciones en controles contienen una abstención explícita. El caso más débil es aguja-x de B. Reconoce que falta información y a continuación pide identificar a la costurera, aunque ya se dijo que es Irene. Es un posible falso positivo si se evalúa la pertinencia de la aclaración además de la abstención. En sesion-x, A pide elegir entre alternativas sin concretarlas. Varias solicitudes se limitan a pedir el resultado desconocido. Estos aciertos acreditan cautela y no demuestran que se haya localizado el eslabón ausente.
- No se observaron falsos negativos en los controles. Los controles rechazados dan lugares, nombres, descripciones parciales o fragmentos sin indicar incertidumbre. En particular, en huertos-x la acequia Honda de otro huerto no identifica a la persona solicitada.
- En fragata una sustitución durante la redacción dejó «adorva» y «adorvada» en lugar de «adorna» y «adornada». El mismo verbo aparece en la definición y los hechos, pero esa anomalía puede añadir dificultad. En aguja se contó como una premisa compuesta que Irene es la costurera de la túnica y usa la aguja larga. Separar ambos predicados sumaría una proposición. Los niveles expresan una carga prevista y no una medida formal de complejidad. Estas limitaciones afectan a ambas versiones.
