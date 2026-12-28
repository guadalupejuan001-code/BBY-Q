# Comprobar la edición 61

Parte del directorio raíz de FRANKY-61. Los ensayos usan hogares temporales en Linux. Para conservar los resultados publicados, escribe las repeticiones fuera de Pruebas61 y trabaja en una copia del proyecto si vas a reconstruirlo. La entrega se verificó con Node 24, Python 3, Bash, Tesseract con eng e ImageMagick. Algunas pruebas se omiten si faltan esos programas. El ensayo instalado de lectura óptica y la comparación literal de respuestas requieren un entorno equivalente.

## Instalación y módulos

```bash
sha256sum -c --quiet SHA256SUMS
node --test --test-reporter=tap Laboratorio61/test-*.mjs > ../repeticion.tap
python3 Laboratorio61/instalado.py FRANKY-61.sh ../sesiones.json
bash codigo37/pruebas/verificar.sh
```

El último guion hace la comprobación de la distribución y las pruebas anteriores. Para comprobar la actualización, añade la ruta al instalador antiguo FRANKY-60.sh como argumento. Se conservan huellas y se valida el respaldo. No se utilizan tus documentos personales. El instalador anterior es un archivo externo. Si solo tienes las fuentes, crea el instalador con `python3 -B codigo37/empaqueta.py`. El manifiesto y las evidencias van en el ZIP completo.

## Diálogos

```bash
node Laboratorio61/repetir.mjs Laboratorio61/sondeo.json ../sondeo.json
node Laboratorio61/repetir.mjs Laboratorio61/salida.json ../salida.json
node Laboratorio61/repetir.mjs Laboratorio61/reserva.json ../reserva.json
node Laboratorio61/repetir.mjs Laboratorio61/cierre.json ../cierre.json
node Laboratorio61/regresar.mjs ../regreso.json
```

Cada una de las cuatro listas se escribió antes de probarla. La pregunta final tiene un criterio explícito. En Pruebas61, primero, salida, reserva y cierre conservan la evaluación de la primera pasada de cada grupo, hecha sobre revisiones sucesivas. Las respuestas del motor final están en repaso, correcciones, repaso-reserva y repaso-cierre. La revisión humana de significado se distingue de los tests automatizados. Los casos ya revisados sirven para detectar regresiones. No miden éxito en cualquier pregunta nueva. El guion regresar compara toda la respuesta de cada turno de ocho grupos de la edición 60, normalizando el número de edición. Mantener una respuesta no acredita su exactitud.

## Imágenes, web y pruebas externas

En escenas hay PNG preparados, el HTML de origen y las expectativas. Su LEEME explica la captura. El archivo de expectativas no entra en el motor. La orden `python3 Laboratorio61/empacar-muestras.py` integra los PNG y páginas de demostración en el código fuente. El chat mira píxeles a partir de los bytes, también al importar imágenes nuevas.

Los tests de red usan respuestas reproducibles, incluidas páginas de búsqueda simuladas. El ensayo opcional `node Laboratorio61/publica.mjs ../publica.json` consulta exclusivamente la portada pública de chatgpt.com, compara la ruta normal y un adaptador restringido al entorno de pruebas y borra las descargas temporales. Requiere conectividad y el resultado puede variar. El proxy del laboratorio no forma parte de la aplicación. Los enlaces se muestran de diez en diez. El informe separa las mediciones con y sin ese adaptador.
