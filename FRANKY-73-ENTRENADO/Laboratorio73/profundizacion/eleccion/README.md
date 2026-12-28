# Elección, foco y cambios en un relato

[El lector](../../../codigo37/app/eleccionDialogo73.mjs) reconstruye las relaciones de las declaraciones del hilo en cada consulta. Las respuestas concretas proceden de fragmentos del relato. El resultado incluye las frases usadas, sus turnos y sus ordinales. Se devuelve una hipótesis si hay una lectura, desconocido si hay evidencia de una laguna y `null` si el módulo carece de base para intervenir. La confianza es heurística.

* Las cláusulas coordinadas y las declaraciones vecinas con predicado común pueden formar dos columnas. Los términos que distinguen sus filas permiten seleccionar una opción por sujeto, nombre, atributo o recipiente. La pregunta determina qué columna se proyecta.
* Los descartes invalidan la selección previa. Una opción disponible se deduce por eliminación cuando se indica que queda una sola y se conocen las alternativas. El reparto de dos colores entre dos propietarios requiere indicios explícitos de correspondencia uno a uno.
* Las revisiones enlazan la propiedad y el antecedente con el nuevo dato, si lo hay. Un aviso de cambio sin reemplazo puede dejar la propiedad desconocida. Se guardan también las pruebas de la retirada.
* Las citas y los papeles de primera y segunda persona se resuelven dentro del hilo. Las terminaciones de los nombres pueden sugerir una lectura pronominal errónea. Esas propuestas se marcan siempre como no decisivas.

Es un mecanismo simbólico de español con vocabulario funcional, morfología y reglas de composición. No ajusta pesos ni mantiene una memoria propia. Puede fallar con varias decisiones entrelazadas, apodos repetidos, predicados polisémicos, cambios de tema tácitos y varias personas citadas. Los límites del lector son 24 declaraciones y 600 caracteres de consulta. Una opción sugerida por el contexto sigue necesitando verificación.

## Comprobación

Desde la raíz de `FRANKY-73-ENTRENADO` con Node 24.22.3

```bash
node --test Laboratorio73/profundizacion/eleccion/eleccion.test.mjs
node Laboratorio73/profundizacion/eleccion/variar.mjs | diff -u Pruebas73/profundizacion/eleccion/variaciones.json -
```

Los diez grupos comprueban el lector aislado y la procedencia de cada valor. [El generador](variar.mjs) permuta actores, identificadores inventados, polaridad y números. Descarta entradas repetidas y comprueba que sus oráculos concuerden. En [el registro](../../../Pruebas73/profundizacion/eleccion/variaciones.json) hubo 896 aciertos en consultas resolubles y 704 rechazos en controles sin datos suficientes. Tanto una abstención explícita como la ausencia de propuesta cuentan como rechazo en esos controles.

Estas variantes de desarrollo comparten estructuras. Los resultados miden la estabilidad de esas estructuras en el módulo aislado. El panel libre de la segunda evaluación también se consultó durante el desarrollo. La evaluación independiente de la conversación completa requiere otros relatos e incluye el filtro de privacidad y el arbitraje.
