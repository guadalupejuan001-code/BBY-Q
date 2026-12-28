# Comprensión del diálogo en FRANKY 73

Desde la raíz de la edición entrenada, con Node 24.22.3 en las comprobaciones de referencia, se puede repetir todo el trabajo localmente. Los comandos no requieren paquetes adicionales ni una conexión a internet.

```sh
node Laboratorio73/entrenamiento/dialogo/entrenar.mjs
node --test Laboratorio73/entrenamiento/dialogo/dialogo.test.mjs
node Laboratorio73/entrenamiento/dialogo/evaluar.mjs
node Laboratorio73/entrenamiento/dialogo/regresion.mjs
node --test --test-concurrency=3 Laboratorio72/*.test.mjs Laboratorio73/*.test.mjs
```

El primer comando genera de nuevo [el modelo](../../../codigo37/app/datos/dialogoEntrenado73.json) y [la curva de aprendizaje](../../../Pruebas73/entrenamiento/dialogo/ajuste.json). Los dos evaluadores regeneran sus informes bajo `Pruebas73/entrenamiento/dialogo/`. El último evaluador ejecuta procesos de chat con perfiles temporales. Conserva intactos los paneles retirados.

## Uso

En el chat normal se puede escribir una línea por turno.

```text
Según la bibliotecaria, el atlas pertenece a Nadir.
El catálogo indica que Elisa posee el atlas.
¿De quién es el atlas?
/evidencia72
¿Según el catálogo, quién posee el atlas?
El catálogo rectifica: el dueño del atlas es Nadir.
¿De quién es el atlas?
/nuevo
```

La primera pregunta debe mostrar el desacuerdo. La siguiente se limita al catálogo. Al final las dos fuentes coinciden. La respuesta mantiene la atribución y la evidencia incluye el historial. Se puede comparar el mismo chat con `FRANKY_SIN_DIALOGO=1 node codigo37/app/reverse.mjs --chat`. El interruptor desactiva esta vía completa, incluidos el etiquetador y el contraste de sus lecturas. No desactiva los lectores anteriores.

## Qué se entrenó

[El corpus](corpus.mjs) anota constituyentes de declaraciones y preguntas por separado. Las anotaciones identifican enlaces gramaticales, entidad, valor, relación literal, pertenencia, lugar, color, material y nombre. Se generan realizaciones sintéticas combinando léxicos y construcciones. Se eliminan frases repetidas dentro de cada partición y se comprueba que no se repitan frases entre ajuste y desarrollo.

[El entrenamiento](entrenar.mjs) optimiza la entropía cruzada de un clasificador logístico de nueve clases con AdaGrad, tasa 0,14 y semilla 731993. Parte de pesos cero. Se mezclan los ejemplos en cada una de las 12 épocas y se conserva la época 7 por su mínima pérdida en desarrollo. Se publican 6.575 vectores de pesos redondeados a cinco decimales. El archivo de 649.709 bytes se carga bajo demanda. El modelo solo recibe categorías léxicas, contexto, posiciones, palabras funcionales y rasgos morfológicos. Las identidades de las personas y los objetos libres no son características. No se guardan respuestas, conversaciones del usuario ni ejemplos de los exámenes en los pesos.

El ajuste usó 12.882 frases con 83.926 palabras. Las 2.033 frases de desarrollo tienen 12.933 palabras, comparten las construcciones del generador y usan otros nombres, objetos y parte de los predicados. Tras redondear, las etiquetas de 1.966 frases de desarrollo coincidieron en todos los tokens. Este dato mide segmentación en el generador. La prueba de diálogo utiliza otra unidad.

## Decisiones durante el chat

- El lector recupera hasta 24 frases de 12 turnos de declaraciones. Una pregunta no se incorpora como premisa. El grafo y los lectores de escenas, condicionales, magnitudes y movimientos siguen disponibles.
- El etiquetador propone tramos. El lector exige una puntuación mínima de 0,62 en cada palabra, argumentos contiguos, un enlace único y correspondencia de la relación y la entidad normalizadas. Las relaciones literales conservan su dirección y su preposición. El umbral es conservador y la puntuación no está calibrada como probabilidad de respuesta correcta.
- La atribución, la negación y las correcciones se procesan de manera determinista sobre esas lecturas. Una rectificación de una fuente se aplica a su propio ámbito. La corrección directa puede sustituir versiones anteriores del mismo dato. Una consulta inversa revisa primero las correcciones de cada entidad. Una fuente repetida no gana una votación.
- Al faltar evidencia, se pide el dato si el lector identifica qué falta. Si la lectura falla, el resto del motor decide. Los controles de privacidad y borrado de Génesis se mantienen. La marca `dialogo` en `/evidencia72` identifica la vía entrenada y `minimoConsulta` permite revisar su puntuación.

## Resultados y límites

[La validación](../../../Pruebas73/entrenamiento/dialogo/validacion.json) usa 52 conversaciones escritas aparte y ejecutadas con `crearGenesis72` en sesiones nuevas. Ninguna de ellas alimenta el optimizador. Se compara el mismo código con y sin la nueva vía. Para acertar se exige evidencia y un valor exacto tras normalización, con atribución explícita cuando corresponde. El conflicto debe identificar las alternativas sin elegir ninguna. La ausencia requiere una pregunta y ningún valor. Se puntúa el último turno.

| Área | Casos | Desactivada | Activada |
| --- | ---: | ---: | ---: |
| Pertenencia | 8 | 4 | 8 |
| Relación nominal | 6 | 4 | 6 |
| Acción | 7 | 7 | 7 |
| Atribución | 8 | 1 | 8 |
| Conflicto | 7 | 2 | 7 |
| Revisión | 8 | 3 | 7 |
| Ausencia | 8 | 3 | 7 |
| **Total** | **52** | **24** | **50** |

La nueva vía intervino en 43 respuestas. Hubo 26 mejoras y ningún retroceso. El panel es interno y varias preguntas comparten premisas. Tras la primera medición se corrigió la alineación de las preposiciones en rectificaciones elípticas y se repitió el panel con el mismo resultado. El lector aún falla al segmentar una pregunta sobre una rueda de repuesto y recupera la propietaria anterior. En una declaración hipotética no consigue formular la pregunta de aclaración. Los controles de esta tabla ya son públicos y deben tratarse como regresión en trabajos futuros.

En [los tres paneles históricos de conversación](../../../Pruebas73/entrenamiento/dialogo/regresion.json), usados únicamente como regresión del chat completo, se observaron 8/72 aciertos en chat, 25/60 en contexto y 12/56 en revisión con ambas configuraciones. La mejora en el panel específico no se extendió a esos exámenes.

La lectura trabaja con una relación simple por cláusula. Los tiempos, sujetos tácitos, cambios de fuente dentro de citas, nombres comunes ambiguos y paráfrasis lejanas pueden quedar fuera. Una relación nominal con varios valores legítimos puede parecer exclusiva y generar un aviso innecesario. El modelo no comprueba la verdad externa de una fuente ni aprende en segundo plano de la conversación.
