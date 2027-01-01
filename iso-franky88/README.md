# Franky 88 para la ISO de Reverse D Linux

**Traspaso para Claude.** Actualizar FRANKY en RDL Linux x86-64. El paquete contiene el motor 88 completo y Handky 0.3.0 como programa gráfico de trabajo. Mantener una entrada FRANKY en el escritorio, con el panel existente y acceso a Handky. Conservar los perfiles y los proyectos del usuario. El trabajo en la ISO sigue pendiente.

## Material de entrada

- Rama `franky-88-iso-claude` de `guadalupejuan001-code/BBY-Q`, derivada de `franky-handky-rdl-0.3.0` en `13360f731145e3306d7374c6cab23e4715ec4158`.
- El archivo completo se llama `FRANKY-Handky-0.3.0-Linux-x86_64.zip`. Está en el Drive privado de X. Si tienes acceso autorizado a su Drive, busca el nombre exacto. También puedes recibir el ZIP adjunto de X. Usa una carpeta de trabajo fuera del repositorio.
- Tamaño esperado de 19 795 264 bytes. SHA-256 del ZIP `e3b301397a3f2bac611be844d8aab5194b51940f816bd9959d2a52298ac33750`.
- El motor tiene 1 400 ficheros idénticos a Android88/motor en la entrega de Franky 88. En el ZIP Linux están en `FRANKY-Handky-0.3.0/bridge/motor88/`. El ZIP también trae los dos ejecutables ELF x86-64 y los fuentes de Handky. La APK ARM64 queda fuera del proceso.
- La rama pública contiene el preparador y el [manifiesto del motor](../handky/bridge/MOTOR-88-MANIFIESTO.json). Mantener el ZIP, el motor, las claves y los perfiles fuera del Git público. Si se va a distribuir la ISO, revisar antes con X el alcance de la distribución del motor.

## Preparación en una carpeta temporal

En Linux x86-64 con Python 3.9 o posterior, ajustar la ruta del ZIP. El siguiente bloque trabaja en un directorio nuevo y no escribe en el sistema instalado.

~~~bash
set -eu
git clone --single-branch --branch franky-88-iso-claude https://github.com/guadalupejuan001-code/BBY-Q.git
cd BBY-Q
ZIP="$HOME/Descargas/FRANKY-Handky-0.3.0-Linux-x86_64.zip"
TEMP_FRANKY="$(mktemp -d)"
python3 iso-franky88/preparar.py "$ZIP" "$TEMP_FRANKY/overlay"
APP="$TEMP_FRANKY/overlay/opt/franky-88-handky-0.3.0"
python3 "$APP/importar_motor.py" --check
bash "$APP/diagnostico.sh"
~~~

[preparar.py](preparar.py) rechaza un ZIP o manifiesto diferente y un destino existente. Selecciona componentes de ejecución y comprueba las 1 400 huellas. El resultado es un directorio de integración. No contiene una ISO compilada ni perfiles. Para compilar con otra ABI, consultar la [guía de compilación de Handky](../handky/README.md) y reconstruir desde los fuentes en el sistema de destino.

## Pendientes en la imagen

1. Localizar el árbol activo de RDL y el panel `/usr/local/bin/reverse-panel franky`. Incorporar el contenido de `$TEMP_FRANKY/overlay/` al árbol de la imagen, preservando permisos de ejecución. Revisar la arquitectura de destino y las dependencias en el entorno de la ISO. Instalar Node 24 en el PATH gráfico, Python 3 con PyQt5 y QtSvg, SQLite, json-c, OpenSSL 3 y las herramientas descritas en [requisitos](../handky/README.md). Verificar glibc y libstdc++ con los dos binarios.
2. Tras preparar la sesión gráfica de Puerto Corsario, ejecutar una vez por usuario, sin sudo, `/usr/bin/python3 -B /opt/franky-88-handky-0.3.0/desktop/install.py --rdl`. El instalador coloca el entorno en `~/.local/share/franky-handky` y la ficha en `~/.local/share/applications/reverse-franky.desktop`. Evitar incrustar el HOME del constructor en la imagen. Comprobar tint2, jgmenu y PCManFM.
3. Handky ya usa el motor desde el puente de sus cuatro manos. El botón del panel abre la aplicación previa. **Para actualizar también el chat del panel**, localizar su proveedor actual y comprobar que llama al módulo `bridge/motor88/chat.cjs` de esta entrega. El instalador del escritorio por sí solo no cambia el proveedor del panel. En un proceso Node persistente se debe esperar a `preparar()` y usar `responder(texto, chatId, modo)` con `charla` o `think`, un identificador estable por hilo y almacenamiento privado del usuario. Probar primero con un perfil temporal. No mezclar conversaciones ni sobrescribir perfiles existentes.
4. Reconstruir una ISO nueva. Probar arranque en vivo e instalación, reinicio, reapertura de un hilo, separación de dos chats y cambio de modo. En FRANKY abrir Trabajo → Handky y probar las cuatro manos, la burbuja y la vuelta al panel. Mantener sin cambios la GPU, el QSSD y el resto de la máquina virtual.
5. Entregar a X el commit de integración, la ISO resultante, su SHA-256 y las pruebas reales de arranque e instalación. Registrar cualquier fallo pendiente.

## Validación realizada antes del traspaso

- El ZIP completo pasó `bash verificar.sh`, `python3 importar_motor.py --check` y `bash diagnostico.sh`. La huella SHA-256 del archivo de Drive coincide con la del original.
- La demo Linux verificó 9 tareas con 4 procesos y 7 herramientas. La prueba gráfica Qt fuera de pantalla cubrió 13 herramientas, 32 formularios, instalación y retirada en hogares temporales y una ejecución de 4 manos.
- Se probó el preparador, el rechazo de un ZIP distinto y la protección de un destino ocupado. Se instaló el directorio preparado en un HOME temporal. El motor instalado coincidió con los 1 400 ficheros originales y pasó las pruebas de puente de Charla, reciprocidad e integración de Think.
- Estas pruebas se ejecutaron en Linux x86-64 fuera de la ISO. La conversación libre sigue siendo limitada. El último banco independiente de la 88 obtuvo un cierre suficiente de 24.

[Traspaso de Handky](../handky/TRASPASO.md) · [Instalación y retirada](../handky/docs/INSTALAR.md) · [Interfaz y eventos](../handky/docs/INTERFAZ.md)
