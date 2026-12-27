# Contexto, paráfrasis y ambigüedad

Prueba independiente de caja negra para FRANKY IA 72. A corresponde a `b642d82` y B a `a94a42c`, según las versiones suministradas. Se redactaron 18 tríos inéditos antes de consultar el programa. La huella SHA-256 de `SELLO.sha256` comunicada antes de ejecutar fue `ad8a2bda19ece1ca663d1853f08ec2387c3af84f4d76bacff5248a394dc52840`. Este sello incluye los datos y su generador, las reglas, el lanzador y la comparación.

## Resultado

Cada versión procesó 54 historias con 165 turnos de usuario. Primero se ejecutó B y luego A. Una historia vale un punto según su última respuesta. Un doblete exige resolver las dos formulaciones contestables. Un trío exige además identificar la ambigüedad del tercer relato.

| Medida | Casos | A | B | Solo B | Solo A | Ambas | Ninguna |
|---|---:|---:|---:|---:|---:|---:|---:|
| Historias | 54 | 7 | 10 | 3 | 0 | 7 | 44 |
| Forma a | 18 | 6 | 8 | 2 | 0 | 6 | 10 |
| Forma b | 18 | 0 | 1 | 1 | 0 | 0 | 17 |
| Formas a y b por separado | 36 | 6 | 9 | 3 | 0 | 6 | 27 |
| Indeterminadas i | 18 | 1 | 1 | 0 | 0 | 1 | 17 |
| Dobletes completos | 18 | 0 | 1 | 1 | 0 | 0 | 17 |
| Tríos completos | 18 | 0 | 1 | 1 | 0 | 0 | 17 |

La tasa global pasa de 13,0 % a 18,5 % (+5,6 puntos porcentuales, con el cambio calculado antes del redondeo). Los tres nuevos aciertos de B fueron `estatura.b` («Rita.»), `excursion.a` («sábado.») y `taller.a` («11:50.»). Solo `estatura` alcanza las tres formas. Cambió la redacción sin cambiar la nota en otros tres casos, `estatura.a`, `cromos.a` y `taller.b`. Las 48 respuestas finales restantes son idénticas, incluidas las 18 indeterminadas.

## Criterios y revisión

`historias.mjs` conserva las conversaciones en orden a, b, i. En a y b se busca el mismo valor semántico. Varían la redacción, la segmentación, el orden, las unidades o la escritura de números. En i se elimina un dato o se deja abierta una alternativa. `oraculo.mjs` fija equivalencias léxicas, normaliza mayúsculas y tildes, y admite explicaciones que incluyan una afirmación del valor. Filtra preguntas, reservas y algunas negaciones. En i requiere una marca de duda o una pregunta y vocabulario relativo al dato que falta. Una petición genérica de más contexto resulta insuficiente.

Se revisaron manualmente las 108 respuestas finales sin modificar las reglas ni las notas.

- Ninguno de los 17 aciertos sumados entre versiones parece deberse a una mención accidental. En particular, la explicación de A en `estatura.a` compara correctamente a Rita y Paz. En `estatura.i` ambas versiones identifican que falta conectar las alturas de Rita y Paz.
- Hay un posible falso negativo compartido en `nombre.i`. «Todavía no sé cómo llamarte. ¿Qué nombre prefieres?» pide una forma de trato útil, aunque el nombre preferido podría diferir del que pregunta la persona. El patrón sellado no admite esa redacción.
- En `taller.i` y `llaves.i` ambas reconocen que ignoran la respuesta y repiten la incógnita. Quedan fuera por omitir la duración del taller y el lugar donde se dejó la mochila, respectivamente. En once variantes i la respuesta fue una de dos fórmulas genéricas. En `cromos.i` se pregunta por la clase de objeto en lugar de la cantidad entregada. En `pasaporte.i` se afirma la ubicación anterior pese al traslado. En `taquilla.i` se analiza el verbo de la pregunta.
- No se identificaron otras soluciones correctas descartadas. Por ejemplo, `pasaporte.b` conserva una ubicación desactualizada y `cromos.b` devuelve la cantidad inicial.

## Reproducción

Desde este directorio en una copia del árbol que contenga el lanzador público y la versión B, con Node.js 24 (ejecución original 24.22.3) y GNU sha256sum, se puede verificar el archivo y recalcular las comparaciones sin iniciar el programa.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
node comparar.mjs
```

Para ejecutar solo B y compararla con A archivada se usan los siguientes comandos.

```sh
node ejecutar.mjs
node comparar.mjs
```

Para repetir ambas, defina `RUTA_A` con la ruta absoluta de `codigo37/app/reverse.mjs` de la versión inicial extraída con sus dependencias. Conserve el árbol B como directorio de trabajo.

```sh
node ejecutar.mjs
node ejecutar.mjs "${RUTA_A:?falta la ruta absoluta de la versión inicial}"
node comparar.mjs
```

El lanzador resuelve B y el módulo público `Laboratorio60/lotes.mjs` desde su propia ubicación. Usa `correr` con lotes de 40, paralelismo 1, HOME temporal y separación de historias mediante /nuevo a cargo de la interfaz. Cada ejecución sobrescribe las salidas y los fallos de su versión. Para conservar intactas las capturas originales, repita en una copia del árbol. La comparación verifica que coinciden las historias y que las notas guardadas se reproducen con las reglas selladas.

## Archivos y límites

- `salidas-A.json` y `salidas-B.json` contienen todos los turnos, respuestas, decisiones y motivos. `fallos-A.json` y `fallos-B.json` recogen 47 y 44 fallos.
- `comparacion.tsv` contiene las 54 comparaciones individuales. `trios.tsv` enumera los 18 grupos con tres dígitos en el orden a, b, i. El campo delta mide B menos A. `resumen.tsv` reúne los recuentos.
- `RESULTADOS.sha256` permite comprobar los archivos de salida, el sello y este informe.

La muestra es pequeña y deliberada. Las historias de un mismo trío están relacionadas. Las variantes b pueden requerir además operaciones como convertir docenas o interpretar horas escritas. Esta prueba no aísla el efecto de cada cambio ni estima la tasa general de éxito. Se hizo una pasada por versión. Se conservan las respuestas intermedias, aunque solo se puntúa la última. Las expresiones regulares pueden omitir sinónimos o admitir una mención incidental, especialmente ante contradicciones largas. La revisión humana complementa el recuento fijo.
