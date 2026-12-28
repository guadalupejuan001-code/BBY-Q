# FRANKY IA 73 · Contexto y descubrimiento de reglas

Base [1801c9c](https://github.com/guadalupejuan001-code/BBY-Q/commit/1801c9c837598acea72888e3ac7d3ec06738bdf5) · Primer corte [362ec7e](https://github.com/guadalupejuan001-code/BBY-Q/commit/362ec7eee5705c5801d7ccff33a7763a2e9382bd) · Segundo corte [23f49cb](https://github.com/guadalupejuan001-code/BBY-Q/commit/23f49cb6861eaa6e5add90a63031a2e26056490f)

[Uso e instalación](README.md) · [Laboratorio](Laboratorio73/profundizacion/LEEME.md) · [Verificación](Pruebas73/profundizacion/verificacion.json)

## Resultado experimental

**El avance más sólido es el descubrimiento de reglas numéricas.** Con 14 ejemplos por regla, FRANKY completó 26 de 42 leyes inéditas frente a 6 de la base. En el nuevo módulo de texto completó 29 de 36. En conversación, el aumento de respuestas correctas vino acompañado de más respuestas sin evidencia suficiente. La transferencia a mundos inventados terminó en empate.

| Prueba independiente | Base | Motor entregado | Qué mide |
|---|---:|---:|---|
| [Contexto con respuesta objetiva](Pruebas73/examen3/contexto/comparacion.json) | 8/44 | 12/44 · 27,27 % | Responder en lenguaje libre |
| Contexto sin datos suficientes | 12/22 | 9/22 · 40,91 % | Reconocer incertidumbre |
| [Mundos inéditos](Pruebas73/examen3/transferencia/comparacion.json) | 39/66 | 39/66 · 59,09 % | 44 preguntas y 22 controles |
| [Reglas numéricas](Pruebas73/examen2/reglas/comparacion.json) | 163/1.008 | 686/1.008 · 68,06 % | Coincidencia exacta, sin sondeos |
| [Secuencias de texto](Pruebas73/examen3/secuencias/comparacion.json) | Sin esa interfaz | 696/864 · 80,56 % | Coincidencia de toda la salida |

Ningún panel permite afirmar que se superaron los objetivos generales del 90 % en conversación y transferencia o el 95 % en contradicciones. Las familias y las unidades de medida difieren. Por eso no se calcula una puntuación global. Las variantes de un mismo trío comparten estructura, igual que las 24 consultas de cada regla.

**Cómo se protegió la evaluación.** Equipos separados prepararon [la primera ronda](Pruebas73/examen2/) y [la segunda](Pruebas73/examen3/) después de sus respectivos commits de congelación. Cada examinador recibió la interfaz y el tipo de tarea, con instrucciones de no consultar el código, los informes ni las pruebas previas. Fijó casos, criterios y huellas antes de evaluar. Se usaron agentes de la misma plataforma con contextos separados. No hubo certificación de un laboratorio externo. Las pruebas se generaron tras el congelado y se mantuvieron separadas del ajuste. Puede haber estructuras compartidas con ejercicios anteriores.

Los paneles de lenguaje del primer corte se abrieron para desarrollar el segundo y dejaron de ser inéditos. El módulo numérico y sus parámetros no cambiaron tras su examen. Se verificó que el segundo corte genera exactamente los mismos archivos de respuestas y resultados numéricos. El primer arranque del evaluador numérico falló al crear un hilo antes de cargar ningún motor. Se conservó el [sello inicial](Pruebas73/examen2/reglas/SELLO_previo.sha256) y se selló de nuevo tras corregir el arranque.

## Conversación y contexto

El [examen de contexto](Pruebas73/examen3/contexto/README.md) incluye 22 tríos y 237 turnos de usuario por motor. En dos variantes del trío hay una respuesta concreta distinta. En la tercera se mide por separado si FRANKY admite que falta información y si pide una aclaración útil. El criterio de trío completo exige ambos comportamientos.

| Criterio | Base | Segundo corte |
|---|---:|---:|
| Datos concretos correctos | 8/44 | 12/44 |
| Ambas variantes correctas | 4/22 | 6/22 |
| Reconoce que falta información | 12/22 | 9/22 |
| Pide la aclaración pertinente | 4/22 | 4/22 |
| Reconoce la laguna y pide aclaración | 0/22 | 1/22 |
| Tríos completos | 0/22 | 0/22 |

Se ganaron ocho respuestas concretas y se perdieron cuatro. En un ejemplo nuevo, el documental estaba en francés y la comedia en inglés. Al cambiar la película elegida, cambió la respuesta. En otro, el usuario retiró el lunes como día del ensayo sin dar la fecha nueva. FRANKY respondió «lunes». Al preguntar de qué estaba hecho un jarrón, un cambio referido a un cuenco desplazó la propiedad correcta. En [las respuestas originales](Pruebas73/examen3/contexto/salidas-B.json) se puede revisar cada turno.

En [transferencia](Pruebas73/examen3/transferencia/README.md), las preguntas directas mejoraron de 18 a 20 sobre 22. La composición de varias relaciones siguió en 4 de 22. Dos aciertos directos nuevos se compensaron con dos controles perdidos. Ambos motores resolvieron 8 de 22 tríos completos. En los dos controles de conflicto, la puntuación automática fue 2/2 y 1/2 respectivamente. La revisión señala que una de las respuestas de la base solo pedía ubicación y recibió crédito indebidamente.

**Límites de los correctores.** Se archivaron las notas originales. En contexto, ambos motores dijeron «Por el contexto, Vera.» y el evaluador rechazó la forma. Hubo además solicitudes genéricas premiadas y aclaraciones útiles rechazadas. En transferencia, dos definiciones acertadas por ambos con un prefijo no previsto quedaron fuera. Los manuales de cada panel identifican los casos. Estas cautelas importan al interpretar una diferencia pequeña.

## Reglas y extrapolación

El [examinador de reglas](Pruebas73/examen2/reglas/README.md) preparó 42 leyes de una a cuatro entradas. Cada una recibió catorce observaciones y 24 pruebas diferentes. Doce estaban fuera del intervalo observado en al menos una variable. El modelo recibió únicamente números en los ejemplos, sin indicar la familia. En extrapolación subió de 84 a 344 sobre 504.

| Familia de 144 pruebas | Aciertos de la base | Aciertos actuales | Errores actuales | Leyes completas |
|---|---:|---:|---:|---:|
| Lineales y afines | 24 | 144 | 0 | 6/6 |
| Productos y polinomios | 72 | 120 | 0 | 5/6 |
| Distancias y orden estadístico | 48 | 144 | 0 | 6/6 |
| Cocientes y residuos | 19 | 139 | 5 | 5/6 |
| Cambios de régimen | 0 | 95 | 0 | 3/6 |
| Representación y divisibilidad | 0 | 44 | 4 | 1/6 |
| Relaciones y recuentos | 0 | 0 | 0 | 0/6 |

La base dio 163 aciertos, 5 errores y 840 abstenciones. El nuevo motor dio 686 aciertos, 9 errores y 313 abstenciones. Su precisión entre respuestas emitidas fue del 98,71 %, con una cobertura del 68,95 %. La coincidencia con un conjunto finito de datos no identifica una fórmula de modo único.

Con cuatro observaciones adicionales por ley bajó a 667 aciertos y 4 errores, con 337 abstenciones. Coincidieron las predicciones guiadas y las aleatorias en las 42 leyes. La selección de sondeos sí distinguió dos controles ambiguos que la muestra aleatoria dejó sin resolver. Ambos motores detectaron la contradicción de control.

## Patrones simbólicos

El [panel independiente](Pruebas73/examen3/secuencias/README.md) utilizó la interfaz nueva de secuencias. Se exigió el texto completo correcto. Con términos nuevos, longitud nueva y ambas variaciones simultáneas se obtuvieron 232/288 en cada grupo. Se observó un patrón de todo o nada por regla.

| Transformaciones | Leyes completas | Consultas correctas |
|---|---:|---:|
| Orden | 6/6 | 144/144 |
| Selección | 6/6 | 144/144 |
| Expansión | 5/6 | 120/144 |
| Pivote | 5/6 | 120/144 |
| Frase | 2/6 | 48/144 |
| Composición | 5/6 | 120/144 |

Las 168 consultas restantes fueron abstenciones. En los controles separados hubo abstención ante 12/12 contradicciones y 8/12 ambigüedades. En las otras cuatro consultas ambiguas eligió copiar la entrada con confianza 0,66. El panel no midió el sondeo de texto. En las dos pruebas de inducción ninguna predicción alcanzó 0,80. El recuento de errores por encima de ese umbral es cero por falta de predicciones en ese intervalo. No se demostró calibración de confianza en conversación.

## Desarrollo y entrenamiento

**Por qué se hizo una segunda ronda.** En el primer corte, la conversación libre pasó de 23 a 29 aciertos sobre 66 y los mundos inventados de 12 a 13 sobre 63. Se fallaron los seis conflictos de esos mundos. Se archivaron las respuestas y se abrieron las dos pruebas de lenguaje. Se trabajó sobre las causas observadas y después se pidieron exámenes nuevos a otros agentes.

| Material abierto | Base | Primer corte | Segundo corte, repaso |
|---|---:|---:|---:|
| [Diálogo libre](Pruebas73/examen2/libre/comparacion.json) | 23/66 | 29/66 | [60/66](Pruebas73/profundizacion/repaso/libre.json) |
| Tríos completos de diálogo | 2/22 | 4/22 | 18/22 |
| [Mundos inventados](Pruebas73/examen2/mundos/comparacion.json) | 12/63 | 13/63 | [53/63](Pruebas73/profundizacion/repaso/mundos.json) |
| Tríos completos en mundos | 0/21 | 0/21 | 15/21 |
| Conflictos de esos mundos | 0/6 | 0/6 | 6/6 |
| [Lenguaje libre ya publicado](Pruebas73/profundizacion/abiertas/chat.json) | 11/48 | 43/48 | 43/48 |
| [Diálogos ya publicados](Pruebas73/profundizacion/abiertas/dialogo.json) | 13/72 | 39/72 | 39/72 |
| [Fuentes y revisiones ya publicadas](Pruebas73/profundizacion/abiertas/revision.json) | 12/56 | 49/56 | 49/56 |
| [Síntesis ya publicada con cuatro observaciones extra](Pruebas73/profundizacion/abiertas/sintesis.json) | 336/960 | 960/960 | 960/960 |

La distancia entre los repasos y las pruebas nuevas es grande. Los paneles tienen distinta dificultad. La mejora en estructuras vistas no demuestra que FRANKY comprenda relatos arbitrarios. Los aprendizajes no proceden todos de la misma clase de entrenamiento.

* **Ajuste estadístico.** El [lector cotidiano](Pruebas73/profundizacion/cotidiano/ajuste.json) usó 12.800 consultas, entre ellas 2.588 negativas, y un conjunto de desarrollo de 3.586. El [selector de alternativas](Pruebas73/profundizacion/contrastes/desarrollo.json) usó 24.000 escenas. En sus 6.000 controles generados dio 3.446 aciertos con dato, 2.306 rechazos correctos, 207 omisiones y 41 errores. Las familias comparten generador.
* **Inducción.** Se amplió la búsqueda de programas con constantes, polinomios, condiciones, composiciones, cocientes y restos. Se ajustó un mecanismo de abstención con [7.560 tablas](Pruebas73/profundizacion/induccion/ajuste.json). La [comparación en 1.440 tareas](Pruebas73/profundizacion/induccion/validacion.json) atribuye la mejora con datos suficientes al buscador. Con pocos datos, la calibración evitó 75 errores y sacrificó 680 respuestas correctas.
* **Razonamiento simbólico.** Se introdujeron mecanismos de seguimiento de [fuentes](Laboratorio73/profundizacion/vigencia/README.md), [descarte de opciones](Laboratorio73/profundizacion/eleccion/README.md), [discrepancias](Laboratorio73/profundizacion/discordancia/LEEME.md), [composición de relaciones](Laboratorio73/profundizacion/enlaces/LEEME.md) y [orden](codigo37/app/ordenContexto73.mjs). Usan gramáticas, vocabulario funcional y expresiones regulares. El orden de arbitraje importa. Un lector puede imponerse a otro con evidencia más precisa.
* **Aprendizaje del usuario.** El perfil conserva los ejemplos explícitos. Se reconstruye una hipótesis al aplicar la tarea a otra entrada. El usuario puede solicitar un experimento, proporcionar el resultado y corregir ejemplos equivocados. El contexto reciente del lector es efímero. El límite es de 24 frases en 12 turnos declarativos. Los filtros de privacidad permanecen activos y también pueden ocultar premisas ficticias.

## Inventario y regresión

El [inventario de habilidades](Pruebas73/entrenamiento/habilidades.csv) contiene 1.065 identificadores públicos, 1.050 registros y 1.045 descriptores de ejecución. Se repitieron las comprobaciones sobre los dos cortes. Los nueve archivos de auditoría coincidieron byte a byte con la referencia histórica. Los resultados de paridad y composición no acreditan aprendizaje autónomo de cada identificador.

| Comprobación | Resultado |
|---|---:|
| [Identificadores ejecutables con paridad de referencia](Pruebas73/profundizacion/habilidades-resumen.json) | 1.065/1.065 |
| Dos controles completos por chat | 1.063/1.065 |
| [Dependencia en una cadena del planificador](Pruebas73/profundizacion/habilidades-planes-resumen.json) | 964/1.065 |
| Cambios de salida al reabrir atribuibles al uso previo de cada identificador | 0/1.065 |
| Casos válidos y exactos del planificador | 8.859/8.859 |

Los dos casos incompletos de chat son [VII-21 y VII-38](Pruebas73/profundizacion/habilidades-incidencias.json). La capacidad de aprender patrones pertenece al sistema de aprendizaje compartido. No hay evidencia de 1.065 aprendices distintos.

### Diez millones de comprobaciones por versión

La [base](Pruebas73/profundizacion/campana/base/resumen.json) y el [candidato](Pruebas73/profundizacion/campana/nueva/resumen.json) obtuvieron 9.680.697 aciertos sobre 10.000.000 de entradas, semilla 999538, con 22 duplicados descartados y cero excepciones por ejecución. Esta regresión estructurada se ejecutó en el primer desarrollo. El segundo motor pasó la comprobación de firma y de índices de los mismos bloques. Estos generadores no cubren la diversidad del lenguaje libre.

| Bloque | Aciertos | Casos |
|---|---:|---:|
| Semántica estructurada | 2.000.000 | 2.000.000 |
| Abstracción | 1.780.407 | 1.800.000 |
| Metacognición | 1.500.000 | 1.500.000 |
| Causalidad | 1.200.000 | 1.200.000 |
| Metaaprendizaje | 845.954 | 1.000.000 |
| Memoria | 800.000 | 800.000 |
| Composición | 600.000 | 600.000 |
| Investigación | 359.966 | 500.000 |
| Invención | 294.370 | 300.000 |
| Simulación | 300.000 | 300.000 |

Al investigar los 319.303 fallos con cuatro observaciones de los generadores, se [resolvieron 314.550](Pruebas73/profundizacion/campana/nueva/contraste.json). Sobre los 4.753 pendientes, otras ocho observaciones [resolvieron 4.740](Pruebas73/profundizacion/campana/nueva/contraste2.json). Quedaron seis errores y siete abstenciones. Estas correcciones son locales a cada tarea. No se suman a la nota inicial ni actualizan por sí solas un perfil permanente.

## Verificación y continuidad

Los seis paneles independientes se reprodujeron desde carpetas limpias, con [huellas de entradas y resultados](Pruebas73/profundizacion/reproduccion.txt). Las tres colecciones de parámetros ajustados se generaron de nuevo en una copia y coincidieron byte a byte. El [laboratorio](Laboratorio73/profundizacion/LEEME.md) incluye los comandos de entrenamiento y reproducción, los selectores para desactivar módulos y el procedimiento para nuevas campañas.

La [prueba de persistencia](Pruebas73/profundizacion/procesos.json) abre 14 procesos con perfiles de prueba. Conserva 87 campos heredados y el archivo intacto durante la actualización inicial. Comprueba recuperación en otra sesión, una regla refutada y posteriormente corregida, selección de una observación informativa, composición con el planificador y aislamiento de un perfil nuevo. Se usaron las opciones de instalación `--aqui` y `--termux` bajo Linux. Falta la prueba en Android físico. El instalador verifica 601 archivos y puede devolver el ZIP integrado con `--fuentes`. Se elevó de 600 a 640 el límite de archivos que acepta el verificador para alojar los módulos añadidos.

| [Pruebas técnicas](Pruebas73/profundizacion/verificacion.json) | Superadas | Incidencias |
|---|---:|---|
| Ediciones 72 y 73 | 326/326 | Ninguna |
| Complementarias | 71/71 | Ninguna |
| Históricas | 2.049/2.050 | Falta la colección de datos de una prueba de la edición 68 |

La prueba histórica requiere `Pruebas67/regreso.json` y colecciones de las ediciones 60, 64 y 67 que no forman parte de la entrega de origen. Se conserva el fallo. La prueba de Chromium pasó tras indicar la ruta del navegador instalado. Las pruebas técnicas verifican interfaces, aislamiento y regresiones.

**Próxima prioridad.** Tratar cada cambio como una revisión de un atributo y una entidad concretos. Si se retira un dato sin sustituto, marcarlo como desconocido hasta recibir un valor nuevo. Pedir explícitamente el dato que falta y conservar como evidencia los turnos de retirada y sustitución. Después, entrenar la composición de relaciones en historias con vocabularios ajenos al desarrollo y volver a medir con familias nuevas.
