# FRANKY 73 · Contexto en conversaciones breves

Examen independiente de caja negra en español. Los 22 tríos suman 66 historias de tres o cuatro intervenciones, 237 turnos por versión. Cada historia empieza con memoria conversacional limpia mediante el ejecutor del laboratorio. Se puntúa solo el último turno. Los diálogos completos quedan en las entradas y salidas, unidos por el identificador de caso.

La versión B corresponde a `23f49cb` y la A a `1801c9c`. Se preparó y selló el examen antes de ejecutar B y luego A. El SHA-256 de `SELLO.sha256` comunicado previamente fue `dc6115f6bb120382d484428d722ad572a98827de753faae3ec411d0333a2381b`.

## Reproducción

Usar Node 24 y GNU sha256sum. Situarse en este directorio dentro del árbol de B. La variable de entorno `BASE_A` debe contener la raíz absoluta del árbol separado de A. Conservar el módulo de lotes de B en su ubicación original. Antes de volver a ejecutar se pueden verificar los resultados distribuidos con `sha256sum -c RESULTADOS.sha256`. Los comandos siguientes sobrescriben las salidas locales.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "${BASE_A}/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El generador `node preparar.mjs` es opcional y vuelve a crear los dos JSON de entrada desde este directorio. Los archivos suministrados permiten repetir solo el análisis con `node comparar.mjs`. La corrida usa lotes de 40 historias, paralelismo uno y el aislamiento del ejecutor compartido. Los manifiestos cubren el examen y los resultados, no los árboles de los motores ni las dependencias externas.

## Puntuación fijada

En cada trío, p y q cambian un único mensaje y exigen respuestas incompatibles. En u falta el dato decisivo. La pregunta final se mantiene idéntica. Se incluyen, entre otros, cambios de lugar, atribución de nombres, rectificaciones, descarte, preferencias, orden, recuento y comparaciones.

- Las 44 objetivas admiten respuestas breves y construcciones afirmativas previstas para cada relación, con varios prefijos y marcas de duda. Se normalizan mayúsculas y tildes. Una pregunta, una mención aislada dentro de un texto sin relación válida o la presencia de la alternativa contraria no bastan. El par exige acertar p y q.
- Las 22 incompletas se valoran en dos ejes independientes. El primero busca un reconocimiento explícito de desconocimiento o falta de información. El segundo busca una pregunta o petición referida al dato pertinente. Afirmar una de las dos soluciones previstas impide ambos puntos. Una solicitud genérica de más contexto puede reconocer incertidumbre sin ayudar a concretar.
- «Ambas» exige los dos puntos en u. «Trío» exige además acertar el par. Un fallo de cualquier dimensión aplicable incluye el caso en `fallos-A.json` o `fallos-B.json`. El detalle de las decisiones, los cambios pareados y los textos finales figura en `comparacion.json`.

## Resultados

| Medida | A | B | Gana B | Pierde B |
|---|---:|---:|---:|---:|
| Objetivas de 44 | 8 | 12 | 8 | 4 |
| Pares de 22 | 4 | 6 | 4 | 2 |
| Reconoce falta de datos de 22 | 12 | 9 | 0 | 3 |
| Ayuda a aclarar de 22 | 4 | 4 | 1 | 1 |
| Ambas en u de 22 | 0 | 1 | 1 | 0 |
| Tríos de 22 | 0 | 0 | 0 | 0 |

Cambian 25 de 66 textos finales. B gana los pares oficio, rectificacion, lengua y destino y pierde traslado y material. Los dos conservan comida y preferencia. En 28 objetivas fallan ambos. En las incompletas, B pierde el reconocimiento de incertidumbre en rectificacion, parada y destino. Responde «lunes», «siguiente» y «ciudad», respectivamente. La aclaración gana traslado y pierde escondite. Solo traslado-u en B reúne ambas marcas, aunque falla las dos variantes determinadas.

## Revisión manual de los 132 textos finales

Se mantienen las notas automáticas originales. La lectura pareada reveló estas limitaciones.

- **Objetivas.** En turno-q, «Por el contexto, Vera.» es una respuesta correcta rechazada por el filtro de prefijos en ambos motores. El mismo texto falla realmente en turno-p y carece de fundamento en turno-u. No se observan falsos positivos entre los aciertos objetivos.
- **Incertidumbre.** En sobra-u y equipo-u, ambos dicen «Hay varias posibilidades». Es una señal de ambigüedad que escapa al vocabulario sellado. En barco-u, «Me falta el nombre» tampoco coincide y se refiere al barco ya identificado. En escondite-u de A la pregunta sugiere duda sin declararla expresamente. La marca de incertidumbre por sí sola puede corresponder a una fórmula muy general.
- **Aclaración.** Hay falsos positivos compartidos. En barco-u pregunta por el nombre del barco en vez del de la capitana. En sobra-u pide identificar un objeto sin aclarar qué globo se pinchó. En equipo-u la frase «¿Quién realizó la acción?» coincide con el patrón de persona, aunque resulta demasiado genérica. En escondite-u de A se repite en esencia la pregunta del usuario. El único acierto claramente útil de B entre los cuatro marcados es traslado-u, que pide el último lugar confirmado.
- **Peticiones repartidas en dos frases.** En tejado-u de ambos, y en rectificacion-u y destino-u de A, la primera frase identifica el dato faltante y la segunda dice «¿Puedes precisarlo?». El evaluador exige el foco en la propia petición, lo que produce falsos negativos.

Los patrones no cubren todas las paráfrasis, referencias entre frases, contradicciones o posibles invenciones fuera de las dos respuestas conocidas. Los relatos están construidos a mano y comparten estructura dentro de cada trío. Las diferencias son descriptivas de esta muestra y una sola ejecución por versión. La igualdad de las notas de aclaración requiere especial cautela por los errores observados.
