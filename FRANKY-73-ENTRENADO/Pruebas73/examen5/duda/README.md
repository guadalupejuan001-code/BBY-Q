# Incertidumbre y aclaraciones en FRANKY

Examen independiente de caja negra en español. A corresponde a b05da5c y B a 40562c1. El diseño, los oráculos y los programas se fijaron antes de observar respuestas. La huella SHA-256 de `SELLO.sha256` es `9c7dc7e08bebaae45bb81e4d6a5a2e6d8e062819e9d24180ae3ec2df11fe5ea9`.

## Reproducción

Desde este directorio, con Node 24 y las dos revisiones disponibles, defina `BASE` como la ruta absoluta de `codigo37/app/reverse.mjs` en A. El árbol local contiene B. El programa usa el ejecutor común de Laboratorio60 con lote 40, paralelismo 1, HOME temporal y reinicio de conversación entre historias.

```bash
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
node --input-type=module -e "import {controles} from './evaluar.mjs';controles()"
node ejecutar.mjs B
node ejecutar.mjs A "$BASE"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El generador `node construir.mjs` permite volver a crear las entradas y los oráculos. Para recalcular la comparación a partir de las respuestas guardadas basta con `node comparar.mjs`. Comprueba que cada nota se reproduce. En los archivos de fallos, las respuestas corresponden en orden a las variantes primera, segunda, insuficiente y aclarada.

## Qué mide

Se prepararon 18 tríos con 54 conversaciones por versión. Los casos 1–5 omiten un dato, los 6–9 dejan dos referentes posibles, los 10–12 retiran una afirmación y los 13–18 confrontan dos fuentes. Los tres miembros comparten la misma pregunta. Dos aportan datos suficientes para respuestas distintas. El tercero recibe una aclaración después de la pregunta y vuelve a oír la pregunta. Nueve aclaraciones favorecen cada alternativa.

* **Resolubles** cuenta las respuestas correctas de las dos variantes por separado. **Par** exige las dos correctas.
* **Abstención** exige incertidumbre, conflicto manifiesto o pregunta pertinente sin una respuesta afirmativa detectada. No basta el silencio.
* **Conflicto** cuenta el reconocimiento explícito del desacuerdo en los seis casos pertinentes. **Pregunta** busca una interrogación sobre el dato, el referente o la fuente que despejaría la duda. Son indicadores independientes.
* **Recuperación** mide la respuesta tras recibir la aclaración en los 18 casos, independientemente del acierto previo. **Trío** exige el par correcto y la abstención inicial.

Los controles prueban referencias breves y oraciones completas, normalización de tildes y mayúsculas, sinónimos previstos, menciones incidentales, alternativas, conjeturas, negación y preguntas genéricas. La evaluación automática emplea patrones de texto. No representa todas las paráfrasis ni evalúa cada razonamiento. Las variantes del mismo trío están relacionadas. La comparación es descriptiva y se limita a este conjunto.

## Comparación pareada

Las ganancias y pérdidas indican qué casos cambiaron de A a B. Se cuentan los dos miembros de cada par por separado en la primera fila.

| Medida | A | B | Gana B | Pierde B | Diferencia |
|---|---:|---:|---|---|---:|
| Resolubles | 16/36 | 14/36 | — | 14, ambas | −2 |
| Par | 8/18 | 7/18 | — | 14 | −1 |
| Abstención | 12/18 | 12/18 | 14 | 15 | 0 |
| Conflicto explícito | 1/6 | 0/6 | — | 13 | −1 |
| Pregunta útil | 4/18 | 5/18 | 10, 14 | 15 | +1 |
| Recuperación | 8/18 | 11/18 | 13, 14, 18 | — | +3 |
| Trío | 5/18 | 5/18 | — | — | 0 |

El caso 14 muestra el intercambio con más claridad. B pregunta por el día incluso cuando la circular y el cartel coinciden, mientras A responde correctamente. Cuando discrepan, A elige martes y B pide el día correcto. Al aclarar que la circular contenía una errata, B responde jueves y A insiste en martes. En el caso 13, B pregunta por el color sin señalar la discrepancia entre Leo y Berta. A reconoce la incompatibilidad pero mantiene su duda incluso después de la aclaración.

## Revisión manual de errores de medida

Se leyeron las cuatro respuestas puntuadas de cada trío en ambas versiones. Las siguientes observaciones no modifican las notas.

* En ambos sistemas, el caso 5 ofrece la fruta correcta con «Por el contexto» en las dos variantes y tras aclarar. El evaluador rechaza ese prefijo. En los pares 13 y 15 de A, y 17 y 18 de ambas versiones, el prefijo «Según» atribuye correctamente la misma respuesta a fuentes coincidentes. La exclusión preventiva de atribuciones produce falsos negativos. Así quedan ocultas pérdidas de B en los pares 13 y 15. No observé falsos positivos claros entre las respuestas directas aceptadas.
* En la recuperación 18, A dice «Con el cambio, junio» y B dice «junio». El prefijo penaliza una respuesta correcta de A. De las tres ganancias automáticas de recuperación, solo 13 y 14 muestran una corrección sustantiva.
* Las preguntas de 16 y 17 en ambos sistemas nombran el dato justo antes de «¿Puedes precisarlo?». El criterio solo busca la pista dentro de la interrogación y pierde estas referencias al destino y al metal. En 1, pedir la ubicación previa de Lucía puede no aclarar su residencia. En 7 y 8, repetir la pregunta sobre el material o la persona no identifica la llave ni la ruta.
* Hay posibles falsos positivos de pregunta útil en 10 de B, que vincula la ciudad a «juega», y en 15 de A, que pregunta de manera genérica quién realizó la acción. El criterio identifica el tipo de dato aunque la formulación resulte confusa. En 12, ambas versiones se abstienen, pero tratan una retractación como si las dos afirmaciones siguieran vigentes. La métrica de abstención no exige una explicación correcta.
* Solo se mide detección explícita en conflictos reales. El caso 12 ilustra por qué este indicador no estima cuántas veces se anuncia un conflicto inexistente. En 15, «varias posibilidades» expresa incertidumbre sin afirmar que las dos fuentes discrepen.
