# Genesis I.10 · Procedimientos con memoria

## Consultar los 625 objetivos

`python3 BBYQ.pyz progreso` resume el grafo abierto y muestra todos los grupos. `progreso detalle` añade una ficha por identificador. En el diálogo se usa `/progreso`. El recuento por objetivo solo lo incluye una vez aunque haya varios modelos. Un modelo puede respaldar más de un objetivo.

- `complete` exige una acreditación integral explícita. Ninguna de estas pruebas la concede.
- `partial` identifica al menos un modelo con transferencia acotada fuera de los ejercicios `unit:`. Incluye micropruebas históricas de alcance desigual.
- `exercise_only` identifica los objetivos que solo tienen ejercicios auxiliares con transferencia comprobada.
- `without_test` indica que falta incluso esa evidencia.
- `remaining` cuenta todo lo que sigue pendiente de acreditación completa.

## Usar un procedimiento

```bash
python3 BBYQ.pyz flujos
python3 BBYQ.pyz flujo sentido '["parque","el","banco",".","dinero","el","banco"]'
python3 BBYQ.pyz flujo suma '["11","11","00"]'
python3 BBYQ.pyz flujo inventario '["entra","entra","sale","consulta"]'
python3 BBYQ.pyz flujo puertas '["H","Z","H","P0"]'
```

En el diálogo escribe `/flujos` o, por ejemplo, `/flujo traduccion she is very tired .`. Cada invocación empieza en el estado inicial. Lo que persiste entre sesiones es el modelo aprobado. En una secuencia, las respuestas dependen de lo que ocurrió antes. Cada símbolo genera una salida. En algunos dominios `_` indica que se procesa una entrada sin emitir un resultado semántico. Los símbolos fuera del alfabeto provocan abstención en toda la secuencia. Un texto arbitrario queda fuera de esta interfaz.

## Aprendizaje activo

El instructor proporciona un vocabulario, secuencias de práctica sin etiqueta y respuestas observables a preguntas del aprendiz. Para contrastar dos historias se comparan sus salidas ante las mismas continuaciones. BBY Q comienza con continuaciones de un símbolo y explora las transiciones posibles. Cuando una secuencia contradice la propuesta busca una continuación que distinga los estados que había confundido y vuelve a inducirlos. La selección de preguntas y la construcción de clases se programaron en Python. Las transiciones, salidas y número de estados se obtienen de las demostraciones. La tabla aprendida se persiste en RVPC2. XI ejecuta el recorrido y emite los símbolos de salida.

El instructor, las soluciones de referencia y los exámenes quedan fuera del ejecutable. Los exámenes se generan después de ajustar cada modelo. La publicación comprueba restauración, ejemplos completos, conjuntos sin entradas repetidas y superioridad frente a elegir la salida más frecuente para cada símbolo sin tener en cuenta su historia. El conjunto de transferencia usa secuencias más largas y patrones repetidos. Se exigen todas las respuestas correctas en ambas pruebas. Los ejemplos finitos no garantizan equivalencia para cualquier secuencia posible. No se infiere competencia profesional ni se actúa en el mundo físico.

## Enseñar otros procedimientos

`aprender-flujo archivo.json` acepta datos de origen revisado. El documento contiene `name`, `domain`, `rights`, `alphabet`, `challenges`, `examples`, `exam` y `transfer`. La autorización se indica con el origen, una licencia admitida y aprobación explícita. Cada demostración es un par de listas, una de entradas y otra de respuestas del mismo tamaño. Cada consulta se interpreta desde el estado inicial. Para comenzar usa `examples` vacío y al menos cuatro retos distintos. Si falta una observación, devuelve `status=ask` y una lista en `query`. Añade esa lista y su secuencia de respuestas a las demostraciones y vuelve a llamar. Se requieren las consultas solicitadas, sin material adicional en esa partición. El examen y la transferencia necesitan al menos ocho secuencias reservadas cada uno. El grafo solo cambia cuando el procedimiento supera las dos evaluaciones. Las lecciones propias no se pueden asignar automáticamente a un objetivo del catálogo.

La práctica admite de 2 a 24 símbolos de entrada, hasta 512 pasos por secuencia, hasta 128 estados y 64 refinamientos de la hipótesis. La cuota predeterminada es de 12.000 preguntas, con máximo de 20.000 y un presupuesto adicional de 150.000 símbolos observados. Al agotarse estos recursos se rechaza la lección sin truncarla. La memoria local conserva los vocabularios y puede guardar continuaciones de prueba. Evita datos personales y secretos.

## Reproducir

Desde el repositorio, con las dependencias originales preparadas, una base I.9 y dos destinos nuevos, ejecuta lo siguiente.

```bash
python3 -B integration/genesis_skills/verify_flow_i10.py base-i9.sqlite nueva-i10.sqlite resultados
python3 -B integration/genesis_entry/verify_upgrade.py base-i9.sqlite nueva-i10.sqlite
python3 -B integration/genesis_entry/package.py nueva-i10.sqlite distribucion
python3 -B integration/genesis_entry/verify_package.py distribucion
```

El registro de I.10 conserva 625 objetivos. Se incorporan 20 procedimientos en 12 grupos. Las referencias adicionales emplean el analizador sintáctico de Python, el lector de CSV, una recurrencia binaria y la representación de Bloch de un solo cúbit. Estas pruebas adicionales incluyen entradas cortas que pueden coincidir con consultas de práctica y se mantienen fuera del total de transferencia.
