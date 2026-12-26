# Cuarta evaluación · retirada para desarrollo

El [manifiesto](sello72.sha256) de 737 archivos se publicó en `3a706ca` antes de que tres agentes independientes diseñaran sus pruebas de caja negra. B corresponde al código `89eba02`, A al punto de partida `b642d82`. Se usó Node 24.22.3. Cada agente fijó sus criterios y el siguiente sello antes de ejecutar B y A, por ese orden.

| Panel | A | B | SHA-256 del archivo SELLO.sha256 |
|---|---:|---:|---|
| [Chat libre](chat/README.md) | 0/72 | 4/72 | `848962399d4488b050b03bd476161a01d71d1c151f187e983231399e10f9293b` |
| [Contexto](contexto/README.md) | 6/54 | 6/54 | `b67557166db1e4a6e3f91751657c4a509c3c5cc3c30fd72f60738c94809cce8f` |
| [Transferencia](transferencia/README.md) | 372/672 | 565/672 | `bde29a36f9e0aff6630490e5b1984a34b2c1515cff10bfdf6688733394665d17` |

En chat se exigió una respuesta ceñida a las variantes aceptadas. La explicación adicional puede invalidar una respuesta semánticamente correcta. Se observaron tres posibles falsos negativos en A y uno en B. B solo resolvió ambas variantes de 1/36 pares. En contexto no resolvió ningún trío. En números, con 36 observaciones de origen y 8 del destino, B acertó 330/384 en las ocho familias inventadas, frente a 172/384 en A y 16/384 en cada control de B. Solo 2/8 preguntas separaron las hipótesis, el valor esperado con una selección aleatoria uniforme. No hay demostración de una estrategia general de interrogación.

Estos datos se abrieron para investigar los problemas de conversación de la siguiente revisión. Los informes en cada carpeta describen las rutas y el motor del momento de la prueba. Las repeticiones posteriores se usan como regresión. Para restaurar ese motor desde un paquete posterior, usa `node Laboratorio72/repetir-corte.mjs --cuarto --original` desde FRANKY-72.
