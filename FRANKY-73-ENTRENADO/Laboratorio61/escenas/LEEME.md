# Escenas de prueba

Los dos paneles se renderizaron con Qt WebEngine (Chromium) en Linux. El HTML es local, sin JavaScript y sin recursos externos. El vínculo a la definición de densidad procede de la ficha `qui-densidad` del catálogo. Los valores son ejemplos construidos para esta prueba. El resultado de la división no aparece en las capturas.

Los PNG ya están listos. Para reproducir las figuras desde este directorio, ejecuta `node figuras.mjs`. La generación usa geometría plana, Node y zlib. El programa de prueba trata la figura tapada como un caso ambiguo.

Para volver a capturar ambos paneles en el mismo entorno, usa `bash captura.sh`. Solo para regenerar estas dos capturas se usó Slicer 5.12.4 con su motor Qt, la fuente DejaVu Sans y el complemento de plataforma Qt 5 offscreen. Una fuente o un motor diferente puede variar el número de píxeles. El script usa una carpeta de usuario temporal, valida las páginas y vuelve a escribir las dos capturas.

Para cotejar la diferencia de los PNG incluidos con ImageMagick, ejecuta

```bash
magick compare -metric AE panel.png cambio.png null:
magick panel.png cambio.png -compose difference -composite -trim info:
```

La primera orden emite 464 y termina con código 1 porque las imágenes difieren. La segunda sitúa la diferencia en un rectángulo de 39 × 22 con origen en (149, 141). La lectura del texto puede cambiar según la versión y el idioma del OCR.
