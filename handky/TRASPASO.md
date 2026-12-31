# Traspaso técnico para Claude · Handky 0.3.0

**Objetivo de X.** El icono de FRANKY en el sistema operativo da acceso al panel de siempre y a Handky, su espacio de trabajo. El acceso no requiere texto, navegador ni un segundo icono. Mantener el proyecto separado del escritorio de Android, la GPU y el QSSD.

**Punto de partida.** Rama `franky-handky-rdl-0.3.0` de `guadalupejuan001-code/BBY-Q`, hija de `franky-digital-body-mx-0.1` en `aac188479e6697eb35c614df6dc5a3ba226a8139`. El directorio que se mantiene ahora es `handky/`. El otro directorio conserva el prototipo. El código de 0.2.1 que interpretaba comandos de chat se retiró.

[Arranque y requisitos](README.md) · [Instalar o retirar](docs/INSTALAR.md) · [API y eventos](docs/INTERFAZ.md) · [Pruebas del núcleo](evidence/TEST-RESULTS.txt) · [Pruebas de escritorio](evidence/ESCRITORIO.txt)

## Cómo retomar el proyecto

```bash
git clone --single-branch --branch franky-handky-rdl-0.3.0 https://github.com/guadalupejuan001-code/BBY-Q.git
cd BBY-Q/handky
/usr/bin/python3 -B tests/surface.py
/usr/bin/python3 -B desktop/main.py --handky
```

Los dos últimos comandos permiten trabajar en el diseño con Python 3 y PyQt5 sin iniciar una misión. Para probar el motor, usar una copia que proporcione X fuera de Git. El ZIP completo contiene los ejecutables y los fuentes. El árbol público contiene el importador y la lista de SHA-256. No subir perfiles, el ZIP privado, `bridge/motor88/` ni la carpeta de estado. El importador admite también la carpeta `motor88` de una instalación válida.

```bash
python3 importar_motor.py /ruta/FRANKY-Handky-0.3.0-Linux-x86_64.zip
python3 importar_motor.py --check
bash build.sh --test
bash diagnostico.sh
bash tests/gui.sh
node demo.cjs
```

Requisitos de compilación y bibliotecas en [README](README.md). En la ISO hay que comprobarlos desde la sesión gráfica del usuario, especialmente Node 24 en el PATH, QtSvg y las versiones de glibc y libstdc++. Para comprobar los binarios locales usar `file bin/franky-mx bin/mxc`, `ldd bin/franky-mx` y `ldd bin/mxc`. Compilar en el sistema de destino si la ABI cambia.

## Estado de la integración en RDL

El instalador `desktop/install.py --rdl` crea **una ficha por usuario**. La ruta por defecto abre el selector de FRANKY. El botón del panel invoca el programa de RDL si existe. Handky abre la ventana flotante. Las acciones opcionales de la ficha admiten `--handky` y `--bubble`. Se conservan los originales para desinstalar. El instalador se validó con las rutas y plantillas de `rdl12-desktop/overlay/usr/local/lib/reverse/puerto-config.py` de Puerto Corsario 14.

| Superficie de RDL | Integración comprobada en un hogar temporal |
|---|---|
| Barra tint2 | Reasigna la ficha `/usr/share/applications/reverse-franky.desktop` del usuario en `.config/tint2/tint2rc`. |
| Inicio jgmenu | Detecta la fila de FRANKY en `.config/jgmenu/prepend.csv`. Respeta las filas personalizadas. |
| Escritorio PCManFM | Reconoce `rdl-franky.desktop` con la marca `X-RDL-Puerto=2` en el escritorio configurado. |
| Panel previo | Se preserva el ejecutable `/usr/local/bin/reverse-panel franky`. El lanzador actúa como selector previo. Falta incorporar un botón dentro del código original de ese panel si se quiere eliminar ese paso. |

