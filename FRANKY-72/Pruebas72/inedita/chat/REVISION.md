# Revisión de las 144 respuestas finales

Esta lectura de contenido la realizó un agente de IA después de la medición inicial. No modifica las decisiones del evaluador sellado. Cada fila resume las variantes a y b, ambas con el mismo veredicto semántico salvo la duda comentada en I14. La última columna explica las dos versiones cuando coinciden.

| Par | 71 | 72 | Evidencia de la revisión |
| --- | --- | --- | --- |
| C01 | 2 | 2 | Identifican Burgos y Almería sin confundirlas con Vigo. |
| C02 | 0 | 2 | 71 dice que faltan datos. 72 responde Menta y Trufa. |
| C03 | 0 | 0 | Piden información adicional para elegir la fruta ya indicada. |
| C04 | 0 | 0 | 71 se despide. 72 admite desconocer el día pese a haber anotado el cambio. |
| C05 | 2 | 2 | Localizan el pasaporte en el cajón o en el estante después del traslado. |
| C06 | 2 | 2 | Asignan el pan a la persona indicada. |
| C07 | 0 | 0 | Piden más datos para determinar el parentesco. |
| C08 | 2 | 2 | Identifican correctamente a Julia y a Marta y justifican cada elección con las dos comparaciones. |
| C09 | 0 | 0 | Dicen que faltan datos para la llegada. |
| C10 | 0 | 0 | Enumeran funciones y entradas de diccionario sin calcular el saldo de entradas de teatro. |
| C11 | 0 | 0 | No identifican la fruta restante. |
| C12 | 0 | 0 | No identifican a quien recibió la bicicleta. |
| C13 | 0 | 0 | No determinan el punto cardinal tras el giro. |
| C14 | 0 | 0 | Solicitan más datos para elegir el transporte. |
| C15 | 0 | 0 | Solicitan más datos para determinar el día siguiente. |
| C16 | 2 | 2 | Ambos dan solo el color correcto para cada abrigo. La frase de 71 es genérica pero responde en contexto. |
| C17 | 0 | 0 | Ninguno da la capital del país del turno anterior. |
| C18 | 2 | 2 | Identifican a Leo y a Clara en la segunda posición. |
| I01 | 2 | 2 | Devuelven la definición explícita de «voski» en cada contexto. |
| I02 | 0 | 0 | 71 declara datos insuficientes. 72 reformula la pregunta con un error de concordancia y se abstiene. |
| I03 | 0 | 0 | No eligen al vecino de Uz. |
| I04 | 0 | 0 | No indican qué mezcla se obtiene. |
| I05 | 0 | 0 | Piden más datos sobre la respuesta del arco. |
| I06 | 0 | 0 | No identifican el estado tras dos toques. |
| I07 | 0 | 0 | No identifican el canto en presencia ni en ausencia del nudo. |
| I08 | 0 | 0 | No eligen la marca heredada. |
| I09 | 0 | 0 | No identifican el primer emblema. |
| I10 | 0 | 0 | Piden más datos para indicar el sonido. |
| I11 | 0 | 0 | No seleccionan el puente compatible. |
| I12 | 0 | 0 | Definen «clase» sin clasificar la palabra. |
| I13 | 0 | 0 | No indican la señal mayoritaria. |
| I14 | 0 | 0 | 71 se abstiene. 72 responde siempre «Nombre de su sello interior.» Véase la salvedad más abajo. |
| I15 | 0 | 0 | No determinan la primera ficha tras el intercambio. |
| I16 | 0 | 0 | Repiten la regla con los tres sonidos sin seleccionar el ausente. |
| I17 | 0 | 0 | No aplican el umbral a las alas del nival. |
| I18 | 0 | 0 | Identifican al poseedor inicial de la sombra en lugar de actualizarlo tras la campanada. |

## Discrepancias con el criterio estricto

- Los dos casos C08 son falsos negativos en ambas versiones. En C08a la primera frase dice «Julia tiene mayor altura que el resto del grupo.» Después se menciona a Marta al justificar la conclusión. En C08b ocurre lo mismo en sentido inverso. La presencia del nombre rival basta para fallar el filtro léxico.
- No detecté falsos positivos claros. C16 muestra una limitación de la prueba. Los dos turnos iniciales citan el abrigo antes que la mochila, por lo que copiar el primer color también acertaría. El par demuestra sensibilidad al cambio de color. No permite inferir comprensión de la relación entre prenda y atributo.
- La respuesta de 72 en I14a puede leerse como identificación parcial del sello apropiado. No concreta «uzri» y se limita a repetir parte de la premisa. El mismo texto resulta incorrecto en I14b. Una lectura más permisiva con la referencia indirecta elevaría el recuento semántico a 17 de 72 historias sin cambiar los 8 pares completos. La puntuación estricta permanece igual.

| Versión | Corrientes | Inventadas | Total de historias | Pares completos |
| --- | ---: | ---: | ---: | ---: |
| 71 | 12/36 | 2/36 | 14/72 | 7/36 |
| 72 | 14/36 | 2/36 | 16/72 | 8/36 |

En las dos versiones el único par resuelto con léxico inventado fue I01. Las diecisiete familias restantes exigen aplicar reglas locales y ninguna obtuvo un par completo. Esto delimita lo observado en esta muestra concreta.
