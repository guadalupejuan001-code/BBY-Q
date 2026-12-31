# Inventario funcional y prioridades para Claude

## Estado exacto del 0.1
El núcleo ya ejecuta seis comandos reales: scan, compare, hash, copy, replace (misma longitud, en una copia nueva) y note (nota textual nueva). Además realiza planificación determinista de hasta 64 tareas, asigna hasta cuatro hilos, bloquea conflictos de recursos y dependencias incumplidas, y emite las fases y los cronómetros monotónicos reales. El ejecutable x86-64 usa funciones de MX Sistemas 0.3 compiladas a ELF; C aporta los servicios POSIX y verificación de referencia. El lenguaje aún depende de LLVM para esta ruta de emisión. No es un motor cognitivo de cuatro clones; aún no está integrado con Genesis/FRANKY 88. No confundir eventos de guante con manipulación real de interfaz.

## Herramientas que necesita el producto completo

| Prioridad | Herramienta | Estado 0.1 | Función y prueba de aceptación |
|---|---|---|---|
| P0 | Identidad y coordinador de manos | Parcial | FRANKY Genesis asigna contratos y contexto a 4 clones reales, conserva un objetivo común, verifica y replanifica. Prueba: cada mano explica su objetivo, estado y evidencia sin colisionar. |
| P0 | Cuadernos individuales y memoria común | Parcial (NDJSON, note) | Registrar objetivo, observaciones, hipótesis, acción, objeto, resultado, errores y siguiente paso. Recuperar tras reinicio; no confundir hipótesis con hechos. |
| P0 | Reloj y control de tareas | Parcial (cronómetro) | Arranque/pausa/cancelación cooperativa, presupuesto, explicación de bloqueo, reintento y verificación. No simular porcentaje. |
| P0 | Ojos y lupa | Parcial (búsqueda de bytes) | Captura autorizada, OCR, detección de objetos/árbol accesible, selección precisa, zoom. Probar contra varias aplicaciones y campos. |
| P0 | Guante y puntero | Parcial (copy) | Selección, arrastre, clic, mover/copiar/pegar, menú contextual; usar API semántica primero, foco exclusivo cuando un programa lo requiera, preservar cursor real. Verificar objeto antes y después. |
| P0 | Teclado digital | Parcial (note) | Escribir, atajos, editar, navegar, introducir texto usando API accesible; cada mano con sesión lógica. Probar en editor y navegador sin interferir con usuario. |
| P0 | Explorador/gestor de archivos | Parcial | Directorios, archivos, metadatos, lectura, búsqueda, renombrar, mover, archivar/desarchivar, vistas previas. Permisos por ámbito, evitar sustituciones silenciosas, no seguir enlaces sin control, confirmar acciones destructivas. |
| P0 | Editor/portapapeles/transacciones | Parcial (replace, copy) | Cortar, copiar/pegar, selección semántica, cambios de longitud, diff, versiones, undo/redo. Portapapeles lógico para cada clon. |
| P0 | Navegador e investigador | Pendiente | Buscar, abrir, leer, rellenar con autorización, extraer, comprobar fuentes y descargar. Sesiones aisladas; conservar URL y evidencia; nunca compartir credenciales sin permiso. |
| P0 | Verificador y supervisión | Parcial (SHA-256/diff) | Verificar efectos reales, pruebas independientes, detección de fallos, conflictos y regresiones; solicitar correcciones. Aceptar únicamente evidencias contrastadas. |
| P1 | Terminal, procesos y compilación | Pendiente | Ejecutar herramientas autorizadas, compilar MX/C/C++, correr tests, recoger stdout/err y código de retorno, controlar límites y detener. No ejecutar comandos destructivos o privilegiados sin autorización. |
| P1 | Depurador y analizador de código | Pendiente | AST, referencias, símbolos, búsqueda de errores, breakpoints, trazas, perfiles de CPU/RAM/I/O, integración con herramientas disponibles. No reescribir los repositorios del usuario sin consentimiento. |
| P1 | Medidor y calculadora | Pendiente | Fórmulas, unidades, datos, benchmarks, lectura de recursos; reportar condiciones, repetibilidad y error. |
| P1 | Lector multiformato | Pendiente | PDF, imágenes, audio, video, texto, JSON/CSV/XML; usar adaptadores existentes y permisos, identificar formato real antes de modificarlo. |
| P1 | Manipulador visual y multimedia | Pendiente | Seleccionar región, recortar, escalar, rotar, convertir, editar capas/objetos cuando el formato lo permita; conservar original y medir fidelidad. |
| P1 | Base de datos y documentos | Pendiente | Consultas seguras, tablas, formularios, edición estructurada, transacciones y exportación. Lectura por defecto, confirmación antes de cambios irreversibles. |
| P2 | Ingeniería de Mundo X | Pendiente | Integrar herramientas del usuario para análisis de binarios, logs de VM, compilador MX, QSSD y Laplace mediante interfaces definidas; no modificar GPU ni ISO sin instrucción expresa. |
| P2 | Herramienta de extensiones | Pendiente | Registro de herramientas con esquema de entrada/salida, capacidades, efectos, recursos, permisos, límites y test de aceptación. Activar una o varias por mano según misión. |

## Cuerpo visual: responsabilidad de Claude
- No sustituir por una ventana de chat ni dashboard. Burbuja persistente, transparente y por encima del escritorio; cuatro FRANKY clonados y visibles cuando trabajan.
- Guantes, relojes, cuadernos desplegables, teclado independiente, rueda de herramientas; animación por eventos reales de herramienta.
- Permitir plegar, mover, mostrar/ocultar y detener; no quitar al humano su ratón/teclado.
- El destino es Linux x86-64 (RDL incluido); verificar X11 y los mecanismos autorizados del compositor Wayland real, no prometer 4 punteros físicos.
- Leer ARQUITECTURA-PARA-CLAUDE.md para el protocolo NDJSON y el alcance exacto del prototipo.

## Trabajo recomendado
1. Reproducir `bash build.sh --test`; no romper las pruebas que ya pasan.
2. Crear interfaz local durable con inventario de herramientas versionado y recepción de planes, snapshots, eventos y cancelación; conservar MX como núcleo.
3. Mantener cuatro contextos de Genesis diferenciados, persistir libretas y contratos; integrar con el FRANKY 88 auténtico en otra fase. Este repositorio de entrega no añade la APK ni duplica el motor 88.
4. Implementar pilotos reales de teclado/navegador/AT-SPI y ventanas, verificar acción y efecto; animar solo lo demostrado.
5. Añadir familias del inventario una por una, con pruebas de integración y negativas. Mantener cambios en una rama separada, sin tocar main ni la ISO RDL.
