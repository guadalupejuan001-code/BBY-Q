# FRANKY · Handky 0.3.0

**Abre FRANKY en el escritorio y elige Trabajo → Handky.** Handky es la herramienta gráfica de FRANKY para Linux x86-64. El lanzador conserva el acceso al panel original de RDL cuando está instalado. La ventana se reduce a una burbuja arrastrable y muestra hasta cuatro manos animadas. Funciona sin escribir en el chat.

[Traspaso para Claude](TRASPASO.md) · [Instalación y retirada](docs/INSTALAR.md) · [Contrato de la interfaz](docs/INTERFAZ.md)

![Taller de Handky en una prueba de Qt](evidence/Handky.png)

## Si recibiste el ZIP completo de X

Extrae el ZIP en Linux x86-64. Desde esa carpeta, como usuario normal de RDL, ejecuta lo siguiente.

```bash
bash verificar.sh
bash diagnostico.sh
/usr/bin/python3 -B desktop/install.py --rdl
```

Con otro escritorio Linux omite `--rdl`. Para probar antes de instalar usa `/usr/bin/python3 -B desktop/main.py`. Si el extractor perdió permisos, restáuralos con `chmod +x bin/franky-mx bin/mxc link.sh`. En RDL recarga la sesión si la barra sigue mostrando el lanzador anterior. Antes de instalar revisa la sección de requisitos.

## Si vienes de GitHub

En la rama `franky-handky-rdl-0.3.0` trabaja dentro de `handky/`. El subdirectorio histórico `franky-digital-body-mx/` corresponde a 0.1. Puedes abrir y probar la interfaz sin el motor privado con los siguientes comandos.

```bash
cd handky
/usr/bin/python3 -B tests/surface.py
/usr/bin/python3 -B desktop/main.py
```

Para ejecutar las tareas solicita a X el ZIP privado de Handky o la carpeta original `motor88`. El importador copia sólo los 1.400 archivos del manifiesto y verifica sus huellas. Acepta también Handky 0.2.1, FRANKY MX 0.2 o Cuerpo Digital 0.1 RDL. Para construir y probar la versión del repositorio usa lo siguiente.

```bash
python3 importar_motor.py /ruta/FRANKY-Handky-0.3.0-Linux-x86_64.zip
bash build.sh --test
bash diagnostico.sh
bash tests/gui.sh
/usr/bin/python3 -B desktop/install.py --rdl
```

## Primera misión

1. En FRANKY pulsa **Handky** y después **Abrir proyecto**. Escoge una carpeta de trabajo. Aún no se han lanzado las cuatro mentes.
2. Pulsa **Probar 4 manos** para consultar los recursos del equipo con cuatro procesos de FRANKY 88. **Actividad** muestra qué pasó y **Recibos** ofrece el detalle técnico.
3. Elige F1, F2, F3 o F4 y prepara una operación. Pulsa **Ejecutar** o **Añadir a la cola**. Puedes seleccionar una tarea de la cola y hacerla depender de otra anterior antes de ejecutar el lote.
4. Pulsa **−** o Esc para dejar a FRANKY como burbuja. Mientras trabaja, aparecen los indicadores de las manos asignadas. Pulsa la burbuja para volver. El cronómetro superior mide el lote completo, incluida la preparación. Cada tarjeta mide la última operación nativa de su mano.
5. En **Cuadernos** selecciona la mano y pulsa **Leer cuaderno**. El proyecto y la mano determinan qué registros se muestran. Cambiar de proyecto limpia los formularios y la vista de resultados.

![Actividad de cuatro manos al terminar una misión local](evidence/Resultado.png)

También puedes ejecutar `node demo.cjs` para una prueba reproducible con las siete herramientas nuevas. Crea un proyecto temporal, compila ejemplos locales de confianza y comprueba nueve tareas. La prueba usa un plan predefinido.

## Qué está incluido

