# Razonamiento sobre un relato local

El chat puede ensayar una regla nueva durante el diálogo sin que se guarde como norma del perfil. Prueba las siguientes líneas una a una.

```text
/nuevo
El selector va de yuna a rodi, de rodi a meco y de meco a yuna.
Empiezo en meco.
Avanzo cuatro pasos.
¿En qué posición estoy?
/evidencia72
```

En el chat de este corte el último estado es `yuna`. Los cuatro pasos son meco → yuna → rodi → meco → yuna. Cambia la posición inicial o el número de pasos en un hilo independiente. Una arista desconocida impide justificar la trayectoria.

## Qué conserva

[Genesis](../codigo37/app/genesis72.mjs) mantiene dos representaciones con duración distinta. Las relaciones reconocidas por el grafo pueden guardarse con `/guardar72`. El [lector local](../codigo37/app/relato72.mjs) conserva hasta doce intervenciones con premisas y veinticuatro frases recientes. Estas frases sirven para razonar en el hilo y se pierden al cerrarlo. No forman parte de la historia guardada. Las preguntas aisladas no se cuentan como premisas. Un turno con más de 1.200 caracteres, un texto de control o más de 64 segmentos pueden quedar fuera del análisis. `/nuevo`, `/pausa`, `/usar72` y los controles de privacidad descartan el contexto local.

## Cómo busca la respuesta

1. Se separan afirmaciones y preguntas. Las palabras con función gramatical, los números y los términos aportados por el usuario se usan para buscar relaciones repetidas entre columnas. La composición de tablas admite hasta cuatro pasos, dieciséis tablas y un presupuesto de 256 exploraciones. Las etiquetas candidatas proceden del hilo.
2. El lector ensaya implicaciones hacia adelante con premisas positivas o negadas, identifica algunos cuantificadores y limita las excepciones al individuo y al rasgo declarado. En preguntas cuantitativas el módulo [secuencias](../codigo37/app/secuencia72.mjs) maneja transiciones, recuentos, posiciones y equivalencias de cantidades. Conserva razones entre enteros para evitar redondeos en conversiones.
3. El lector local puede responder si el grafo no ha identificado la respuesta. Si el grafo informa una ambigüedad o una contradicción, se conserva esa salida. Algunas consultas con cantidades se dejan en manos del inventario histórico, que permite corregirlas. `/evidencia72` permite revisar la última inferencia de Genesis, incluidos los turnos utilizados por el lector local.

El análisis necesita vocabulario funcional y construcciones reconocibles. Una corrección gramatical, la selección de un referente o una respuesta de un módulo anterior pueden impedir una deducción. Un caso concreto es el de los dos metales y sus reflejos de [las pruebas](relato.test.mjs). La función aislada deduce el resultado. En la ruta del chat, el grafo pregunta a qué reflejo se refiere el usuario. Por ese motivo las campañas de conversación pasan por `reverse.mjs`. Para comprobar el componente de forma aislada ejecuta `node --test Laboratorio72/relato.test.mjs`.

Consulta también la [lectura de situaciones cotidianas](COTIDIANO.md), la [representación de hechos](SEMANTICA.md) y los [controles para medir el aporte de los cambios](aportes.mjs).