El alcance es un instalador gráfico por usuario. La ISO, su arranque y los ejecutables del sistema permanecen intactos. La distribución de la ISO debe instalar los componentes de Python, Qt y Node y ejecutar la configuración por usuario después de crear los accesos de Puerto. Para el primer ensayo usar una cuenta de prueba que haya iniciado el escritorio al menos una vez. Evitar sobrescribir la personalización de X.

## Mapa de componentes

| Fichero | Responsabilidad y límites |
|---|---|
| `desktop/main.py` | Selector, carpeta, cola de 64 tareas, dependencias, pestañas, permiso de ejecución, restauración, actividad y recibos. |
| `desktop/visual.py` y `desktop/franky.svg` | Icono de RDL, colores, guantes, animación, tiempos y geometría. La burbuja se arrastra. Los indicadores flotantes usan `WindowTransparentForInput`. |
| `desktop/tools_ui.py` | 32 combinaciones de herramienta y acción. `ToolForm.task(hand)` valida entradas y construye una tarea sin otorgar permisos. |
| `desktop/host.cjs` | Puente local por stdin y stdout con QProcess. Mantiene independientes la ejecución, las consultas y la cancelación. |
| `bridge/handky.cjs`, `controller.cjs` | Ciclo de apertura, proyecto activo, eventos por mano, tiempo y resultados. Una misión activa a la vez por controlador. |
| `bridge/franky.cjs` y `hand_brain.cjs` | Arranque de hasta cuatro procesos de FRANKY 88. Comprueban su encargo y reciben un resumen del resultado. Cada mano tiene su propio perfil. |
| `src/core.mx` | Grafo de dependencias, asignación, operaciones de bytes y percentiles. Compilador MX Sistemas 0.3 en `toolchain/`. LLVM genera el objeto para x86-64. |
| `src/main.cpp`, `operations.cpp`, `memory.cpp`, `io.cpp` | Coordinación de hilos, permisos, comprobación de recursos, publicación de archivos, diario SQLite, versiones, notas y portapapeles. |
| `src/devtools.cpp`, `process.cpp` y `media.cpp` | Compilación, pruebas, diagnósticos, procesos acotados y FFmpeg. Revisar [desarrollo](docs/devtools.md), [memoria](docs/memory.md) y [multimedia](docs/media.md). |

### Contrato estable para sustituir la vista

La interfaz inicia `node desktop/host.cjs` por tuberías privadas. No abrir puertos. Enviar una línea JSON UTF-8 por petición con `id` único. Resolver por identificador, pues las respuestas pueden llegar en distinto orden. Ejemplo con carpeta ya existente, esperando el resultado de apertura antes del envío.

```json
{"id":1,"op":"open","project":"/home/x/Proyectos"}
{"id":2,"op":"submit","tasks":[{"tool":"meter","hand":1,"action":"system"},{"tool":"notebook","hand":2,"action":"append","kind":"progress","text":"Prueba de escritorio"}],"allowExec":false}
{"id":3,"op":"read","request":{"tool":"notebook","hand":2,"action":"list","limit":10}}
```

- `ok` confirma que el puente obtuvo un resultado. Una misión necesita además `result.code === 0`. Verificar `result.reviewed` frente a `result.clones`. Una revisión cognitiva fallida y una operación de archivo fallida son estados independientes.
- `type=state` describe las manos. `type=event` entrega el evento nativo, la sesión y el orden. Cada mano va de 1 a 4, las dependencias `after` empiezan en 0. No intercambiar estos índices. El cronómetro del lote incluye la carga del motor y las revisiones. `elapsed_ns` mide la operación individual.
- Para `approveRestore` mostrar el nombre de archivo, proyecto, acción y huella. Contestar con `op=approveRestore`, el mismo `token` y `approved` booleano. Denegar por defecto. Nunca deducir la aprobación de un texto o de un fichero. El permiso `allowExec` también corresponde a la interfaz.
- `cancel` solicita detenerse. `close` libera un proyecto inactivo. `quit` cancela y espera el cierre. Los cambios ya publicados se conservan. Una tarea bloqueada no ejecutó su herramienta. El historial de Recibos está acotado, la salida de pantalla no es un archivo de auditoría.

