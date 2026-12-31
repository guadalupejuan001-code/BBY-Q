# FRANKY Digital Body — diseño del producto y contrato de integración

## Idea central
Convertir a FRANKY en el operador visible del escritorio, no en cuatro chats distintos. La identidad y objetivo son común; cada clon mantiene su propio contrato, herramientas, contexto, temporizador y libreta. Las manos son actores lógicos: un guante dibujado en la interfaz refleja la manipulación que ya está ocurriendo, no un cursor ficticio que pretende haber realizado la acción.

## Capas
1. **FRANKY Genesis**: comprende qué quiere X, prepara plan verificable, divide la misión y reasigna pasos si falla una mano. Mantener cuatro contextos episódicos separados, misión y hechos compartidos por eventos, con merge de evidencia. No sustituir el cerebro existente de FRANKY 88.
2. **Núcleo MX**: representación del grafo, dependencias y efectos, reserva de recursos, bloqueo de descendientes, temporizadores monotónicos, aceptación solo de recibos verificados. En 0.1 es estado determinista nativo, no razonamiento IA. Las herramientas independientes no esperan un turno global.
3. **Adaptación Linux**: hoy ABI System V x86-64 con un adaptador C, hilos POSIX y archivos del directorio seleccionado; extender después con D-Bus, AT-SPI, API de aplicaciones y escritorio, HTTP y aislamiento de procesos. Límites y autenticación explícitos. Mantener el puente pequeño, migrarlo a MX cuando sus capacidades lo permitan.
4. **Cuerpo visual**: residente en el escritorio. Burbuja comandante, cuatro copias animadas, cuatro guantes, cuatro cronómetros, cuadernos y rueda de herramientas. Claude decide aspecto. Las capas de imagen/animación no ejecutan herramientas ni inventan recibos.

## Modelo de coordinación
- Entrada: objetivo, ámbito autorizado y criterios de aceptación. Plan DAG con nodos que declaran herramienta, lectura, escritura, objeto, versión, prerrequisitos, presupuesto, riesgo, criterios de verificación.
- Un coordinador es propietario del grafo y cada mano posee una tarea activa; las operaciones efectivas corren en cuatro hilos independientes. El coordinador no bloquea a los hilos mientras se ejecutan las herramientas.
- Dos lecturas del mismo objeto pueden coexistir. Escrituras conflictivas se excluyen. Una tarea consumidora de un resultado espera un recibo verificado de su productor.
- Error de herramienta no equivale a terminación correcta. Descendientes se bloquean y recursos se liberan.
- Si el usuario cambia un objeto mientras una mano lo procesa, invalidar la versión y replanificar, no sobrescribir a ciegas. Las herramientas de edición deben producir diff, vista previa y confirmación; posibilidad de deshacer mediante objetos versionados.
- Para producción: actor FRANKY por mano persistente y separado, identificador estable y supervisión de proceso; límite de tiempo y memoria, cancelación cooperativa con punto de no retorno, resultados idempotentes y bitácora resistente a reinicio. No todo eso está en el piloto.

## Inventario de herramientas por familias
| Familia | Implementado en el núcleo 0.1 | Desarrollo siguiente |
|---|---|---|
| Ojos / lupa | lectura regular, búsqueda binaria literal, comparación | captura autorizada, OCR, accesibilidad, identificar objetos, árbol semántico, versión |
| Guante / manipulador | copia nueva; reemplazo igual longitud en una copia | selección, mover, arrastrar, recortar, redimensionar, operar sobre objetos con API, edición por transacción |
| Teclado propio | nota local nueva | escribir en documentos vía API/AT-SPI, teclado visual y atajos aislados, entrada real al navegador |
| Editor | parche en bytes de tamaño igual + comparación de referencia | parche textual variable, AST, edición de código, JSON/XML, imagen y formato tipado, previsualizar y deshacer |
| Verificador | SHA-256, bytes comparados, verificación exacta de temporal y plan | pruebas de código, invariantes, comparación semántica, recibos con versiones, revisión por otro clon |
| Internet / investigador | ninguna red en este núcleo | navegador con sesiones aisladas y teclado lógico; navegación con fuentes/URLs, descargas en cuarentena, permisos y límites, sin credenciales implícitas |
| Terminal / ingeniero | ejecución nativa del motor | ejecutar comandos permitidos en subprocesos confinados, stdout/stderr, recursos, límites y autorización de instalaciones o acciones sensibles |
| Memoria | eventos reales por tarea | cuatro cuadernos persistentes estructurados, historial, recuperación, resumir hallazgos con citas y no confundir hipótesis con hechos |
| Cronómetro | tiempo monotónico nanosegundos de tarea, eventos de fases | tiempo acumulado, pausas, estimación, límites y latencia de herramienta (sin inventar porcentajes) |
| Coordinador | dependencias y 4 manos hasta 64 tareas | descomposición por conversación y nueva planificación dinámica |
| Visor de escritorio | no incluido | burbuja transparente siempre encima; X11 y adaptadores Wayland autorizados/soportados |

