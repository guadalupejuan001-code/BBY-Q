# Genesis I.15 · Aprender a interpretar frases

BBY Q aprende correspondencias entre lo que lee y lo que debe producir. La memoria incorpora 30 procedimientos de lenguaje controlado. Cada procedimiento se enseña con 48 pares escritos para este curso, en dos construcciones. Al recibir un pedido, BBY Q puede localizar la lectura compatible sin que se le indique el código del catálogo.

## Conversar

Abre `./bbyq dialogo X` o usa `python3 BBYQ.pyz dialogo X` desde la distribución.

```text
/frases
/interpretar Emma bought 13 boxes of pencils in New York.
/interpretar En Panamá había 73 solicitudes y ahora hay 49.
/frase calibrar El sensor Sigma indica 16 con desplazamiento de cero 23.
/trazar En mover quiero pasar de inicio a depositada sin usar abrir.
```

Con `interpretar` se busca una lectura única. Con `frase NOMBRE TEXTO` se pide una habilidad concreta. Con `trazar` la interpretación alimenta al planificador de I.14. Cambia «abrir» por «ninguna» para habilitar todas las acciones o por «avanzar» para comprobar cómo se comunica que la ruta es imposible. Cada consulta es de lectura y deja intacta la posición de tu conversación. Las acciones del plan son simuladas.

## Cómo se induce la regla

El [aprendiz](../integration/genesis_skills/phrases_i15.py) compara frases por longitud, extrae las partes que se mantienen fijas y encuentra los campos que varían. Si dos construcciones tienen la misma longitud, busca una división apoyada en palabras recurrentes. Requiere que la división sea única.

Para cada fragmento de salida busca una operación compatible con los ejemplos. Puede aprender a copiar fragmentos en otro orden, sustituir terminaciones, recuperar equivalencias de palabras, elegir una expresión según una comparación o calcular sumas, productos, diferencias y distancias. Exige una explicación única por posición y comprueba la reconstrucción antes del examen. Cuando detecta que una de dos palabras coincide con un valor numérico especial en al menos cuatro ejemplos y observa al menos seis valores alternativos, verifica esa concordancia al leer. Por ejemplo, distingue «1 box» de «2 boxes» y se abstiene ante «1 boxes». Los ejemplos de horario incluyen propuestas anteriores, iguales y posteriores a la hora solicitada. La representación de las operaciones la define el programa. La correspondencia entre campos, las expresiones elegidas, los parámetros y las palabras se obtienen de los pares.

El anfitrión segmenta texto, comprueba el ajuste, asigna identificadores locales y presenta las palabras de salida. El [intérprete XI](../ai/xi/genesis_skills/phrases_i15.xi) recorre las instrucciones aprendidas guardadas en RVPC2. Selecciona los campos, consulta el vocabulario y realiza las comparaciones y operaciones numéricas. El [instructor](../integration/genesis_skills/verify_corpus_i15.py) queda fuera del ejecutable instalado.

## Enseñar una lectura privada

Ejecuta `./bbyq aprender-frases leccion.json`. El archivo JSON contiene exactamente los siguientes campos.

| Campo | Contenido |
|---|---|
| name | Identificador nuevo de hasta 80 letras ASCII, números, guiones o guiones bajos |
| domain | Descripción breve del ámbito |
| rights | Procedencia y permiso comprobado. Para ejemplos propios sintéticos se puede usar `{"origin":"mis-pares","license":"own-synthetic","approved":true}` |
| train | De 8 a 256 pares de texto de entrada y salida |
| exam | De 8 a 128 pares de examen |
| transfer | De 8 a 128 pares adicionales con casos distintos |

En cada construcción de entrenamiento usa al menos ocho ejemplos de longitud estable y varía los campos por separado. Durante la consulta se aceptan fragmentos de hasta doce palabras con delimitación inequívoca, hasta diez campos y hasta ocho construcciones por habilidad. Se permiten enteros de hasta seis cifras sin ceros iniciales. Cada frase de entrada admite hasta 600 caracteres imprimibles y 96 unidades léxicas. La presentación normaliza los espacios y la puntuación.

El examen y la transferencia requieren entradas distintas de las anteriores y al menos la mitad de las respuestas deben ser nuevas respecto a las fases previas. La publicación es transaccional. Las lecciones privadas quedan fuera del recuento curricular. Con `frases-archivo NOMBRE entradas.json` se procesan listas de hasta 256 frases.

## Alcance

La [prueba de integración](../integration/genesis_skills/verify_phrases_i15.py) verifica 24 consultas por tarea y otras 32 de transferencia, cierra y reabre la memoria, comprueba los registros previos y valida la conexión con la planificación. Se acredita una parte concreta de cada objetivo. Una interpretación única puede ser semánticamente equivocada, sobre todo fuera del vocabulario y las construcciones estudiadas. En caso de duda, consulta la interpretación antes de usar sus resultados. Ninguna frase ni acción se ejecuta como código.
