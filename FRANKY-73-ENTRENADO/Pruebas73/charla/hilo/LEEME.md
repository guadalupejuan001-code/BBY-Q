# Memoria de charla · comprobaciones de desarrollo

Desde la carpeta de FRANKY 73 se pueden ejecutar las pruebas con Node.

```bash
node --test Laboratorio73/charla/hilo/hilo.test.mjs
```

El fichero contiene conversaciones ficticias escritas durante el desarrollo. Se comprueban por separado el tema, el nombre, los recuerdos recuperados y la ausencia de información retirada. Las etiquetas de acto se proporcionan directamente o se omiten. Estas pruebas ejercitan la memoria aislada y dejan fuera la clasificación y el enrutamiento del chat completo. No permiten estimar el rendimiento con usuarios reales.

## Qué se conserva

Cada instancia mantiene como máximo 24 cláusulas de los últimos 12 turnos declarativos aceptados. La lectura utiliza las formas y los predicados de `escenaCotidiano73`, el léxico funcional de `semlexico72` y la comparación temática de `recursosRelato72`. Una consulta puede mover el foco sin añadir datos al historial. El módulo usa los filtros de reserva de las ediciones 24 y 45. Su estado vive en la sesión y se vacía con `reset()`. No escribe en el perfil.

Para comprobarlo se puede introducir una referencia, añadirle un nombre en el turno siguiente, pasar a otro tema y volver a preguntar por el primero. Las pruebas también incluyen una pregunta elíptica que conserva el predicado anterior y debe quedar sin respuesta factual cuando falta el dato.

## Límites observados

- La recuperación compara vocabulario, lemas, predicados y menciones de la conversación. Una descripción indirecta que requiera clasificar un objeto desconocido puede quedar sin resolver.
- Una corrección elimina las cláusulas afectadas. Si una única cláusula contenía dos datos distintos puede perderse también el dato que se quería mantener.
- Un antecedente tácito puede quedar unido al tema equivocado cuando se mencionan varias personas. Algunas ambigüedades se resuelven pidiendo una aclaración.
- El resumen selecciona hasta cuatro fragmentos de los mensajes del usuario y abrevia los largos. Las citas permiten comprobar de dónde salió un recuerdo.

## Consulta por categoría

El lector consulta la red de objetos de la edición 67 sin perfil y los campos temáticos de la conversación 73. Para resolver una palabra con más de un sentido busca también la acción y quién participa en ella. Por ejemplo, tocar una batería y cargar una batería admiten lecturas diferentes. La cobertura depende del vocabulario disponible y de la identificación del sujeto. Se prueban los casos ambiguos junto con relatos que empiezan por un verbo introductorio.
