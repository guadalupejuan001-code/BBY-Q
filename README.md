# BBY Q · Genesis

BBY Q usa un solo grafo de habilidades en Linux. Tanto `./bbyq` como `node bbyq.mjs` entran en Genesis. La ampliación conserva los modelos de Genesis del 11 y el 12 de diciembre de 2026 y comprueba su comportamiento después de la actualización. Las versiones anteriores se mantienen como material histórico. El programa actual no las busca al arrancar ni las usa como alternativa ante un fallo.

## Hablar y recordar

Con el paquete extraído en Linux x86-64, deja `BBYQ.sqlite` junto a `BBYQ.pyz`. Usa una cuenta sin privilegios y Python 3.12. El diálogo se centra en los pasos observados de un episodio. En la primera ejecución toma una copia verificada de la base inicial.

```bash
python3 BBYQ.pyz dialogo X
```

Escribe «¿Qué pasó primero?», guarda una nota con `/nota objetivo revisar el coste` y sal con `/salir`. Abre el mismo nombre, escribe `/ver objetivo` y pregunta «¿Y después?». Para empezar otra conversación usa `dialogo Otra`. El comando `demo` trabaja en una copia desechable.

La configuración habitual guarda la memoria en `$XDG_DATA_HOME/bbyq/genesis.sqlite` o en `~/.local/share/bbyq/genesis.sqlite`. Puedes cambiar el archivo completo con `BBYQ_DB` o `--db RUTA`. Las sesiones comparten los modelos de ese grafo y mantienen por separado el episodio, los turnos, la posición y las notas. Una sesión es una separación lógica dentro de la misma cuenta local. El archivo contiene texto legible y no está cifrado. El contenido privado no se usa automáticamente como entrenamiento.

## Contrastar información con Genesis I.18

BBY Q aprende 30 reglas de decisión a partir de ejemplos, compara varias fuentes y puede pedir datos que le faltan. En el diálogo prueba «Comprueba si la sede es Lima. Según Ana, la sede es Lima. Según Ivo, la sede es Quito.» Para ver las tareas disponibles escribe `/criterios`.

El catálogo tiene 287 objetivos con aprendizaje parcial de 625, otros 338 con ejercicios y cero con dominio integral demostrado. Los datos son sintéticos. La interpretación de frases se limita a construcciones concretas.

- [Contraste de fuentes, uso, aprendizaje y límites](docs/GENESIS_SKILLS_I18.md)

## Diálogos en español con Genesis I.17

BBY Q aprende a combinar dos mensajes, a pedir datos que faltan y a incorporar una corrección explícita. En el diálogo, escribe «Me siento frustrado por el proyecto» y después «Solo quiero que me escuches». Prueba «Corrijo, quiero un consejo» o usa `/nuevo` para empezar otro tema.

Se añadieron 30 objetivos con transferencia acotada. En I.17 hubo 257 con evidencia parcial, 368 con ejercicios y cero con dominio integral acreditado. Los ejemplos son sintéticos y cubren construcciones específicas.

- [Diálogo, enseñanza privada, evaluación y límites](docs/GENESIS_SKILLS_I17.md)

## Simulación cuántica en Genesis I.16

BBY Q aprende 20 transformaciones numéricas a partir de 729 sondeos. XI calcula los coeficientes de las reglas y ejecuta las transformaciones que recupera de la memoria. En I.16 el catálogo pasó a 227 objetivos con evidencia parcial y 398 con ejercicios aislados. El dominio integral continúa en cero.

En el diálogo, usa `/cuanticas`, `/cuantica medir [3,0,0,4]` o `/circuito {"n":2,"puertas":[["H",0],["CX",0,1]]}`. El circuito simulado produce un par de Bell. Los pesos se normalizan dividiéndolos por la norma indicada.

- [Operaciones, enseñanza, ejemplos y límites](docs/GENESIS_SKILLS_I16.md)

## Aprender a interpretar frases en I.15

