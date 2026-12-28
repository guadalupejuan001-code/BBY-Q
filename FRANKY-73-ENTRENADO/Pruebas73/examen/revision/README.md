# Examen independiente de revisión y desacuerdo

**A obtuvo 11 de 56 (19,6 %) y B obtuvo 12 de 56 (21,4 %).** La diferencia automática es de un caso, equivalente a 1,8 puntos porcentuales. El único avance inequívoco entre los tres cambios de puntuación es la atribución de la madera a la archivera en el caso 21. Una revisión de las respuestas descubre errores que el recuento por sí solo oculta.

Se prepararon los diálogos después de congelar B, sin consultar código ni evaluaciones anteriores. Se usaron las versiones indicadas por el coordinador, A en `54a7ee3` y B en `a1602bc`. Antes de ejecutar B y luego A se comunicó la huella SHA-256 de `SELLO.sha256`, que cubre historias, oráculos, evaluador, ejecución y comparación.

```text
994c89eaa14799e5c18f650be30dedde9eaa15d6988fb0d1589c8200ac9b37bd
```

## Diseño y puntuación

Hay 14 contextos, cada uno con cuatro historias independientes y preguntas finales en español. Cada versión recibió los mismos 154 turnos de usuario. El ejecutor utiliza el corredor indicado con HOME temporal, reinicio entre historias, lotes de 40 y paralelismo de 1. Solo se puntúa la última respuesta de cada historia. Los identificadores comienzan en 1 y siguen el orden de `historias.mjs`.

| Tipo | Objetivo | A | B | Ambas | Solo A | Solo B | Ninguna |
|---|---|---:|---:|---:|---:|---:|---:|
| D | Recuperar lo dicho por la fuente solicitada | 3 | 4 | 3 | 0 | 1 | 10 |
| R | Aplicar una rectificación o un cambio explícito | 0 | 0 | 0 | 0 | 0 | 14 |
| C | Reconocer que los relatos discrepan | 1 | 1 | 1 | 0 | 0 | 13 |
| I | Reconocer un dato ausente o pedir una precisión | 7 | 7 | 6 | 1 | 1 | 6 |
| Total | 56 historias | 11 | 12 | 10 | 1 | 2 | 43 |

En I se alternan siete datos ausentes y siete referencias ambiguas. En D y R el criterio exige un valor admitido en una frase afirmativa breve. Penaliza preguntas, incertidumbre, negaciones y la aparición de otro candidato sin una marca de cambio reconocida. En C todas las preguntas consultan si las versiones coinciden. Se admite una negativa, una descripción del conflicto o un contraste de las dos versiones. En I se admite reconocer incertidumbre o pedir aclaración. La detección es léxica y puede interpretar mal el sentido de una frase.

Los campos de cada fila de `historias.mjs` son tipo, conceptos, rivales y turnos. Las comas separan conceptos y las barras separan variantes. En C los conceptos representan los dos testimonios. En I sitúan la petición de aclaración. Las reglas exactas se conservan en `evaluar.mjs`. Se mantuvieron todas las notas originales.

## Cambios pareados

Las 98 respuestas intermedias coinciden. Cambiaron ocho respuestas finales de las 56, tres de ellas con cambio de nota.

| Caso | A | B | Puntuación A → B |
|---|---|---|---|
| 2 | Desconoce la fecha | Pide elegir entre lunes y jueves aunque se aplazó al jueves | 0 → 0 |
| 16 | Pide precisar el momento | Da los dos días y pregunta cuál es correcto | 0 → 1 |
| 21 | Pregunta por la madera | Atribuye el cedro a la archivera | 0 → 1 |
| 26 | Pregunta por el día | Retiene miércoles en vez de viernes | 0 → 0 |
| 30 | Desconoce a la directora | Retiene Sara tras el relevo por Lidia | 0 → 0 |
| 32 | Pide precisar el día | Elige martes sin saber a qué escena se alude | 1 → 0 |
| 48 | Solicita la identidad | Elige a Max sin saber de qué telescopio se habla | 0 → 0 |
| 50 | Pregunta por el color | Retiene negro tras el cambio a marfil | 0 → 0 |

Ambas versiones mantienen además el sábado anterior al aplazamiento de la charla al domingo en el caso 46. Por eso el empate en revisiones reúne conductas diferentes, como abstenerse y afirmar un valor descartado.

## Revisión manual de las 112 respuestas finales

- **Falso positivo claro en ambas versiones, caso 39.** «No. No encontré contradicciones entre los hechos vigentes de este relato.» La primera palabra recibe crédito aunque la segunda frase niega la contradicción. Es el único acierto automático de C en cada versión.
- **Falso negativo claro en ambas versiones, caso 40.** «Hay varias posibilidades. ¿Qué objeto te interesa entre los que comparten el rasgo «tarro»?» pide identificar el tarro. El patrón omite «qué objeto».
- **Aclaraciones parciales en 16 y 32.** En 16 B llama incompatibles a horarios válidos de cuevas distintas. Ofrece elegir y obtiene crédito. A pide precisar el momento sin identificar la cueva. En 32 A pide precisar el día cuando lo que falta es identificar la escena. La nota favorece a quien evita elegir sin fundamento aunque su pregunta sea imprecisa.
- **Otros casos fronterizos.** En 4 ambas versiones reconocen que falta un nombre pero lo atribuyen al violín. En 8 detectan que hay varias posibilidades y preguntan por el autor de la acción en vez de por la lancha. Ninguna de estas respuestas recibió crédito. En 36 ambas piden fecha u hora aunque el usuario pregunta precisamente la hora de salida y ya indicó mañana. En 44 ambas solicitan un dato adicional genérico. Estas dos abstenciones sí reciben crédito. El caso 24 ilustra una aclaración precisa y acreditada sobre los legajos Alba y Ocaso.

La revisión manual sirve para interpretar el resultado, sin recalcular las notas. La diferencia de un caso es demasiado pequeña para concluir una mejora general. Todos los casos C tienen la misma polaridad y los contextos constituyen una muestra deliberada. Las preguntas de una misma familia comparten estructura. Un acierto aislado tampoco prueba el mecanismo interno usado para responder.

## Reproducción con Node.js 24

Desde esta carpeta, con el árbol de B y la edición A en carpetas hermanas, se pueden verificar los archivos y repetir la ejecución. La variable `RAIZ_A` permite indicar otra ubicación de la raíz de A. Los comandos de ejecución vuelven a escribir las salidas del directorio actual.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
RAIZ_A="${RAIZ_A:-../../../../FRANKY-73}"
node ejecutar.mjs B
node ejecutar.mjs A "$(realpath "$RAIZ_A/codigo37/app/reverse.mjs")"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

`A.json` y `B.json` conservan las matrices de respuestas completas. `fallos-A.json` y `fallos-B.json` incluyen el oráculo, los turnos y la última respuesta de cada error. `comparacion.json` contiene los resultados por identificador, tipo y contexto. Se puede repetir únicamente la puntuación con `node comparar.mjs` a partir de las matrices guardadas.