La manipulación universal requiere adaptadores por formato o aplicación; no prometer modificación arbitraria de un objeto sin comprender su formato. Adaptadores semánticos preferidos frente a clic físico. X11 y Wayland no ofrecen cuatro punteros de usuario portables: cuatro manos lógicas actúan sobre recursos independientes por API. Cuando una acción exige foco o cursor global, adquiere un recurso exclusivo y no roba el mouse sin autorización. Las burbujas pueden usar regiones no interactivas para evitar bloquear clics; los controles se activan solo donde corresponde. Wayland depende del compositor y de sus mecanismos autorizados. No está probado aquí.

## Contrato visual disponible ahora
El ejecutable emite un flujo NDJSON por stdout, cada línea completa, que la capa visual consume como proceso hijo:
- mission_started / mission_verified / mission_failed
- task_started: hand (1..4), task (0..63), tool, gesture, source, destination, at_ns.
- task_phase: hand, task, tool, gesture, phase, at_ns, begin_ns. Fases reales running, read, read_second, execute, verify, prepare_output, verify_output y publish donde correspondan.
- task_verified / task_failed: estado final, origen/destino, begin_ns/end_ns/elapsed_ns, metric, sha256 si procede, error.
- task_blocked: tarea no ejecutada por fallo de prerequisito.
Los timestamps son monotónicos, no fechas de calendario; mostrar segundos = diferencia nanosegundos / 1e9. Usar task_phase running para inicio efectivo, y elapsed_ns al finalizar. Nada de habilitar botones de edición visual simulados: solicitar una operación real y representar su resultado. “metric” depende de la herramienta (conteo, bytes o diferencias); no es porcentaje.

Cada clon puede mostrar una libreta derivada de esos eventos de fase y evidencia. Para producción, libreta individual deberá registrar contrato, acción, hipótesis, objeto, revisión, tiempo, resultado, fallo y próximo paso. El piloto no guarda automáticamente libretas persistentes independientes: se puede conservar el stream (tee) y reconstruirlas en la capa gráfica. No contiene ventanas ni avatar.

## Interacción futura con Genesis
Reutilizar el motor de FRANKY 88, los cuatro contextos y el sistema de contratos que ya se probaron en Cuerpo Digital 0.1, sustituyendo gradualmente el motor de herramientas Python por este servicio MX. La unión todavía no está realizada. Diseñar protocolo local de socket Unix con permisos del usuario, versiones, request IDs, mensajes de cancelar/pasar/continuar, confirmaciones, hand snapshots, y diario; NDJSON de esta versión es su primera referencia, no API final de producción.

## Arquitecturas y criterios de aceptación
Primera plataforma: x86-64 Linux System V, baseline sin AVX requerido; Intel y AMD de 64 bits. i386 de 32 bits no es objetivo. RDL se probará en su X11/Wayland real, no solo servidor. ARM64 se puede añadir más adelante con el mismo código MX tras verificar el puente y herramientas.
- 64-bit ELF y código generado desde MX, sin intérprete al ejecutar el núcleo.
- Pruebas de referencia y fuzzing por familia; entradas vacías, límites de 64 bits, conflictos y fallos reales.
- Demostrar cuatro acciones con intervalos superpuestos; medir CPU/latencia/throughput sin animación ni pausas artificiales.
- Verificar cada herramienta de escritorio en aplicaciones reales; distinguir acciones visibles de acciones por API; no atribuir a manos una acción que no realizaron.
- Validar integración con la ISO RDL, que no se realizó en esta entrega.
