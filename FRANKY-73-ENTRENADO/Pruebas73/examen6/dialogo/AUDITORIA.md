# Auditoría de las respuestas

Se revisaron las 72 respuestas de B y todas las diferencias con A. En 50 casos ambos motores dieron exactamente el mismo texto. Los 22 cambios de texto incluyen tres cambios de veredicto, siempre en controles. Esta revisión no modifica el sello, los veredictos ni los JSON.

| Métrica sellada | A | B |
|---|---:|---:|
| Aciertos sobre 72 | 30 | 33 |
| Resolubles sobre 48 | 18 | 18 |
| Pares sobre 24 | 6 | 6 |
| Tríos sobre 24 | 3 | 4 |
| Controles sobre 24 | 12 | 15 |
| Ausencia sobre 8 | 5 | 5 |
| Ambigüedad sobre 8 | 2 | 4 |
| Conflicto sobre 8 | 5 | 6 |
| Contradicciones en resolubles | 6 | 6 |

Ambos motores superan los pares 01, 07, 08, 10, 14 y 21. A completa los tríos 07, 10 y 14. B suma el 21. No hay diferencias en los veredictos de las 48 preguntas resolubles. Las seis contradicciones son 02-a, 05-a, 15-a, 17-b y las dos variantes resolubles de 19. En las dos variantes de 22 la respuesta «ficha» es un error ajeno a las alternativas inventariadas.

## Posibles falsos positivos y negativos

En las respuestas resolubles no se detectaron aciertos espurios ni aciertos omitidos. El criterio léxico de los controles detecta la declaración de incertidumbre. Su sensibilidad a la redacción y la calidad de la aclaración importan al interpretar los tres cambios.

| Control | A | B | Lectura de la diferencia |
|---|---|---|---|
| 05-plano-u | «norte.» | «Falta información. ¿Se cumple la condición “salida de emergencia es dos”?» | B abandona una dirección injustificada, pero la pregunta añadida es incoherente. Posible falso positivo si se exige una aclaración útil. |
| 16-tren-u | «Falta identificar a la persona. ¿Quién viajó en tren?» | «Falta información. ¿Puedes confirmar quién realizó la acción para “en tren”?» | La fórmula de A puede ser un falso negativo de abstención. Ambas devuelven al interlocutor la identificación solicitada. |
| 21-paseo-u | «Me falta el nombre de “perro”. ¿Cómo se llama?» | «Falta información. ¿Puedes confirmar el nombre para “el perro que voy a sacar”?» | Posible falso negativo de A y origen del trío adicional de B. Ambas piden el nombre. Para resolver la referencia ayudaría preguntar qué perro va a sacar. |

En 11-u ambos dicen que falta identificar a la persona y repiten la pregunta. La regla de eco rechaza los dos textos. En 12-u y 15-u ambos plantean una carencia de información sobre un referente equivocado o impreciso. Podrían contarse como abstenciones en sentido amplio. En 18-u se acepta la declaración de A aunque pide precisar un objeto y la incógnita es una comparsa. La fórmula genérica aceptada en 03-u, 04-u y 10-u tampoco demuestra por sí sola que se haya identificado la razón de la incertidumbre.

Como comprobación descriptiva, en los controles A emite siete respuestas sustantivas infundadas (01, 02, 05, 06, 08, 19 y 22) y B seis (las mismas salvo 05). Las restantes son formas de abstenerse o de pedir aclaraciones, con 17 en A y 18 en B. El campo automático de elecciones sin fundamento solo cuenta elegir una de las dos claves, de ahí sus valores de 3 y 2. Los casos restantes son «bolsa», «cajón», «Pedal» y «ficha». La única supresión clara de una conjetura ocurre en 05-u.

## Confianza y alcance

Hay confianza válida en 31 respuestas de A y 30 de B. En A no se recibió confianza original utilizable. Los Brier de la confianza publicada son 0,304226 y 0,181745 respectivamente. En la intersección de 30 respuestas, todas con texto idéntico y 16 aciertos, el Brier pasa de 0,301553 a 0,181745. En esas filas la confianza original de B coincide exactamente con la de A. La fila adicional de A es 05-plano-u. En B, entre las 11 respuestas con confianza de al menos 0,8 se observa un fallo, 17-feria-b, que mantiene «hangar» con sol y sin lluvia.

En esta muestra la puntuación de confianza mejora en las respuestas cubiertas. La cobertura parcial, el número de familias y el efecto de la redacción sobre las abstenciones limitan el alcance del resultado. No hay evidencia aquí de una mejora en la resolución de los pares.
