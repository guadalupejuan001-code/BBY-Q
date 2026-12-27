# Sexto examen independiente

El motor B se fijó en `9295a517e7088097ba709634b571c1bcd8e3818a` y el [sello de los 747 archivos](../sello72.sha256) se publicó en `3ab3e989b21c6d1b3db6ebfab504e62f1c709c5a`. [Registro de congelación](../congelacion.txt). El motor A es el de `509ac04d87d8075fb0d310f96b8b6ff863d86813`. El código de A coincide con el [sello del quinto corte](../corte5/sello72.sha256).

Cinco agentes de la misma plataforma recibieron por separado la interfaz pública y el diseño solicitado de su prueba. No se les proporcionaron los problemas anteriores, la implementación ni las respuestas de otros paneles. Cada agente fijó sus datos, oráculos y reglas de puntuación antes de medir B y después A. La independencia es de acceso a información y diseño. La novedad de la estructura respecto a todo el repertorio de FRANKY no se garantiza.

### Huellas previas

| Panel | Unidad de comparación | SHA-256 de SELLO.sha256 |
|---|---|---|
| [Contexto y ambigüedad](contexto/README.md) | 20 tríos | `a884671aba402c8fb83be149bfe360cf46ce9ddacb51461bba65f167b8041c0a` |
| [Conversación con una premisa variable](chat/README.md) | 36 pares | `1c2015d91ba88da2ca39ec4dac0f459c660f02fb431a3d0aaf202f63030902d9` |
| [Transferencia](transferencia/README.md) | 18 familias, 54 grupos | `4522818c27b8ff769dda02cac71cb97b379d39135b4127f4bca17519785e2721` |
| [Réplica con dos muestras de origen](replica/README.md) | 16 leyes, 48 grupos por tamaño | `3bf271737edb4c270f8baee6b3c200ff88ca1b8cc0a07b820f99b51c25de19b2` |
| [Correcciones y conflictos](revision/README.md) | 14 cuartetos | `9a2c7203cde1cc0aaa212920c71516453462134819102d452d9ab0227dfb3180` |

Las dos últimas pruebas se encargaron después de conocer los resultados principales. La primera explora la dependencia del tamaño de muestra y la segunda separa correcciones, contradicciones y falta de datos. Se mantienen aparte. No se revisó el motor ni se modificaron las notas oficiales tras observar resultados.

### Reproducción completa

En una copia del ZIP extraída con Node 24 y `sha256sum`, ejecutar desde la carpeta FRANKY-72.

```bash
sha256sum -c --quiet Pruebas72/sello72.sha256
node Laboratorio72/reserva6.mjs
```

El [guion](../../Laboratorio72/reserva6.mjs) reconstruye A en un directorio temporal, verifica las dos versiones y crea una carpeta sin las predicciones archivadas. Regenera los bancos que tienen generador, comprueba las huellas, ejecuta los dos motores y repite la puntuación. Vuelve a comprobar los archivos de resultados por SHA-256. No requiere Git ni acceso a un servicio de IA. La [salida de referencia](../validacion/reserva6.log) permite comparar las huellas. Se puede ejecutar un subconjunto, por ejemplo `node Laboratorio72/reserva6.mjs contexto transferencia`. Las pruebas de chat crean perfiles temporales y separan las historias con `/nuevo`.

El [informe](../../RESULTADOS.md) distingue estos resultados de los obtenidos al volver a usar los exámenes de desarrollo. Se conservan los cortes [1](../corte1/), [2](../corte2/), [3](../corte3/), [4](../corte4/) y [5](../corte5/). Para corregir el código a partir de estos ejemplos, conserva los sellos y retira esta reserva antes de desarrollar. Encarga otra después de la siguiente congelación.
