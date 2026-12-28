# Descubrimiento de reglas enteras

Examen externo, diseñado después de congelar B (362ec7e) y con A (1801c9c) como comparación. Se preparó sin consultar la implementación ni resultados anteriores. Antes de importar ninguna versión, se sellan este protocolo, las leyes, los datos fijos y los tres programas de verificación, ejecución y comparación. El orden de evaluación es B y después A.

## Reproducción

Desde esta carpeta en una copia de B, con Node 24 y sha256sum, use la ruta al archivo programas73.mjs de una copia de A como valor de MODULO_A. Para una copia del examen fuera del árbol de B también se admite un segundo argumento con el archivo de B tras la letra B.

```bash
sha256sum -c SELLO.sha256
sha256sum SELLO.sha256
node revisar.mjs
node ejecutar.mjs B
node ejecutar.mjs A "$MODULO_A"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

La ejecución vuelve a escribir los resultados. Para regenerar datos.json se usa `node casos.mjs`. La revisión compara los datos con su regeneración en memoria sin escribir cambios. No se requieren paquetes externos. Cuatro hilos ejecutan grupos fijos de leyes independientes y los resultados se guardan en el orden original.

## Criterios fijados antes de la ejecución

Hay 42 leyes, seis por familia, con una a cuatro entradas enteras. El nivel 1 corresponde a estructuras sencillas, el 2 a composiciones intermedias y el 3 a estructuras difíciles según criterio del autor. Los nombres y las fórmulas están en leyes.mjs. El modelo recibe exclusivamente filas de enteros para ajustar, vectores sin etiqueta para sondear y entradas aisladas para predecir. Nunca recibe el identificador, la familia, el nivel, el dominio, los oráculos ni información sobre aciertos.

Cada ley empieza con 14 ejemplos. Hay 16 candidatos en orden pseudoaleatorio y 24 pruebas reservadas, de las cuales 12 están dentro de los límites de ajuste y 12 tienen al menos una coordenada fuera. Las 54 entradas son distintas dentro de cada ley. casos.mjs usa xorshift32 con semilla derivada del identificador. Incluye tres valores de referencia unidimensionales cerca de cero o del extremo inferior. En ajuste y cada bloque de prueba exige dos o más resultados distintos. Para las reglas con partición declarada exige al menos tres muestras por lado en cada bloque. Esto permite comprobar ramas poco frecuentes y cambia su frecuencia respecto de una muestra uniforme.

Se comparan tres protocolos sobre las mismas pruebas.

* Inicial usa los 14 ejemplos.
* Guiado consulta cuatro veces al modelo, revela una etiqueta por turno y vuelve a inducir con todas las observaciones. Ante una propuesta ausente o inválida usa el primer candidato restante y registra el motivo.
* Azar añade los primeros cuatro candidatos de la misma lista en orden pseudoaleatorio. Se usa una única réplica de azar por ley.

Se puntúa la igualdad numérica exacta sobre 1.008 respuestas por versión y protocolo. Las ausencias de valor finito cuentan como abstenciones. Las excepciones de la API se registran por nombre y fase. Exactitud divide los aciertos por todas las pruebas, cobertura divide las respuestas numéricas por todas las pruebas y precisión divide los aciertos por las respuestas numéricas. Una respuesta tiene confianza alta si su confianza está entre 0,80 y 1 inclusive o se declara alta, alto o high. Una ley completa exige los 24 aciertos. Dentro de cada zona se cuentan las leyes que resuelven sus 12 casos. Las diferencias de aciertos por ley permiten identificar mejoras, retrocesos y empates. Una ley empatada en aciertos puede cambiar su distribución de errores y abstenciones.

A.json y B.json guardan cada predicción en el orden de datos.json y las cuatro consultas efectivas con sus etiquetas. fallosA.json y fallosB.json incluyen cada error y abstención puntuable. comparacion.json agrupa por protocolo, zona, familia, nivel y ley. Las diferencias se calculan como B menos A y como guiado menos cada referencia.

## Revisión y límites

revisar.mjs comprueba un ejemplo manual de cada fórmula y contrasta las 2.268 etiquetas puntuables y de preparación mediante una segunda implementación. También revisa la separación de datos y los controles. Los residuos con signo usan divisor positivo y resultado no negativo. Los cocientes con piso redondean hacia menos infinito. Se preservan los empates de orden y se aplican las comparaciones inclusivas indicadas en cada fórmula.

Los controles quedan fuera de las métricas principales. C1 y C2 comparten el ajuste positivo o nulo y difieren en toda la prueba negativa. Solo dos candidatos permiten distinguirlos, situados después de los primeros cuatro. C3 incluye etiquetas opuestas para 5. Su evaluación registra la respuesta en 5 sin asignar acierto ni error y, por separado, mide 11 entradas conocidas no contradictorias y 12 nuevas fuera del ajuste. En estos controles la completitud solo describe los casos decidibles.

Un prefijo finito admite muchas continuaciones. Se mide coincidencia con los oráculos elegidos y no identificación única de la ley. Los niveles son orientativos. Una muestra sintética fija y una sola selección aleatoria por ley no permiten estimar con precisión efectos generales. La extrapolación es moderada y no prueba estabilidad a magnitudes extremas. La huella acredita el contenido sellado, sin certificar por sí sola la hora.

## Incidencia de arranque previa a la carga

El primer intento terminó con ERR_WORKER_PATH al construir el primer hilo, antes de importar B o A. Se conserva el manifiesto inicial en SELLO_previo.sha256. La única corrección ejecutable fue pasar `new URL(import.meta.url)` al constructor Worker en lugar de la cadena. Se volvió a sellar antes de cargar ambos modelos. Los datos y los criterios se mantuvieron.
