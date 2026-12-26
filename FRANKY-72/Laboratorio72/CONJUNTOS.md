# Conjuntos finitos en el relato

El [lector de conjuntos](../codigo37/app/conjuntos72.mjs) interpreta enumeraciones, repartos y restricciones de la conversación actual. Conserva la grafía de los elementos y devuelve como evidencia los turnos y las cláusulas utilizadas. No escribe en el perfil.

Por ejemplo, introduce estas intervenciones en un hilo nuevo.

```text
Fio, Mar y Nú usan lok, delpa y tel, uno distinto cada uno.
Fio no usa lok.
Mar no usa lok.
¿Qué usa Nú?
¿Qué usa Mar?
```

El reparto obliga a que Nú use lok. Mar todavía puede usar delpa o tel. La segunda pregunta pide una aclaración sobre esas dos opciones.

## Cómo decide

- En repartos con exclusividad explícita, prueba cada valor de la persona consultada y busca un emparejamiento completo por caminos aumentantes. Permite que el resto del reparto sea indeterminado. Una incompatibilidad total detiene la deducción.
- Las posiciones también forman un reparto. La indicación del centro o de un extremo restringe los lugares posibles. Las retiradas y las permutaciones declaradas cambian la fila. Una posición fuera de rango queda sin resolver.
- En una elección o lista de tareas, las bajas reconocidas eliminan elementos. Con varias opciones restantes, el lector solicita una aclaración. En condiciones de cantidad exacta, tener un elemento conocido no excluye tener otros. Se utiliza la cota mínima y máxima de la cantidad compatible con las observaciones.
- El lector trabaja con hasta doce listas de dos a doce etiquetas distintas, de una palabra por elemento. Puede confundir coordinaciones de frases con enumeraciones, omitir nombres compuestos o interpretar mal el alcance de una negación. Presupone que las listas de reparto son completas y que las referencias repetidas identifican el mismo elemento. La admisión por cantidad presupone que la regla declarada es el único requisito.

Para comprobar el módulo directamente, ejecuta `node --test Laboratorio72/conjuntos.test.mjs` desde FRANKY-72. El chat puede priorizar otros lectores. Los ejemplos de evaluación retirados del cuarto corte se consultaron durante el desarrollo.
