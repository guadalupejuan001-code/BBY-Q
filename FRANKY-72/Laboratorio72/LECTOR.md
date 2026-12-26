# Lectura de relatos en español

El lector incorpora información al grafo de la sesión. La vía de entrada sigue siendo `turno` de `crearSemantica72`. Las preguntas con variables consultan los mismos registros que los contrastes de afirmaciones. Se puede inspeccionar el valor, el estado, la confianza y las premisas propias del resultado con `detalle()`. Una pregunta mantiene intactos el historial y los referentes.

## Análisis

* `semlexico72` conserva la grafía de los grupos nominales. Consulta la flexión de `verbos56` para reconocer coordinaciones y distinguir un pronombre átono de un artículo. Preserva expresiones de reloj como «y media».
* `semroles72` selecciona el verbo y sus argumentos. Separa el objeto de una acción del objeto de una intención. La preferencia se atribuye al experimentante. El sujeto omitido puede recuperarse del último participante, la persona verbal o un dativo previo. También se leen materiales, colores de piezas, horas, motivos y objetos con complemento nominal.
* `semescena72` distingue ubicación, desplazamiento, observación y testimonio. Un retiro con origen confirmado puede descartar ese lugar sin proporcionar destino. La incertidumbre sobre la observación de un cambio puede bloquear la consulta desde una perspectiva sin modificar la ubicación real.
* `semgrupo72` representa órdenes parciales por actividad, posesiones coordinadas con elipsis y permutas entre dos participantes. Para permutar se leen primero ambas posesiones vigentes. Cada participante pierde su objeto anterior y recibe el del otro en el mismo instante. Una restitución requiere que las posesiones intercambiadas continúen vigentes.
* `semconsulta72` expresa el valor recuperado y conserva la evidencia. Si falta el dato, puede reformular la interrogativa en estilo indirecto, ajustando pronombres y persona verbal. Otros motores siguen recibiendo las entradas que el lector cede.

## Comprobación

Desde la raíz de FRANKY-72 se pueden ejecutar las pruebas siguientes.

```sh
node --test Laboratorio72/lector.test.mjs Laboratorio72/semantica.test.mjs
node --test --test-name-pattern='desconocer lo que vio|sin sujeto' codigo37/pruebas/interpretar58.test.mjs
```

Las pruebas comparan referentes y evidencia, invierten actores, cambian el objeto consultado y comprueban que las preguntas no escriben. El primer corte retirado se consultó durante el desarrollo. Los resultados en él miden avance sobre material conocido.

## Límites

El análisis es local. Verbos homógrafos de nombres, sujetos implícitos en historias largas y varias personas con el mismo papel pueden producir atribuciones erróneas. La lectura de «de» como titular o material aprovecha las mayúsculas. La inferencia de orden presupone un grupo común y puede fallar si se mezclan eventos. Los filtros de privacidad pueden interrumpir un relato completo. Las excepciones anidadas, el descarte abierto de alternativas y el arbitraje de testimonios contradictorios requieren razonamiento adicional.