## Pendientes y criterios de aceptación

| Prioridad | Hueco actual | Prueba para darlo por resuelto |
|---|---|---|
| P0 | Falta arrancar la ISO real y comprobar la versión de RDL que usará X. Los ensayos gráficos usan Qt offscreen. Allí no se pueden validar foco, clics a través de las manos, máscaras ni orden de ventanas. | En RDL x86-64 con Openbox, abrir desde barra, menú y escritorio. Probar a 1280×720 y 1024×600, arrastrar, reducir, hacer clic en ventanas por debajo y volver al panel original. Reiniciar sesión y desinstalar conservando accesos y notas. |
| P0 | El programa está empaquetado por separado de la imagen de instalación. Pueden faltar PyQt5, QtSvg, Node, GCC, sanitizadores o códecs. | Integrar en la receta de la ISO, confirmar ABI y ejecutar `diagnostico.sh` y la misión de nueve tareas sin red. Comprobar equipo limpio y actualización de una cuenta existente. |
| P0 | Compilar y ejecutar C/C++ usa los permisos del usuario. La confirmación, las rutas acotadas y los límites de recursos no aíslan código malicioso. La credencial local es accesible a procesos con los mismos permisos. | Mantener desactivada la ejecución sin permiso. Diseñar aislamiento explícito antes de aceptar proyectos de terceros. Comprobar que cancelar no deja procesos de prueba vivos. |
| P1 | Cada clon recuerda su tarea. La coordinación parte de un plan explícito. No se generaron planes libres ni se automatizó el ratón o el teclado de otras aplicaciones. Tampoco se integró navegación web. | Probar planes revisables con dependencias y permisos por operación antes de permitir automatización. Nunca presentar gestos visuales como acciones reales. |
| P1 | La cola es temporal. La vista admite una dependencia anterior por tarea aunque la API admite varias. Un lote con fallo parcial puede dejar archivos ya escritos. | Mostrar qué cambios se publicaron, guardar borradores por proyecto y reintentar sólo las tareas fallidas. Incluir pruebas con corte de proceso y reinicio. |
| P1 | Se usan nombres en la raíz del proyecto de hasta 160 bytes y archivos de 32 MiB. El estado depende de ruta, dispositivo e inodo. Se guarda sin cifrado adicional. | Probar migración del proyecto y una política de retención antes de admitir árboles, enlaces o archivos grandes. |
| P2 | Faltan control de instancia única para el selector, validación multimonitor y Wayland, revisión visual final y accesibilidad con lector de pantalla. El depurador actual usa ASan/UBSan y diagnósticos de compilador. | Probar aperturas repetidas y navegación por teclado. Documentar las limitaciones del compositor. Añadir un depurador interactivo sólo si se requiere. |

## Pruebas y evidencias

- `tests/surface.py` recorre los formularios y la burbuja sin el motor. `tests/tools_ui.py` compara el catálogo y ejecuta una misión nativa con las 13 herramientas.
- `tests/desktop_ui.py` recorre las pulsaciones desde FRANKY. Verifica cuatro PID y revisiones, lectura separada de cuadernos, restauración con huella, rechazo del permiso para compilar y cancelación. `tests/host.cjs` comprueba el diálogo de restauración, las respuestas repetidas y la desconexión.
- `tests/install_desktop.py` usa hogares temporales, comprueba retirada, conflictos y ficha XDG. `tests/importar_motor.py` prueba manifiesto, errores y archivos alterados.
- `tests/test_native.py` y `tests/run.sh` prueban el núcleo y las herramientas. El solapamiento se mide con intervalos reales. Que haya cuatro PID por sí solo no acredita simultaneidad de las operaciones.
- [Demo de siete herramientas](evidence/demo.txt) · [Ventana de trabajo](evidence/Handky.png) · [Burbuja durante la prueba](evidence/Burbuja.png) · [Actividad](evidence/Resultado.png). Capturas con el backend offscreen, en una carpeta de ensayo.
