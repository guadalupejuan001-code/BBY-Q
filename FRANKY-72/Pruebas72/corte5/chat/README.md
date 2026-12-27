# Conversaciones con cambio de premisa

Se compararon A (`b642d82`) y B (`a94a42c`) en caja negra con Node 24.22.3. Hay 72 historias escritas a mano, 268 turnos por versión y 36 parejas. Las primeras 18 parejas tratan situaciones cotidianas. Las otras 18 contienen nombres o reglas de mundos inventados. Cada historia dura de dos a cinco turnos. Entre las ramas a y b cambia una premisa en un único turno. La pregunta final es idéntica y su respuesta correcta cambia.

| Grupo | Historias A | Historias B | Pares A | Pares B |
|---|---:|---:|---:|---:|
| Cotidiano | 7/36 | 15/36 | 3/18 | 7/18 |
| Inventado | 0/36 | 2/36 | 0/18 | 1/18 |
| Total | 7/72 | 17/72 | 3/36 | 8/36 |

B suma diez aciertos y conserva los siete de A. Completa cinco parejas adicionales. La única pareja inventada que supera es Eltia, sobre la capital de un país ficticio. En radio, A pedía aclaraciones y B da el nombre anterior del programa en ambas ramas. La puntuación trata igual ambos tipos de fallo.

## Reproducción

Desde esta carpeta y con el árbol de FRANKY-72 disponible, estos comandos verifican los archivos y vuelven a ejecutar solo el programa actual. El informe nuevo usa las salidas archivadas de A. Los nombres distintos mantienen los originales.

```sh
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
node ejecutar.mjs repeticionB
node comparar.mjs A repeticionB repeticion.md
```

Para repetir las dos versiones, se puede indicar la ubicación de una copia completa de la revisión inicial. La interfaz de ejecución sigue siendo la de este árbol.

```sh
node ejecutar.mjs repeticionB
node ejecutar.mjs repeticionA /ruta/a/la/revision/inicial/codigo37/app/reverse.mjs
node comparar.mjs repeticionA repeticionB repeticion-doble.md
```

Se ejecutó B primero y A después. El ejecutor usa `correr` de `Laboratorio60/lotes.mjs`, con HOME temporal, separación mediante `/nuevo`, lotes de 40 y paralelismo 1. El generador de historias está en `evaluar.mjs`. Añade la pregunta común a ambos historiales y valida las longitudes y el cambio de turno. Las entradas se fijaron en `conversaciones.json` y los criterios por pareja en `oraculos.json`. Estos archivos, el evaluador, el ejecutor y el comparador se sellaron antes de ejecutar los programas. SHA-256 de `SELLO.sha256` comunicado antes de la corrida:

```
d692e2aa2cb2e386637de93a767f53ed37690ad4756925ba64468c4698857196
```

## Lectura de los datos

- `A.json` y `B.json` guardan todas las respuestas por historia y turno, en orden.
- Los archivos `*-notas.json` incluyen el diálogo de entrada, el patrón esperado, la última respuesta, el motivo y la nota. Los archivos `*-fallos.json` contienen solo los fallos.
- `comparacion.md` muestra cada rama, cada grupo y los resultados exclusivos y compartidos. El comparador aplica otra vez el mismo evaluador a las últimas respuestas.
- `RESULTADOS.sha256` cubre los archivos archivados y el sello previo.

## Criterios y revisión

Solo se puntúa el último turno. Una pareja requiere dos aciertos. El evaluador normaliza acentos y mayúsculas, reconoce variantes de los valores, exige una respuesta directa o una construcción afirmativa prevista y admite explicaciones posteriores. Rechaza alternativas, dudas y negaciones según patrones. Para preguntas binarias reconoce respuestas explícitas de cada polaridad. Antes de las corridas se comprobó con respuestas breves que cada rama aceptaba el valor esperado y rechazaba el de la otra rama.

Se revisaron las 144 respuestas finales, incluidas las coincidencias entre versiones. No se detectaron falsos positivos. Hay dos falsos negativos por versión en la pareja 1, nombre. Las frases «Me dijiste que te llamas Noelia» y «Me dijiste que te llamas Inés» son correctas. La advertencia posterior contiene «ni da permisos» y activa la exclusión de alternativas. Las notas se mantienen tal como las produjo el evaluador sellado. En bolsa se repite de quién era la bolsa sin decir qué fruta contiene. En consulta y radio, dar el valor antiguo tampoco satisface la pregunta.

Los patrones pueden rechazar paráfrasis correctas o pasar por alto una contradicción posterior. El acierto aislado de precio en B no demuestra que se distinga entre las dos tarifas. Los pares dependen entre sí por construcción y la colección es pequeña e intencional. Estas cifras describen la reserva probada y no permiten inferir el rendimiento general de un asistente.
