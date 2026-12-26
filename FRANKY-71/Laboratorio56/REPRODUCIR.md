# Cómo comprobar la edición 56

Cada diálogo usa un proceso de Node y un perfil temporal vacío. El chat recibe únicamente las frases, una por turno. Los resultados registran todas las respuestas. La rúbrica puntúa la última pregunta en cada diálogo. Un grupo puede usar la misma narración con preguntas distintas. En las tres rondas hay 62 narraciones distintas y 76 preguntas, incluidas variantes muy parecidas. Las cifras describen este conjunto pequeño.

Los archivos reserva.json, examen.json y control.json contienen las pruebas. Se prepararon sin consultar el código del motor nuevo. La primera versión se evaluó con reserva, la segunda con examen después de revisar la reserva y la tercera con control, tras revisar el examen. Las instantáneas se guardan en Pruebas56/candidatos. Una repetición conocida sirve de control de errores y no cuantifica por sí sola la capacidad para entender historias inéditas.

Desde la carpeta raíz, con Node 24 y Python 3, puedes ejecutar estas órdenes. Guarda la salida fuera del paquete si vas a comprobar sus huellas.

```bash
sha256sum -c --quiet SHA256SUMS
node Laboratorio56/evaluar.mjs reserva > ../mi-reserva.json
node Laboratorio56/evaluar.mjs examen > ../mi-examen.json
node Laboratorio56/evaluar.mjs control > ../mi-control.json
node --test codigo37/pruebas/*56.test.mjs
python3 -B Pruebas56/repetir-chat-instalado.py
```

El calificador automático busca al menos una alternativa esperada y ninguna exclusión por palabras completas, sin distinguir mayúsculas ni tildes. Una coincidencia puede premiar una respuesta sobre el verbo incorrecto o una petición de aclaración genérica. La auditoría manual se conserva aparte en Pruebas56/auditoria.json. Los JSON originales permanecen con sus puntuaciones automáticas. El HTML presenta las dos calificaciones cuando difieren. Para regenerarlo usa `python3 -B Pruebas56/html56.py`.

Para volver a ejecutar una primera lectura, descomprime el ZIP en otra carpeta. Copia los módulos de Pruebas56/candidatos/1, 2 o 3 a codigo37/app en esa copia. Verifica el archivo candidato correspondiente con sha256sum y ejecuta el evaluador de su ronda. Para comparar con la edición 55 se puede añadir como segundo argumento la ruta a su codigo37/app/reverse.mjs.

Los comparadores de continuidad requieren las distribuciones previas en carpetas hermanas FRANKY-53 y FRANKY-55, con sus pruebas originales.

```bash
node Laboratorio56/continuidad-chat.mjs > ../historial-53.json
node Laboratorio56/continuidad55.mjs > ../historial-55.json
bash codigo37/pruebas/verificar.sh ../FRANKY-55/FRANKY-55.sh
```

El archivo motor56.sha256 en Pruebas56 identifica el programa y los guiones de la prueba final. Las pruebas de conjugación incluyen ejemplos con respuestas explícitas y comprobaciones de generación y lectura inversa. Estas últimas son controles de coherencia interna. El mismo motor genera y analiza las formas, por lo que no equivalen a una validación externa de cada grafía.

El tiempo pasado incluye pretérito perfecto simple e imperfecto. El presente y el futuro simples completan el inventario de indicativo. Las perífrasis más comunes tienen apoyo parcial. No se presupone cobertura de subjuntivo, condicional ni voseo. Las cantidades acumuladas se calculan en el orden del relato y el futuro se considera una previsión. Ante objetos del mismo tipo en más de una ubicación, cambios temporales complejos o textos largos, conviene revisar la interpretación con /tiempos. La historia se descarta al cerrar la sesión y no entrena pesos.
