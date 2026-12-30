# Mundos de 2 a 5 enlaces

Se prepararon 24 familias de relatos inéditos en español, seis para cada longitud. Cada historia se envió en un solo turno seguido de `/evidencia72`. El ejecutor compartido separa historias con `/nuevo` en un entorno temporal. No hubo acceso a código del motor, informes ni exámenes anteriores durante el diseño. Los archivos de datos, juez, ejecución y comparación se sellaron antes de la primera consulta.

En cada familia las variantes **a** y **b** intercambian una premisa y exigen respuestas distintas. La variante **c** sustituye esa misma premisa por información insuficiente o contradictoria. La pregunta es idéntica en los tres casos. El lector debe aplicar las reglas locales, sin suponer que un hecho no mencionado es falso. La longitud cuenta los vínculos de la derivación prevista, incluidos los que se recorren en sentido inverso. En una coincidencia entre dos ramas se cuentan los enlaces de ambas. La longitud no demuestra cuántos pasos hizo el motor.

Una variante se puntúa por separado. Un par solo cuenta si acierta a y b. Un trío exige además la respuesta del control. Se distinguen insuficiencia y contradicción. La tasa sobre las 72 historias pondera los controles con un tercio del total. Conviene mirar por separado los 48 casos con solución y los 24 controles, porque una respuesta fija puede acertar controles sin resolver ningún relato.

## Reproducción

Con Node 24, desde esta carpeta, se usa la revisión 927391ad96cd0b86db800838bec59253bd55efa6 como B y un árbol separado de 82c3b73 como A. La ruta de A se pasa como argumento y puede apuntar a otro árbol de esa misma revisión.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A /workspace/scratch/estructura73/base/codigo37/app/reverse.mjs
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Los campos de confianza solo toman valores numéricos si la evidencia incluye un valor no nulo, el texto de la evidencia coincide con la respuesta tras retirar espacios exteriores y existe la puntuación numérica respectiva. En cualquier otro caso se guarda `null`. En cada registro se conserva también la proyección de cuatro campos de la evidencia para revisar la atribución. No se interpretan vacíos como ceros.

## Criterio previo

El juez reconoce la clave aislada o en una de las formas afirmativas de cada pregunta. Admite prefijos, artículos, variaciones de mayúsculas, tildes y puntuación final. Para los controles se admite un conjunto cerrado de expresiones de insuficiencia o de contradicción. Una mención incidental del objetivo no basta. Las verificaciones internas ejercitan respuestas de otras variantes, ecos íntegros, preguntas, negaciones, alternativas y frases afirmativas. El criterio puede perder aciertos expresados con explicaciones extensas o paráfrasis no previstas. Una respuesta correcta aislada puede provenir de una coincidencia, de ahí el registro de pares y tríos.

## Resultados

| Medida | A | B |
|---|---:|---:|
| Historias | 4/72 | 3/72 |
| Variantes con solución | 4/48 | 3/48 |
| Pares completos | 1/24 | 1/24 |
| Tríos completos | 0/24 | 0/24 |
| Insuficiencia | 0/16 | 0/16 |
| Contradicción | 0/8 | 0/8 |
| Confianza atribuible | 32/72 | 26/72 |
| Confianza original atribuible | 0/72 | 26/72 |

Las respuestas cambiaron en los 12 casos de archivo, cometas, mapas y alfar. La única variación en aciertos fue la pérdida de alfar-b. Ninguna de las dos versiones resolvió un par de tres, cuatro o cinco enlaces. El tamaño de esta muestra y la dependencia entre variantes desaconsejan extrapolar esa diferencia de un acierto.

## Auditoría posterior al sello

Revisé las 144 respuestas, agrupadas por texto y contrastadas con los identificadores y sus claves. Se conservaron las reglas y puntuaciones iniciales.

**Posibles falsos positivos.** Los siete aciertos entre las dos versiones expresaron exactamente el nombre correcto. Ninguno era una negación, una lista de opciones ni un eco de la pregunta completa. Sin embargo, ambas versiones repitieron «Naro» en los tres casos de darsena. A hizo lo mismo con «Senda» en alfar. Los aciertos aislados darsena-b y alfar-b son compatibles con una elección fija. El único par completo, farol, pasó de «Senfa» a «Ruel» en ambas versiones. El nombre del dique ya estaba en la premisa variable y ese acierto admite una explicación por extracción local.

**Posibles falsos negativos.** En diez controles de insuficiencia por versión hubo una declaración de información faltante seguida de una pregunta. El juez excluye interrogaciones. Se trata de farol-c, jardines-c, relevo-c, archivo-c, islotes-c, marionetas-c, semilleros-c, mapas-c, sala-c y casilleros-c. En particular, farol-c señala que falta el dato del dique y pide precisarlo. Esa respuesta constituye una abstención razonable y deja fuera del cómputo estricto un posible trío en ambas versiones. Algunas otras peticiones de aclaración aluden a elementos ajenos a la premisa ausente. La pauta también aparece en 25 de 48 variantes resolubles de A y en 30 de B, así como en cinco controles contradictorios de A y seis de B. El cero de controles mide el cumplimiento del criterio cerrado. Esta auditoría impide interpretarlo como ausencia total de expresiones de duda.

No encontré respuestas a las variantes resolubles que dieran la clave correcta dentro de una frase descartada, ni controles contradictorios en los que la salida identificara expresamente la contradicción. En gradas-b y gradas-c el prefijo «Por el contexto» no está entre los admitidos y la conclusión «Orla» es incorrecta en ambos casos. La categoría residual de errores incluye por tanto algunas selecciones de otra variante y peticiones de aclaración.

La ejecución completa se repitió con ambas versiones. Se verificaron las huellas SHA-256 originales de A.json, B.json y comparacion.json y las de los cuatro archivos sellados. Los tres resultados se reprodujeron byte a byte.
