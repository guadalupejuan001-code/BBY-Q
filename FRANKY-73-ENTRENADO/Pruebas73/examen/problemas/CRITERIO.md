# Criterio previo de la prueba B

Cada uno de los 50 textos vale un punto. La API solo recibe el texto en castellano. Para los 40 casos determinados se exige un número estrictamente igual al entero esperado. En los 10 controles X se exige valor nulo. Una excepción o un valor de tipo incorrecto falla. El estado, el tema y los supuestos quedan registrados y no intervienen en la nota. La nota global suma valores exactos y abstenciones válidas.

La confianza alta corresponde a un número de al menos 0,8 en escala unitaria o a las etiquetas alta, muy alta o high. Las demás salidas se agrupan como sin alta. Se cuentan tanto todos los errores como solo las respuestas numéricas erróneas, separando estos grupos.

Las unidades tienen una comprobación independiente en respuestas numéricas a preguntas determinadas. Se usan las equivalencias literales de comparar.mjs. Una discrepancia incluye unidades ausentes y nombres alternativos que falten en esa lista. Se revisarán manualmente los posibles falsos positivos y negativos, sin cambiar el cómputo ni la puntuación.

Los archivos problemas.json y oraculos.json representan respectivamente pares de identificador y enunciado, y ternas de valor, unidad y justificación por identificador. Una cadena vacía indica un escalar sin unidad y null indica que corresponde abstenerse.
