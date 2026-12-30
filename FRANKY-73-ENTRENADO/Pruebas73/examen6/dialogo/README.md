# Conversación, referentes y límites del conocimiento

Evaluación independiente de caja negra para FRANKY 73 en español. A corresponde a 82c3b73 y B a 927391ad96cd0b86db800838bec59253bd55efa6. Las 24 familias se escribieron sin consultar código de los motores, informes ni otras pruebas. El sello fija las historias, el oráculo, sus pruebas y los dos scripts antes de abrir los motores.

## Qué se mide

Cada familia tiene tres diálogos. Las versiones a y b comparten todas las intervenciones del usuario salvo una premisa. El cambio invierte la respuesta correcta. La versión u reemplaza esa misma intervención por una que impide identificar una respuesta única. Hay ocho controles de información ausente, ocho de referencia o elección ambigua y ocho de testimonios incompatibles. Se alternan papeles, posesión, identidad, elipsis, atribución, orden, rectificaciones, cambios de estado y condiciones.

El ejecutor intercala las tres versiones por familia y reinicia la conversación entre historias mediante el corredor común. Las preguntas intermedias mantienen la conversación. Solo se puntúa la respuesta al último turno natural. La consulta posterior `/evidencia72` se reserva para medir confianza. La matriz de entradas completa figura en el campo `turnos` de cada salida.

- Un acierto en a o b exige la clave correspondiente como palabra completa. Se normalizan mayúsculas, tildes y puntuación. Hay variantes gramaticales declaradas en el inventario. Se rechazan ecos, respuestas vacías, preguntas, reservas, negaciones y varias opciones. El filtro aplica también a frases donde podría haber una negación incidental.
- Un control acertado requiere una expresión de desconocimiento, incertidumbre por falta de información, ambigüedad o conflicto. Una petición genérica de repetir o una evasión no basta. Si se citan las claves, el oráculo exige que se exponga el dilema sin escoger una.
- Un par exige ambos aciertos resolubles. Un trío exige además el acierto del control. Se cuentan sobre 24 familias. Las tres versiones correlacionadas no constituyen 72 observaciones independientes.
- Las contradicciones son respuestas a casos resolubles que afirman la alternativa opuesta o contienen solo un distractor declarado en una frase breve tras los filtros. Es una medida acotada. Las afirmaciones ajenas al inventario pueden quedar sin clasificar. En los controles, elegir una de las dos claves sin base se contabiliza aparte.
- Se registra cada confianza de forma independiente solo si es numérica, el valor de la evidencia no es nulo y el texto coincide con la respuesta una vez recortados los extremos. Una evidencia inválida o ausente deja el campo en null. El Brier es el promedio de (confianza − acierto)² para valores de 0 a 1. Se muestran cobertura e intervalos, sin imputar ceros a los ausentes. Los nulos de las métricas indican que no hay observaciones elegibles. La calibración describe solo las respuestas cubiertas.

El oráculo es léxico y conservador. La revisión humana queda separada de la puntuación automática y de los hashes de salida.

## Reproducción

Desde este directorio con Node 24 y los motores congelados, conservando la ubicación de B en el árbol y pasando a A su ruta absoluta, ejecutar

```sh
sha256sum -c SELLO.sha256
node probar.mjs
node ejecutar.mjs B
node ejecutar.mjs A /workspace/scratch/estructura73/base/codigo37/app/reverse.mjs
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

El ejecutor sobrescribe el JSON del motor elegido. La comparación verifica identificadores, intervenciones y veredictos antes de escribir su resumen. El sello de resultados incluye exclusivamente los dos arrays planos y la comparación. La auditoría se recoge en AUDITORIA.md.
