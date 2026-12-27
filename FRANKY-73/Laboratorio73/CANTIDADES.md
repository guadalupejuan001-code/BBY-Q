# Cantidades en el hilo

Desde FRANKY-73 se puede ejecutar `node --test Laboratorio73/cantidades.test.mjs`. Las diez pruebas incluyen valores alternativos, cambios de orden, unidades incompatibles, datos ausentes, cruce de medianoche, conservación de fuentes y reinicio de la conversación.

## Ejemplo de seguimiento

Introducir cada línea en un turno distinto.

```text
/nuevo
La lona rectangular mide 14 metros de ancho.
¿Qué superficie ocupa?
La longitud es de 23 metros.
¿Qué superficie ocupa?
/evidencia72
```

La primera consulta pide el largo. Tras añadir la longitud se obtienen 322 metros cuadrados. Las dos medidas aparecen en la evidencia con el turno y la cláusula de donde proceden.

## Cómo decide la operación

[cantidades73](../codigo37/app/cantidades73.mjs) lee la ventana de [relato72](../codigo37/app/relato72.mjs). Conserva los cardinales compuestos, las docenas y las cantidades imprecisas. Para cada número extrae su posición, unidad y enlace con las palabras vecinas. La consulta determina qué magnitud hay que obtener.

- El área requiere un rectángulo y dos medidas compatibles. La capacidad disponible se obtiene al descontar la ocupación. El coste usa el número de artículos y una tarifa por unidad.
- Las proporciones conectan una cantidad de origen con una de destino. Para un canje se recorre hacia atrás la cadena que acaba en la unidad pedida y se comprueba cada división en el orden de aplicación. Las unidades sueltas se suman a un inventario. Para calcular lo que falta por adquirir, las existencias reducen el pedido hasta un mínimo de cero.
- Una edad relativa usa una referencia con nombre o un pronombre con un único antecedente. Un horario usa minutos dentro de un día. Al calcular una salida, el margen adelanta o retrasa la llegada prevista y después se resta el tiempo del viaje.

Las preguntas de aclaración identifican el operando ausente. El lector reconstruye los datos en cada consulta y no modifica el perfil. Cuando se abstiene, otros lectores pueden contestar.

## Límites

Se revisan hasta 24 cláusulas de menos de 96 palabras cada una y hasta seis relaciones en una cadena. El cálculo usa enteros seguros y exige divisiones exactas. Se ceden conversiones métricas, compras con ajustes, canjes ramificados y calendarios con fecha. Los términos de ocupación suponen una plaza por reserva o entrada. La identificación del sujeto, del producto y de las unidades elípticas es heurística. Pueden producirse asociaciones equivocadas si aparecen varias historias con las mismas unidades en una ventana. La confianza es orientativa.

Los paneles retirados de FRANKY-72 se consultaron durante el desarrollo. Sirven para comprobar regresiones y carecen de valor como evaluación ciega de generalización.
