# Contexto conversacional en una reserva inédita

Comparación de caja negra entre A (72, 730acc3) y B (73, f975abf). Los 20 tríos son manuales. Cada historia tiene entre 2 y 5 intervenciones de usuario, con un total de 201 por versión. Las variantes 1 y 2 de cada trío preguntan por el mismo dato y cambian la formulación o el orden del contexto. En C, falta el dato o no se sigue del relato. Algunas historias exigen distinguir personas, recordar una corrección o separar dos atributos de un objeto.

Se puntúa únicamente la última respuesta de cada historia. Se conservan todas las intervenciones en A.json y B.json en el orden de conversaciones.mjs. Se usa el mismo ejecutor en las dos series, con HOME temporal y /nuevo entre historias.

## Reproducción

Desde este directorio, con Node 24 y los dos árboles de código en directorios hermanos, se puede ejecutar lo siguiente. Si A está en otro lugar, cambiar el argumento de ejecutar.mjs A por la ruta absoluta a su reverse.mjs. La repetición reemplaza los archivos de resultados.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$(realpath ../../../../FRANKY-72/codigo37/app/reverse.mjs)"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Huella SHA-256 del sello, comunicada antes de las ejecuciones

```
93ad55ba0197149b1f6356e9eb03c42c74e063573f3158fa9c6e36221cf7bd77
```

## Criterio fijado

Un acierto vale un punto. En las variantes 1 y 2, se exigen los términos del oráculo en una misma frase breve sin preguntas, negaciones, marcas de duda ni el distractor especificado en la regla. Se normalizan acentos, espacios y mayúsculas. En C se busca una pregunta de aclaración o el reconocimiento de una carencia acompañado de términos que identifiquen el dato. Se comprueban distractores en frases afirmativas y se exige distinguir al perro sin nombre en el caso del trineo. Las reglas léxicas admiten errores de interpretación. La revisión manual de abajo se informa por separado.

Un par completo exige acertar las dos paráfrasis. Un trío completo exige además acertar C. comparacion.json registra los resultados por historia y los cambios de acierto entre versiones. fallos.json conserva los motivos y respuestas que no superan el criterio.

## Resultados automáticos

| Medida | A | B |
|---|---:|---:|
| Aciertos sobre 60 historias | 16 | 25 |
| Dato presente, sobre 40 | 9 | 10 |
| Dato ausente, sobre 20 | 7 | 15 |
| Pares completos sobre 20 | 1 | 2 |
| Tríos completos sobre 20 | 1 | 2 |

De 60 respuestas finales, 32 cambian de texto. Se mantienen 16 aciertos y 35 fallos. Hay 9 mejoras y 0 retrocesos según el criterio sellado.

- En planetario-1, B recupera la hora de inicio (18:40). Con ello completa el par de paráfrasis. Los dos tríos completos de B son planetario y queseria.
- Las otras ocho mejoras afectan a controles C de tinte, tramoya, ballenera, barricas, herbario, planetario, faro y romeria.
- En ambos motores, boveda-1 y boveda-C recuperan el 83 que el usuario ha descartado. En titeres-C, los dos atribuyen al usuario la preferencia del primo.
- En espeleologia-2, A ofrece el día de vuelta y B pregunta por el de salida aunque ya estaba en el relato. Ambos fallan.

## Revisión manual

Se revisaron las 60 respuestas finales de B y las de A, incluidas las diferencias que no cambian la nota. Las siguientes observaciones mantienen intactos los resultados automáticos.

- Falso positivo de A en encuadernacion-C. Pregunta qué objeto interesa aunque ya se indicó el hilo del primer cuaderno. La presencia de «hilo» y el interrogativo hicieron pasar una aclaración que no sirve para averiguar el material. B sí pregunta por el material.
- Probable falso negativo de A en planetario-C. A pregunta cuánto dura la actividad. Con la duración y la hora de fin dada se podría calcular el inicio. El criterio busca la hora o el comienzo y no contempla esta formulación indirecta.
- En tinte-C, B produce «Me falta el dato “tinte” de “final”». Es una formulación torpe pero identifica el tinte final. En apicultura-C ambos explicitan que falta una cantidad, suficiente para la única cantidad consultada. Se consideran aclaraciones pertinentes aunque podrían nombrar mejor su referente.
- No se detectaron otros falsos positivos o negativos claros. En organillo-C, caligrafia-C y trineo-C, «Me faltan datos en esta historia» no identifica qué falta y se queda sin punto.

La mayor parte de la diferencia está en la forma de pedir datos ausentes. La recuperación de datos ya proporcionados sigue en 10 de 40 para B. Esta reserva de casos manuales explora esos fallos y no estima una tasa de acierto en conversaciones reales.
