# Reproducir la campaña de conversación de FRANKY 73

Ejecuta los comandos desde `FRANKY-73-ENTRENADO` en Linux con Bash, GNU coreutils, Python 3.10 o posterior y Node 24.22.3. La evaluación usa la consola real con perfiles temporales. El código del chat funciona sin modelos ni servicios externos. Algunos ensayos de compatibilidad del navegador necesitan Chromium. Existe una [guía de la entrega anterior](../charla/LEEME.md).

## Comprobar el corte y reproducir respuestas

`3377533` identifica el código final. `a7e4dd0` fue la primera revisión y `3fcab99` la referencia de las dos. El informe y los paquetes se guardan en commits posteriores. [restaurar.mjs](../restaurar.mjs) reconstruye los tres cortes por diferencias comprimidas locales, también en una copia sin Git.

```bash
sha256sum --quiet -c Pruebas73/platicar/sello.sha256
node Laboratorio73/platicar/resumen.mjs --primera --verificar
node Laboratorio73/platicar/resumen.mjs --verificar
node Laboratorio73/platicar/acuerdo.mjs --verificar
node Laboratorio73/platicar/separar.mjs --verificar
for lote in platica escucha contexto
do
  node Laboratorio73/platicar/examen.mjs "$lote" --primera
  node Laboratorio73/platicar/examen.mjs "$lote"
done
for lote in uno dos tres
do
  node Laboratorio73/platicar/vivo.mjs "$lote" --verificar
done
node Laboratorio73/platicar/contrastar.mjs --verificar
```

Cada ensayo fijo arranca una sesión por versión y lote, usa `/nuevo` entre los 10 diálogos y mantiene la misma versión los cinco turnos. El ejecutor comprueba el sello antes y después de conversar y compara las salidas con los textos guardados. La huella de `preparado.sha256` registra el sello, los guiones y el criterio por separado. La huella de la clave se fijó antes de obtener los guiones. Se publicó la clave tras entregar los juicios. La elección de X o Y depende de la clave, el lote y el diálogo. Los jueces siguieron instrucciones de aislamiento en una máquina compartida. Cada uno redactó su batería y la juzgó sin conocer la asignación. La reproducción automática verifica las sumas y las respuestas. Los juicios originales permanecen disponibles para una segunda lectura.

En vivo, cada rama parte de un perfil nuevo. La apertura es idéntica por situación y los mensajes posteriores se deciden al leer las respuestas. El registro conserva los turnos en el orden observado. La reproducción con `--verificar` reenvía exactamente esos mensajes. Es una comparación de conversaciones que siguieron caminos distintos.

## Qué se entrenó

```bash
node Laboratorio73/platicar/seleccion/entrenar.mjs --verificar
node Laboratorio73/platicar/cierre/medir.mjs
node --test Laboratorio73/platicar/*/*.test.mjs
```

El [selector](seleccion/entrenar.mjs) usa la opinión de los jueces de la campaña anterior. Calcula rasgos de forma, repetición y solapamiento con el hilo. Ajusta una regresión logística con penalización y compara las predicciones de dos candidatos que recibieron calificaciones distintas. Para regenerar sus coeficientes en otra revisión, omite `--verificar`. Para el entrenamiento del segundo clasificador consulta [el protocolo de despedidas](cierre/LEEME.md). `medir.mjs` reescribe el informe de validación. Los modelos anteriores de intención y enlace de turnos se conservan.

## Pruebas adicionales

```bash
node Laboratorio73/platicar/integracion.mjs --verificar
node Laboratorio73/platicar/procesos.mjs
node Laboratorio73/platicar/practica/ensayo.mjs
node Laboratorio73/platicar/practica/revisar.mjs
export FRANKY_CHROMIUM="$(command -v chromium)"
node --test --test-concurrency=3 Laboratorio{72,73}/*.test.mjs \
  Laboratorio73/entrenamiento/*/*.test.mjs \
  $(find Laboratorio73/{platicar,charla,estructura,contexto,profundizacion} -name '*.test.mjs' | sort)
node --test --test-concurrency=2 codigo37/pruebas/base/*.test.mjs codigo37/app/observa/*.test.mjs
node --test --test-concurrency=3 codigo37/pruebas/*.test.mjs \
  Laboratorio{54..71}/*.test.mjs Laboratorio{54..71}/test-*.mjs
```

El ensayo de parejas reutiliza los [guiones sintéticos y criterios originales](../charla/practica/LEEME.md) y actualiza únicamente los dos informes de `Pruebas73/platicar/practica`. El argumento opcional, entre 1 y 999, recorre un prefijo sin sobrescribir resultados. Un prefijo puede ocultar fallos sistemáticos al final del conjunto. Los ensayos del chat y del perfil comprueban por separado el comportamiento de la aplicación completa. Para probar los instaladores puedes dar a `procesos.mjs` las rutas del instalador anterior y el nuevo como argumentos. El ZIP actual debe tener el mismo nombre base y estar en la misma carpeta que el instalador nuevo.

Las pruebas heredadas de la edición 68 requieren datos ausentes en la distribución de partida. La comprobación del enrutamiento histórico no consigue abrir `Pruebas67/regreso.json`. Se conservan el test original y su error.

Para regenerar el comparador con `markdown2` y Python ejecuta `python3 Laboratorio73/platicar/informe.py` con el commit del informe como argumento opcional. Para empaquetar usa `python3 codigo37/empaqueta.py /ruta/de/salida` fuera del árbol de fuentes.

## Continuar el trabajo

- Los diálogos ya publicados son material de desarrollo. Localiza la primera pérdida de contexto y conserva tanto las mejoras como las respuestas de la referencia que se perdieron.
- Comprueba la interpretación, la selección de voz y la realización en español por separado. Usa cambios de sujeto, de tema, de orden y de intención. Prueba una frase con y sin antecedentes y comprueba el efecto de `/nuevo`.
- Conserva los resultados y la reconstrucción de cada corte. Congela el código y las huellas antes de pedir otros guiones. Usa carpetas nuevas, una clave aleatoria propia con su huella previa y otros evaluadores. Nunca reutilices las claves publicadas para una prueba ciega.
- Para una tanda en vivo nueva prepara dos aperturas por juez en `inicios.json` y un criterio en `criterio.md`. En una copia con rutas y sellos nuevos, ejecuta `vivo.mjs` con el identificador del juez y sin `--verificar`. El programa solicita una réplica a la vez. Tras cerrar los juicios publica también el orden y la clave.
- Para medir cómo se siente una conversación real con personas hace falta una prueba voluntaria con consentimiento. Mantén sus perfiles y mensajes privados separados de los datos públicos.
