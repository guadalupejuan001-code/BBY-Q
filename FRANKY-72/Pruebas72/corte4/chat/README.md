# FRANKY 72 en conversación libre

Se ejecutó el chat local primero en B (código congelado, sello de referencia `3a706ca`) y luego en A (`b642d82`). Las referencias las proporcionó el coordinador. Esta prueba de caja negra usó exclusivamente la función pública `correr`. El agente evaluador preparó las historias y la clave antes de observar ninguna respuesta del chat. No son diálogos recogidos de usuarios.

**B acertó 4 de 72 finales y completó 1 de 36 pares con la regla estricta. A obtuvo 0 y 0.** La lectura de los textos muestra que A ya daba la solución de las dos estaturas. El único par completo que B gana en la prueba se debe a la brevedad de sus respuestas.

| Versión y grupo | Finales correctos | Pares completos | Solo una correcta | Pares con finales distintos | Finales con la clave opuesta |
|---|---:|---:|---:|---:|---:|
| B, cotidiano | 3/36 | 1/18 | 1 | 2 | 0 |
| B, inventado | 1/36 | 0/18 | 1 | 2 | 1 |
| B, total | 4/72 | 1/36 | 2 | 4 | 1 |
| A, cotidiano | 0/36 | 0/18 | 0 | 1 | 0 |
| A, inventado | 0/36 | 0/18 | 0 | 2 | 0 |
| A, total | 0/72 | 0/36 | 0 | 3 | 0 |

## Diseño y nota sellada

Cada versión recibió los mismos 252 turnos de usuario en 72 historias. Hay 6 historias de dos turnos, 30 de tres, 30 de cuatro y 6 de cinco. Los pares 01–18 tratan situaciones cotidianas y los pares 19–36 plantean vocabulario y reglas locales. Las variantes x e y comparten pregunta final y todos los turnos excepto uno. Sus claves son disjuntas. Los mensajes se escribieron individualmente, sin comandos, ejemplos resueltos ni instrucciones sobre el formato de respuesta. El diálogo sigue el guion aunque el chat pida aclaraciones.

Se evalúa solo el final de cada historia. Vale un punto si la respuesta completa coincide con una variante de `admite` en `entradas.json` tras la normalización de `medir.mjs`. Esta ignora mayúsculas, diacríticos, espacios redundantes y parte de la puntuación, y permite quitar un prefijo breve de la lista cerrada. Frases adicionales pueden provocar rechazo. No se otorga crédito parcial. El par cuenta solo si se aciertan ambos lados. La columna de finales distintos compara el texto normalizado sin quitar prefijos y puede contar dos negativas diferentes. La clave opuesta es una coincidencia con la respuesta que correspondía a la otra variante.

El archivo `SELLO.sha256` se creó antes de ejecutar B y A. Su SHA-256 comunicado antes de la prueba fue `848962399d4488b050b03bd476161a01d71d1c151f187e983231399e10f9293b`. Incluye el generador, el evaluador y la lista completa de historias y claves.

## Cambios y revisión posterior del agente

Se revisaron los 144 finales frente a la clave. La revisión es descriptiva y conserva todas las notas selladas. Cambian textualmente 13 de 252 respuestas entre versiones, entre ellas 9 finales. De esos finales, 4 pasan de fallo a acierto estricto, 5 siguen fallando y ninguno pasa de acierto a fallo.

| Historias | Hallazgo |
|---|---|
| 02x, 02y, 09x, 09y | Cambia la forma de pedir información o abstenerse. Ninguna versión resuelve el horario o el transporte. |
| 08y | Falso negativo en ambas. «Según tu relato, la toalla está en la silla de la cocina» expresa la ubicación correcta con una frase más larga. En 08x ambas repiten esa frase y se equivocan porque se movió la toalla. |
| 10x | B contesta «Tía.» correctamente. En 10y ambas dejan sin contestar el parentesco de prima. |
| 14x, 14y | Dos falsos negativos en A. Las respuestas nombran a Lara y a Vero como las más bajas en sus respectivos casos y explican las comparaciones. B contesta solo el nombre y suma los dos puntos. |
| 36x, 36y | A se abstiene. B contesta «fali.» en ambas. Acierta 36y, falla 36x, que exige «temo». El acierto aislado aporta poca evidencia de aplicación de la regla. |

No se detectaron falsos positivos en las cuatro coincidencias de B. Los falsos negativos observados son tres en A y uno en B. El resto de los rechazos corresponde a errores de contenido, falta de respuesta, peticiones de datos o repetición de la premisa. En 21 y 30 varía la abstención dentro del par sin resolver el problema. Las historias forman una muestra pequeña y dirigida. Algunas admiten supuestos cotidianos, por ejemplo que ambos transportes estén disponibles. Hay una sola ejecución por versión. La prueba no permite inferir mecanismos internos, generalizar a todos los diálogos ni medir diferencias entre ejecuciones.

## Reproducción con Node 24

Desde este directorio, con Node 24.22.3 en la ejecución original, verifique primero los archivos registrados. Los archivos de resultados se sobrescriben con cada nueva ejecución de esa versión.

```sh
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
node medir.mjs B
node medir.mjs comparar
```

La comparación anterior reutiliza `A.json`. Para regenerar también A, asigne a `REVERSE_A` la ruta del archivo `codigo37/app/reverse.mjs` de la versión anterior y ejecute después de B lo siguiente.

```sh
node medir.mjs A "$REVERSE_A"
node medir.mjs comparar
```

Para revisar resultados guardados sin iniciar el chat basta con `node medir.mjs comparar`. Para recalcular una sola nota sirve `node medir.mjs evaluar B` o `node medir.mjs evaluar A`. El modo `sellar` regenera `entradas.json` desde `historias.mjs`. La ejecución usa `../../../Laboratorio60/lotes.mjs`, lotes de 40, paralelismo 1 y la separación del corredor mediante `/nuevo` y HOME temporal. B se resuelve desde la ubicación del script. La ruta de A se recibe por argumento.

- `A.json` y `B.json` contienen las respuestas completas por turno en el orden de `entradas.json`. Los archivos `.log` guardan la salida de cada ejecución.
- Los archivos por versión `-detalle.json`, `-fallos.json`, `-pares.json` y `-resumen.json` permiten revisar los diálogos, rechazos, pares y recuentos.
- `comparacion.json` conserva los finales que cambiaron y los pares cuyo resultado estricto cambió. `RESULTADOS.sha256` registra los resultados originales después de la ejecución.
