# FRANKY 55 · Seguimiento de perspectivas

## Alcance

El chat construye una escena física y mantiene una historia de observaciones independiente para cada personaje y objeto. Este componente es simbólico. El cambio de criterio se apoya en los hechos nuevos del relato y se descarta al cerrar el chat. No entrena los pesos de Milthon ni acredita puntos por afirmar que algo ocurrió. Los pronósticos de búsqueda suponen que la persona intenta encontrar el objeto donde cree que está.

En `codigo37/app/escena53.mjs` se valida cada turno y se aplican los movimientos. `perspectiva55.mjs` relaciona cada acto con su autor, sus testigos y los avisos posteriores. Los mensajes dirigidos informan solo al destinatario. Un mensaje escrito pendiente espera a que se narre su lectura. Se supone que se acepta el aviso salvo que el relato diga que la persona lo rechazó. Cuando se desconoce explícitamente si alguien vio un cambio, se pide esa información. Las consultas de perspectiva no completan lugares ausentes con la ubicación real. La integración del chat se hace en `puente52.mjs` y `reverse.mjs`.

El seguimiento está acotado a 16 objetos físicos y 16 pasos recientes por objeto, hasta 16 objetos adicionales solo mencionados en testimonios, 32 personajes y 16 anotaciones por par de persona y objeto. Se admite un mensaje escrito pendiente por persona. Al introducir uno nuevo se sustituye el anterior. Los nombres propios sencillos con mayúscula inicial son la forma más fiable. La escena no cuenta unidades dentro de un plural. Pueden fallar las frases indirectas, varios pronombres, los nombres compuestos o una cronología con saltos. No se deducen intenciones ocultas ni creencias anidadas de varias personas.

## Repetición local

En Linux con Node.js 24, Python 3.12 y Bash, desde la raíz de FRANKY-55. La comprobación de las huellas corresponde a la distribución completa. Las pruebas crean perfiles temporales. Los mensajes del banco se envían al chat. Las respuestas de referencia permanecen en el proceso que evalúa.

```bash
sha256sum -c --quiet SHA256SUMS
sha256sum -c --quiet Pruebas55/motor55.sha256
node --test codigo37/pruebas/perspectiva55.test.mjs
node Laboratorio55/secuencias.mjs
node Laboratorio55/perspectivas.mjs codigo37/app/reverse.mjs
node Laboratorio55/reserva.mjs codigo37/app/reverse.mjs
node Laboratorio55/final.mjs codigo37/app/reverse.mjs
node Laboratorio55/final.mjs codigo37/app/reverse.mjs control
python3 -B codigo37/empaqueta.py
bash -n FRANKY-55.sh
bash codigo37/pruebas/verificar.sh
```

Con las ediciones 53 y 54 en carpetas hermanas, también se puede comprobar la continuidad y la actualización desde la 54.

```bash
node Laboratorio55/continuidad-chat.mjs
python3 -B Laboratorio55/migracion.py ../FRANKY-54/FRANKY-54.sh FRANKY-55.sh
```

## Cómo leer las mediciones

Los 48 diálogos de la brújula eran conocidos antes del desarrollo. Las otras tres series fueron redactadas por separado. Se registró el primer intento de cada candidato antes de revisar los fallos. Los resultados de la edición final sobre esas mismas historias sirven para detectar regresiones. No estiman la tasa de acierto en español libre.

| Serie | Chat 54 | Primer intento de la 55 | Chat 55 tras revisión |
| --- | ---: | ---: | ---: |
| Ubicaciones y perspectivas, serie conocida | 24/48 | 48/48 | 48/48 |
| Avisos y traslados, 16 pares | 6/32 | 29/32 | 32/32 |
| Variaciones de redacción, 12 pares | 5/24 | 15/24 | 24/24 |
| Testigos y búsquedas, 8 pares | 3/16 | 13/16 | 16/16 |

En la serie de 24 el primer evaluador dio 12. Confundió tres preguntas de expectativa y opinión con preguntas de ubicación real. Se repuntuaron las salidas guardadas sin volver a preguntar al chat. Los cambios afectan a F03a, F03b y F08b. Se conservan la rúbrica y los archivos originales. El mismo ajuste no cambió el resultado de la 54.

```bash
node Laboratorio55/final.mjs --recalificar Pruebas55/final-candidato2.json
node Laboratorio55/final.mjs --recalificar Pruebas55/final54.json
```

Las respuestas completas están en `Pruebas55`. Cada archivo de candidato conserva los turnos del examen respectivo. Para reproducir una versión intermedia, trabajar sobre una copia separada del directorio 55, copiar los dos módulos de `Pruebas55/candidatos/N/` en `codigo37/app/` y ejecutar el examen correspondiente desde las fuentes. El motor de la tercera serie se encuentra en la carpeta 3. En el candidato 2 usar `final-original.mjs` para reconstruir la primera rúbrica. El instalador final siempre contiene la edición corregida.

El ensayo por secuencias contrasta un modelo de referencia independiente contra el módulo en memoria. Sus 15.088 consultas proceden de 256 historias generadas con plantillas repetidas. No equivalen a 15.088 conversaciones nuevas. Las rúbricas automáticas se basan en la respuesta final y admiten falsos positivos y negativos. Al ampliar el sistema hay que revisar también los turnos intermedios y preparar historias nuevas.
