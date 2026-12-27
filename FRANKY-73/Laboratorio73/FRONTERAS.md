# Experimentos sobre límites

Cuando hay un ajuste local exacto y las reglas coinciden en una entrada candidata, `sugerir72` compara continuaciones que respetan todas las observaciones. Se omite este paso ante contradicciones, anomalías, modelos provisionales, ajustes por tramos o transferencias. El desacuerdo entre las reglas ya aprendidas conserva su prioridad.

* Si todas las entradas están a un lado del cero, se prueba qué respondería el modelo al reflejar una entrada del otro lado.
* Si todas las salidas tienen el mismo signo o son cero, se compara la continuación que cambia de signo con recortarla en cero o reflejarla.
* Si la predicción rebasa el mínimo o el máximo observado, se consideran la saturación en ese extremo y el reflejo respecto de él.

Sólo cuentan respuestas enteras distintas dentro de los límites. La diversidad de un conjunto de k respuestas se puntúa con 1 − 1/k, incluyendo la predicción original. Se suma dos veces la diversidad de las alternativas de signo y media vez la del conjunto ampliado. Estos pesos heurísticos dan más importancia a los contrastes sin umbral ajustado. La ampliación por extremos pesa menos que explorar una fase. Las alternativas se descartan después de elegir la pregunta. No alteran el valor predicho, la confianza ni el modelo.

Al repetir el ajuste tras la medición, la regla de pendientes opuestas ya permite reconocer un reflejo. Para una meseta con al menos dos mediciones y una recta con al menos tres, una medición común de contacto fija el corte si todos los datos encajan. Esto deja tres parámetros libres y permite evaluar los huecos de ambas ramas. Un salto sin contacto observado conserva un intervalo de incertidumbre.

Una sola observación puede refutar la continuación inicial. No identifica una ley única entre todas las funciones posibles. Si ambos bordes ofrecen contrastes equivalentes se mantienen los criterios de fase, distancia y orden del menú. Una predicción incompatible con la restricción puede confirmarse y descartar la restricción.

Desde la raíz de la versión se ejecutan las pruebas sintéticas con `node --test Laboratorio73/fronteras.test.mjs`. Cubren inversiones de ambos ejes, valores de contacto distintos de cero, un hueco interior, una regla par, contradicciones, saltos, fracciones y límites numéricos.
