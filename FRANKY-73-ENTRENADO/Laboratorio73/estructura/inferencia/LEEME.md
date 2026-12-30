# Inferencia relacional en el hilo

El razonador trabaja en memoria con las cláusulas aportadas por el chat. Admite hasta 24 cláusulas. El resultado conserva el turno, la posición y el texto de cada cláusula usada. No escribe hechos en el perfil.

## Ejemplo

Cada línea corresponde a un turno.

~~~text
/nuevo
Si X sigue a Y y Y visita a Z, entonces X avisa a Z.
Lina sigue a Raúl.
Tami visita a Elu.
¿A quién avisa Lina?
Raúl visita a Tami.
¿A quién avisa Lina?
¿Quién avisa a Tami?
/evidencia72
~~~

La primera consulta carece de una visita de Raúl. La visita de Tami tiene otro sujeto. Al añadir la premisa, el módulo obtiene Tami en la consulta directa y Lina en la inversa. Si se añade una segunda visita de Raúl a otra persona, la consulta singular exige una aclaración.

En una ejecución del chat con perfil temporal se obtuvo la aclaración y después ambas respuestas. El acuse de la segunda declaración convirtió «sigue a» en una ubicación. La pregunta de aclaración omitió la preposición personal ante «alguien». La evidencia final conservó las declaraciones originales de los turnos 2, 4 y 1.

## Procedimiento

1. El lector transforma declaraciones, condiciones y preguntas en predicados con sujeto, objeto y polaridad. Las variables de cada regla tienen ámbito local. Los nombres de relación pueden proceder del léxico verbal de FRANKY o de la posición de un verbo nuevo.
2. El motor indexa por predicado. Las condiciones comparten una asignación de variables dentro de cada prueba. Una negación necesita respaldo explícito. Todas las variables de una conclusión deben aparecer en su antecedente.
3. El cierre conserva una prueba por hecho. Los ciclos sin apoyo no crean evidencia. Se comprueba si la prueba usa alguna proposición contradicha. Varias respuestas distintas generan una aclaración. Cuando faltan condiciones, se buscan hacia atrás las premisas pendientes y se priorizan las que ya tienen participantes identificados.
4. La respuesta deduplica las cláusulas usadas. El campo de pasos cuenta evidencias distintas. La confianza de partida del módulo es una heurística de 0,76 para una hipótesis y cero al abstenerse. El arbitraje del chat se realiza por separado.

El lector admite una parte de la gramática española. Los pronombres, estados resultantes y complementos nominales usan reglas lingüísticas locales. Una ambigüedad detectada puede impedir responder aunque afecte a otra parte del relato. La falta de una lectura compatible devuelve un resultado nulo al arbitraje. El cierre tiene límites de 100 reglas, 640 hechos, 32 rondas y 50 000 operaciones de búsqueda. La búsqueda de premisas pendientes se limita a 16 reglas por rama.

## Reproducción

Desde la raíz de FRANKY-73-ENTRENADO se puede ejecutar con Node 24.

~~~sh
node --test Laboratorio73/estructura/inferencia/inferencia.test.mjs
node Laboratorio73/estructura/inferencia/comprobar.mjs | diff -u Pruebas73/estructura/inferencia/desarrollo.json -
~~~

Para regenerar el registro de desarrollo se añade la opción de escritura.

~~~sh
node Laboratorio73/estructura/inferencia/comprobar.mjs --guardar
~~~

Las 16 pruebas unitarias comprueban el módulo directamente, incluida la procedencia. El generador con semilla 732801 construye 64 caminos y seis variantes de cada camino. Hay 16 caminos de cada longitud entre 2, 3, 5 y 8 aristas. Se inventan predicados y nombres, se permutan las declaraciones y se añaden dos relaciones distractoras. El oráculo conoce el camino por construcción antes de redactar las frases. La comparación comprueba valor, estado y origen de las evidencias, exige el conjunto exacto de cláusulas en las consultas resueltas y una pregunta sin confianza positiva en los controles.

El registro contiene 384 aciertos de 384 historias y una huella SHA-256 de las entradas y respuestas en orden. Es una prueba de desarrollo con variantes correlacionadas de una familia de composiciones. No mide el chat completo ni permite estimar el acierto en lenguaje libre. Las cadenas retiradas de los exámenes 4 y 5 también se consultaron durante el desarrollo y quedan fuera de este recuento.
