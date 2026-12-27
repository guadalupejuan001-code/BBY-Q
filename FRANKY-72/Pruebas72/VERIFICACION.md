# Comprobar una entrega de FRANKY 72

La etiqueta del código experimental es `9295a51`. El [sello](sello72.sha256) cubre los 747 archivos de `codigo37`. El manifiesto de la raíz cubre además los laboratorios, los resultados y los paquetes. Al volver a empaquetar hay que mantener los registros archivados sin cambios. Algunos tiempos de las pruebas de desarrollo varían entre ejecuciones.

## Desde la raíz del repositorio

```bash
sha256sum --quiet -c FRANKY-71.sha256
sha256sum --quiet -c FRANKY-72.sha256
(cd FRANKY-72 && sha256sum --quiet -c Pruebas72/sello72.sha256)
cmp FRANKY-71/codigo37/app/datos/curso06.json FRANKY-72/codigo37/app/datos/curso06.json
destino=$(mktemp -d)
python3 FRANKY-72/codigo37/empaqueta.py "$destino"
cmp FRANKY-72.sh "$destino/FRANKY-72.sh"
cmp FRANKY-72.zip "$destino/FRANKY-72.zip"
```

La igualdad byte a byte de una reconstrucción requiere un entorno compatible de Python y zlib. El instalador presenta dos partes. El motor se extrae desde una carga comprimida y dispone de inventario propio. El ZIP completo va en líneas de comentario y se recupera con `--fuentes`. Se puede comprobar el ZIP sin ejecutar el instalador.

```bash
sed -n 's/^#@72 //p' FRANKY-72.sh | base64 -d | cmp FRANKY-72.zip -
python3 -m zipfile -t FRANKY-72.zip
```

## Nota sobre la primera compilación del sexto corte

En el primer intento de publicar el instalador, la protección de GitHub señaló una coincidencia en el texto Base64 del ZIP. Se identificó la entrada del archivo comprimido a partir de la posición de esa línea. Correspondía a `codigo37/app/datos/curso06.json`, de 994.473 bytes. Su SHA-256 es `eb7d5d91811cdc9e3c89eaf6672a34162a37b80ba800814facb4efece9a69ee4`, igual que en la 71 y en `509ac04`. Ningún fragmento de diez caracteres de la línea señalada aparece en el contenido original. Se conservó el archivo intacto y se reconstruyeron ambos paquetes con este registro. La verificación de GitHub sigue activa.

Para comprobar las mediciones de esta entrega, sigue el [protocolo del sexto examen](inedita/README.md).
