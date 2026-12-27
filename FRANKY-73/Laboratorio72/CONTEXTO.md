# Contexto, relaciones e incertidumbre

El sistema conserva dos fuentes con distinto alcance. El grafo mantiene hechos, correcciones, perspectivas y contradicciones explícitas. El lector local vuelve a construir relaciones a partir de las últimas doce intervenciones declarativas, hasta veinticuatro frases. `/nuevo` limpia la memoria de trabajo. La persistencia requiere los mecanismos de guardado del perfil.

### Lectura de la pregunta

[Relato](../codigo37/app/relato72.mjs) separa las declaraciones de la pregunta. Esta última restringe qué dato se busca. Una pregunta sobre el significado de una palabra se deriva al diario de asociaciones. Una afirmación sobre una bebida ajena no demuestra que la prefiera quien habla. El uso de un objeto prestado tampoco prueba un cambio de propiedad.

- [Referentes](REFERENTES.md) distingue los papeles de cada participante. Relaciona atributos con el objeto seleccionado por nombre, posesión o modificadores. Tras un traslado sin destino puede quedar pendiente el lugar actual. La documentación incluye los límites de los recorridos por contenedores.
- [Medidas](MEDIDAS.md) compara cantidades y tiempos, sigue versiones de una observación y señala datos ausentes.
- [Restricciones](../codigo37/app/restricciones72.mjs) convierte relaciones de precedencia en requisitos sobre los participantes. Para dos a diez personas explora subconjuntos de personas ya colocadas. Cada transición añade a alguien cuyo puesto y predecesores son compatibles. Descarta prefijos imposibles de completar. Proyecta todos los órdenes viables sobre el puesto o vecino consultado. Si hay varias soluciones solicita el orden que falta. Si no hay ninguna, señala el conflicto.
- Otra lectura separa los antecedentes de las alternativas condicionales de las observaciones. Desconocer una condición no basta para aplicar la rama negativa.
- [Categorías](../codigo37/app/categorias72.mjs) sigue relaciones dirigidas desde un individuo hacia las clases que lo contienen. Con un máximo de 32 relaciones y cinco pasos de inclusión hereda propiedades y recuentos declarados. Dos valores incompatibles motivan una aclaración. Dos individuos con un rasgo en común pueden pertenecer a clases diferentes.

### Arbitraje

[Genesis](../codigo37/app/genesis72.mjs) conserva la prioridad de las contradicciones del grafo. Para consultas de ubicación permite que el relato reciente invalide una respuesta conocida cuando detecta un movimiento o un referente incierto. La evidencia incluye los turnos y las cláusulas utilizados. Estas prioridades son heurísticas y dependen en parte de la etiqueta del método. Hay casos en los que una interpretación incompleta se adelanta a otra mejor.

### Cómo comprobarlo

```bash
node --test Laboratorio72/referentes.test.mjs Laboratorio72/medidas.test.mjs Laboratorio72/restricciones.test.mjs
node Laboratorio72/repetir-corte.mjs --quinto
```

En el segundo comando se evalúa el motor actual con el quinto panel, ya usado para desarrollar las mejoras. Para medir su cambio respecto de `509ac04` usa las salidas B de [esa reserva](../Pruebas72/corte5/) y las del [reensayo](../Pruebas72/regresion/corte5.json). En los resúmenes que genera el evaluador antiguo la columna A sigue correspondiendo a su punto de partida histórico.

La lectura usa el analizador de verbos, listas de vocabulario funcional, reglas sintácticas y patrones de segmentación. Hay expresiones que no reconoce. La evidencia permite revisar la interpretación, pero no garantiza que sea correcta. Una prueba del lector aislado no garantiza el mismo resultado en la conversación real.
