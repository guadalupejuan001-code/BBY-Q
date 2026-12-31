# FRANKY y Handky en el escritorio

Handky se abre desde la ventana de FRANKY. La instalación por usuario registra una sola ficha de aplicación, `reverse-franky.desktop`. El menú de esa ficha ofrece **Handky** y **Burbuja de FRANKY** si el escritorio admite acciones adicionales. El propio menú de la ventana sirve también en escritorios sin esta función. En RDL, la entrada al panel original sigue usando `/usr/local/bin/reverse-panel franky`.

## Preparación

Usa la cuenta del escritorio en Linux x86-64 con una sesión gráfica. El instalador usa las rutas de usuario habituales de RDL bajo `~/.local/share`, `~/.config` y el escritorio configurado en `user-dirs.dirs`. Si tu distribución redirige estas carpetas mediante otras variables XDG, puede requerir adaptar las rutas. La máquina necesita Python 3.9 o posterior en `/usr/bin/python3` con PyQt5, QtWidgets y QtSvg, Node.js en el PATH de la sesión gráfica y los componentes nativos indicados en el README. En Debian, las extensiones gráficas corresponden a `python3-pyqt5` y `python3-pyqt5.qtsvg`. Se probó con Node 24. Cierra las ventanas de FRANKY antes de cambiar la instalación.

Desde la raíz del código, incorpora tu copia local de las 1.400 piezas de FRANKY 88 si falta `bridge/motor88`. El importador admite la carpeta exacta o el ZIP anterior de Handky que la contiene. Elige una sola fuente.

```bash
python3 importar_motor.py /ruta/a/FRANKY-Handky-0.2.1-Linux-x86_64.zip
```

Cuando el motor ya esté presente, verifica los archivos y compila si usas los fuentes de GitHub. Si dispones de un paquete compilado compatible con los dos ejecutables en `bin/`, puedes omitir la compilación.

```bash
python3 importar_motor.py --check
bash build.sh
bash diagnostico.sh
```

## Instalación

Elige uno de estos dos modos. No ejecutes el instalador con sudo. Para Linux con menú de aplicaciones estándar, ejecuta lo siguiente.

```bash
/usr/bin/python3 -B desktop/install.py
```

Para Reverse D Linux 12 con Puerto Corsario, usa esta variante en su lugar.

```bash
/usr/bin/python3 -B desktop/install.py --rdl
```

Ambos modos instalan los componentes de ejecución en `~/.local/share/franky-handky` y la ficha en `~/.local/share/applications/reverse-franky.desktop`. Si ya hay una ficha propia en esa ubicación, el instalador se detiene para conservarla. Los archivos de `/usr`, el panel de RDL y la ISO se mantienen intactos. Si el menú sigue en caché después de instalar, cierra y vuelve a abrir la sesión gráfica.

Con `--rdl`, el instalador adapta también estos accesos cuando reconoce los originales de Puerto Corsario.

| Acceso | Cambio |
|---|---|
| `~/.config/tint2/tint2rc` | La fila que señala a `/usr/share/applications/reverse-franky.desktop` pasa a la ficha del usuario. |
| `~/.config/jgmenu/prepend.csv` | La fila de FRANKY que ejecuta `reverse-panel franky` abre la ventana de FRANKY. |
| `rdl-franky.desktop` en el escritorio del usuario | Se conserva el icono de RDL y solo se sustituye el comando si coincide y lleva la marca `X-RDL-Puerto=2`. |

Las rutas y filas de referencia proceden de `rdl12-desktop/overlay/usr/local/lib/reverse/puerto-config.py`. Se omiten los accesos ausentes o con otro formato. El instalador rechaza enlaces simbólicos en las rutas que modifica. Para ejecutar directamente el panel de trabajo o la burbuja, elige uno de estos comandos.

```bash
/usr/bin/python3 -B "$HOME/.local/share/franky-handky/desktop/main.py" --handky
/usr/bin/python3 -B "$HOME/.local/share/franky-handky/desktop/main.py" --bubble
```

## Retirada o actualización

Cierra FRANKY y usa el desinstalador de la instalación existente. Para actualizar, repite después la instalación desde la nueva versión.

```bash
/usr/bin/python3 -B "$HOME/.local/share/franky-handky/desktop/install.py" --uninstall
```

El recibo `instalacion.json` y las copias `original-N` viven dentro de `~/.local/share/franky-handky`. Si una configuración cambió después de instalar, el desinstalador lo indica antes de eliminar nada. Compara la ruta y su copia según el índice de la lista `edits` del recibo. Conserva tus cambios en otra copia, restaura la versión original del acceso, repite la retirada y vuelve a aplicar tus cambios personales. El desinstalador acepta el estado original o el que dejó la instalación. También se detiene si detecta archivos adicionales en la carpeta del programa. Las memorias, versiones y credenciales permanecen en su directorio de estado fuera de la aplicación.

Para probar este comportamiento sin modificar el escritorio actual ejecuta `/usr/bin/python3 -B tests/install_desktop.py`. Las pruebas usan hogares temporales con muestras de los accesos de RDL. La verificación de los menús dentro de una sesión real de la ISO sigue pendiente.
