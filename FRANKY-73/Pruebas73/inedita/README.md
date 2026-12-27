# Evaluaciones independientes de FRANKY IA 73

Los agentes examinadores recibieron las interfaces públicas y los presupuestos, sin acceso asignado a las implementaciones, resultados o casos de otros agentes. Compartían el sistema de archivos. La independencia fue de procedimiento. No hay aislamiento físico ni un tercero que certifique los sellos. Los juicios de puntuación se fijaron antes de ejecutar y se conservaron tras la revisión manual.

| Panel | Diseño | Material |
|---|---|---|
| [Contexto](contexto/) | 20 tríos con una variante directa, otra reformulada y una que necesita una aclaración | [Revisión](contexto/README.md) |
| [Chat](chat/) | 36 pares con una premisa intercambiada, la mitad en mundos inventados | [Revisión](chat/README.md) |
| [Revisión de hechos](revision/) | 14 grupos con dato explícito, rectificación, conflicto y ausencia | [Revisión](revision/README.md) |
| [Transferencia](transferencia/) | 22 familias por tres transformaciones y 16 experimentos entre leyes rivales | [Revisión](transferencia/README.md) |
| [Inducción activa](aprendiz/) | 30 leyes de una a cuatro entradas. Se comparan datos iniciales, muestreo aleatorio y selección activa | [Revisión](aprendiz/README.md) |

En los paneles comparativos A es el último FRANKY 72 de esta entrega, `730acc3`. Los paneles finales de conversación y el de inducción activa se generaron después del [último sello](../congelacion.txt), con B en `f975abf`. Transferencia se diseñó y ejecutó en `bb58abe`. Tras corregir interferencias de lenguaje se repitió con `f975abf`, que conserva el mismo código numérico. Las huellas de los resultados coincidieron. La interfaz del panel de inducción activa se incorporó en la 73 y carece de equivalente directo en la 72.

Ejecuta `node Laboratorio73/reserva.mjs final` desde la raíz de la 73. El programa verifica las entradas y vuelve a obtener los resultados en directorios temporales. Compara la salida con [las huellas archivadas](../validacion/reserva.log). En cada línea aparecen el corte, el panel, SHA-256 de SELLO.sha256 y SHA-256 de RESULTADOS.sha256. [Instrucciones completas](../../Laboratorio73/LEEME.md).

Los primeros exámenes están en [retirada](../retirada/) e [intermedia](../intermedia/). Las instrucciones locales de esos examinadores se refieren a sus respectivas instantáneas del motor. Para reproducirlos sin cambiar de versión usa los modos `primera` y `segunda`. Todos estos problemas quedan disponibles como regresiones para el próximo desarrollo.
