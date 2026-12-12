# Genesis I.7 · Aprender una corrección sin olvidar la regla anterior

La [PR 122](https://github.com/guadalupejuan001-code/BBY-Q/pull/122) mostró un límite de I.6. Una regla cambiaba a partir de un umbral y los ejemplos disponibles ocultaban el cambio. La comprobación de rango y proximidad podía abstenerse. Para aprender el cambio hacen falta observaciones verificadas de ambas zonas.

## Qué hace BBY Q

1. La orden `rectificar` lee una tabla local autorizada en el formato de `descubrir`. Usa cuatro coordenadas enteras entre −32 y 32, cuatro ceros auxiliares y una salida entera. Separa ejemplos iniciales, opciones, examen y transferencia. Rechaza duplicados, derechos sin aprobar y tablas que excedan el presupuesto.
2. El motor evalúa las 89 reglas certificadas de I.6 y las correcciones ya validadas. XI busca cuáles pueden explicar las diferencias observadas mediante un ajuste entero de −32 a 32 distinto de cero en un solo intervalo de una de las cuatro coordenadas. Las hipótesis con un error incompatible se descartan. Las que aún carecen de contraste siguen pendientes.
3. Cuando faltan observaciones, XI divide el mayor intervalo de incertidumbre y favorece las coordenadas menos representadas. Solo conoce la salida de la prueba que eligió. Exige dos observaciones afectadas y dos conservadas como mínimo. La identificación termina cuando se determinan los límites y las hipótesis restantes coinciden en el banco visible de ejemplos y opciones.
4. El programa traduce los parámetros aprendidos a los operadores nativos de I.3. Guarda una página RVPC2 verificable con la regla anterior como dependencia. La restaura antes de aplicar el examen. Para publicar exige acertar cada ejemplo reservado, mejorar respecto a la regla anterior y conservar aciertos. También exige acertar cada transferencia y probar las dos zonas. Una transacción fallida deja el grafo como estaba.
5. `contrastar` puede recuperar una corrección si ninguna regla original explica todos los ejemplos y existen al menos dos observaciones de cada zona. Antes de emitir una respuesta, comprueba también las revisiones que aún no tienen dos observaciones de cada zona. Si una concuerda con todos los datos pero predice algo distinto, pide la opción que la distinga del mayor número de rivales compatibles con los ejemplos. Si no hay una opción útil o se alcanzaron 64 ejemplos, se abstiene. Dos revisiones suficientemente respaldadas que discrepan también provocan abstención. Se mantienen las comprobaciones de intervalo y proximidad. La confianza numérica de estas revisiones se deja vacía. El calibrador original sigue asociado al mismo banco de I.6.

Los criterios de búsqueda y aceptación están programados. El motor aprende la regla previa que debe utilizar, la coordenada, los dos límites y el ajuste. El usuario no tiene que darle esos parámetros. El examinador conoce las funciones de referencia para medir la respuesta y queda fuera del ejecutable.

## Probar la revisión

```bash
python3 BBYQ.pyz predict page:s12 '[[22,20,30,20,0,0,0,0]]'
python3 BBYQ.pyz predict page:revision-01 '[[22,20,30,20,0,0,0,0]]'
python3 BBYQ.pyz contrastar '[[11,7,9,28,18],[2,3,19,9,5],[28,13,31,9,41],[20,24,30,22,45],[24,18,28,24,43],[8,27,32,25,35]]' '[22,20,30,20]'
```

La regla original da 42. La revisión da 43. La tercera llamada selecciona la revisión basándose en los ejemplos y también devuelve 43. Los modelos quedan disponibles por separado. Las conversaciones y las notas se mantienen fuera de las lecciones.

En una prueba adicional, doce observaciones omitían el intervalo de la cuarta revisión. La regla original y la revisión acertaban las doce, pero daban 66 y 63 para la consulta. La primera versión eligió 66. La comprobación de ambigüedad retiene la respuesta y pide una observación que distinga las dos reglas si hay una opción útil. El ensayo del paquete verifica la abstención, la consulta y la recuperación de 63 tras dos observaciones dentro de la zona. Esta precaución se aplica a `contrastar` y solo cubre revisiones ya verificadas en la memoria.

## Evidencia y límites

Se usaron 12 problemas sintéticos propios, con 8 observaciones iniciales sin el cambio, 65 opciones sin etiqueta y hasta 32 consultas por problema. Dos problemas revisan una regla ya corregida. Los controles secuencial y aleatorio usan el mismo presupuesto y el mismo criterio de identificación. El ensayo compara el número de consultas y registra tiempos de ajuste. La reducción de preguntas no garantiza aceleración en otra máquina.

La corrida local acertó los 576 casos de examen y los 2.304 de transferencia. Tras restaurar se comprobaron otras 2.304 entradas. Las 147 instantáneas anteriores se conservaron. Las 12 páginas nuevas llevan el total a 159 modelos y 731 eventos. El registro pasa de 58 a 64 códigos con transferencia acotada. Los seis códigos adicionales reflejan aspectos de esta misma prueba. Ninguno acredita dominio general.

El supuesto de una corrección constante en un solo intervalo es restrictivo. Un ejemplo con ruido puede eliminar la hipótesis correcta. No se garantiza detectar cambios arbitrarios, variaciones en dimensiones no observadas ni cambios donde no existe una medición distintiva. Las opciones y los ejemplos iniciales suman como máximo 128 filas. Se permite un máximo de 4.096 reglas candidatas y 32 posiciones por página I.3. Si la evidencia es insuficiente, el programa conserva los modelos ya aceptados.

## Reproducción

Sigue el README desde la revisión completa con las dos dependencias fijadas. El entrenamiento de I.7 crea primero el grafo de I.6 y después lo amplía. Los resultados de `verify_revision_i7.py` se guardan con los nombres `revision-evidence.json`, `registry-i7-evidence.json` y `retention-i7-evidence.json`. El control adicional `verify_limits_i7.py` compara XI con enumeración independiente y comprueba límites, errores, repetición e integridad. Los tiempos y el hash de la base completa dependen de la ejecución. Para comparar el aprendizaje, revisa los hashes de las instantáneas y las respuestas restauradas.
