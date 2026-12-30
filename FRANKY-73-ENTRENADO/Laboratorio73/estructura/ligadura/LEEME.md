# Ligadura de argumentos y fuentes

El lector se evalúa de forma aislada, sin el arbitraje de la conversación. Se puede repetir desde la raíz de FRANKY 73 con Node 24.22.3.

```sh
node --test Laboratorio73/estructura/ligadura/lector.test.mjs
node Laboratorio73/estructura/ligadura/medir.mjs | cmp - Pruebas73/estructura/ligadura/registro.json
```

La primera orden ejecuta siete pruebas con ejemplos nuevos de desarrollo. La segunda reconstruye el [registro](../../../Pruebas73/estructura/ligadura/registro.json) y lo compara byte a byte. La huella interna resume cada grupo, identificador, conversación, expectativa y resultado, en ese orden. Los ensayos no escriben el perfil ni alteran los paneles.

## Qué calcula

El módulo [resolverLigadura73.mjs](../../../codigo37/app/resolverLigadura73.mjs) recibe la pregunta, hasta 24 declaraciones numeradas y la consulta anterior opcional. Devuelve `null` si delega la consulta. Si interviene, conserva los turnos, las cláusulas y el texto que justifican la respuesta. Una identificación ambigua o sin respaldo da un valor nulo y una pregunta de aclaración. Dos valores vigentes distintos para el mismo argumento producen una contradicción. La confianza inicial de las hipótesis es heurística.

- [El análisis](../../../codigo37/app/analizarLigadura73.mjs) separa atribuciones, sujetos, predicados y complementos. Al compartir un verbo, cada sujeto conserva su valor. Dos listas se emparejan por posición cuando hay una marca explícita de correspondencia.
- [La consulta](../../../codigo37/app/consultaLigadura73.mjs) contrasta el atributo, la acción y los argumentos. Si dos personas comparten el nombre de pila, la identidad parcial puede quedar sin resolver. Un nombre completo puede aclararla en un turno posterior.
- [La lectura de papeles](../../../codigo37/app/rolesLigadura73.mjs) distingue el objeto y su destinatario, sigue cambios de residencia en casos sencillos y permite buscar una propiedad mediante otra.
- La decisión vuelve a calcular la evidencia vigente desde las declaraciones. Una fuente posterior que discrepa no gana por su posición. Una retirada identificada puede excluir sólo la afirmación correspondiente. El lector no almacena hechos persistentes ni llama a servicios externos.

## Alcance del diagnóstico

Las pruebas se usaron para desarrollar el lector. No son una evaluación inédita ni una medida del chat completo. Se comparan valores normalizados o estados. Las alternativas del oráculo se separan por la barra vertical. Una delegación no cuenta como acierto. Los correctores originales del chat puntúan también el texto y la utilidad de las aclaraciones, por lo que sus notas no son intercambiables con las siguientes.

| Panel | Consultas | Aciertos | Delegaciones | Errores |
|---|---:|---:|---:|---:|
| Examen 4, duda | 88 | 88 | 0 | 0 |
| Examen 5, duda | 72 | 71 | 1 | 0 |
| Examen 5, libre con dato suficiente | 40 | 14 | 24 | 2 |
| Examen 5, libre sin dato suficiente | 20 | 11 | 9 | 0 |
| Permutaciones controladas | 720 | 720 | 0 | 0 |

Las permutaciones recorren 90 pares ordenados de diez nombres distintos y ocho transformaciones por par. Intercambian valores, omiten el verbo, expresan un orden o lo dejan abierto, combinan fuentes, retiran una versión y sustituyen un valor. La gramática se comparte. Los aciertos en esas plantillas no justifican una estimación de generalización a expresiones desconocidas.

En el examen 5 de incertidumbre, una pregunta sobre un plato carecía de una relación recuperable con los hechos y quedó delegada. En el examen libre, el lector pidió una aclaración en las dos variantes que permiten inferir un día por descarte. Siguen siendo límites la interpretación de verbos fuera del léxico, la omisión de varios argumentos, las opiniones indirectas, los cambios de referente y la distinción entre atributos únicos y relaciones que admiten varios valores.
