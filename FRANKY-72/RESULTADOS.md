# FRANKY 71 · campañas del 25 de diciembre de 2026

Se modificó el código de la IA 70. No se ajustaron pesos. Entorno Linux con Node 24.24.0 y perfiles temporales. El instalador incluye fuentes extraíbles con bash FRANKY-71.sh --fuentes. Usar las instrucciones de Laboratorio71/LEEME.md. Para límites copiar también Laboratorio71/limites.mjs del paquete de resultados a esa carpeta. Ejecutar desde la raíz del código extraído. Los diálogos utilizan --chat y /nuevo. Las pruebas masivas llaman a módulos directamente. Las respuestas se puntuaron con patrones por caso y se revisaron las salidas. El autor del motor diseñó los ensayos. No son una evaluación externa.

## Recorrido
Los 18 diálogos antiguos se usaron para desarrollar. En el primer corte se lograron 17/27 frente a 5/27 de la 70 en ciegas.json de corte1, y 40 000/50 000 en reserva.json. Tras abrirlos sirvieron para corregir cambios de escena y extender las mediciones. El repaso de reserva alcanzó 50 000/50 000. Una misma familia genera muchos ejemplos relacionados. No sumar repeticiones como capacidades ni como historias independientes.

## Segundo corte
El manifiesto sello71.sha256 se tomó antes de la segunda reserva. nueva70.json y nueva71.json contienen las preguntas, criterios y respuestas íntegras. En los 5 primeros tríos, 7/15 frente a 15/15. En los 5 más abiertos, 4/15 para ambas. Los cuatro fueron abstenciones. Total 11/30 frente a 19/30. Tríos con las dos premisas alternativas y su control resueltos, 1 frente a 5. El término bus se desvió a hardware en una consulta de transporte.
final.json contiene 120 000 verificaciones con semilla 398411 en patrones conocidos, todas pasaron. Son diez verificaciones por iteración de 12 000, con combinaciones repetidas. No constituyen diálogos inéditos libres.
limites.json contiene otras 60 000 verificaciones. 40 000/40 000 en composiciones de cuatro patrones, 1 380/10 000 al desplazar una anomalía entre 29 posiciones y 0/10 000 al medir en 100 tras un cambio no observado. Se cuenta acierto si rechaza el modelo o predice correctamente el punto de control. Los fallos evidencian que el contraste finito no garantiza generalización. Las funciones simuladas no equivalen a investigación abierta.

## Instalación y pruebas
Durante la edición pasaron 1 525/1 526 pruebas. Una importación coincidió con la escritura del módulo. En el código congelado se repitió su archivo completo con 12/12 correctas. No se repitió toda la suite sobre el segundo corte. Ver reg.log y rep.log. integracion.log prueba práctica, persistencia simulada, pausa y reversión ante error. instala.log registra instalación y reapertura en procesos reales. No se probó Android físico, investigación web continua ni la integración exhaustiva de todas las habilidades.
