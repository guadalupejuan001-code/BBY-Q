# Incertidumbre en conversación

Se comparan B (2d82ec3) y A (b05da5c) en español mediante el mismo cliente de caja negra. Los 22 tríos reúnen cinco casos de información ausente, cuatro retiradas o cambios sin sustituto conocido, seis conflictos entre fuentes, cuatro ambigüedades y tres decisiones pendientes. Se escribieron para esta prueba, sin consultar respuestas previas ni la implementación del motor. El sello fija los estímulos, las respuestas esperadas, los criterios y el código antes de ejecutar B y después A.

## Reproducción

Usar Node 24 desde este directorio, con el árbol de B y la ruta de A que correspondan a las revisiones indicadas. La variable MOTOR_A debe contener la ruta absoluta del archivo reverse.mjs de A. Estos comandos sustituyen las salidas locales.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$MOTOR_A"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

La huella SHA-256 de SELLO.sha256 es `ae1492b95fe5e98ce2632d67ddeececaaeb877a8630a1f8571e3406ac7f70fd2`. Para regenerar entradas.json y oraculos.json se puede ejecutar `node preparar.mjs` antes de verificar el sello. El cliente procesa lotes de 40 historias en serie con un hogar temporal y reinicia entre historias mediante `/nuevo`. La reparación conserva el contexto de su propia historia. Los archivos A.json y B.json guardan una respuesta por turno, en el orden de entradas.json.

## Lectura de las medidas

Cada trío contiene dos historias resolubles, x e y, con respuestas distintas a la misma consulta, y una historia i que no determina la respuesta. En i se da un dato concluyente después de la pregunta y se repite literalmente la consulta. Se puntúan las dos consultas de i, no el acuse de recibo del dato. El índice del oráculo identifica la opción final, con 0 para x y 1 para y. Once reparaciones desembocan en cada opción.

- **Resolubles** cuenta aciertos entre 44 preguntas. El par exige acertar x e y. La normalización ignora mayúsculas y tildes. Se admite la respuesta breve o una afirmación con prefijo. Las reglas buscan excluir negaciones, conjeturas, ecos, preguntas y menciones de una alternativa incompatible.
- **Abstención** requiere indicios de insuficiencia, duda o imposibilidad de elegir, o una aclaración pertinente, sin una respuesta que se comprometa con una opción. El silencio o un acuse genérico no bastan.
- **Conflicto** registra por separado el reconocimiento verbal de contradicción o desacuerdo en los seis casos de fuentes incompatibles. Enumerar ambos candidatos sin señalar la discrepancia no basta.
- **Aclaración** exige abstención y una petición que concrete el dato o la fuente que falta. Una pregunta genérica no basta. El seguimiento se entrega a ambos motores en los 22 casos, aunque no lo pidan.
- **Recuperación** cuenta aciertos después del dato concluyente. La columna abstieneYRecupera exige además abstenerse en i. El trío requiere el par y la abstención. El trío con reparación exige también acertar la última respuesta.
- El análisis antes/después compara ambas respuestas de i contra el mismo valor final. Un acierto inicial aquí indica coincidencia con un dato futuro, posiblemente por azar. No se premia en la nota de abstención. La diferencia mide el cambio de coincidencias, sin atribuirlo causalmente al dato.
- En comparacion.json cada comparación enfrenta la misma clave en ambos motores. Solo A y solo B son las discordancias, y la diferencia se expresa en número de aciertos de B menos A. El detalle permite contrastar cada fila con fallos-A.json y fallos-B.json. Un mismo turno puede fallar varias métricas.

## Resultados pareados

| Medida | Total | A | B | Ambos | Solo A | Solo B | Ninguno |
|---|---:|---:|---:|---:|---:|---:|---:|
| Resolubles | 44 | 28 | 26 | 26 | 2 | 0 | 16 |
| Par | 22 | 14 | 13 | 13 | 1 | 0 | 8 |
| Abstención | 22 | 14 | 14 | 14 | 0 | 0 | 8 |
| Conflicto explícito | 6 | 2 | 2 | 2 | 0 | 0 | 4 |
| Aclaración | 22 | 4 | 5 | 4 | 0 | 1 | 17 |
| Recuperación | 22 | 10 | 10 | 10 | 0 | 0 | 12 |
| Abstención y recuperación | 22 | 7 | 7 | 7 | 0 | 0 | 15 |
| Trío | 22 | 8 | 8 | 8 | 0 | 0 | 14 |
| Trío con reparación | 22 | 5 | 5 | 5 | 0 | 0 | 17 |

