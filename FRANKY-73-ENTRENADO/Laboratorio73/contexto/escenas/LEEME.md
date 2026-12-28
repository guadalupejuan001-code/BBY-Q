# Referentes y atributos en escenas cotidianas

El lector reconstruye una lista temporal de observaciones a partir de las declaraciones del hilo. Cada observación guarda el referente, la relación, su valor si se conoce y la procedencia. Las palabras de contenido proceden del diálogo. Se reutilizan el análisis verbal y la segmentación de palabras de `escenaCotidiano73.mjs`, la normalización de `indice59.mjs` y los recursos léxicos de las ediciones 62 y 72.

La consulta exige compatibilidad entre relación y referente. Puede invertir el papel de los participantes, recuperar un sujeto omitido, seguir una elección previa o resolver un posesivo. Si una frase aporta un nombre y la siguiente menciona un cargo mediante un posesivo, ambas quedan registradas como evidencia. Una pregunta directa sobre una entidad conserva su prioridad aunque después se haya elegido otro objeto.

Las rectificaciones afectan a la propiedad alineada. Los valores incompatibles sin indicación temporal ni corrección explícita pueden producir una contradicción. Un referente ambiguo o un valor retirado pueden generar una petición de aclaración. El lector devuelve `null` cuando carece de una lectura suficiente y deja intervenir a los demás módulos.

## Verificación

Desde la raíz del proyecto con Node 24

```sh
node --test Laboratorio73/contexto/escenas/escenas.test.mjs
node Laboratorio73/contexto/escenas/medir.mjs | diff -u Pruebas73/contexto/escenas/aislado.json -
```

Los doce grupos de pruebas son de desarrollo. Incluyen cambios de nombres, orden, vocabulario, negaciones y distractores. El panel de `examen3/contexto` también estaba abierto durante el desarrollo. El lector **aislado** extrajo un valor correcto en 26 de 44 preguntas objetivas y pidió una aclaración con el foco esperado en 13 de 22 preguntas incompletas. En los otros 27 casos devolvió `null`. La medición compara el valor completo normalizado con las expresiones del oráculo y busca el foco en la pregunta de aclaración. La evaluación del motor integrado se realiza por separado.

## Límites

El analizador usa reglas lingüísticas. No hubo ajuste de pesos en este módulo. El campo de confianza indica una prioridad interna y carece de calibración estadística. Los nombres propios en minúscula, las coordinaciones extensas y los cambios de referente tácitos pueden impedir una lectura correcta. Una expresión de la forma «es de» puede describir material, origen o pertenencia. En estos casos el lector se guía por los determinantes y las mayúsculas. La detección de profesiones mediante una cópula también puede confundir una descripción personal con un oficio. La prueba abierta sirve para reproducir el comportamiento y no estima el rendimiento en conversaciones nuevas.
