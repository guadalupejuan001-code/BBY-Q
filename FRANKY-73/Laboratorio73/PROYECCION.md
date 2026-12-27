# Proyección de argumentos

El lector parte de una interrogativa y busca una forma verbal compartida con una afirmación. Admite verbos desconocidos por el conjugador. Construye un marco por proposición con sujeto, objeto y complementos indexados por preposición. Conserva los modificadores nominales y los nombres completos. Una coma puede delimitar un complemento antepuesto. La marca de objeto permite recuperar el orden en «La vela la zurmó Iris».

Para cada lectura de la pregunta, el predicado y los argumentos expresos deben coincidir en sus respectivos papeles. Solo queda libre el papel solicitado. Por ejemplo, «Para Aura, Iris zurmó la vela con un huso» permite recuperar «huso» al preguntar «¿Con qué zurmó Iris la vela para Aura?». Si se pide una clase nueva, otra declaración explícita puede justificarla. La respuesta incluye entonces las dos premisas, identificadas por turno y cláusula. El lector conserva la escritura original del valor.

La lectura se descarta si hay marcas de duda, planes, condicionales o atribuciones. Los datos negativos pueden vetar un valor. Se exige una sola respuesta compatible, sin favorecer la última ni la más repetida. El módulo devuelve una hipótesis con evidencia o devuelve `null`. La decisión de pedir una aclaración queda en el llamador.

## Alcance

La coincidencia verbal es literal salvo mayúsculas. No se deducen sinónimos, cambios de tiempo, clases por conocimiento general ni referentes tácitos de tercera persona. Los límites entre sintagmas se estiman por determinantes, preposiciones, puntuación y grafía. Una coordinación, un tipo sin respaldo o una segmentación imprecisa pueden impedir la respuesta. La negación se contrasta sobre el valor proyectado. Los cambios de estado y las correcciones requieren otros lectores. Esta es una heurística para proposiciones breves, sin garantía de interpretar toda modalidad del español.

## Comprobación

Desde la raíz de la copia, ejecutar `node --test Laboratorio73/proyeccion.test.mjs Laboratorio72/restricciones.test.mjs`. La prueba directa genera sustituciones de raíces y permutaciones de argumentos. También comprueba evidencia, exclusión de otros participantes, dependencia de una segunda premisa, negaciones y conflictos. Las pruebas de desarrollo no estiman el rendimiento en conversaciones nuevas.
