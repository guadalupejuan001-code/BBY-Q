# Descubrimiento de reglas de secuencias

Examen de caja negra para B de FRANKY 73 en 23f49cb. Node 24. Se diseñó sin consultar el código ni resultados anteriores. Desde esta carpeta se reproduce con

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El generador determinista se puede volver a ejecutar con `node construir.mjs` antes de verificar el sello. Sobrescribe entradas, oráculos y controles. Los archivos de entrada usan 36 leyes con ocho pares de demostración y 24 pruebas únicas dentro de cada ley. La inducción recibe únicamente los pares y cada consulta recibe el modelo correspondiente y una cadena. Ningún resultado se usa para actualizar las demostraciones.

## Revisión y puntuación

Para revisar una ley, buscar el mismo identificador en entradas.json y oraculos.json. Cada posición de pruebas corresponde a la misma posición de respuestas. Las cadenas son NFC, con unidades de un carácter o palabras separadas por un espacio. Las posiciones se cuentan desde uno. El generador comprueba tamaño, unicidad de entradas dentro de la ley, novedad de unidades, extrapolación de longitud y que los ejemplos distingan la regla de las demás reglas aplicables del catálogo. En pivote hay una sola marca interna. Las frases siguen el orden emisor, verbo, carga, preposición y destino. En las expansiones S16 se usan ambas constantes y S18 usa la primera. S20 sustituye por la primera.

Cada grupo aporta ocho pruebas por ley. Léxico introduce unidades nuevas en longitudes de entrenamiento. Longitud utiliza solo unidades observadas y supera el máximo entrenado. Ambos combina los dos cambios. Las palabras funcionales o marcas pueden reaparecer. Se compara exactamente la cadena devuelta sin retoques. Una ley completa exige 24 aciertos. Todo valor nulo cuenta como abstención. Una respuesta distinta y no nula es un error, de alta confianza si la confianza numérica alcanza 0,80. Las excepciones y salidas mal formadas se cuentan aparte y nunca como aciertos. Se informa sobre el total de consultas, incluidas las abstenciones.

Los controles se presentan por separado en controles.json. Cada A admite dos reglas compatibles que divergen en las consultas. Cada C añade a las demostraciones dos respuestas distintas para una misma entrada y consulta esa entrada junto con otras tres. Se informa de abstenciones, emisiones y excepciones sin atribuir una verdad única. Las leyes ordinarias tampoco se identifican de manera única entre todas las funciones posibles. El oráculo procede de la misma especificación ejecutable que genera los pares. El examen mide generalización sintética bajo esas reglas, con longitudes moderadas y un solo juego de ejemplos por ley. No mide sondeo ni rendimiento temporal. No hay versión A para esta interfaz.