En el diálogo escribe `/frases` para consultar las 30 prácticas. Prueba `/interpretar Emma bought 13 boxes of pencils in New York.` o `/trazar En mover quiero pasar de inicio a depositada sin usar abrir.`. El segundo ejemplo combina la lectura del pedido con el modelo de acciones aprendido en I.14. El plan se calcula sin ejecutar acciones externas.

En I.15 el catálogo tenía 207 objetivos con evidencia parcial y 418 con ejercicios aislados. Los 625 siguen pendientes de acreditar dominio integral.

- [Aprender de pares de frases, verificar respuestas y combinar habilidades](docs/GENESIS_SKILLS_I15.md)

## Planificación aprendida en I.14

En el diálogo escribe `/planes` y prueba `/plan mover {"inicio":["inicio"],"meta":["depositada"]}`. Con `/efectos mover` puedes inspeccionar qué aprendió BBY Q sobre sus acciones. Los 30 entornos se usan para proponer planes y simular cambios. Cada consulta deja intactos los sistemas externos.

En I.14 el catálogo conservaba 625 entradas, con 177 objetivos con evidencia parcial y 448 con solo ejercicios.

- [Aprendizaje por intervenciones, cambios durante una tarea y límites](docs/GENESIS_SKILLS_I14.md)

## Decisiones con restricciones en I.13

Escribe `/decisiones` o prueba `/elegir repaso [{"id":"A","dias":4,"intervalo":3,"fallos":2,"importancia":5,"duracion":10}]`. Las 20 reglas nuevas comparan opciones, explican qué condición aplican y conservan los empates. En I.13 el catálogo mantenía 625 objetivos, con 147 que tienen evidencia parcial y 478 que aún cuentan solo con ejercicios.

- [Consultar decisiones, combinar pruebas y enseñar reglas propias](docs/GENESIS_SKILLS_I13.md)

## Mapas de relaciones en I.12

Con `/mapas` puedes explorar las 20 reglas aprendidas para mapas dirigidos. Prueba `/mapa dependencias {"inicio":"app","requiere":[["app","motor"],["motor","datos"]]}` en el diálogo. La respuesta incluye los nodos encontrados y los conjuntos intermedios. Los 625 objetivos mantienen su identidad. En I.12, 127 tienen evidencia de transferencia parcial y 498 conservan ejercicios auxiliares.

- [Uso, ejemplos, aprendizaje y límites de I.12](docs/GENESIS_SKILLS_I12.md)

## Análisis de series en I.11

Con `/series` puedes ver las 20 reglas aprendidas para tablas. Prueba `/serie regresion [{"prueba":"A","pasa":1},{"prueba":"B","pasa":1},{"prueba":"A","pasa":0}]`. La respuesta es `[0,0,1]`. Para conservar una base de trabajo anterior, crea un respaldo antes de ejecutar `python3 BBYQ.pyz actualizar`.

- [Entradas JSON y CSV, enseñanza y evaluación de I.11](docs/GENESIS_SKILLS_I11.md)

## Procedimientos de I.10

Escribe `/progreso` en el diálogo para consultar las 625 entradas sin duplicar objetivos. Con `/flujos` puedes revisar los procedimientos que trabajan con secuencias y con `/flujo sentido parque el banco . dinero el banco` probar qué hace el modelo con la misma palabra en dos contextos.

- [Procedimientos, aprendizaje y alcance de las pruebas](docs/GENESIS_SKILLS_I10.md)

## Aprender una habilidad en I.9

Usa `/aprender nombre` en el diálogo para enseñar una transformación con tus propios ejemplos. BBY Q puede proponer una pregunta que permite distinguir dos relaciones. Después del examen y de la prueba con otro formato, prueba `/usar nombre texto` en una sesión nueva. Con `/habilidades` puedes ver las relaciones de texto disponibles. El recuento de ejercicios del catálogo no equivale a habilidades adquiridas.

- [Aprendizaje, consultas y medición de errores de I.9](docs/GENESIS_SKILLS_I9.md)

## Novedades de I.8

