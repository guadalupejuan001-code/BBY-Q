# Cómo repetir la campaña 59

Haz las pruebas sobre una copia del ZIP completo en Linux, con Node.js 24, Bash y Python 3. Para cotejar los hashes trabaja desde la carpeta FRANKY-59. Los ensayos de conversación crean hogares de prueba temporales. No necesitan utilizar el perfil de tu teléfono.

## Qué se midió

* La práctica pública contiene 40 consultas que sirvieron para desarrollar el sistema.
* La primera evaluación independiente contiene 60 conversaciones de ciencias, 40 diálogos cotidianos y 120 preguntas numéricas en 60 parejas. La segunda pregunta de cada pareja usa otra cantidad o conserva el resultado ante una modificación. Cada pregunta empieza sin historial. Los cambios tras observar esas pruebas convierten las repeticiones en controles de regresión.
* El examen de 50 diálogos se escribió por separado sin consultar la aplicación. Se reservó la primera respuesta de la versión congelada. Después se ampliaron cuatro módulos y se apartaron 30 diálogos distintos para el cierre. Los archivos de auditoría separan el criterio semántico de la simple aparición de un número o término.
* El ensayo de transferencia genera tareas de una variable, prepara ejemplos y exige verificaciones posteriores con otras entradas. El generador conoce las familias que admite el motor. Los resultados sólo valen en ese ámbito. Cuatro procesos con el mismo hogar temporal comprueban conservación, refutación y borrado.
* El control histórico compara la versión 58 y la 59 en 661 controles. Se utiliza la rúbrica antigua para ambas. Se conserva el detalle de cada respuesta que cambió. No sumes esas cifras a las de otros bancos para obtener un porcentaje de inteligencia.

## Ejecutar sin alterar la evidencia

```bash
sha256sum -c --quiet SHA256SUMS
mkdir -p /tmp/ensayos-franky
node Laboratorio59/evaluar.mjs Laboratorio59/practica.json >/tmp/ensayos-franky/practica.json
for nombre in reservada charlas ineditas cierre
do
    node Laboratorio59/evaluar.mjs "Pruebas59/$nombre.json" >"/tmp/ensayos-franky/$nombre.json"
done
node Laboratorio59/comparar.mjs 94271 >/tmp/ensayos-franky/parejas.json
node Laboratorio59/transferencia.mjs 7 59 >/tmp/ensayos-franky/reglas.json
node --test --test-concurrency=3 codigo37/pruebas/*59.test.mjs
bash codigo37/pruebas/verificar.sh
```

Para repetir contra la edición 58 añade la ruta a su `codigo37/app/reverse.mjs` al final de la orden de evaluación o comparación. Para verificar la migración concreta usa `bash codigo37/pruebas/verificar.sh ../FRANKY-58/FRANKY-58.sh`. La continuidad histórica se ejecuta con `node Laboratorio59/continuidad.mjs --base ../FRANKY-58 --nombre repeticion` y requiere las ediciones hermanas con las pruebas originales de 53, 55, 56, 57 y 58.

El instalador por sí solo incluye todo el motor y permite extraer fuentes con `--fuentes`. El archivo ZIP de entrega también incluye las evaluaciones externas, el informe y el instalador. Los archivos con preguntas y respuestas reservadas quedan fuera de la aplicación que responde.

## Versiones y lectura crítica

La instantánea inicial en `Pruebas59/primera` conserva los módulos de la primera medición. Para reconstruir esa versión usa una copia temporal de la distribución, elimina de esa copia los módulos nuevos de la edición 59 que no figuren en `primera.sha256` y superpón los archivos de esa instantánea en `codigo37/app`. Comprueba el resultado con `sha256sum -c --quiet Pruebas59/primera.sha256`. Las huellas de los bancos permanecen junto a las preguntas.

Los ficheros con sufijo `-58`, `-inicial` y `-59` contienen diálogos reales con el programa. Para las cifras revisadas, los archivos de auditoría indican por qué la respuesta final cumple o incumple el criterio. Una respuesta incompleta puede contener el término correcto. Una pregunta equivalente puede tener otra redacción que el lector mecánico no reconoce. Los revisores son agentes de IA y su juicio es revisable. Usa la transcripción como evidencia primaria.


La segunda instantánea, usada para el examen de 50 y la campaña de 210 tareas matemáticas, se recupera a partir del código de entrega sustituyendo `ciencias59.mjs` y `ejercicios59.mjs` por las copias de `Pruebas59/candidata` y omitiendo los cuatro módulos `ampliacion*59.mjs`. Comprueba `Pruebas59/candidata.sha256`. Los archivos con sufijo `-59.json` reflejan esta segunda medición para los bancos de desarrollo. El sufijo `-entrega.json` identifica la ejecución después del último ajuste. En el banco de cierre se evalúan directamente las ediciones 58 y 59. Las marcas de acierto automáticas se dejan sin corregir en los datos originales. El HTML permite contrastarlas con la lectura de los dictámenes.

Para comprobar el aprendizaje en el instalador ejecuta `python3 -B Laboratorio59/instalado.py`. El programa usa seis inicios independientes con un único perfil local de prueba. Para repetir la campaña de 210 sesiones usa `node Laboratorio59/transferencia.mjs 210 612581`.
