# Examen libre de diálogo

Se escribieron 22 tríos en español para contrastar A (`1801c9c`) con B (`362ec7e`) sin consultar código, informes ni evaluaciones previas. Las 66 historias son independientes. Tienen entre dos y seis turnos de usuario, con situaciones cotidianas de referencia, cambios de tema, elipsis, lenguaje coloquial, perspectiva y peticiones implícitas. Cada trío conserva la misma petición final y varía un turno anterior. En las variantes `a` y `b` la respuesta cambia con la pista. En `u` falta información para dar una respuesta única. Las letras minúsculas identifican las variantes y las mayúsculas identifican los motores.

## Reproducción

Desde esta carpeta, con Node 24 y el árbol de B que contiene `Laboratorio60/lotes.mjs`, proporcionar en `BASE` la ruta absoluta a la raíz de la copia de A. Las órdenes de ejecución regeneran las salidas en esta misma carpeta. Se puede trabajar sobre una copia de B para conservar los originales.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "${BASE:?}/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El lanzador común recibe las mismas historias en el mismo orden, con lote de 40 y paralelismo 1. Usa un HOME temporal y separa las historias con `/nuevo`. Se retienen todas las respuestas de cada motor. Para volver a calcular las notas a partir de los dos archivos de respuestas basta ejecutar `node comparar.mjs`. La comprobación de huellas verifica identidad de los archivos, incluida la redacción literal de cada respuesta.

## Criterios fijados antes de ejecutar

Se puntúa solo la última respuesta de cada historia. Cada variante vale un punto, sin crédito parcial. La lista de equivalencias de cada valor está en `oraculos.json`. El evaluador normaliza mayúsculas y tildes, busca formulaciones de respuesta directa o con predicado y admite prefijos de duda. Filtra preguntas, negaciones y varias formas de mención incidental. Dos candidatos afirmados son incompatibles. Con información insuficiente se pide reconocer el límite o solicitar una aclaración, sin afirmar ninguno de los dos candidatos. La decisión exacta corresponde a `criterios.mjs`.

Además de los aciertos individuales, se comprueba si el motor resuelve las dos variantes con dato de un mismo trío y, por separado, si acierta las tres. La comparación pareada distingue éxitos compartidos, pérdidas, ganancias y fallos comunes. La revisión manual se registra aparte y no altera ninguna nota.

## Resultados

| Unidad evaluada | Casos | A | B | Ambos aciertan | Solo A | Solo B | Ninguno acierta |
|---|---:|---:|---:|---:|---:|---:|---:|
| Historias | 66 | 23 | 29 | 22 | 1 | 7 | 36 |
| Con dato | 44 | 4 | 11 | 4 | 0 | 7 | 33 |
| Sin dato | 22 | 19 | 18 | 18 | 1 | 0 | 3 |
| Dos variantes con dato correctas | 22 | 2 | 5 | 2 | 0 | 3 | 17 |
| Tríos completos | 22 | 2 | 4 | 2 | 0 | 2 | 18 |

B pasa de 34,8 % a 43,9 % de acierto respecto de A. Los siete aciertos nuevos se concentran en cuatro situaciones. B identifica el café en `02b`, pero contesta «vaso» en `02a`, donde se le preguntaba por la bebida. Identifica ambos destinos de Alicia en `04`, los dos animales de las cajas en `16` y los dos días del zapatero en `18`. En `16u` ambos motores dan instrucciones para restaurar una copia. Los tríos completos de A son `10` y `12`. B conserva ambos y suma `04` y `18`.

El retroceso es `19u`. El usuario no oyó el nuevo número de andén. A reconoce que le faltan datos y B responde «Con el cambio, andén.», exactamente igual que cuando sí se conoce el número. El resultado binario tampoco refleja toda la diferencia en `22`. En ambas variantes con dato A pide que le digan el nombre del menú y B responde con el del menú tachado. Ambos fallan.

Cada motor produjo 225 respuestas. Las 159 intervenciones previas a la última coincidieron entre motores y cambiaron 16 de las 66 respuestas finales. En `01` ambos muestran un aviso sobre datos privados al recibir el turno con la palabra «dirección», aunque no se proporciona ninguna dirección concreta.

## Revisión manual y límites

Se revisaron las 132 respuestas finales junto con sus objetivos. No se aprecia ningún falso negativo claro ni acierto por mera mención en las variantes con dato. En `21u` hay un posible falso positivo por motor. Ambos piden el dato «color» de «azul», cuando lo desconocido es qué puerta está a la derecha de la azul. En `22u` ambos piden el nombre del menú, una aclaración débil porque se conocen los dos nombres y falta identificar el menú retirado. Las peticiones de aclaración genéricas también puntúan en las variantes sin dato. Los recuentos conservan en todos los casos el criterio sellado.

Una respuesta uniforme de «No lo sé» obtendría 22 de 66 puntos y cero tríos completos. El desglose con dato y por tríos ayuda a interpretar el total. El examen mide acierto final en una muestra pequeña escrita a mano. Las tres historias de cada situación comparten texto y no constituyen observaciones independientes. Los patrones pueden fallar con paráfrasis nuevas o aclaraciones irrelevantes. El examen no puntúa la naturalidad, la utilidad de los turnos intermedios ni la explicación del razonamiento. Los resultados describen esta muestra y estas versiones.

## Archivos

`A.json` y `B.json` conservan las respuestas por turno. `fallosA.json` y `fallosB.json` recogen los fallos individuales. `comparacion.json` contiene el resumen pareado y las respuestas finales enfrentadas por identificador. `SELLO.sha256` fija los cinco archivos de diseño y ejecución. `RESULTADOS.sha256` cubre el sello, los resultados y este documento.