| Herramienta | Acciones disponibles |
|---|---|
| Cuadernos individuales | Guardar y buscar conocimientos, progresos, hipótesis, decisiones y registros de actividad por mano y proyecto. |
| Terminal | Comprobar módulos MX y probar funciones con MXIR. Compilar un archivo C17 o C++17 a ELF x86-64 y ejecutar pruebas con salida esperada. |
| Depurador | Detectar errores de compilación y fallos de ejecución de C/C++ con ASan y UBSan. Entregar línea, columna y traza cuando estén disponibles. |
| Medidor | Consultar memoria, procesadores lógicos y E/S del proceso. Comparar latencias de lectura o hash con media, p50, p95 y p99. |
| Multimedia | Inspeccionar y editar PNG, JPEG, WebP, WAV, FLAC y MP4 con H.264. Verificar la salida y conservar el original. |
| Portapapeles | Copiar texto o archivo, consultar, pegar en una copia nueva y vaciar el espacio privado de cada mano. |
| Restaurador | Guardar, listar, recuperar a otra copia, deshacer y rehacer con comprobación de contenido y confirmación. |

El editor también permite buscar, comparar, verificar SHA-256, copiar, reemplazar y crear notas de texto. Consulta [el contrato de la interfaz](docs/INTERFAZ.md), [la memoria y el restaurador](docs/memory.md), [las herramientas de programación](docs/devtools.md) y [los formatos de medios](docs/media.md).

## Integración exclusiva con FRANKY

La entrada recomendada es `bridge/handky.cjs`. El controlador de las burbujas está en `bridge/controller.cjs`. El anfitrión vincula su instalación con `install()`. El ejecutable rechaza misiones sin la credencial privada. El puente recibe el proyecto que el usuario eligió. Permite cancelar, revisar las fases y abrir los cuadernos mientras las demás manos trabajan. El catálogo puede consultarse sin credencial.

La vinculación es local y utiliza permisos del usuario de Linux. Otro programa con acceso a la misma credencial y al mismo usuario podría invocar el motor. El código fuente permite crear otra instalación independiente. Los archivos de memoria y las copias de versiones se guardan en SQLite sin cifrado adicional. Se almacenan localmente y no se abren puertos de red. Las tareas con código necesitan aprobación explícita del anfitrión. Ejecuta únicamente fuentes de confianza. El directorio temporal y los límites de recursos no aíslan programas hostiles.

El ZIP completo es privado. GitHub contiene el código de Handky y el importador. La carpeta `bridge/motor88` contiene los 1.400 archivos del motor original cotejados contra su manifiesto. No publiques esa carpeta ni los datos de ejecución en repositorios públicos sin revisar previamente qué quieres compartir.

## Requisitos y construcción

La interfaz usa Python 3.9+ del sistema con PyQt5, QtWidgets y QtSvg. En Debian instala python3-pyqt5 y python3-pyqt5.qtsvg. Probado con Debian 13 x86-64, Node.js 24, GCC/G++ 14, FFmpeg/ffprobe 7, SQLite 3, libjson-c.so.5, libcrypto.so.3 y libstdc++. El binario de mxc usa símbolos de glibc 2.38 y GLIBCXX_3.4.32. Se necesitan /proc, un sistema de archivos que admita enlaces duros y un directorio privado desde el que se puedan ejecutar las pruebas de programación. Deshacer y rehacer requieren renameat2 con RENAME_EXCHANGE. No se probó en la ISO RDL ni en i386 de 32 bits, Android o ARM64.

Para reconstruir en otra distribución Linux x86-64 necesitas Make, GCC/G++, OpenSSL de desarrollo, las bibliotecas citadas y Clang compatible con LLVM IR de punteros opacos o Python 3 y libLLVM 19. La batería completa usa Python 3, Node, FFmpeg, ffprobe y las bibliotecas ASan/UBSan para GCC.

```bash
bash build.sh --test
```

El lector y compilador original de MX Sistemas 0.3 se encuentran en `toolchain`. El grafo, la asignación de manos, la detección de dependencias, las operaciones de bytes, el ordenamiento de muestras y los percentiles se compilan desde `src/core.mx` con LLVM. El adaptador C++17 implementa las operaciones Linux, SQLite, multimedia y procesos. El motor de conversación y el puente de interfaz requieren Node. El archivo C en `tests/legacy.c` sirve para comprobar la compatibilidad con las pruebas anteriores. No es la entrada de esta versión.

[Pruebas del motor](evidence/TEST-RESULTS.txt) · [Pruebas del escritorio](evidence/ESCRITORIO.txt) · [Resumen de la demo](evidence/demo.txt)