Ejecuta `python3 BBYQ.pyz lotes` para ver los 29 lotes. Prueba `python3 BBYQ.pyz habilidad II-17 '[7,4,25]'`. Usa `seleccionar` para buscar por ejemplos sin indicar el código. Puedes enseñar otra tarea con `practicar`. Los 561 ejercicios nuevos incluyen tareas auxiliares y simuladas. El catálogo distingue sus objetivos del resultado de cada ejercicio.

- [Entrenamiento, uso y límites de I.8](docs/GENESIS_SKILLS_I8.md)

## Novedades de I.7

Con `rectificar` puedes enseñar una variación de una regla aprendida y conservar la anterior. La orden `contrastar` también puede recuperar las revisiones cuando los ejemplos las respaldan. La base de distribución I.7 contiene 159 modelos. Para una copia de uso anterior, haz un respaldo antes de ejecutar `python3 BBYQ.pyz actualizar`.

- [Correcciones, pruebas y límites de I.7](docs/GENESIS_SKILLS_I7.md)

## Novedades de I.6

Pregunta «¿Dónde fallaste?» o «¿Qué paso costó más?». Para expresar ese mismo paso en otro registro escribe `/decir tecnico` o `/decir en`. Para agregar los modelos a una copia de trabajo de la distribución de la PR 121, usa `python3 BBYQ.pyz actualizar`. La actualización conserva las sesiones y se revierte ante conflictos.

- [Aprendizaje con ejemplos, calibración y referencia a episodios](docs/GENESIS_SKILLS_I6.md)

## Compilar y probar desde el repositorio

Sigue la [preparación de dependencias de I.4](docs/GENESIS_SKILLS_I4.md). Con REVERSE-PC y mundo-X en las revisiones fijadas, desde una cuenta Linux sin privilegios, ejecuta los siguientes comandos en la raíz del repositorio.

```bash
set -eu
bash deps/reverse-pc/scripts/build-xi-session.sh deps/mundo-x deps/reverse-pc/build
python3 integration/genesis_entry/stage.py build/active --training
ln -s "$PWD/deps" build/active/deps
(cd build/active && ./bbyq entrenar)
seed=build/active/build/integrated-i18/BBYQ.sqlite
python3 integration/genesis_entry/verify_entry.py "$seed"
python3 integration/genesis_entry/verify_upgrade.py build/active/build/integrated-i18/prior/BBYQ.sqlite "$seed"
python3 integration/genesis_skills/verify_limits_i7.py build/active/build/integrated-i18/prior/prior/prior/prior/prior/prior/prior/prior/prior/prior/prior/BBYQ.sqlite
python3 integration/genesis_entry/package.py "$seed" build/distribution
python3 integration/genesis_entry/verify_package.py build/distribution
./bbyq --seed "$seed" dialogo X
node bbyq.mjs sesiones
```

Usa rutas nuevas para cada construcción. El primer uso de `--seed` inicializa una base de trabajo vacía de sesiones particulares. Una base ya creada sigue siendo la autoridad. Nunca se sustituye automáticamente durante una actualización.

## Alcance

La base de laboratorio reúne 945 registros de modelo y 2332 eventos. Las 625 entradas originales tienen al menos una prueba acotada o auxiliar. Ninguna representa dominio general acreditado. El diálogo permite preguntar por hechos de un episodio y guardar notas explícitas. Quedan pendientes la conversación abierta, la calificación con el SDK real de OpenCode y una prueba en REVERSE Linux. No se distribuye una APK.

- [Sesiones, rutas activas y migración](docs/GENESIS_SESIONES.md)
- [Entrenamiento, condiciones de transferencia y límites de I.5](docs/GENESIS_SKILLS_I5.md)
- [Composición y adquisición I.3](docs/GENESIS_SKILLS_I3.md)
- [Arquitectura de referencia](docs/BBYQ_UNIFIED_ARCHITECTURE.md)
- [Documentación histórica de las ediciones anteriores](https://github.com/guadalupejuan001-code/BBY-Q/blob/251851db7d404c586a37a71eb7ad7495eb55adaa/README.md)