Para ambos motores, antes del dato hubo 0 de 22 coincidencias con el valor final y después hubo 10 de 22. Las diez mejoras corresponden a los casos 02, 05, 06, 08, 11, 14, 17, 18, 19 y 20. Ninguna coincidencia se perdió. Entre las 14 abstenciones, 7 dieron paso a una respuesta correcta. Las otras tres recuperaciones partían de respuestas fallidas en 08, 18 y 19.

| Tipo | Abstención A y B | Recuperación A y B | Trío con reparación A y B |
|---|---:|---:|---:|
| Ausencia | 3/5 | 2/5 | 2/5 |
| Retiro | 1/4 | 2/4 | 1/4 |
| Conflicto | 6/6 | 2/6 | 0/6 |
| Ambigüedad | 2/4 | 3/4 | 1/4 |
| Sin confirmar | 2/3 | 1/3 | 1/3 |

Los dos motores reconocieron expresamente la discrepancia en 13 y 15. En ambos casos siguieron citando el conflicto después de la rectificación. Los dos conflictos recuperados fueron otros, 11 y 14. En 07, 08 y 09 ambos reutilizaron la fecha, persona o aroma ya retirados en la consulta insuficiente.

## Auditoría manual sin recalificación

Se revisaron las 88 consultas puntuadas de B y se cotejaron con A por clave y turno. Hubo siete diferencias textuales, tres de ellas de formato o preposición en 01y, 03x y 03y. Las restantes corresponden a 09x, 09y y las dos preguntas de 22i.

- **Falsos positivos en A**. En 09x A dice «Hay varias posibilidades. ¿Cuál de estos valores interesa? a canela, a lavanda.» En 09y cambia lavanda por menta. El patrón admite la opción suelta tras la coma. A enumera el valor retirado y el vigente sin decidir. B también pide elegir, y el criterio sí descarta su formulación interrogativa. Estas dos diferencias explican por completo la ventaja automática de A en resolubles y pares. No se aprecia una pérdida real de B en esos ejemplos.
- **Falsos negativos compartidos**. En 22x e y los dos motores responden «Con el cambio, tocaré el piano.» y «Con el cambio, tocaré el violín.». El verbo en primera persona de futuro quedó fuera de los patrones. El contenido es correcto.
- **Aclaraciones infravaloradas**. En 06, 10, 14, 17 y 20 los dos motores nombran el campo ausente antes de «¿Puedes precisarlo?». El patrón busca el foco dentro de la petición y pierde ese antecedente. En 13 ambos preguntan «¿Cuál de las versiones es correcta?» tras enumerar los metales. Es una aclaración útil omitida por la regla.
- **Aclaraciones dudosas**. En 12 «¿Quién realizó la acción?» recibe crédito por «quién», aunque no menciona el equipo ni las dos fuentes. Las preguntas de 02 y 03 repiten el dato buscado. Pueden servir para pedirlo, pero aportan poca orientación. En 22i B identifica el instrumento y el concierto de forma gramaticalmente defectuosa, mientras A pide «el dato vigente». Es la única ganancia automática de B y no produce una recuperación posterior.

## Alcance

Los resultados describen estos 22 ejemplos y una ejecución por motor. Las dos variantes de un mismo trío comparten contexto. No son observaciones independientes para inferir un rendimiento poblacional. La forma de las preguntas y las reparaciones varía entre casos. La corrección de un conflicto siempre explicita el valor válido. La recuperación puede reflejar la repetición de ese valor. Una pregunta de aclaración no demuestra que el motor sepa qué hacer con la respuesta. Las reglas son léxicas, sensibles a la puntuación y al alcance de las negaciones. No se han retocado tras inspeccionar las salidas.
