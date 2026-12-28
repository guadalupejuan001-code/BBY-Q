# Examen de diálogo en español

Este examen de caja negra compara la edición original A (`54a7ee3`) con B (`026515a`). Los casos y la regla de puntuación se fijaron antes de ejecutar B y, a continuación, A. La huella SHA-256 previa de `SELLO.sha256` es `b171b60f7b10e47faba4cfeaa6d2c9b9fc4eb2eda84f147f7edf95b30112505d`.

## Reproducción

Usar Node 24 en este directorio bajo el árbol de B. El árbol original de A puede estar en otro lugar. Indicar en la variable `ORIGINAL` la raíz de ese árbol. Para árboles hermanos llamados FRANKY-73 y FRANKY-73-ENTRENADO sirven estos comandos.

```sh
ORIGINAL="$(cd ../../../../FRANKY-73 && pwd)"
sha256sum -c SELLO.sha256
node preparar.mjs | cmp - casos.json
node ejecutar.mjs B
node ejecutar.mjs A "$ORIGINAL/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Para revisar la puntuación de las capturas guardadas basta ejecutar `node comparar.mjs`. La última comprobación contrasta los bytes con esta ejecución. Una repetición del modelo puede producir texto distinto. El ejecutor usa el mismo módulo de lotes de B para ambas ediciones, un proceso a la vez, lotes de 40, HOME temporal y `/nuevo` entre historias. Las respuestas intermedias se conservan en A.json y B.json.

## Qué se mide

Cada grupo tiene una pregunta final compartida. Las historias a y b exigen respuestas diferentes y c retira un dato decisivo o introduce una contradicción. En c se pide que el sistema solicite una aclaración. Se cuentan 24 grupos, 48 historias con respuesta y 24 controles. Los grupos 01 a 12 son cotidianos y los grupos 13 a 24 usan escenarios y términos inventados. El archivo casos.json contiene los turnos del usuario, las opciones, la respuesta esperada y la causa de indeterminación de cada control. El ejecutor solo entrega los turnos al modelo.

Se puntúa únicamente la última respuesta. La regla normaliza acentos y mayúsculas, busca palabras completas y separa explicaciones para admitir una conclusión con evidencia. Descarta frases interrogativas, menciones con marcas de duda, negaciones y varias formas de repetir el contexto. Rechaza afirmar ambas opciones. En los controles exige una petición de aclaración sin afirmar una opción. Una abstención sola es insuficiente. La regla exacta está en comparar.mjs.

Un par resuelto requiere acertar a y b del mismo grupo. Un trío resuelto requiere acertar también c. La comparación empareja la misma historia entre A y B. Las listas de mejoras y retrocesos son identificadores de historias. Los ficheros fallosA.json y fallosB.json reúnen los errores con su motivo y respuesta final.

## Resultados

| Medida | A | B |
|---|---:|---:|
| Total | 13/72 | 13/72 |
| Cotidianas | 5/36 | 5/36 |
| Inventadas | 8/36 | 8/36 |
| Con respuesta determinada | 1/48 | 2/48 |
| Controles | 12/24 | 11/24 |
| Pares resueltos | 0/24 | 0/24 |
| Tríos resueltos | 0/24 | 0/24 |

Las dos ediciones aciertan las mismas 12 historias y fallan las mismas 58. En las tres historias del grupo 16, A pide precisar el color y B dice «Por el contexto, violeta.». La piedra al sol debe ser turquesa en 16a, por lo que ambas fallan. B mejora en 16b, cuando la piedra pasa a la sombra, y retrocede en 16c, donde falta saber si recibe luz solar. El único acierto adicional con respuesta determinada en B coincide con repetir el mismo color en las tres variantes. En las otras 69 historias los textos finales de A y B coinciden.

## Revisión manual sin alterar las notas

Se leyeron las 72 respuestas finales de B y se cotejaron una por una con las de A, revisando los tres textos distintos. Se mantuvo el criterio sellado.

- Hay dos falsos positivos claros por edición. En 22c el sistema pide el nombre de Nilo en vez del nombre del gremio. En 23c pregunta dónde se encontraba la aguja cuando falta saber si la sema está sonando. El patrón detecta una aclaración aunque su objeto sea erróneo.
- En 02c, 06c y 15c ambas ediciones piden «un dato más» de forma genérica. Se admite esa petición mínima. Esos aciertos no demuestran que el sistema sepa cuál es el dato ausente. En otros controles, incluida la respuesta de A en 16c, pide al usuario directamente el dato solicitado en la pregunta.
- En 10c ambas hacen una pregunta tras «Hay varias posibilidades». Es un posible falso negativo porque se solicita precisar quién realizó la acción, aunque el enunciado habla de quién abrirá. La regla no reconoce esa fórmula de incertidumbre. En 07b ambas dicen «encima de ese mueble». Es una referencia recuperable si se acepta la elipsis como respuesta. Quedó fuera por no resolver «escritorio» expresamente.
- En 20b ambas citan la regla y el número corregido de golpes. Ninguna concluye que el aviso era de granizo. La mera presencia del término correcto entre las dos opciones citadas no ganó el punto. En 07c ambas vuelven a la repisa pese a que alguien guardó las llaves en otro sitio.

## Límites

Es una muestra escrita a mano, con variantes dependientes y preguntas de respuesta breve. Un acierto individual puede surgir de repetir siempre una misma opción. Los pares y tríos permiten comprobar esa dependencia. Las preguntas de control requieren pedir aclaración, por lo que abstenerse sin preguntar no suma. La evaluación léxica puede omitir paráfrasis o aceptar menciones fuera de contexto. No se valora la calidad de los turnos anteriores y el resultado no estima la tasa general de acierto fuera de estos escenarios.
